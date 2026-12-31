import { iniciarDatos, iniciarFiltros } from './pagina.js';
import { iniciarEstadisticas } from './estadisticas.js';
import { iniciarPortada } from './portada.js';
import { iniciarVideos } from './videos.js';

// Cada parte arranca por separado: si una falla, las demás siguen.
function iniciar(nombre, fn) {
  try {
    fn();
  } catch (e) {
    console.error(`Falló ${nombre}`, e);
  }
}

// El menú móvil es un popover nativo; solo hay que cerrarlo al elegir sección.
function iniciarMenu() {
  const menu = document.getElementById('menu');
  menu?.addEventListener('click', (e) => {
    if (e.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover();
  });
}

// La barra de abajo repite el conteo y el botón de la portada: solo aparece
// cuando ese botón no está a la vista.
function iniciarBarra() {
  const barra = document.querySelector('.mbar');
  const boton = document.querySelector('.hero .cta');
  if (!barra || !boton) return;
  new IntersectionObserver((entradas) => {
    barra.toggleAttribute('data-oculta', entradas.at(-1).isIntersecting);
  }).observe(boton);
}

iniciar('datos', iniciarDatos);
iniciar('filtros', iniciarFiltros);
iniciar('menú', iniciarMenu);
iniciar('barra', iniciarBarra);
iniciar('portada', iniciarPortada);
iniciar('videos', iniciarVideos);
iniciar('estadísticas', iniciarEstadisticas);
