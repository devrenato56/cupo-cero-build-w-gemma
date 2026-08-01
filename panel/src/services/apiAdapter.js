/*
  Traduce lo que responde Cloud Run a la estructura que ya usa el panel.

  ## Por qué existe este archivo

  El panel se construyó primero, sobre `data/demoData.js`. Esa forma —puntos con
  `lat`/`lng`, patrones con `denunciasVinculadas`, métricas con
  `desglose_critico`— es la base del frontend y no se va a reescribir. Lo que
  hace falta es que los aportes reales que manda la app entren por esa misma
  puerta, en vez de quedarse en un endpoint que nadie mira.

  Este módulo es esa puerta. Recibe la respuesta del backend y devuelve objetos
  con las mismas llaves que espera cada componente.

  ## La regla que gobierna todo lo de abajo

  **Un campo que el aporte no trae se devuelve `null`, nunca un valor plausible.**

  Un aporte anónimo tiene seis campos: sector, fecha, modalidad, rango del monto
  y dos hashes que ni siquiera salen del servidor. No trae el rubro del negocio,
  ni el monto exacto, ni un alias, ni la placa de una moto, ni un nivel de
  confianza. `demoData.js` sí los tiene porque los inventa a propósito para la
  demostración, y está declarado como sintético.

  Rellenar esos huecos aquí, aunque fuera con promedios, convertiría al panel en
  una fuente de información falsa sobre hechos reales. Cada componente que lee
  estos objetos tiene que estar preparado para el `null` y decir "no disponible".

  ## La ubicación es el distrito, no un punto

  El aporte trae el nombre del distrito y nada más: la app nunca consulta el GPS
  (RNF-04). Para dibujarlo en el mapa se usa el centroide del distrito, que es
  una tabla pública que vive en el navegador. Todos los reportes reales de un
  distrito caen exactamente en el mismo punto, y eso es correcto: es literalmente
  toda la precisión que existe. Van marcados con `ubicacionReferencial: true`
  para que la interfaz lo diga en vez de aparentar una dirección.
*/

import { CENTROIDES, MODALIDADES } from '../utils/constants';

const CENTRO_LIMA = [-12.0464, -77.0428];

function centroideDe(sector) {
  return CENTROIDES[sector] || CENTRO_LIMA;
}

/*
  Un identificador estable para cada aporte.

  El backend no devuelve un id —a propósito: un identificador por reporte sería
  algo que sigue a un caso concreto—, así que el panel arma uno a partir del
  contenido de la fila. Es determinista, de modo que un caso conserva su código
  entre recargas y un analista puede volver a encontrarlo.
*/
function codigoDeExpediente(reporte, indice) {
  const anio = (reporte.fecha || '').slice(0, 4) || '2026';
  const semilla = `${reporte.sector}|${reporte.fecha}|${reporte.modalidad}|${indice}`;

  let hash = 0;
  for (let i = 0; i < semilla.length; i++) {
    hash = (hash * 31 + semilla.charCodeAt(i)) | 0;
  }

  const sufijo = Math.abs(hash % 100000).toString().padStart(5, '0');
  return `APO-${anio}-${sufijo}`;
}

/* Los aportes recibidos, con la forma de `puntosDetallados`. */
export function adaptarReportes(respuesta) {
  const filas = respuesta?.reportes || [];

  return filas.map((r, i) => {
    const [lat, lng] = centroideDe(r.sector);

    return {
      id: codigoDeExpediente(r, i),
      lat,
      lng,
      // El mapa de calor pondera por intensidad. Un aporte es un aporte: no hay
      // nada en el contrato que permita decir que uno pesa más que otro.
      intensidad: 1,
      modalidad: r.modalidad,
      rango: r.rango_monto,
      fecha: r.fecha,
      lugar: r.sector,
      // Los tres campos que el aporte no trae. Se declaran igual, en null, para
      // que ningún componente tenga que adivinar si faltan o si no existen.
      negocio: null,
      montoEstimado: null,
      responsable: null,
      estado: 'Recibida',
      origen: r.sintetico ? 'sintetico' : 'real',
      ubicacionReferencial: true,
    };
  });
}

/*
  Riesgo de un patrón, derivado de lo único que se sabe de él.

  No es una puntuación de un modelo: es una regla aritmética explícita sobre dos
  cifras que el servidor sí calculó —cuántas veces se repite y en cuántos
  distritos opera—. Se escribe así, y no como un porcentaje de "confianza",
  porque un porcentaje inventado se lee como si algo lo hubiera medido.
*/
function riesgoDelPatron(repeticiones, cuantosSectores) {
  if (repeticiones >= 10 || cuantosSectores >= 3) return 'critico';
  if (repeticiones >= 5 || cuantosSectores >= 2) return 'alto';
  return 'medio';
}

