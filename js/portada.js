// Video de la portada: sin sonido, en bucle y solo mientras se ve en pantalla.
// No arranca solo si la persona pidió menos movimiento o ahorro de datos.
export function iniciarPortada() {
  const video = document.querySelector('[data-portada]');
  const boton = document.querySelector('[data-portada-boton]');
  if (!video || !boton) return;

  let quiere = !matchMedia('(prefers-reduced-motion: reduce)').matches
    && !navigator.connection?.saveData;
  let visible = false;

  function aplicar() {
    boton.textContent = quiere ? 'Pausar video' : 'Reproducir video';
    boton.title = boton.textContent;
    boton.dataset.estado = quiere ? 'en-marcha' : 'pausado'; // el CSS lo muestra como icono
    if (!quiere || !visible) { video.pause(); return; }
    // El navegador puede impedirlo, por ejemplo con poca batería.
    video.play().catch((e) => {
      if (e.name !== 'NotAllowedError') return;
      quiere = false;
      aplicar();
    });
  }

  // Si la ventana pasa de angosta a ancha (o al revés), carga la versión que corresponde.
  matchMedia('(max-width: 600px)').addEventListener('change', () => { video.load(); aplicar(); });
  boton.addEventListener('click', () => { quiere = !quiere; aplicar(); });
  new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting;
    aplicar();
  }).observe(video);
  boton.hidden = false;
}
