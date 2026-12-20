// Navigation drawer: the menu button opens and closes the panel of links. The Close button, the
// Escape key, a click on the backdrop and a click on a link close it.
export function setup(root = document) {
  // On a page, showModal() opens the menu over the whole page, with the real backdrop and a focus
  // trap. In the Whatsit preview (root is not the document) the menu must stay inside its box, so it
  // opens with show() and the preview draws the backdrop.
  const preview = root !== document;

  for (const box of root.querySelectorAll('.navigation-drawer')) {
    const toggle = box.querySelector('.navigation-drawer__toggle');
    const panel = box.querySelector('.navigation-drawer__panel');
    if (!toggle || !panel) continue;
    const sync = () => toggle.setAttribute('aria-expanded', String(panel.open));
    let returnFocus = true;

    toggle.addEventListener('click', () => {
      if (panel.open) {
        panel.close();
        return;
      }
      if (preview) panel.show();
      else panel.showModal();
      sync();
    });

    // Give the focus back to the menu button, except after a click on a link: then the browser
    // goes to the link.
    panel.addEventListener('close', () => {
      sync();
      if (returnFocus) toggle.focus();
      returnFocus = true;
    });

    panel.querySelector('.navigation-drawer__close')?.addEventListener('click', () => panel.close());

    for (const link of panel.querySelectorAll('.navigation-drawer__link')) {
      link.addEventListener('click', (event) => {
        // The preview must not leave the Whatsit page, so it only marks the link as the current page.
        if (preview) {
          event.preventDefault();
          for (const other of panel.querySelectorAll('[aria-current]')) other.removeAttribute('aria-current');
          link.setAttribute('aria-current', 'page');
        }
        returnFocus = preview;
        panel.close();
      });
    }

    // A dialog that is not modal does not close with the Escape key by itself.
    panel.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || panel.matches(':modal')) return;
      event.preventDefault();
      panel.close();
    });

    // A click on the backdrop is a click on the <dialog> element, outside its box.
    panel.addEventListener('click', (event) => {
      if (event.target !== panel) return;
      const r = panel.getBoundingClientRect();
      const inside = event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom;
      if (!inside) panel.close();
    });
    // In the preview, the backdrop is drawn on the box around the menu.
    box.addEventListener('click', (event) => {
      if (event.target === box && panel.open) panel.close();
    });

    // The preview shows the menu open at the start. It does not move the focus, because the
    // example is drawn again after each change to a setting, and it skips the opening animation.
    if (preview) {
      panel.setAttribute('open', '');
      sync();
      for (const animation of panel.getAnimations?.() ?? []) animation.finish();
    }
  }
}