/* Los números recurrentes, con la forma que esperan las tarjetas de patrones. */
export function adaptarPatrones(respuesta) {
  const filas = respuesta?.patrones || [];

  return filas.map((p) => {
    const sectores = p.sectores || [];
    const riesgo = riesgoDelPatron(p.repeticiones, sectores.length);

    return {
      id: p.id_enmascarado,
      titulo: sectores.length > 1
        ? `Número recurrente en ${sectores.length} distritos`
        : 'Número recurrente en el distrito',
      tipo: 'numero_recurrente',
      tipoLabel: 'Número recurrente (hash coincidente)',
      descripcionResumida:
        `El mismo número aparece en ${p.repeticiones} aportes` +
        (sectores.length > 1 ? ` de ${sectores.length} distritos.` : '.'),
      riesgo,
      denunciasVinculadas: p.repeticiones,
      primeraAparicion: p.primera_fecha,
      ultimaAparicion: p.ultima_fecha,
      sectores,
      modalidades: p.modalidad ? [p.modalidad] : [],
      estado: 'en_revision',
      origen: 'real',
      // Nada de esto viaja en un aporte anónimo. Va en null y la interfaz lo
      // dice; inventarlo sería atribuirle a un caso real un alias o un vehículo
      // que nadie reportó.
      confianza: null,
      coincidencias: {
        telefonos: [p.id_enmascarado],
        cuentas: [],
        alias: [],
        vehiculos: [],
        horarios: null,
        similitudTextual: null,
        sectoresAfiliados: sectores,
      },
      denunciasDetalle: [],
      lineaTiempo: [
        p.primera_fecha && {
          fecha: p.primera_fecha,
          evento: 'Primer aporte recibido con este número',
        },
        p.ultima_fecha && {
          fecha: p.ultima_fecha,
          evento: 'Aporte más reciente con este número',
        },
      ].filter(Boolean),
      desplazamiento: sectores,
      notas: [],
    };
  });
}

/*
  Alertas derivadas de los patrones reales.

  El backend no tiene un motor de alertas, y no se le va a fabricar uno aquí. Lo
  que sí se puede afirmar sin inventar nada es esto: un mismo número operando en
  varios distritos es la señal que una municipalidad no puede obtener sola, y es
  material para derivar al Ministerio Público.

  Así que se emite una alerta por cada patrón que cruza distritos, con los
  números que la sustentan a la vista y sin un solo campo inventado. Si no hay
  patrones que crucen distritos, no hay alertas — y eso es un resultado, no un
  error.
*/
export function derivarAlertas(patrones) {
  return patrones
    .filter((p) => p.sectores.length > 1)
    .map((p) => ({
      id: `ALT-${p.id}`,
      titulo: `Número recurrente en ${p.sectores.length} distritos`,
      tipo: 'numero_recurrente',
      nivel: p.riesgo === 'critico' ? 'critica' : 'alta',
      estado: 'nueva',
      sector: p.sectores.join(' · '),
      modalidad: p.modalidades[0] || 'no_concluyente',
      denunciasVinculadas: p.denunciasVinculadas,
      fechaDeteccion: p.ultimaAparicion,
      numeroAnonimizado: p.id,
      responsable: 'Sin asignar',
      descripcion:
        `El identificador ${p.id} aparece en ${p.denunciasVinculadas} aportes ` +
        `recibidos desde la app, repartidos entre ${p.sectores.join(', ')}.`,
      accionRecomendada:
        'Derivar el conjunto de hashes coincidentes a la DIRINCRI para el cotejo ' +
        'con las denuncias formales presentadas en esos distritos.',
      lat: centroideDe(p.sectores[0])[0],
      lng: centroideDe(p.sectores[0])[1],
      casosRelacionados: [],
      origen: 'real',
      // Sin motor de detección no hay una confianza que reportar, ni una hora de
      // cada suceso: lo que hay es una coincidencia de hashes, y eso ya está
      // dicho en la descripción.
      confianza: null,
      variacion: null,
      negocio: null,
      lineaTiempo: [],
      historialEstados: [],
      notas: [],
    }));
}

/*
  Las métricas de cabecera.

  `monto_promedio`, `monto_min` y `monto_max` van en null y no es un descuido:
  el monto exacto **nunca sale del teléfono**, solo su rango (RNF-06). Un
  promedio calculado a partir de rangos sería una cifra inventada con apariencia
  de estadística, y esa cifra terminaría citada en un informe municipal.

  El `desglose_critico` sí se puede armar de verdad: son los distritos con más
  aportes, contados sobre las celdas que ya pasaron el umbral.
*/
export function adaptarMetricas(metricas, mapa) {
  if (!metricas) return null;

  const celdas = mapa?.celdas || [];
  const conteos = celdas.slice().sort((a, b) => b.total - a.total);

  return {
    ...metricas,
    origen: 'real',
    monto_promedio: null,
    monto_min: null,
    monto_max: null,
    sector_critico_nombre: metricas.sector_mas_afectado || conteos[0]?.sector || null,
    desglose_critico: conteos.slice(0, 3).map((c) => ({
      lugar: c.sector,
      casos: c.total,
      // Lo más concreto que se puede decir de un distrito sin inventar nada.
      detalle: MODALIDADES[c.modalidad_dominante] || c.modalidad_dominante,
    })),
    sectores_ocultos: mapa?.sectores_ocultos ?? 0,
    umbral: mapa?.umbral ?? metricas.umbral ?? 3,
  };
}

/* Todo junto, en la forma que devuelve `obtenerDatosSinteticos`. */
export function adaptarTablero({ mapa, metricas, patrones, reportes }, distrito) {
  const patronesAdaptados = adaptarPatrones(patrones);

  return {
    mapa: {
      celdas: (mapa?.celdas || []).map((c) => ({
        ...c,
        distrito: c.sector,
        lat: centroideDe(c.sector)[0],
        lng: centroideDe(c.sector)[1],
      })),
      puntosDetallados: adaptarReportes(reportes),
      sectores_ocultos: mapa?.sectores_ocultos ?? 0,
      reportes_ocultos: reportes?.reportes_ocultos ?? 0,
      umbral: mapa?.umbral ?? 3,
    },
    metricas: adaptarMetricas(metricas, mapa),
    patrones: patronesAdaptados,
    alertas: derivarAlertas(patronesAdaptados),
    distrito,
  };
}
