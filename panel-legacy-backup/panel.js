/*
  Panel de Extorsión — Inteligencia Municipal
  Visualización avanzada de mapa de calor multiescala:
  - Zoom lejano: Gradientes suaves de densidad (Heatmap gaussiano).
  - Zoom cercano: Revelación progresiva de puntos pequeños discretos de denuncias.
  - Sombra exterior 65% + Delimitación distrital estricta.
*/

let MUNICIPALIDAD = sessionStorage.getItem(SESION) || 'San Juan de Lurigancho';
let mapa;
let capaMascara;
let capaLimites;
let capaHeatmap = null;
let capaPuntosIndividuales = null;
let datosActuales = null;

// Caja mundial para crear la máscara invertida (hueco distrital)
const MUNDO_RECT = [
  [90, -180],
  [90, 180],
  [-90, 180],
  [-90, -180]
];

function inicializarDashboard() {
  poblarSelectorDistritos();
  configurarEventos();
  iniciarMapa();
  cargarDatos();
}

// 1. Poblado del Selector de Municipalidades
function poblarSelectorDistritos() {
  const select = document.getElementById('selector-distrito');
  if (!select) return;

  select.innerHTML = '';
  distritosOrdenados().forEach((distrito) => {
    const opt = document.createElement('option');
    opt.value = distrito;
    opt.textContent = `Municipalidad de ${distrito}`;
    if (distrito === MUNICIPALIDAD) opt.selected = true;
    select.appendChild(opt);
  });
}

// 2. Configuración de Eventos
function configurarEventos() {
  const selectDistrito = document.getElementById('selector-distrito');
  if (selectDistrito) {
    selectDistrito.addEventListener('change', (e) => {
      MUNICIPALIDAD = e.target.value;
      sessionStorage.setItem(SESION, MUNICIPALIDAD);
      cargarDatos();
    });
  }

  // Filtros interactivos sobre el mapa
  ['filtro-modalidad', 'filtro-monto', 'filtro-negocio', 'rango-fechas'].forEach((id) => {
    const elem = document.getElementById(id);
    if (elem) {
      elem.addEventListener('change', () => {
        aplicarFiltrosLocal();
      });
    }
  });

  // Pestañas de la barra lateral
  document.querySelectorAll('.nav-item').forEach((item) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.nav-item').forEach((i) => i.classList.remove('active'));
      item.classList.add('active');
    });
  });

  // Botón Salir
  const btnSalir = document.getElementById('salir');
  if (btnSalir) {
    btnSalir.addEventListener('click', () => {
      sessionStorage.removeItem(SESION);
    });
  }
}

// 3. Inicializar Mapa Leaflet con Panes ordenados
function iniciarMapa() {
  const centro = CENTROIDES[MUNICIPALIDAD] || [-11.9769, -77.0058];

  mapa = L.map('mapa', {
    center: centro,
    zoom: 13,
    zoomControl: false
  });

  // Mapa base CartoDB Positron
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CARTO',
    subdomains: 'abcd',
    maxZoom: 19
  }).addTo(mapa);

  // Control de zoom en la esquina inferior derecha
  L.control.zoom({ position: 'bottomright' }).addTo(mapa);

  // Definición de panes para mantener la máscara abajo y las capas interactivas arriba
  mapa.createPane('paneMascara');
  mapa.getPane('paneMascara').style.zIndex = 350;
  mapa.getPane('paneMascara').style.pointerEvents = 'none';

  mapa.createPane('paneLimites');
  mapa.getPane('paneLimites').style.zIndex = 400;
  mapa.getPane('paneLimites').style.pointerEvents = 'none';

  mapa.createPane('paneHeat');
  mapa.getPane('paneHeat').style.zIndex = 420;

  mapa.createPane('panePuntos');
  mapa.getPane('panePuntos').style.zIndex = 460;

  capaMascara = L.layerGroup().addTo(mapa);
  capaLimites = L.layerGroup().addTo(mapa);
  capaPuntosIndividuales = L.layerGroup().addTo(mapa);

  // Transición suave al cambiar el nivel de zoom
  mapa.on('zoomend', () => {
    actualizarAjustesZoom();
  });
}

// 4. Carga de Datos y Filtrado Espacial Estricto
async function cargarDatos() {
  try {
    const distritoEnc = encodeURIComponent(MUNICIPALIDAD);
    const [resMapa, resMetricas, resPatrones] = await Promise.all([
      fetch(`${API}/mapa`).then(r => r.ok ? r.json() : null),
      fetch(`${API}/metricas?sector=${distritoEnc}`).then(r => r.ok ? r.json() : null),
      fetch(`${API}/patrones?sector=${distritoEnc}`).then(r => r.ok ? r.json() : null)
    ]);

    if (resMapa && resMetricas && resPatrones && resMapa.celdas) {
      const poligonoDistrito = obtenerPoligonoDistrito(MUNICIPALIDAD);
      datosActuales = {
        mapa: {
          celdas: resMapa.celdas,
          puntosDetallados: resMapa.puntosDetallados || [],
          poligono: poligonoDistrito
        },
        metricas: resMetricas,
        patrones: resPatrones
      };
    } else {
      datosActuales = obtenerDatosSinteticos(MUNICIPALIDAD);
    }
  } catch (err) {
    console.warn('API no disponible, usando datos sintéticos con multiescala por zoom:', err);
    datosActuales = obtenerDatosSinteticos(MUNICIPALIDAD);
  }

  renderizarDashboard();
}

