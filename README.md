# Manada Unida

Sitio de hinchas para los abonos 2027-I de Independiente Santa Fe. El abono solo se compra en TuBoleta.

## Publicar un conteo

1. Edita `datos.json`. Es el único lugar donde se escriben cifras.
2. Ejecuta `npm run generar`. Revisa los datos y los copia a `index.html`, para quien entre sin JavaScript. Si algo está mal escrito, avisa y no cambia nada.
3. Haz commit de `datos.json` y de `index.html`, y súbelos.

Las páginas abiertas piden `datos.json` cada dos minutos y muestran la cifra nueva sin recargar.

| Campo | Qué es |
| --- | --- |
| `actualizado` | Hora del conteo, en Bogotá: `2026-12-30T20:43:00-05:00` |
| `abonados`, `meta` | Enteros sin puntos. El faltante y el porcentaje se calculan solos |
| `aproximado` | `true` muestra «Aproximadamente»; `false`, solo con la cifra oficial de Santa Fe |
| `oficial` | Última cifra oficial del club y su fecha |
| `turnos` | Horas de conteo del día, de 0 a 23 |
| `etapa` | Etapa de precios y su último día. Al terminar ese día, el sitio deja de mostrar precios |
| `mapaRevisado` | Hora en que se revisó el mapa de TuBoleta. Cámbiala solo si actualizaste `localidades` |
| `localidades` | Precio, sillas libres y porcentaje de ocupación. Con `libres: 0` sale «Agotado»; desde 90 % lleno, «Últimas sillas» |

Cuando empiece otra etapa, cambia `etapa` y los precios a la vez.

No edites a mano el contenido entre las marcas `<!--DATOS:…-->` de `index.html`: `npm run generar` lo reemplaza.

## Ver el sitio en local

```bash
python3 -m http.server 8000
```

Abre `http://localhost:8000`. Hace falta un servidor: abrir el archivo directamente no carga los módulos.

## Código

- `js/horario.js`: turnos y fechas en hora de Bogotá.
- `js/localidades.js`: filtro, orden y estado de cada localidad.
- `js/vistas.js`: convierte los datos en HTML, para el navegador y para el generador.
- `js/pagina.js`: refresco, cuenta regresiva y filtros.
- `js/portada.js`: video de la portada. `video/` tiene las versiones para la web, sin sonido ni ubicación. El original (`.MOV`) se queda en la raíz y Git lo ignora.
- `js/videos.js` y `js/estadisticas.js`: reproductor bajo demanda y GoatCounter.
- `scripts/`: validación de datos y generador. Requieren Node 22 o superior, sin dependencias.
