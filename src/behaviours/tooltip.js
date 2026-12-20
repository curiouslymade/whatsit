// Tooltip: it opens on hover (after a short wait) and at once on keyboard focus. It stays open while
// the pointer is over the button or the tooltip, and Escape closes it without moving the focus.
export function setup(root = document) {
  for (const tooltip of root.querySelectorAll('.tooltip')) {
    const trigger = tooltip.querySelector('.tooltip__trigger');
    const tip = tooltip.querySelector('.tooltip__tip');
    if (!trigger || !tip) continue;
    const delay = Number(tooltip.dataset.delay) || 0;
    let openTimer = 0;
    let closeTimer = 0;
    let hovered = false;
    let focused = false;

    const open = () => {
      clearTimeout(closeTimer);
      tip.hidden = false;
    };
    const close = () => {
      clearTimeout(openTimer);
      clearTimeout(closeTimer);
      tip.hidden = true;
    };

    tooltip.addEventListener('mouseenter', () => {
      hovered = true;
      clearTimeout(closeTimer);
      if (tip.hidden) openTimer = setTimeout(open, delay);
    });
    tooltip.addEventListener('mouseleave', () => {
      hovered = false;
      clearTimeout(openTimer);
      // A short wait lets the pointer cross the gap between the button and the tooltip.
      if (!focused) closeTimer = setTimeout(close, 150);
    });
    trigger.addEventListener('focus', () => { focused = true; open(); });
    trigger.addEventListener('blur', () => { focused = false; if (!hovered) close(); });

    // Escape closes the tooltip, also when the focus is somewhere else (for example, on hover only).
    const doc = tooltip.ownerDocument;
    const onKey = (event) => {
      if (!tooltip.isConnected) { doc.removeEventListener('keydown', onKey, true); return; }
      if (event.key === 'Escape' && !tip.hidden) {
        close();
        event.preventDefault(); // Escape closed the tooltip, so it does nothing else
      }
    };
    doc.addEventListener('keydown', onKey, true);
  }
}
