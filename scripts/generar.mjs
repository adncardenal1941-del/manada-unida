// Copia datos.json dentro de index.html, para que la página muestre la última
// cifra aunque no haya JavaScript.
//   node scripts/generar.mjs             escribe index.html
//   node scripts/generar.mjs --revisar   solo comprueba que esté al día
import { readFileSync, writeFileSync } from 'node:fs';
import { vistas } from '../js/vistas.js';
import { validar } from './validar.mjs';

const raiz = new URL('../', import.meta.url);
const pagina = new URL('index.html', raiz);

function salir(texto) {
  console.error(texto);
  process.exit(1);
}

const datos = JSON.parse(readFileSync(new URL('datos.json', raiz), 'utf8'));
const errores = validar(datos);
if (errores.length) salir(`datos.json tiene errores:\n- ${errores.join('\n- ')}`);

const actual = readFileSync(pagina, 'utf8');
let html = actual;
for (const [nombre, vista] of Object.entries(vistas)) {
  const marca = new RegExp(`(<!--DATOS:${nombre}-->)[^]*?(<!--/DATOS:${nombre}-->)`);
  if (!marca.test(html)) salir(`Falta la marca DATOS:${nombre} en index.html`);
  // La hora de referencia es la del conteo: el mismo dato da siempre el mismo HTML.
  const contenido = vista(datos, Date.parse(datos.actualizado));
  html = html.replace(marca, (_, abre, cierra) => abre + contenido + cierra);
}

const ajenos = [...html.matchAll(/href="([^"]*tuboleta[^"]*)"/g)].filter((m) => m[1] !== datos.enlace);
if (ajenos.length) salir(`Hay enlaces de TuBoleta distintos al de datos.json: ${ajenos[0][1]}`);

if (process.argv.includes('--revisar')) {
  if (html !== actual) salir('index.html no está al día. Ejecuta: npm run generar');
  console.log('datos.json es válido e index.html está al día.');
} else {
  writeFileSync(pagina, html);
  console.log(`index.html actualizado: ${datos.abonados} abonados.`);
}
