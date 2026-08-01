import { CENTROIDES } from '../utils/constants';
import { obtenerPoligonoDistrito, puntoEnPoligono } from '../utils/mapUtils';

export function obtenerDatosSinteticos(distrito) {
  const poligonoDistrito = obtenerPoligonoDistrito(distrito);
  const centro = CENTROIDES[distrito] || [-11.9769, -77.0058];

  const modalidades = ['extorsion', 'amenaza', 'estafa'];
  const rangos = ['0-500', '500-1500', '1500-5000', '5000+'];
  const negocios = ['bodegas', 'transporte', 'comercio', 'restaurantes'];

  // Focos dentro del polígono
  const focos = [];
  for (let f = 0; f < 6; f++) {
    const angle = (f / 6) * Math.PI * 2;
    const dist = 0.008 + Math.random() * 0.018;
    const latF = centro[0] + Math.sin(angle) * dist;
    const lngF = centro[1] + Math.cos(angle) * dist;
    if (puntoEnPoligono(latF, lngF, poligonoDistrito)) {
      focos.push([latF, lngF]);
    }
  }
  if (!focos.length) focos.push(centro);

  // 60 puntos de denuncia individuales estrictamente filtrados dentro del polígono distrital
  const puntosDetallados = [];
  let idCont = 1001;

  for (let i = 0; i < 60; i++) {
    const focoBase = focos[i % focos.length];
    const latCand = focoBase[0] + (Math.random() - 0.5) * 0.012;
    const lngCand = focoBase[1] + (Math.random() - 0.5) * 0.014;

    if (puntoEnPoligono(latCand, lngCand, poligonoDistrito)) {
      puntosDetallados.push({
        id: `EXP-2026-${idCont++}`,
        lat: latCand,
        lng: lngCand,
        intensidad: 0.5 + Math.random() * 0.5,
        modalidad: modalidades[i % modalidades.length],
        rango: rangos[i % rangos.length],
        negocio: negocios[i % negocios.length],
        fecha: `2026-07-${10 + (i % 20)}`,
        lugar: `Sector ${1 + (i % 5)} - Paradero ${(i % 3) + 1}`,
        estado: i % 3 === 0 ? 'En investigación' : (i % 3 === 1 ? 'Derivado PNP' : 'Resuelto'),
        montoEstimado: (i + 1) * 150 + 200
      });
    }
  }

  const celdasSectores = focos.map((foco, idx) => {
    return {
      sector: `${distrito} - Sector ${idx + 1}`,
      distrito: distrito,
      total: Math.floor(Math.random() * 35) + 10,
      modalidad_dominante: modalidades[idx % modalidades.length],
      rango_dominante: rangos[idx % rangos.length],
      lat: foco[0],
      lng: foco[1]
    };
  });

  const totalDistrito = puntosDetallados.length;

  const alertas = [
    {
      id: 'ALT-101',
      titulo: 'Aumento inusual de denuncias en Mercado Principal',
      tipo: 'incremento',
      nivel: 'critica',
      estado: 'nueva',
      sector: `Mercado Principal, Zona Norte (${distrito})`,
      modalidad: 'extorsion',
      denunciasVinculadas: 18,
      variacion: 60,
      confianza: 92,
      fechaDeteccion: 'Hace 25 minutos',
      numeroAnonimizado: '*** *** 4821',
      responsable: 'Sin asignar',
      descripcion: 'Se detectaron 18 denuncias durante las últimas 24 horas en las inmediaciones del Mercado Principal, lo que representa un incremento del 60 % respecto al promedio semanal.',
      accionRecomendada: 'Revisar el mapa de concentración, validar los casos relacionados y coordinar patrullaje preventivo de Serenazgo en la zona.',
      lat: centro[0] + 0.003,
      lng: centro[1] + 0.004,
      negocio: 'comercio',
      casosRelacionados: ['EXP-2026-1002', 'EXP-2026-1005', 'EXP-2026-1011', 'EXP-2026-1018'],
      lineaTiempo: [
        { hora: '08:00 AM', evento: 'Detección automática por incremento del 35%' },
        { hora: '10:15 AM', evento: 'Ingreso de 4 nuevas denuncias en sector comercial' },
        { hora: '11:40 AM', evento: 'Alerta elevada a Nivel Crítico por sistema' }
      ],
      historialEstados: [
        { fecha: '2026-08-01 08:00', estado: 'nueva', usuario: 'Sistema de Inteligencia' }
      ],
      notas: []
    },
    {
      id: 'ALT-102',
      titulo: 'Número telefónico recurrente detectado en múltiples denuncias',
      tipo: 'numero_recurrente',
      nivel: 'critica',
      estado: 'en_revision',
      sector: `Av. Próceres / Sector 3 (${distrito})`,
      modalidad: 'extorsion',
      denunciasVinculadas: 14,
      variacion: 40,
      confianza: 96,
      fechaDeteccion: 'Hace 1 hora',
      numeroAnonimizado: '*** *** 9283',
      responsable: 'Cmdte. R. Pérez',
      descripcion: 'El número terminado en 9283 aparece relacionado de forma recurrente con 14 denuncias de cobro de cupo a bodegas.',
      accionRecomendada: 'Derivar de inmediato el conjunto de expediantes con hashes consolidados a la DIRINCRI / Fiscalía.',
      lat: centro[0] - 0.004,
      lng: centro[1] - 0.003,
      negocio: 'bodegas',
      casosRelacionados: ['EXP-2026-1004', 'EXP-2026-1009', 'EXP-2026-1015'],
      lineaTiempo: [
        { hora: '09:30 AM', evento: 'Coincidencia de patrón de hash en 14 reportes' },
        { hora: '10:00 AM', evento: 'Asignado a Cmdte. R. Pérez para revisión legal' }
      ],
      historialEstados: [
        { fecha: '2026-08-01 09:30', estado: 'nueva', usuario: 'Sistema' },
        { fecha: '2026-08-01 10:00', estado: 'en_revision', usuario: 'Cmdte. R. Pérez' }
      ],
      notas: ['Se procedió al cotejo de marcas de agua en las 14 capturas.']
    },
    {
      id: 'ALT-103',
      titulo: 'Comercio o sector bajo ataque: Transportistas',
      tipo: 'sector_ataque',
      nivel: 'alta',
      estado: 'asignada',
      sector: `Terminal Terrestre / Zona Este (${distrito})`,
      modalidad: 'amenaza',
      denunciasVinculadas: 11,
      variacion: 35,
      confianza: 88,
      fechaDeteccion: 'Hace 3 horas',
      numeroAnonimizado: '*** *** 1144',
      responsable: 'Of. Serenazgo M. Gómez',
      descripcion: 'Incremento sostenido de extorsiones dirigidas a líneas de mototaxis y transporte público en el sector Este.',
      accionRecomendada: 'Establecer punto de control fijo de Serenazgo e inspección preventiva en el paradero final.',
      lat: centro[0] + 0.005,
      lng: centro[1] - 0.005,
      negocio: 'transporte',
      casosRelacionados: ['EXP-2026-1007', 'EXP-2026-1012'],
      lineaTiempo: [
        { hora: '07:00 AM', evento: 'Reporte aglutinado de 11 denuncias de choferes' }
      ],
      historialEstados: [
        { fecha: '2026-08-01 07:00', estado: 'asignada', usuario: 'Central CODISEC' }
      ],
      notas: []
    },
    {
      id: 'ALT-104',
      titulo: 'Nueva zona crítica cerca de Colegio Distrital',
      tipo: 'infraestructura_sensible',
      nivel: 'alta',
      estado: 'en_atencion',
      sector: `Entorno Escolar Sector 2 (${distrito})`,
      modalidad: 'amenaza',
      denunciasVinculadas: 7,
      variacion: 25,
      confianza: 90,
      fechaDeteccion: 'Hace 5 horas',
      numeroAnonimizado: '*** *** 7710',
      responsable: 'Unidad de Protección Escolar',
      descripcion: 'Concentración de mensajes intimidatorios registrados a menos de 200 metros de un centro educativo.',
      accionRecomendada: 'Desplegar programa "Escuela Segura" con monitoreo permanente de cámaras durante el horario de salida.',
      lat: centro[0] - 0.002,
      lng: centro[1] + 0.006,
      negocio: 'comercio',
      casosRelacionados: ['EXP-2026-1003', 'EXP-2026-1014'],
      lineaTiempo: [
        { hora: '06:00 AM', evento: 'Detección por proximidad a colegio' }
      ],
      historialEstados: [
        { fecha: '2026-08-01 06:30', estado: 'en_atencion', usuario: 'Serenazgo Educativo' }
      ],
      notas: []
    },
    {
      id: 'ALT-105',
      titulo: 'Mensajes de amenaza altamente similares',
      tipo: 'mensajes_similares',
      nivel: 'media',
      estado: 'nueva',
      sector: `Zona Comercial Central (${distrito})`,
      modalidad: 'estafa',
      denunciasVinculadas: 9,
      variacion: 15,
      confianza: 84,
      fechaDeteccion: 'Hace 8 horas',
      numeroAnonimizado: '*** *** 3311',
      responsable: 'Sin asignar',
      descripcion: 'Se identificaron 9 denuncias con textos de amenaza de plantilla altamente similares dirigidos a restaurantes.',
      accionRecomendada: 'Emitir borrador de alerta preventiva para la asociación de restauranteros locales.',
      lat: centro[0] + 0.001,
      lng: centro[1] - 0.002,
      negocio: 'restaurantes',
      casosRelacionados: ['EXP-2026-1008', 'EXP-2026-1020'],
      lineaTiempo: [
        { hora: '03:00 AM', evento: 'Algoritmo Gemma detectó coincidencia sintáctica de plantilla' }
      ],
      historialEstados: [
        { fecha: '2026-08-01 03:00', estado: 'nueva', usuario: 'Sistema' }
      ],
      notas: []
    },
    {
      id: 'ALT-106',
      titulo: 'Reincidencia en cuadrante previamente controlado',
      tipo: 'reincidencia_territorial',
      nivel: 'baja',
      estado: 'atendida',
      sector: `Sector Sur - Cuadrante 5 (${distrito})`,
      modalidad: 'extorsion',
      denunciasVinculadas: 4,
      variacion: -10,
      confianza: 82,
      fechaDeteccion: 'Ayer',
      numeroAnonimizado: '*** *** 6620',
      responsable: 'Patrullaje Integrado',
      descripcion: 'Reaparición de 4 casos aislados en una zona donde se había reducido la incidencia la semana pasada.',
      accionRecomendada: 'Mantener ronda de vigilancia nocturna disuasiva.',
      lat: centro[0] - 0.006,
      lng: centro[1] - 0.004,
      negocio: 'bodegas',
      casosRelacionados: ['EXP-2026-1001'],
      lineaTiempo: [
        { hora: 'Ayer 18:00', evento: 'Verificación de patrullaje completada' }
      ],
      historialEstados: [
        { fecha: '2026-07-31 18:00', estado: 'atendida', usuario: 'Patrullaje Integrado' }
      ],
      notas: ['Situación bajo control.']
    }
  ];

  const patrones = [
    {
      id: 'PTR-00892',
      titulo: 'Posible red de extorsión a comerciantes',
      tipo: 'combinacion_multiple',
      tipoLabel: 'Número y cuenta recurrente',
      descripcionResumida: 'Un mismo número, cuenta de Yape y plantilla de amenaza coincidente en 14 denuncias de comercios.',
      riesgo: 'critico',
      confianza: 92,
      denunciasVinculadas: 14,
      primeraAparicion: '02 de Julio 2026',
      ultimaAparicion: 'Hace 6 horas',
      sectores: [`Mercado Central (${distrito})`, `Av. Comercial (${distrito})`],
      modalidades: ['extorsion', 'amenaza'],
      estado: 'en_revision',
      coincidencias: {
        telefonos: ['*** *** 4821', '*** *** 9912'],
        cuentas: ['YAPE **** 7392', 'PLIN **** 1102'],
        alias: ['El Ingeniero', 'Los de la Zona'],
        similitudTextual: 87,
        vehiculos: ['Motocicleta Bajaj Pulsar negra sin placa'],
        horarios: '19:00 - 22:00 hrs',
        sectoresAfiliados: [distrito, 'Ate', 'Comas']
      },
      denunciasDetalle: [
        { id: 'EXP-2026-1002', fecha: '2026-07-28', sector: 'Mercado Central', modalidad: 'extorsion', nivelRelacion: 'Directa (Número + Cuenta)', estado: 'En investigación' },
        { id: 'EXP-2026-1005', fecha: '2026-07-29', sector: 'Av. Comercial', modalidad: 'extorsion', nivelRelacion: 'Directa (Mismo número)', estado: 'Derivado PNP' },
        { id: 'EXP-2026-1011', fecha: '2026-07-30', sector: 'Mercado Central', modalidad: 'amenaza', nivelRelacion: 'Alta (Plantilla 87%)', estado: 'En investigación' },
        { id: 'EXP-2026-1018', fecha: '2026-07-31', sector: 'Av. Comercial', modalidad: 'extorsion', nivelRelacion: 'Directa (Número + Cuenta)', estado: 'En investigación' }
      ],
      lineaTiempo: [
        { fecha: '02 Jul 2026', evento: 'Primera aparición del patrón en Mercado Central (EXP-2026-1002)' },
        { fecha: '15 Jul 2026', evento: 'Identificación de coincidencia en cuenta YAPE **** 7392 en 5 reportes' },
        { fecha: '28 Jul 2026', evento: 'Desplazamiento a Av. Comercial con 6 nuevas denuncias' },
        { fecha: '31 Jul 2026', evento: 'Detección de alias "El Ingeniero" en mensajes adjuntos' }
      ],
      desplazamiento: ['Mercado Central', 'Av. Comercial', 'Paradero Norte'],
      notas: ['Se inició cotejo de hashes anonimizados para derivación a Fiscalía.']
    },
    {
      id: 'PTR-00893',
      titulo: 'Cobros recurrentes a transportistas',
      tipo: 'alias_recurrente',
      tipoLabel: 'Alias y modus operandi',
      descripcionResumida: 'Cobro semanal exigido a mototaxis mencionando al alias "El Ingeniero" en paraderos.',
      riesgo: 'alto',
      confianza: 84,
      denunciasVinculadas: 8,
      primeraAparicion: '10 de Julio 2026',
      ultimaAparicion: 'Hace 12 horas',
      sectores: [`Terminal Terrestre (${distrito})`, `Paradero Av. Grau`],
      modalidades: ['amenaza'],
      estado: 'confirmado',
      coincidencias: {
        telefonos: ['*** *** 1144'],
        cuentas: ['BCP **** 4490'],
        alias: ['El Ingeniero'],
        similitudTextual: 91,
        vehiculos: ['Motocicleta torito azul'],
        horarios: '06:00 - 09:00 hrs',
        sectoresAfiliados: [distrito, 'La Victoria']
      },
      denunciasDetalle: [
        { id: 'EXP-2026-1007', fecha: '2026-07-20', sector: 'Paradero Av. Grau', modalidad: 'amenaza', nivelRelacion: 'Directa (Alias)', estado: 'En investigación' },
        { id: 'EXP-2026-1012', fecha: '2026-07-25', sector: 'Terminal Terrestre', modalidad: 'amenaza', nivelRelacion: 'Directa (Mismo vehículo)', estado: 'En investigación' }
      ],
      lineaTiempo: [
        { fecha: '10 Jul 2026', evento: 'Primer reporte de mototaxista extorsionado en Paradero Grau' },
        { fecha: '25 Jul 2026', evento: 'Extensión del cobro al Terminal Terrestre' }
      ],
      desplazamiento: ['Paradero Av. Grau', 'Terminal Terrestre'],
      notas: ['Información compartida con la comisaría del sector.']
    },
    {
      id: 'PTR-00894',
      titulo: 'Ciberextorsión mediante cuentas de pago bancarias',
      tipo: 'cuenta_pago',
      tipoLabel: 'Cuenta bancaria repetida',
      descripcionResumida: 'Misma cuenta de Plin utilizada para recepcionar transferencias digitales de estafas.',
      riesgo: 'medio',
      confianza: 79,
      denunciasVinculadas: 5,
      primeraAparicion: '15 de Julio 2026',
      ultimaAparicion: 'Ayer',
      sectores: [`Zona Comercial (${distrito})`],
      modalidades: ['estafa'],
      estado: 'en_seguimiento',
      coincidencias: {
        telefonos: ['*** *** 3311'],
        cuentas: ['PLIN **** 8820'],
        alias: ['Central de Apuestas'],
        similitudTextual: 75,
        vehiculos: ['No aplica'],
        horarios: '14:00 - 18:00 hrs',
        sectoresAfiliados: [distrito]
      },
      denunciasDetalle: [
        { id: 'EXP-2026-1008', fecha: '2026-07-15', sector: 'Zona Comercial', modalidad: 'estafa', nivelRelacion: 'Directa (Cuenta PLIN)', estado: 'En investigación' }
      ],
      lineaTiempo: [
        { fecha: '15 Jul 2026', evento: 'Primer reporte de estafa vía mensajes WhatsApp' }
      ],
      desplazamiento: ['Zona Comercial'],
      notas: []
    },
    {
      id: 'PTR-00895',
      titulo: 'Desplazamiento territorial progresivo de la extorsión',
      tipo: 'desplazamiento_territorial',
      tipoLabel: 'Desplazamiento geográfico',
      descripcionResumida: 'Patrón que comenzó en Mercado Central y posteriormente avanzó hacia Av. Comercial y Paradero Central.',
      riesgo: 'alto',
      confianza: 88,
      denunciasVinculadas: 11,
      primeraAparicion: '01 de Julio 2026',
      ultimaAparicion: 'Hace 3 horas',
      sectores: [`Mercado Central (${distrito})`, `Av. Comercial`, `Paradero Central`],
      modalidades: ['extorsion'],
      estado: 'derivado',
      coincidencias: {
        telefonos: ['*** *** 7710'],
        cuentas: ['YAPE **** 5521'],
        alias: ['La Firma del Norte'],
        similitudTextual: 83,
        vehiculos: ['Auto Toyota Yaris plomo'],
        horarios: '18:00 - 21:00 hrs',
        sectoresAfiliados: [distrito, 'San Martín de Porres']
      },
      denunciasDetalle: [
        { id: 'EXP-2026-1003', fecha: '2026-07-01', sector: 'Mercado Central', modalidad: 'extorsion', nivelRelacion: 'Origen', estado: 'Derivado PNP' },
        { id: 'EXP-2026-1014', fecha: '2026-07-22', sector: 'Av. Comercial', modalidad: 'extorsion', nivelRelacion: 'Desplazamiento', estado: 'Derivado PNP' }
      ],
      lineaTiempo: [
        { fecha: '01 Jul 2026', evento: 'Detección inicial en Mercado Central' },
        { fecha: '22 Jul 2026', evento: 'Aparición de denuncias en Av. Comercial con misma firma' }
      ],
      desplazamiento: ['Mercado Central', 'Av. Comercial', 'Paradero Central'],
      notas: ['Expediente derivado a DIRINCRI por desplazamiento interdistrital.']
    },
    {
      id: 'PTR-00896',
      titulo: 'Concentración horaria nocturna a bodegas',
      tipo: 'horarios_recurrentes',
      tipoLabel: 'Patrón horario nocturno',
      descripcionResumida: 'Llamadas e intimidaciones recibidas consistentemente en el rango de 19:00 a 22:00 horas.',
      riesgo: 'medio',
      confianza: 81,
      denunciasVinculadas: 9,
      primeraAparicion: '18 de Julio 2026',
      ultimaAparicion: 'Hace 2 días',
      sectores: [`Sector 4 - Zona Residencial (${distrito})`],
      modalidades: ['extorsion', 'amenaza'],
      estado: 'en_revision',
      coincidencias: {
        telefonos: ['*** *** 6620'],
        cuentas: ['YAPE **** 9911'],
        alias: ['Los Nocturnos'],
        similitudTextual: 78,
        vehiculos: ['Motocicleta sin luces'],
        horarios: '19:00 - 22:00 hrs',
        sectoresAfiliados: [distrito]
      },
      denunciasDetalle: [
        { id: 'EXP-2026-1001', fecha: '2026-07-18', sector: 'Sector 4', modalidad: 'amenaza', nivelRelacion: 'Horario coincidente', estado: 'En investigación' }
      ],
      lineaTiempo: [
        { fecha: '18 Jul 2026', evento: 'Primer reporte nocturno a bodeguero' }
      ],
      desplazamiento: ['Sector 4'],
      notas: []
    }
  ];

  return {
    mapa: {
      celdas: celdasSectores,
      puntosDetallados: puntosDetallados,
      poligono: poligonoDistrito,
      sectores_ocultos: 0,
      umbral: 3
    },
    metricas: {
      datos_suficientes: true,
      reportes_periodo: totalDistrito,
      variacion_porcentual: 12,
      total_historico: totalDistrito * 2 + 30,
      reportes_sinteticos: totalDistrito * 2,
      reportes_reales: 5,
      modalidad_mas_frecuente: 'extorsion',
      rango_mas_frecuente: '500-1500',
      monto_promedio: 1200,
      monto_min: 50,
      monto_max: 15000,
      sector_critico_nombre: `Zona Norte (${distrito})`,
      desglose_critico: [
        { lugar: 'Mercado Principal', casos: Math.floor(totalDistrito * 0.38) },
        { lugar: 'Av. Comercial', casos: Math.floor(totalDistrito * 0.28) },
        { lugar: 'Paradero Central', casos: Math.floor(totalDistrito * 0.18) }
      ]
    },
    patrones: patrones,
    alertas: alertas
  };
}
