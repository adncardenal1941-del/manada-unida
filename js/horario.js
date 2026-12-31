// Fechas y horas en hora de Bogotá. Funciones puras: no tocan la página.
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
  'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MINUTO = 60_000;
const ADELANTO = 30 * MINUTO; // un conteo publicado un poco antes cubre el turno
const DEMORA = 60 * MINUTO;   // tiempo durante el que decimos «Estamos contando»

const formato = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

const dos = (n) => String(n).padStart(2, '0');

export function bogota(ms) {
  const partes = {};
  for (const { type, value } of formato.formatToParts(new Date(ms))) {
    if (type !== 'literal') partes[type] = Number(value);
  }
  return partes;
}

// Bogotá está siempre en UTC-5. Admite días fuera del mes (32 → día 1).
const instante = (anio, mes, dia, hora) => Date.UTC(anio, mes - 1, dia, hora + 5);

export function siguiente(ahora, turnos) {
  const { year, month, day } = bogota(ahora);
  for (const hora of turnos) {
    const t = instante(year, month, day, hora);
    if (t > ahora) return { t, manana: false };
  }
  return { t: instante(year, month, day + 1, turnos[0]), manana: true };
}

// Qué decir del próximo conteo:
//   espera   → cuenta regresiva normal
//   contando → pasó la hora hace poco y todavía no hay cifra nueva
//   oculto   → se perdió más de un turno: mejor no prometer nada
export function estadoConteo(ahora, actualizado, turnos) {
  let perdidos = 0;
  let ultimo = Date.parse(actualizado) + ADELANTO;
  while (perdidos < 2) {
    const { t } = siguiente(ultimo, turnos);
    if (t > ahora) break;
    ultimo = t;
    perdidos += 1;
  }
  if (perdidos === 2) return { tipo: 'oculto' };
  if (perdidos === 1 && ahora - ultimo < DEMORA) return { tipo: 'contando' };
  return { tipo: 'espera', ...siguiente(ahora, turnos) };
}

export function etapaVencida(ultimoDia, ahora) {
  const [anio, mes, dia] = ultimoDia.split('-').map(Number);
  return ahora >= instante(anio, mes, dia + 1, 0);
}

export function textoHora(ms) {
  const { hour, minute } = bogota(ms);
  return `${hour % 12 || 12}:${dos(minute)} ${hour >= 12 ? 'p. m.' : 'a. m.'}`;
}

export function textoFechaHora(ms) {
  const { day, month } = bogota(ms);
  return `${day} ${MESES[month - 1].slice(0, 3)}, ${textoHora(ms)}`;
}

export function textoDia(fecha) {
  const [, mes, dia] = fecha.split('-').map(Number);
  return `${dia} de ${MESES[mes - 1]}`;
}

export function textoDuracion(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(dos).join(':');
}
