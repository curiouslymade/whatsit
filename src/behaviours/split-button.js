// Split button: the arrow button opens and closes the menu, with the keys of the ARIA menu button pattern.
// signal: the Whatsit preview uses it to remove the click listener. A page does not need it.
export function setup(root = document, signal) {
  for (const wrap of root.querySelectorAll('.split-button')) {
    const toggle = wrap.querySelector('.split-button__toggle');
    const menu = wrap.querySelector('.split-button__menu');
    if (!toggle || !menu) continue;
    const items = () => [...menu.querySelectorAll('[role="menuitem"]')];
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

    // Open the menu. "focusAt" is the item that gets focus: 0 is the first, -1 is the last.
    function open(focusAt) {
      menu.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      const list = items();
      if (focusAt !== undefined && list.length) list.at(focusAt).focus();
    }

    function close(focusToggle) {
      menu.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      if (focusToggle) toggle.focus();
    }

    toggle.addEventListener('click', () => (isOpen() ? close(false) : open(0)));
    toggle.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      open(event.key === 'ArrowDown' ? 0 : -1);
    });

    menu.addEventListener('keydown', (event) => {
      const list = items();
      const at = list.indexOf(event.target);
      const next = {
        ArrowDown: (at + 1) % list.length,
        ArrowUp: (at - 1 + list.length) % list.length,
        Home: 0,
        End: list.length - 1,
      }[event.key];
      if (next !== undefined) {
        event.preventDefault();
        list[next].focus();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
      } else if (event.key === 'Tab') {
        close(false);
      }
    });

    // An item does its action, then the menu closes. Here the actions are examples, so they do nothing more.
    menu.addEventListener('click', (event) => {
      if (event.target.closest('[role="menuitem"]')) close(true);
    });

    // Close the menu when focus or a click goes outside the split button.
    wrap.addEventListener('focusout', (event) => {
      if (isOpen() && event.relatedTarget && !wrap.contains(event.relatedTarget)) close(false);
    });
    root.addEventListener('click', (event) => {
      if (isOpen() && !wrap.contains(event.target)) close(false);
    }, { signal });
  }
}
