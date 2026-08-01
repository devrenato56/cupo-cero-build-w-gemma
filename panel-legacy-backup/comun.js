/*
  Piezas compartidas entre la pantalla de acceso y el panel CODISEC.
  Contiene coordenadas de distritos, polígonos limítrofes, mapeos 
  y funciones de filtrado geográfico estricto por jurisdicción.
*/

const API = 'https://cupo-cero-api-44876315078.southamerica-west1.run.app';

const CENTROIDES = {
  'San Juan de Lurigancho': [-11.9769, -77.0058],
  'Ate': [-12.0261, -76.9178],
  'Barranco': [-12.1464, -77.0206],
  'Breña': [-12.0578, -77.0503],
  'Carabayllo': [-11.8975, -77.0350],
  'Cercado de Lima': [-12.0464, -77.0428],
  'Chorrillos': [-12.1697, -77.0208],
  'Comas': [-11.9375, -77.0611],
  'El Agustino': [-12.0403, -76.9942],
  'Independencia': [-11.9889, -77.0533],
  'Jesús María': [-12.0742, -77.0489],
  'Jesus Maria': [-12.0742, -77.0489],
  'La Molina': [-12.0794, -76.9447],
  'La Victoria': [-12.0664, -77.0164],
  'Lince': [-12.0886, -77.0364],
  'Los Olivos': [-11.9714, -77.0703],
  'Lurigancho-Chosica': [-11.9403, -76.7000],
  'Magdalena del Mar': [-12.0908, -77.0714],
  'Miraflores': [-12.1211, -77.0300],
  'Pachacámac': [-12.2286, -76.8500],
  'Pachacamac': [-12.2286, -76.8500],
  'Pueblo Libre': [-12.0742, -77.0631],
  'Puente Piedra': [-11.8628, -77.0764],
  'Rímac': [-12.0272, -77.0294],
  'Rimac': [-12.0272, -77.0294],
  'San Borja': [-12.1003, -76.9994],
  'San Isidro': [-12.0972, -77.0364],
  'San Juan de Miraflores': [-12.1553, -76.9714],
  'San Luis': [-12.0756, -76.9958],
  'San Martín de Porres': [-12.0089, -77.0842],
  'San Martin de Porres': [-12.0089, -77.0842],
  'San Miguel': [-12.0775, -77.0925],
  'Santa Anita': [-12.0428, -76.9714],
  'Santiago de Surco': [-12.1450, -76.9975],
  'Surquillo': [-12.1131, -77.0089],
  'Villa El Salvador': [-12.2136, -76.9364],
  'Villa María del Triunfo': [-12.1608, -76.9394],
  'Villa Maria del Triunfo': [-12.1608, -76.9394],
  'Callao': [-12.0566, -77.1181]
};

// Polígonos de límites distritales aproximados
const POLIGONOS = {
  'San Juan de Lurigancho': [
    [-11.8650, -76.9850],
    [-11.8820, -76.9450],
    [-11.9250, -76.9350],
    [-11.9850, -76.9650],
    [-12.0320, -76.9850],
    [-12.0420, -77.0120],
    [-12.0120, -77.0280],
    [-11.9620, -77.0220],
    [-11.9180, -77.0380],
    [-11.8780, -77.0120]
  ],
  'Ate': [
    [-12.0100, -76.9300],
    [-12.0150, -76.8800],
    [-12.0500, -76.8500],
    [-12.0650, -76.9100],
    [-12.0450, -76.9600],
    [-12.0200, -76.9500]
  ],
  'Comas': [
    [-11.9000, -77.0700],
    [-11.9100, -77.0300],
    [-11.9600, -77.0350],
    [-11.9750, -77.0750],
    [-11.9350, -77.0850]
  ],
  'San Martín de Porres': [
    [-11.9700, -77.1200],
    [-11.9800, -77.0600],
    [-12.0350, -77.0500],
    [-12.0450, -77.1000],
    [-12.0100, -77.1250]
  ],
  'La Victoria': [
    [-12.0550, -77.0250],
    [-12.0580, -77.0050],
    [-12.0800, -77.0100],
    [-12.0780, -77.0300]
  ],
  'Santiago de Surco': [
    [-12.1150, -77.0100],
    [-12.1250, -76.9700],
    [-12.1700, -76.9850],
    [-12.1600, -77.0200]
  ],
  'Miraflores': [
    [-12.1080, -77.0420],
    [-12.1120, -77.0200],
    [-12.1380, -77.0250],
    [-12.1320, -77.0480]
  ]
};