// 5. Renderizado Completo del Dashboard
function renderizarDashboard() {
  if (!datosActuales) return;

  // Limpiar capas anteriores
  capaMascara.clearLayers();
  capaLimites.clearLayers();
  if (capaHeatmap) {
    mapa.removeLayer(capaHeatmap);
    capaHeatmap = null;
  }
  capaPuntosIndividuales.clearLayers();

  const poligonoDistrito = obtenerPoligonoDistrito(MUNICIPALIDAD);

  // 1. Máscara Exterior (Sombra 65% opacidad)
  const mascaraPolygon = L.polygon([MUNDO_RECT, poligonoDistrito], {
    color: 'transparent',
    fillColor: '#0f172a',
    fillOpacity: 0.65,
    pane: 'paneMascara',
    interactive: false
  });
  mascaraPolygon.addTo(capaMascara);

  // 2. Límite Distrital
  const bordeDistrito = L.polygon(poligonoDistrito, {
    color: '#0f1c66',
    weight: 2.5,
    dashArray: '6, 6',
    fill: false,
    pane: 'paneLimites',
    interactive: false
  });
  bordeDistrito.addTo(capaLimites);

  // 3. Centrar mapa en el distrito con fitBounds
  mapa.fitBounds(bordeDistrito.getBounds(), {
    padding: [40, 40],
    maxZoom: 15,
    animate: true
  });

  // 4. Renderizar capas de calor y puntos
  renderizarMapaMultiescala(datosActuales.mapa.puntosDetallados, poligonoDistrito);
  renderizarMetricas(datosActuales.metricas);
  renderizarPatrones(datosActuales.patrones.patrones);
}

// 6. Visualización del Mapa de Calor y Puntos Individuales
function renderizarMapaMultiescala(puntos, poligonoDistrito) {
  if (!puntos) return;

  // Filtrar estrictamente: 0 puntos fuera del distrito
  const puntosFiltrados = puntos.filter(p => puntoEnPoligono(p.lat, p.lng, poligonoDistrito));
  if (!puntosFiltrados.length) return;

  // A. Capa Heatmap Gaussiano con Gradiente Suave
  const heatData = puntosFiltrados.map(p => [p.lat, p.lng, p.intensidad || 0.7]);
  
  if (typeof L.heatLayer === 'function') {
    capaHeatmap = L.heatLayer(heatData, {
      radius: obtenerRadioHeatmap(mapa.getZoom()),
      blur: 16,
      maxZoom: 17,
      max: 1.0,
      minOpacity: 0.25,
      gradient: {
        0.2: 'rgba(254, 226, 226, 0.4)',
        0.4: 'rgba(248, 113, 113, 0.65)',
        0.7: 'rgba(239, 68, 68, 0.85)',
        1.0: 'rgba(185, 28, 28, 0.95)'
      },
      pane: 'paneHeat'
    }).addTo(mapa);
  }

  // B. Capa de Puntos Individuales para Zoom Cercano
  capaPuntosIndividuales.clearLayers();
  const zoomActual = mapa.getZoom();

  puntosFiltrados.forEach((p) => {
    const esVisible = zoomActual >= 14;
    const opacityVal = zoomActual >= 16 ? 0.95 : (zoomActual >= 14 ? 0.6 : 0);

    if (opacityVal > 0) {
      const marker = L.circleMarker([p.lat, p.lng], {
        radius: zoomActual >= 16 ? 5 : 3.5,
        color: '#ffffff',
        weight: 1,
        fillColor: '#dc2626',
        fillOpacity: opacityVal,
        pane: 'panePuntos'
      });

      marker.bindPopup(`
        <div style="font-family: Inter, sans-serif; padding: 4px;">
          <div class="custom-popup-title">Reporte ${p.id}</div>
          <div class="custom-popup-body">
            <strong>Jurisdicción:</strong> ${MUNICIPALIDAD}<br>
            <strong>Modalidad:</strong> ${MODALIDADES[p.modalidad] || 'Extorsión'}<br>
            <strong>Rango exigido:</strong> ${RANGOS[p.rango] || 'S/ 500 - S/ 1,500'}<br>
            <span style="font-size: 11px; color: #94a3b8;">Ubicación anonimizada por sector</span>
          </div>
        </div>
      `);

      marker.addTo(capaPuntosIndividuales);
    }
  });
}

