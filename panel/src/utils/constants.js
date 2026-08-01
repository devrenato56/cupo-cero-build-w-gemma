/*
  Constantes del dominio, centroides geográficos y utilidades de polígonos
*/

export const API_URL = 'https://cupo-cero-api-44876315078.southamerica-west1.run.app';
export const AUTH_SESSION_KEY = 'cupocero.municipalidad';
export const DEMO_CREDENTIAL = 'codisec2026';

export const CENTROIDES = {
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
  'La Molina': [-12.0794, -76.9447],
  'La Victoria': [-12.0664, -77.0164],
  'Lince': [-12.0886, -77.0364],
  'Los Olivos': [-11.9714, -77.0703],
  'Lurigancho-Chosica': [-11.9403, -76.7000],
  'Magdalena del Mar': [-12.0908, -77.0714],
  'Miraflores': [-12.1211, -77.0300],
  'Pachacámac': [-12.2286, -76.8500],
  'Pueblo Libre': [-12.0742, -77.0631],
  'Puente Piedra': [-11.8628, -77.0764],
  'Rímac': [-12.0272, -77.0294],
  'San Borja': [-12.1003, -76.9994],
  'San Isidro': [-12.0972, -77.0364],
  'San Juan de Miraflores': [-12.1553, -76.9714],
  'San Luis': [-12.0756, -76.9958],
  'San Martín de Porres': [-12.0089, -77.0842],
  'San Miguel': [-12.0775, -77.0925],
  'Santa Anita': [-12.0428, -76.9714],
  'Santiago de Surco': [-12.1450, -76.9975],
  'Surquillo': [-12.1131, -77.0089],
  'Villa El Salvador': [-12.2136, -76.9364],
  'Villa María del Triunfo': [-12.1608, -76.9394],
  'Callao': [-12.0566, -77.1181]
};

export const POLIGONOS = {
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

export const MODALIDADES = {
  extorsion: 'Extorsión (Gota a Gota)',
  amenaza: 'Amenaza de Cobro de Cupo',
  estafa: 'Estafa Telefónica / WhatsApp',
  no_concluyente: 'Sin determinar',
};

export const RANGOS = {
  '0-500': 'Hasta S/ 500',
  '500-1500': 'S/ 500 a S/ 1,500',
  '1500-5000': 'S/ 1,500 a S/ 5,000',
  '5000+': 'Más de S/ 5,000',
};

export function distritosOrdenados() {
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
