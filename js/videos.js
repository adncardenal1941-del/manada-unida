// El reproductor de YouTube se crea al pulsar la portada. Sin JavaScript, o al
// abrir en otra pestaña, la portada sigue siendo un enlace normal al video.
// Win Sports no permite reproducir fuera de YouTube: su portada no lleva
// data-video y queda como enlace.
export function iniciarVideos() {
  document.querySelectorAll('a[data-video]').forEach((portada) => {
    portada.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${portada.dataset.video}?autoplay=1`;
      f.title = portada.dataset.titulo;
      f.className = 'poster';
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.allowFullscreen = true;
      portada.replaceWith(f);
      f.focus();
    });
  });
}
