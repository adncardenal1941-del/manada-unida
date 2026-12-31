// Estadísticas privadas (GoatCounter, sin scripts de terceros).
// Solo cuentan en el sitio publicado, no en copias ni en local.
const SITIO = 'adncardenal1941-del.github.io';
const BASE = 'https://manadaunida.goatcounter.com/count';

function enviar(params) {
  const q = new URLSearchParams({ ...params, rnd: Math.random().toString(36).slice(2) });
  const url = `${BASE}?${q}`;
  // sendBeacon sobrevive al cambio de página; la imagen queda de respaldo.
  if (navigator.sendBeacon?.(url)) return;
  new Image().src = url;
}

export function eventoDeClic(e) {
  if (e.type === 'auxclick' && e.button !== 1) return null;
  const cta = e.target.closest?.('a[data-cta]')?.dataset.cta;
  return cta ? { p: `clic-abonarme-${cta}`, t: 'Clic en Abonarme', e: 'true' } : null;
}

export function iniciarEstadisticas() {
  if (location.hostname !== SITIO) return;
  enviar({
    p: location.pathname, t: document.title, r: document.referrer,
    s: [screen.width, screen.height, window.devicePixelRatio || 1].join(','),
  });
  const registrar = (e) => {
    const evento = eventoDeClic(e);
    if (evento) enviar(evento);
  };
  document.addEventListener('click', registrar, true);
  document.addEventListener('auxclick', registrar, true);
}
