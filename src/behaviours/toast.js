// Toast: it goes away after its time, and the timer stops while the pointer or the focus is on it.
// The "Show toast" button shows it again. The action and close buttons hide it.
export function setup(root = document) {
  const trigger = root.querySelector('.toast-trigger');
  for (const toast of root.querySelectorAll('.toast')) {
    const duration = Number(toast.dataset.duration) || 0; // 0: it stays until it is closed
    let timer = 0;
    let hovered = false;
    let focused = false;

    const hide = () => {
      clearTimeout(timer);
      // Do not lose the focus: move it back to the button that shows the toast.
      const active = toast.getRootNode().activeElement;
      toast.hidden = true;
      if (active && toast.contains(active)) trigger?.focus();
    };
    const startTimer = () => {
      clearTimeout(timer);
      if (duration && !hovered && !focused) timer = setTimeout(hide, duration);
    };
    const show = () => {
      // Hide it, then show it in a moment, so the live region sees new content and reads it again.
      clearTimeout(timer);
      toast.hidden = true;
      setTimeout(() => {
        toast.hidden = false;
        startTimer();
      }, 100);
    };

    toast.addEventListener('mouseenter', () => { hovered = true; clearTimeout(timer); });
    toast.addEventListener('mouseleave', () => { hovered = false; startTimer(); });
    toast.addEventListener('focusin', () => { focused = true; clearTimeout(timer); });
    toast.addEventListener('focusout', () => { focused = false; startTimer(); });
    toast.querySelector('.toast__close')?.addEventListener('click', hide);
    // The action does its work here (for example, undo), then the toast closes.
    toast.querySelector('.toast__action')?.addEventListener('click', hide);
    trigger?.addEventListener('click', show);

    startTimer();
  }
}
