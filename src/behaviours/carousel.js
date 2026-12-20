// Carousel: Previous and Next buttons, dots, and an optional slide show that moves by itself.
// It follows the WAI-ARIA Authoring Practices carousel pattern.
// signal: the Whatsit preview uses it to stop the timer. A page does not need it.
export function setup(root = document, signal) {
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  for (const carousel of root.querySelectorAll('.carousel')) {
    const slides = [...carousel.querySelectorAll('.carousel__slide')];
    const live = carousel.querySelector('.carousel__slides');
    const prev = carousel.querySelector('.carousel__prev');
    const next = carousel.querySelector('.carousel__next');
    const dots = [...carousel.querySelectorAll('.carousel__dot')];
    const pause = carousel.querySelector('.carousel__pause');
    const loop = carousel.dataset.loop === 'true';
    const delay = Number(carousel.dataset.delay || 0) * 1000;
    if (!slides.length) continue;

    let index = 0;
    let playing = Boolean(pause && delay) && !reduceMotion; // the slide show is on
    let hovered = false; // the pointer is over the carousel
    let focused = false; // keyboard focus is in the carousel, but not on the Stop button
    let timer = 0;

    function show(target) {
      const count = slides.length;
      index = loop ? (target + count) % count : Math.max(0, Math.min(count - 1, target));
      slides.forEach((slide, n) => { slide.hidden = n !== index; });
      dots.forEach((dot, n) => {
        if (n === index) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      if (!loop) {
        prev?.setAttribute('aria-disabled', String(index === 0));
        next?.setAttribute('aria-disabled', String(index === count - 1));
      }
    }

    // Start or stop the timer. While the slides move by themselves, screen readers do not announce them.
    function update() {
      clearInterval(timer);
      const running = playing && !hovered && !focused;
      if (running) timer = setInterval(() => show((index + 1) % slides.length), delay);
      live?.setAttribute('aria-live', running ? 'off' : 'polite');
      if (pause) {
        pause.setAttribute('aria-label', playing ? 'Stop the slide show' : 'Start the slide show');
        pause.querySelector('.carousel__pause-icon').style.display = playing ? 'block' : 'none';
        pause.querySelector('.carousel__play-icon').style.display = playing ? 'none' : 'block';
      }
    }

    prev?.addEventListener('click', () => {
      if (prev.getAttribute('aria-disabled') !== 'true') show(index - 1);
    });
    next?.addEventListener('click', () => {
      if (next.getAttribute('aria-disabled') !== 'true') show(index + 1);
    });
    dots.forEach((dot, n) => dot.addEventListener('click', () => show(n)));

    if (pause) {
      pause.addEventListener('click', () => {
        playing = !playing;
        update();
      });
      carousel.addEventListener('mouseenter', () => { hovered = true; update(); });
      carousel.addEventListener('mouseleave', () => { hovered = false; update(); });
      carousel.addEventListener('focusin', (event) => { focused = event.target !== pause; update(); });
      carousel.addEventListener('focusout', (event) => {
        if (!carousel.contains(event.relatedTarget)) {
          focused = false;
          update();
        }
      });
    }

    show(0);
    update();
    signal?.addEventListener('abort', () => clearInterval(timer));
  }
}
