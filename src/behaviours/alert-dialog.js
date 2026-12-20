// Alert dialog: open the dialog from its button, put the focus on Cancel, and give the focus back to
// the button after it closes. The buttons are in a <form method="dialog">, so they close it without
// JavaScript. A click on the backdrop does not close an alert dialog: the question is important.
export function setup(root = document) {
  // On a page, showModal() opens the dialog over the whole page, with the real backdrop, a focus trap
  // and the Escape key. In the Whatsit preview (root is not the document) the dialog must stay inside
  // its box, so it opens with show() and the preview draws the backdrop.
  const preview = root !== document;

  for (const box of root.querySelectorAll('.alert-dialog')) {
    const trigger = box.querySelector('.alert-dialog__trigger');
    const dialog = box.querySelector('.alert-dialog__window');
    const cancel = dialog?.querySelector('.alert-dialog__cancel');
    if (!trigger || !dialog) continue;

    trigger.addEventListener('click', () => {
      if (dialog.open) return;
      if (preview) dialog.show();
      else dialog.showModal();
      // The safe choice gets the focus first, so a quick press of Enter does no harm.
      cancel?.focus();
    });

    // Give the focus back to the button that opened the dialog.
    dialog.addEventListener('close', () => trigger.focus());

    // A dialog that is not modal does not close with the Escape key by itself.
    dialog.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || dialog.matches(':modal')) return;
      event.preventDefault();
      dialog.close('cancel');
    });

    // The preview shows the dialog open at the start. It does not move the focus, because the
    // example is drawn again after each change to a setting, and it skips the opening animation.
    if (preview) {
      dialog.setAttribute('open', '');
      for (const animation of dialog.getAnimations?.() ?? []) animation.finish();
    }
  }
}
