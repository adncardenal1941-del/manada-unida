// Une datos.json con la página: conteo, filtros y refresco sin recargar.
import { estadoConteo, etapaVencida, textoDuracion, textoHora } from './horario.js';
import { visibles } from './localidades.js';
import { vistas } from './vistas.js';

const CADA = 120_000;
const filtro = { tribuna: 'todas', porPrecio: false };
let datos = null;
let pintado = '';
let conteo = null; // estado vigente; se recalcula solo cuando cambia

function pintar(nombre) {
  const el = document.querySelector(`[data-vista="${nombre}"]`);
  if (!el) return;
  // Si el foco está dentro, lo devolvemos al mismo enlace después de pintar.
  const activo = el.contains(document.activeElement) ? document.activeElement.dataset.cta : null;
  el.innerHTML = vistas[nombre](datos, Date.now(), filtro);
  if (activo) el.querySelector(`[data-cta="${CSS.escape(activo)}"]`)?.focus({ preventScroll: true });
}

function pintarTodo() {
  const vencida = etapaVencida(datos.etapa.ultimoDia, Date.now());
  const version = `${JSON.stringify(datos)}|${vencida}`;
  if (version === pintado) return;
  if (vencida) filtro.porPrecio = false; // sin precios vigentes no hay qué ordenar
  Object.keys(vistas).forEach(pintar);
  pintado = version;
  conteo = null;
  pintarFiltros();
}

function pintarFiltros() {
  const caja = document.querySelector('.filters');
  if (!caja) return;
  caja.hidden = false;
  caja.querySelectorAll('[data-tribuna]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.tribuna === filtro.tribuna));
  });
  const orden = caja.querySelector('[data-orden]');
  if (!orden) return;
  orden.hidden = etapaVencida(datos.etapa.ultimoDia, Date.now());
  orden.setAttribute('aria-pressed', String(filtro.porPrecio));
}

async function refrescar() {
  if (document.hidden) return;
  try {
    const r = await fetch('datos.json', { cache: 'no-store' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    datos = await r.json();
  } catch (e) {
    console.warn('No se pudo actualizar; se conserva la última cifra.', e);
  }
  if (datos) pintarTodo();
}

function reloj() {
  const el = document.querySelector('[data-proximo]');
  if (!el || !datos || document.hidden) return;
  const ahora = Date.now();
  if (!conteo || conteo.tipo !== 'espera' || ahora >= conteo.t) {
    conteo = estadoConteo(ahora, datos.actualizado, datos.turnos);
  }
  el.hidden = conteo.tipo === 'oculto';
  if (conteo.tipo === 'contando') el.textContent = 'Estamos contando. La cifra nueva sale en unos minuticos.';
  if (conteo.tipo === 'espera') {
    el.textContent = `Próximo conteo en ${textoDuracion(conteo.t - ahora)}, ${conteo.manana ? 'mañana' : 'hoy'} a las ${textoHora(conteo.t)}`;
  }
}

export function iniciarDatos() {
  const latido = async () => { await refrescar(); reloj(); };
  latido();
  setInterval(latido, CADA);
  setInterval(reloj, 1000);
  document.addEventListener('visibilitychange', latido);
}

export function iniciarFiltros() {
  const caja = document.querySelector('.filters');
  if (!caja) return;
  caja.addEventListener('click', (e) => {
    const boton = e.target.closest('button');
    if (!boton || !datos) return;
    if (boton.dataset.tribuna) filtro.tribuna = boton.dataset.tribuna;
    else filtro.porPrecio = !filtro.porPrecio;
    pintar('localidades');
    pintarFiltros();
    const n = visibles(datos.localidades, filtro).length;
    const aviso = document.getElementById('resultado');
    if (aviso) {
      aviso.textContent = `${n} ${n === 1 ? 'localidad' : 'localidades'}${filtro.porPrecio ? ', de menor a mayor precio' : ''}`;
    }
  });
}
