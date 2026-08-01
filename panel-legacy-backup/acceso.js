/* Pantalla de acceso. Guarda la municipalidad elegida y pasa al panel. */

const CREDENCIAL_DEMO = 'codisec2026';

const select = document.getElementById('municipalidad');

distritosOrdenados().forEach((distrito) => {
  const opcion = document.createElement('option');
  opcion.value = distrito;
  opcion.textContent = `Municipalidad de ${distrito}`;
  select.appendChild(opcion);
});

// Si ya se entro antes en esta pestaña, se recuerda la eleccion.
select.value = sessionStorage.getItem(SESION) || 'San Juan de Lurigancho';

document.getElementById('form-acceso').addEventListener('submit', (evento) => {
  evento.preventDefault();

  const error = document.getElementById('error-acceso');
  const clave = document.getElementById('clave');

  if (clave.value !== CREDENCIAL_DEMO) {
    error.textContent =
      'La credencial no es correcta. Para esta demostración, usa codisec2026.';
    error.hidden = false;
    clave.focus();
    clave.select();
    return;
  }

  error.hidden = true;
  sessionStorage.setItem(SESION, select.value);
  window.location.href = 'panel.html';
});
