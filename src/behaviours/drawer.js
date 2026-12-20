// Drawer: open and close the panel from its button, close it with the Close button, the Escape key
// and (when it is modal) a click on the backdrop, and give the focus back to the button.
export function setup(root = document) {
  // On a page, a modal drawer opens with showModal(): over the whole page, with the real backdrop
  // and a focus trap. In the Whatsit preview (root is not the document) the drawer must stay inside
  // its box, so it always opens with show() and the preview draws the backdrop.
  const preview = root !== document;

  for (const box of root.querySelectorAll('.drawer')) {
    const trigger = box.querySelector('.drawer__trigger');
    const panel = box.querySelector('.drawer__panel');
    if (!trigger || !panel) continue;
    const modal = panel.hasAttribute('data-modal');
    const sync = () => trigger.setAttribute('aria-expanded', String(panel.open));

    // The button opens the drawer. When the drawer is not modal, the page stays usable, so the same
    // button closes it again.
    trigger.addEventListener('click', () => {
      if (panel.open) {
        panel.close();
        return;
      }
      if (modal && !preview) panel.showModal();
      else panel.show();
      sync();
    });

    // Give the focus back to the button that opened the drawer.
    panel.addEventListener('close', () => {
      sync();
      trigger.focus();
    });

    panel.querySelector('.drawer__close')?.addEventListener('click', () => panel.close());

    // A dialog that is not modal does not close with the Escape key by itself.
    panel.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || panel.matches(':modal')) return;
      event.preventDefault();
      panel.close();
    });

    if (panel.hasAttribute('data-backdrop-close')) {
      // A click on the backdrop is a click on the <dialog> element, outside its box.
      panel.addEventListener('click', (event) => {
        if (event.target !== panel) return;
        const r = panel.getBoundingClientRect();
        const inside = event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom;
        if (!inside) panel.close();
      });
      // In the preview, the backdrop is drawn on the box around the drawer.
      box.addEventListener('click', (event) => {
        if (event.target === box && panel.open) panel.close();
      });
    }

    // The preview shows the drawer open at the start. It does not move the focus, because the
    // example is drawn again after each change to a setting, and it skips the opening animation.
    if (preview) {
      panel.setAttribute('open', '');
      sync();
      for (const animation of panel.getAnimations?.() ?? []) animation.finish();
    }
  }
}
