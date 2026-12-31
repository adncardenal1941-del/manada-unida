// Revisa datos.json y devuelve la lista de errores (vacía si todo está bien).
import { TRIBUNAS } from '../js/localidades.js';

const entero = (n) => Number.isInteger(n) && n >= 0;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const MOMENTO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}-05:00$/;
const fechaReal = (s) => FECHA.test(s) && !Number.isNaN(Date.parse(s))
  && new Date(s).toISOString().startsWith(s);
const momentoReal = (s) => MOMENTO.test(s) && fechaReal(s.slice(0, 10)) && !Number.isNaN(Date.parse(s));

export function validar(d) {
  const errores = [];
  const exige = (ok, texto) => { if (!ok) errores.push(texto); };

  exige(momentoReal(d.actualizado), 'actualizado: usa el formato 2026-12-30T20:43:00-05:00');
  exige(momentoReal(d.mapaRevisado), 'mapaRevisado: usa el formato 2026-12-30T20:43:00-05:00');
  exige(entero(d.abonados), 'abonados: debe ser un entero, sin puntos');
  exige(typeof d.aproximado === 'boolean', 'aproximado: usa true o false');
  exige(entero(d.meta) && d.meta > 0, 'meta: debe ser un entero mayor que cero');
  exige(entero(d.oficial?.abonados), 'oficial.abonados: debe ser un entero');
  exige(fechaReal(d.oficial?.fecha), 'oficial.fecha: usa el formato 2026-12-30');
  exige(Boolean(d.etapa?.nombre), 'etapa.nombre: falta');
  exige(fechaReal(d.etapa?.ultimoDia), 'etapa.ultimoDia: usa el formato 2026-12-31');
  exige(/^https:\/\/santafe\.checkout\.tuboleta\.com\//.test(d.enlace), 'enlace: debe ser de santafe.checkout.tuboleta.com');
  exige(Array.isArray(d.turnos) && d.turnos.length > 0
    && d.turnos.every((h, i, a) => entero(h) && h < 24 && (i === 0 || h > a[i - 1])),
  'turnos: horas enteras de 0 a 23, de menor a mayor');

  const lista = Array.isArray(d.localidades) ? d.localidades : [];
  exige(lista.length > 0, 'localidades: la lista está vacía');
  exige(new Set(lista.map((l) => l.id)).size === lista.length, 'localidades: hay un id repetido');
  for (const l of lista) {
    const de = `localidad ${l.id}`;
    exige(/^[a-z0-9-]+$/.test(l.id ?? ''), `${de}: el id solo admite minúsculas, números y guiones`);
    exige(Object.hasOwn(TRIBUNAS, l.tribuna), `${de}: tribuna desconocida`);
    exige(Boolean(l.nombre), `${de}: falta el nombre`);
    exige(entero(l.precio) && l.precio > 0, `${de}: precio debe ser un entero, sin puntos`);
    exige(entero(l.libres), `${de}: libres debe ser un entero`);
    exige(entero(l.lleno) && l.lleno <= 100, `${de}: lleno va de 0 a 100`);
    exige(l.libres !== 0 || l.lleno === 100, `${de}: sin sillas libres, lleno debe ser 100`);
  }
  return errores;
}
