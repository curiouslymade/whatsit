// The faint drawings behind the page move at a fifth of the scroll speed, so they seem further away.
// The drawings repeat every 430px, so the layer moves only inside one repeat and never runs out.
// With "reduce motion" set on the device, the drawings stay still.
const TILE = 430;

export function initBackdrop(doc = document, win = window) {
  const layer = doc.querySelector('[data-parallax]');
  if (!layer || win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  let waiting = false;
  const move = () => {
    waiting = false;
    const offset = (win.scrollY * 0.2) % TILE;
    layer.style.transform = `translate3d(0, ${-offset}px, 0)`;
  };
  win.addEventListener('scroll', () => {
    if (waiting) return;
    waiting = true;
    win.requestAnimationFrame(move);
  }, { passive: true });
  move();
}
