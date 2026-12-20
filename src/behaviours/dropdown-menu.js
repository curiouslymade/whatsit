// Dropdown menu: a button that opens a list of actions. It follows the ARIA Authoring Practices
// menu button pattern: arrow keys, Home, End, a letter key, Escape and Tab.
// signal: the Whatsit preview uses it to remove the click listener. A page does not need it.
export function setup(root = document, signal) {
  for (const menu of root.querySelectorAll('.dropdown-menu')) {
    const button = menu.querySelector('.dropdown-menu__button');
    const list = menu.querySelector('.dropdown-menu__list');
    if (!button || !list) continue;
    const items = [...list.querySelectorAll('[role="menuitem"]')];

    const isOpen = () => button.getAttribute('aria-expanded') === 'true';
    // Focus an item by its number. The numbers wrap at the ends.
    const focusItem = (index) => {
      if (!items.length) return;
      items[(index + items.length) % items.length].focus();
    };
    const open = (index) => {
      list.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      focusItem(index);
    };
    const close = (returnFocus) => {
      list.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      if (returnFocus) button.focus();
    };

    // On the Whatsit page the example starts open, so you can see the menu. A real page starts closed.
    if (root !== document) { list.hidden = false; button.setAttribute('aria-expanded', 'true'); }

    // Enter and Space also give a click on a button.
    button.addEventListener('click', () => (isOpen() ? close(false) : open(0)));
    button.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      open(event.key === 'ArrowUp' ? items.length - 1 : 0);
    });

    list.addEventListener('keydown', (event) => {
      const index = items.indexOf(event.target);
      switch (event.key) {
        case 'ArrowDown': focusItem(index + 1); break;
        case 'ArrowUp': focusItem(index - 1); break;
        case 'Home': focusItem(0); break;
        case 'End': focusItem(items.length - 1); break;
        case 'Escape': close(true); break;
        case 'Tab': close(false); return; // let the focus move on
        default: {
          // A letter key goes to the next item that starts with that letter.
          if (event.key.length !== 1 || !/\S/.test(event.key)) return; // Enter and Space choose the item
          const letter = event.key.toLowerCase();
          for (let step = 1; step <= items.length; step += 1) {
            const item = items[(index + step) % items.length];
            if (item.textContent.trim().toLowerCase().startsWith(letter)) {
              item.focus();
              break;
            }
          }
        }
      }
      event.preventDefault();
    });

    // Choosing an item closes the menu. Put the action of each item here.
    for (const item of items) item.addEventListener('click', () => close(true));

    // A click outside the menu closes it.
    root.addEventListener('pointerdown', (event) => {
      if (isOpen() && !menu.contains(event.target)) close(false);
    }, { signal });
  }
}
