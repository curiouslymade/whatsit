// Modal dialog: open the dialog from its button, close it, and give the focus back to the button.
// The buttons in the dialog are in a <form method="dialog">, so they close it without JavaScript.
export function setup(root = document) {
  // On a page, showModal() opens the dialog over the whole page, with the real backdrop, a focus trap
  // and the Escape key. In the Whatsit preview (root is not the document) the dialog must stay inside
  // its box, so it opens with show() and the preview draws the backdrop.
  const preview = root !== document;

  for (const box of root.querySelectorAll('.modal-dialog')) {
    const trigger = box.querySelector('.modal-dialog__trigger');
    const dialog = box.querySelector('.modal-dialog__window');
    if (!trigger || !dialog) continue;

    trigger.addEventListener('click', () => {
      if (dialog.open) return;
      if (preview) dialog.show();
      else dialog.showModal();
    });

    // Give the focus back to the button that opened the dialog.
    dialog.addEventListener('close', () => trigger.focus());

    // A dialog that is not modal does not close with the Escape key by itself.
    dialog.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || dialog.matches(':modal')) return;
      event.preventDefault();
      dialog.close();
    });

    if (dialog.hasAttribute('data-backdrop-close')) {
      // A click on the backdrop is a click on the <dialog> element, outside its box.
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const r = dialog.getBoundingClientRect();
        const inside = event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom;
        if (!inside) dialog.close();
      });
      // In the preview, the backdrop is drawn on the box around the dialog.
      box.addEventListener('click', (event) => {
        if (event.target === box && dialog.open) dialog.close();
      });
    }

    // The preview shows the dialog open at the start. It does not move the focus, because the
    // example is drawn again after each change to a setting, and it skips the opening animation.
    if (preview) {
      dialog.setAttribute('open', '');
      for (const animation of dialog.getAnimations?.() ?? []) animation.finish();
    }
  }
}
