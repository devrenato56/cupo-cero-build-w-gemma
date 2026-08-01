/*
  El punto donde el panel se conecta con los aportes que manda la app.

  ## Qué cambió y por qué

  Antes esto era una alternativa: si el backend respondía, se usaba su respuesta
  cruda; si no, se caía a `demoData.js`. Eso tenía dos problemas.

  El primero es que la respuesta cruda no tiene la forma que el panel espera, así
  que las pantallas de denuncias y de alertas quedaban vacías aunque hubiera
  aportes reales guardados. Los seis campos que sale de un teléfono llegaban a
  Firestore y ahí se quedaban.

  El segundo es que era todo o nada. Con dos aportes reales, el panel mostraba
  dos aportes reales y nada más; con cero, mostraba 60 casos de demostración. En
  una demostración en vivo eso significa que el aporte que se acaba de enviar
  desde el celular, en vez de sumarse a lo que hay en pantalla, lo reemplaza.

  Ahora se mezclan: primero lo real, después lo sintético, cada cosa marcada con
  su `origen`. Un aporte enviado desde el teléfono aparece arriba de la lista y
  se puede señalar con el dedo, y el resto del tablero sigue teniendo cuerpo
  suficiente para que se entienda para qué sirve.

  ## Lo sintético siempre va declarado

  Cada objeto que sale de `demoData.js` se marca con `origen: 'sintetico'` y el
  tablero lo dice en pantalla. Presentar datos simulados como reales es causal de
  descalificación en la competencia, y además es lo que un comité distrital no
  debe poder confundir cuando decida dónde poner el serenazgo.
*/

import { API_URL } from '../utils/constants';
import { obtenerDatosSinteticos } from '../data/demoData';
import { adaptarTablero } from './apiAdapter';

/* Una petición que nunca lanza: si falla, devuelve null y el panel sigue. */
async function pedir(ruta) {
  try {
    const respuesta = await fetch(`${API_URL}${ruta}`);
    return respuesta.ok ? await respuesta.json() : null;
  } catch {
    return null;
  }
}

/* Marca en bloque el origen de los datos de demostración. */
function marcarSinteticos(datos) {
  const marcar = (lista) =>
    (lista || []).map((x) => ({ ...x, origen: 'sintetico' }));

  return {
    ...datos,
    mapa: {
      ...datos.mapa,
      puntosDetallados: marcar(datos.mapa.puntosDetallados),
    },
    patrones: marcar(datos.patrones),
    alertas: marcar(datos.alertas),
    metricas: { ...datos.metricas, origen: 'sintetico' },
  };
}

export const reportsService = {
  async getDashboardData(district) {
    const sector = `?sector=${encodeURIComponent(district)}`;

    const [mapa, metricas, patrones, reportes] = await Promise.all([
      pedir('/mapa'),
      pedir(`/metricas${sector}`),
      pedir(`/patrones${sector}`),
      pedir(`/reportes${sector}`),
    ]);

    const sinteticos = marcarSinteticos(obtenerDatosSinteticos(district));

    // Sin backend no hay nada real que mezclar. La demostración funciona igual y
    // el tablero lo declara: todo lo que se ve es sintético.
    if (!mapa || !metricas) {
      return {
        ...sinteticos,
        conexion: { backend: false, aportesReales: 0, aportesSinteticos: 0 },
      };
    }

    const reales = adaptarTablero({ mapa, metricas, patrones, reportes }, district);
    const puntosReales = reales.mapa.puntosDetallados;

    return {
      mapa: {
        ...reales.mapa,
        // Los reales primero: en una demostración es lo que hay que poder
        // señalar sin buscarlo.
        puntosDetallados: [
          ...puntosReales,
          ...sinteticos.mapa.puntosDetallados,
        ],
        celdas: [...reales.mapa.celdas, ...sinteticos.mapa.celdas],
      },
      // Las cifras de cabecera son las del servidor cuando el distrito alcanza
      // el umbral de k-anonimato. Si no lo alcanza, el servidor no devuelve
      // cifras —a propósito— y se muestran las sintéticas, declaradas como
      // tales, en vez de dejar la pantalla en blanco.
      metricas: metricas.datos_suficientes ? reales.metricas : sinteticos.metricas,
      patrones: [...reales.patrones, ...sinteticos.patrones],
      alertas: [...reales.alertas, ...sinteticos.alertas],
      conexion: {
        backend: true,
        datosSuficientes: Boolean(metricas.datos_suficientes),
        umbral: reales.mapa.umbral,
        // Se cuentan por separado porque el panel lo dice por separado.
        aportesReales: puntosReales.filter((p) => p.origen === 'real').length,
        aportesSinteticos: puntosReales.filter((p) => p.origen === 'sintetico').length,
        reportesOcultos: reales.mapa.reportes_ocultos,
      },
    };
  },
};
