// Convierte datos.json en HTML. Lo usan el navegador y scripts/generar.mjs,
// así la página y su respaldo sin JavaScript dicen siempre lo mismo.
import { etapaVencida, textoDia, textoFechaHora } from './horario.js';
import { TRIBUNAS, estadoDe, visibles } from './localidades.js';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ESCAPES[c]);
export const miles = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const pesos = (n) => `$${miles(n)}`;

function conteo({ abonados, aproximado, meta, actualizado }) {
  const parte = Math.min(100, (abonados / meta) * 100);
  const falta = Math.max(0, meta - abonados);
  return `<p class="score-meta">Meta de la hinchada: ${miles(meta)} abonados</p>${aproximado ? '\n<p class="score-aprox">Aproximadamente</p>' : ''}
<p class="score-total">${miles(abonados)}</p>
<p>abonados · ${abonados < meta ? Math.min(99, Math.round((abonados / meta) * 100)) : 100}% de la meta</p>
<div class="goal"><i style="width:${parte.toFixed(2)}%"></i></div>
<p class="goal-legend"><span>${falta ? `Faltan ${miles(falta)}` : '¡Meta cumplida!'}</span><span>Actualizado: ${textoFechaHora(Date.parse(actualizado))}</span></p>`;
}

function oferta({ etapa, localidades }, ahora) {
  if (etapaVencida(etapa.ultimoDia, ahora)) {
    return `<strong>Abónate para el 2027-I</strong>
<span>La ${esc(etapa.nombre)} terminó el ${textoDia(etapa.ultimoDia)}. Mira el precio vigente en TuBoleta.</span>`;
  }
  const libres = localidades.filter((l) => l.libres > 0).map((l) => l.precio);
  return `<strong>${libres.length ? `Desde ${pesos(Math.min(...libres))}` : 'Localidades agotadas'}</strong>
<span>Precios de ${esc(etapa.nombre)} hasta el ${textoDia(etapa.ultimoDia)}</span>`;
}

function barra({ abonados, aproximado, meta, etapa }, ahora) {
  const nota = etapaVencida(etapa.ultimoDia, ahora)
    ? 'Compra solo en TuBoleta'
    : `${esc(etapa.nombre)}: hasta el ${textoDia(etapa.ultimoDia)}`;
  return `<span>${aproximado ? 'Aprox. ' : ''}${miles(abonados)} de ${miles(meta)} abonados</span><small>${nota}</small>`;
}

function precios({ etapa }, ahora) {
  if (etapa.descripcion && !etapaVencida(etapa.ultimoDia, ahora)) return esc(etapa.descripcion);
  return etapaVencida(etapa.ultimoDia, ahora)
    ? `Los precios de la ${esc(etapa.nombre)} terminaron el ${textoDia(etapa.ultimoDia)}. El precio vigente está en TuBoleta.`
    : `Precios para abonados nuevos en TuBoleta. Los precios especiales de la ${esc(etapa.nombre)} van hasta el ${textoDia(etapa.ultimoDia)}.`;
}

function cadaHora(t) { return t.length > 3 && t.every((h, i) => i === 0 || h === t[i - 1] + 1); }
function hora12(h) { return `${h % 12 || 12}:00 ${h < 12 ? 'a. m.' : 'p. m.'}`; }

function explicacion({ oficial, turnos, comoContamos }) {
  const horas = turnos.map((h) => `${h}:00`);
  const texto = comoContamos
    ? esc(comoContamos)
    : `Partimos de la última cifra oficial de Santa Fe (${miles(oficial.abonados)}, del ${textoDia(oficial.fecha)}) y le sumamos las sillas que se van vendiendo en el mapa de TuBoleta. Para las horas en que no pudimos revisar el mapa, sumamos un estimado según el ritmo de ventas. Por eso el número es aproximado. Cuando Santa Fe publica su cifra oficial, la ponemos tal cual. La meta la fijó el presidente Eduardo Méndez.`;
  return `<p>${texto}</p>
<p>${cadaHora(turnos) ? `Hoy contamos cada hora, de ${hora12(turnos[0])} a ${hora12(turnos.at(-1))}, hora de Bogotá.` : `Contamos todos los días a las ${horas.slice(0, -1).join(', ')} y ${horas.at(-1)}, hora de Bogotá.`} A veces tardamos unos minuticos en subir la cifra. ¡Gracias por la paciencia!</p>`;
}

function fila(l, enlace, conPrecio) {
  const estado = estadoDe(l);
  const etiqueta = { agotado: 'Agotado', ultimas: 'Últimas sillas', disponible: '' }[estado];
  const accion = estado === 'agotado' ? 'Ver mapa' : 'Abonarme';
  return `<li class="loc ${estado}">
<div class="loc-nombre">${esc(l.nombre)}${etiqueta ? ` <span class="tag">${etiqueta}</span>` : ''}</div>
<div class="loc-precio">${conPrecio ? pesos(l.precio) : 'Precio en TuBoleta'}</div>
<div class="loc-libres">${l.libres ? `Quedan <b>${miles(l.libres)}</b>` : 'Sin sillas'}</div>
<div class="loc-ocupacion"><div class="loc-barra"><i style="width:${l.lleno}%"></i></div>${l.lleno}% lleno</div>
<a class="loc-boton" data-cta="${esc(l.id)}" href="${esc(enlace)}" aria-label="${accion}: ${esc(l.nombre)}, en TuBoleta">${accion}</a>
</li>`;
}

function localidades(datos, ahora, filtro = {}) {
  const conPrecio = !etapaVencida(datos.etapa.ultimoDia, ahora);
  const lista = visibles(datos.localidades, filtro);
  const filas = (ls) => `<ul class="locs">${ls.map((l) => fila(l, datos.enlace, conPrecio)).join('')}</ul>`;
  if (filtro.porPrecio) return `<h3>De menor a mayor precio</h3>${filas(lista)}`;
  return Object.entries(TRIBUNAS).map(([id, nombre]) => {
    const grupo = lista.filter((l) => l.tribuna === id);
    if (!grupo.length) return '';
    const libres = grupo.reduce((n, l) => n + l.libres, 0);
    return `<h3>${nombre} <small>${miles(libres)} sillas libres</small></h3>${filas(grupo)}`;
  }).join('');
}

function revisado({ mapaRevisado }) {
  return `Disponibilidad según el mapa de TuBoleta (revisado: ${textoFechaHora(Date.parse(mapaRevisado))}). La tribuna Norte no está habilitada.`;
}

// Cada nombre coincide con el atributo data-vista de index.html.
export const vistas = { conteo, oferta, barra, precios, explicacion, localidades, revisado };
