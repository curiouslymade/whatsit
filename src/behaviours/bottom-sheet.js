// Bottom sheet: open the sheet from its button, close it with the Close button, an action, the
// Escape key, a click on the backdrop or a drag of the handle, and give the focus back to the button.
export function setup(root = document) {
  // On a page, showModal() opens the sheet over the whole page, with the real backdrop, a focus trap
  // and the Escape key. In the Whatsit preview (root is not the document) the sheet must stay inside
  // its box, so it opens with show() and the preview draws the backdrop.
  const preview = root !== document;

  for (const box of root.querySelectorAll('.bottom-sheet')) {
    const trigger = box.querySelector('.bottom-sheet__trigger');
    const panel = box.querySelector('.bottom-sheet__panel');
    if (!trigger || !panel) continue;

    trigger.addEventListener('click', () => {
      if (panel.open) return;
      if (preview) panel.show();
      else panel.showModal();
    });

    // Give the focus back to the button that opened the sheet.
    panel.addEventListener('close', () => trigger.focus());

    panel.querySelector('.bottom-sheet__close')?.addEventListener('click', () => panel.close());
    // Each action does its work (add it here) and closes the sheet.
    for (const action of panel.querySelectorAll('.bottom-sheet__action')) {
      action.addEventListener('click', () => panel.close(action.textContent));
    }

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
      // In the preview, the backdrop is drawn on the box around the sheet.
      box.addEventListener('click', (event) => {
        if (event.target === box && panel.open) panel.close();
      });
    }

    // Drag the handle down to close the sheet. The sheet follows the pointer. A drag of more than
    // 80px closes it. A shorter drag puts it back.
    const handle = panel.querySelector('.bottom-sheet__handle');
    let startY = null;
    const reset = () => {
      startY = null;
      panel.style.transform = '';
    };
    handle?.addEventListener('pointerdown', (event) => {
      startY = event.clientY;
      handle.setPointerCapture(event.pointerId);
    });
    handle?.addEventListener('pointermove', (event) => {
      if (startY === null) return;
      panel.style.transform = `translateY(${Math.max(0, event.clientY - startY)}px)`;
    });
    handle?.addEventListener('pointerup', (event) => {
      if (startY === null) return;
      const distance = event.clientY - startY;
      reset();
      if (distance > 80) panel.close();
    });
    handle?.addEventListener('pointercancel', reset);

    // The preview shows the sheet open at the start. It does not move the focus, because the
    // example is drawn again after each change to a setting, and it skips the opening animation.
    if (preview) {
      panel.setAttribute('open', '');
      for (const animation of panel.getAnimations?.() ?? []) animation.finish();
    }
  }
}
