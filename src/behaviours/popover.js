// Popover: open and close the box from its button, close it with the Escape key, its buttons or a
// click outside it, and move the focus in and back out.
export function setup(root = document) {
  // In the Whatsit preview (root is not the document) the box of the example stands for the page.
  const preview = root !== document;

  for (const box of root.querySelectorAll('.popover')) {
    const trigger = box.querySelector('.popover__trigger');
    const panel = box.querySelector('.popover__panel');
    if (!trigger || !panel) continue;

    const open = (moveFocus) => {
      panel.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      // Move the focus to the first button in the popover, or to the popover itself.
      if (moveFocus) (panel.querySelector('button, a[href], input, select, textarea') ?? panel).focus();
    };
    const close = (returnFocus) => {
      if (panel.hidden) return;
      panel.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      if (returnFocus) trigger.focus();
    };

    trigger.addEventListener('click', () => (panel.hidden ? open(true) : close(false)));

    // The Close button and the button in the popover close it. Add the work of the button here.
    for (const button of panel.querySelectorAll('.popover__close, .popover__action')) {
      button.addEventListener('click', () => close(true));
    }

    box.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || panel.hidden) return;
      event.preventDefault();
      close(true);
    });

    // A click outside the popover closes it.
    const page = preview ? box.parentNode : root;
    page.addEventListener('click', (event) => {
      if (!box.contains(event.target)) close(false);
    });

    // The preview shows the popover open at the start. It does not move the focus, because the
    // example is drawn again after each change to a setting.
    if (preview) open(false);
  }
}