// 7. Ajustar Comportamiento según Nivel de Zoom
function obtenerRadioHeatmap(zoom) {
  if (zoom <= 13) return 28;
  if (zoom <= 14) return 20;
  if (zoom <= 15) return 14;
  return 10;
}

function actualizarAjustesZoom() {
  if (!datosActuales || !datosActuales.mapa) return;
  const zoomActual = mapa.getZoom();
  const poligonoDistrito = obtenerPoligonoDistrito(MUNICIPALIDAD);

  // Ajustar radio del heatmap dinámicamente
  if (capaHeatmap && typeof capaHeatmap.setOptions === 'function') {
    capaHeatmap.setOptions({
      radius: obtenerRadioHeatmap(zoomActual)
    });
  }

  // Actualizar visibilidad de puntos pequeños
  const modFilter = document.getElementById('filtro-modalidad')?.value;
  let puntos = datosActuales.mapa.puntosDetallados || [];

  if (modFilter && modFilter !== 'todas') {
    puntos = puntos.filter(p => p.modalidad === modFilter);
  }

  renderizarMapaMultiescala(puntos, poligonoDistrito);
}

// 8. Actualizar Tarjetas de Resumen Operativo
function renderizarMetricas(m) {
  if (!m) return;

  const elemRep = document.getElementById('val-reportes-semana');
  if (elemRep) elemRep.textContent = m.reportes_periodo ?? 147;

  const badgeVar = document.getElementById('badge-variacion');
  if (badgeVar) {
    const v = m.variacion_porcentual ?? 12;
    badgeVar.textContent = `${v >= 0 ? '+' : ''}${v}%`;
    badgeVar.className = `badge-porcentaje ${v >= 0 ? 'sube' : 'baja'}`;
  }

  const elemMonto = document.getElementById('val-monto-promedio');
  if (elemMonto) {
    const val = m.monto_promedio ?? 1200;
    elemMonto.textContent = `S/ ${val.toLocaleString('es-PE')}`;
  }

  const elemMin = document.getElementById('val-monto-min');
  const elemMax = document.getElementById('val-monto-max');
  if (elemMin) elemMin.textContent = `S/ ${m.monto_min ?? 50} (Min)`;
  if (elemMax) elemMax.textContent = `S/ ${(m.monto_max ?? 15000).toLocaleString('es-PE')} (Max)`;

  const elemZonaCritica = document.getElementById('val-zona-critica-nombre');
  if (elemZonaCritica) {
    elemZonaCritica.textContent = m.sector_critico_nombre || `Zona Norte (${MUNICIPALIDAD})`;
  }

  const listaLugares = document.getElementById('lista-lugares-criticos');
  if (listaLugares && m.desglose_critico) {
    listaLugares.innerHTML = '';
    m.desglose_critico.forEach((item, idx) => {
      const li = document.createElement('li');
      li.innerHTML = `
        <span class="place-name">${item.lugar}</span>
        <span class="place-badge ${idx === 0 ? 'red' : ''}">${item.casos} casos</span>
      `;
      listaLugares.appendChild(li);
    });
  }
}

// 9. Renderizar Patrones Recurrentes
function renderizarPatrones(patrones) {
  const cont = document.getElementById('patrones-container');
  if (!cont) return;

  cont.innerHTML = '';
  if (!patrones || !patrones.length) {
    cont.innerHTML = `<p style="font-size: 12px; color: #94a3b8;">Sin patrones registrados en ${MUNICIPALIDAD}.</p>`;
    return;
  }

  patrones.slice(0, 3).forEach((p) => {
    const item = document.createElement('div');
    item.className = 'patron-item-mini';
    item.innerHTML = `
      <div class="patron-item-header">
        <span>Número ID: ${p.id_enmascarado}</span>
        <span style="color: #ef4444;">${p.repeticiones} denuncias</span>
      </div>
      <div style="font-size: 11px; color: #64748b; margin-top: 2px;">
        Modalidad: ${MODALIDADES[p.modalidad] || p.modalidad}
      </div>
    `;
    cont.appendChild(item);
  });
}

// 10. Aplicar Filtros Internos sobre el Mapa
function aplicarFiltrosLocal() {
  if (!datosActuales || !datosActuales.mapa) return;

  const mod = document.getElementById('filtro-modalidad')?.value;
  const monto = document.getElementById('filtro-monto')?.value;
  const poligonoDistrito = obtenerPoligonoDistrito(MUNICIPALIDAD);

  let puntos = datosActuales.mapa.puntosDetallados || [];

  if (mod && mod !== 'todas') {
    puntos = puntos.filter(p => p.modalidad === mod);
  }
  if (monto && monto !== 'todos') {
    puntos = puntos.filter(p => p.rango === monto);
  }

  renderizarMapaMultiescala(puntos, poligonoDistrito);
}

// Iniciar al cargar la página
document.addEventListener('DOMContentLoaded', inicializarDashboard);