const MODALIDADES = {
  extorsion: 'Extorsión (Gota a Gota)',
  amenaza: 'Amenaza de Cobro de Cupo',
  estafa: 'Estafa Telefónica / WhatsApp',
  no_concluyente: 'Sin determinar',
};

const RANGOS = {
  '0-500': 'Hasta S/ 500',
  '500-1500': 'S/ 500 a S/ 1,500',
  '1500-5000': 'S/ 1,500 a S/ 5,000',
  '5000+': 'Más de S/ 5,000',
};

const SESION = 'cupocero.municipalidad';

function distritosOrdenados() {
  const unicos = [
    'San Juan de Lurigancho',
    'Ate',
    'Comas',
    'San Martín de Porres',
    'Villa El Salvador',
    'La Victoria',
    'Los Olivos',
    'Cercado de Lima',
    'Santiago de Surco',
    'Miraflores',
    'San Isidro',
    'Chorrillos',
    'Callao',
    'El Agustino',
    'Independencia',
    'Jesús María',
    'Lince',
    'Pueblo Libre',
    'Rímac',
    'San Borja',
    'San Juan de Miraflores',
    'Santa Anita',
    'Surquillo',
    'Villa María del Triunfo'
  ];
  return unicos.sort((a, b) => a.localeCompare(b, 'es'));
}

// Obtener polígono limítrofe del distrito
function obtenerPoligonoDistrito(distrito) {
  if (POLIGONOS[distrito]) return POLIGONOS[distrito];

  const c = CENTROIDES[distrito] || [-12.0464, -77.0428];
  const lat = c[0];
  const lng = c[1];
  const rLat = 0.024;
  const rLng = 0.028;

  const pts = [];
  const numVertices = 10;
  for (let i = 0; i < numVertices; i++) {
    const angle = (i / numVertices) * 2 * Math.PI;
    const factor = 0.85 + 0.3 * Math.abs(Math.sin(angle * 3.5 + distrito.length));
    pts.push([
      lat + rLat * Math.sin(angle) * factor,
      lng + rLng * Math.cos(angle) * factor
    ]);
  }
  return pts;
}

// Algoritmo Ray-casting para punto en polígono
function puntoEnPoligono(lat, lng, poligono) {
  let dentro = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const xi = poligono[i][0], yi = poligono[i][1];
    const xj = poligono[j][0], yj = poligono[j][1];
    const intersect = ((yi > lng) !== (yj > lng)) && (lat < (xj - xi) * (lng - yi) / (yj - yi) + xi);
    if (intersect) dentro = !dentro;
  }
  return dentro;
}

// Generador sintético de puntos detallados e individualizados para el distrito
function obtenerDatosSinteticos(distrito) {
  const poligonoDistrito = obtenerPoligonoDistrito(distrito);
  const centro = CENTROIDES[distrito] || [-11.9769, -77.0058];

  const modalidades = ['extorsion', 'amenaza', 'estafa'];
  const rangos = ['0-500', '500-1500', '1500-5000', '5000+'];
  const negocios = ['bodegas', 'transporte', 'comercio', 'restaurantes'];

  // Crear 5-7 focos de alta densidad en el distrito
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

  // Generar entre 45 y 70 puntos individuales de reportes dentro del distrito
  const puntosDetallados = [];
  let idCont = 1001;

  for (let i = 0; i < 60; i++) {
    const focoBase = focos[i % focos.length];
    // Variación gaussiana suave alrededor de los focos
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
        fecha: `2026-07-${10 + (i % 20)}`
      });
    }
  }

  // Generar agregados para sectores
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
    patrones: {
      umbral: 3,
      patrones: [
        {
          id_enmascarado: '8a9f...3b12',
          repeticiones: 14,
          modalidad: 'extorsion',
          primera_fecha: '2026-07-02',
          ultima_fecha: '2026-07-28',
          sectores: [distrito]
        },
        {
          id_enmascarado: '5c12...9e44',
          repeticiones: 8,
          modalidad: 'amenaza',
          primera_fecha: '2026-07-10',
          ultima_fecha: '2026-07-30',
          sectores: [distrito]
        }
      ]
    }
  };
}
