# Instrucciones para agentes de IA

Sitio estático de hinchas para los abonos de Independiente Santa Fe. Se publica en GitHub Pages, sin compilación ni dependencias.

## Actualizar el conteo

Las cifras se escriben **solo en `datos.json`**. No las cambies en `index.html`: el sitio lee `datos.json` y volvería a mostrar la cifra anterior.

1. En `datos.json`, cambia `abonados` (entero, sin puntos) y `actualizado` (hora de Bogotá, por ejemplo `2026-12-30T22:57:00-05:00`). Pon `aproximado` en `false` solo si es la cifra oficial de Santa Fe.
2. Solo si también hay datos nuevos del mapa de TuBoleta, cambia `localidades` y `mapaRevisado`.
3. Ejecuta `npm run generar` (Node 22 o superior; no hay nada que instalar). Si avisa de un error, corrige `datos.json` y repite.
4. Sube `datos.json` e `index.html` en el mismo commit.

El faltante, el porcentaje, la barra, «Últimas sillas» y «Agotado» se calculan solos. No inventes cifras: si falta un dato, pregunta.

## Reglas

- No edites lo que está entre `<!--DATOS:…-->` y `<!--/DATOS:…-->` en `index.html`; el generador lo reemplaza. Para cambiar ese HTML, edita `js/vistas.js` y ejecuta `npm run generar`.
- No subas el video original (`.MOV`): contiene la ubicación donde se grabó.
- Antes de terminar, `npm run revisar` debe decir que `index.html` está al día.

El significado de cada campo y la guía del código están en `README.md`.
