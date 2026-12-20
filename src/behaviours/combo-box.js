// Combo box: filters the list of suggestions as you type, and follows the ARIA 1.2 combobox pattern.
// The focus stays in the text field. aria-activedescendant points at the current suggestion.
export function setup(root = document) {
  const doc = root.ownerDocument ?? root;

  for (const box of root.querySelectorAll('.combo-box')) {
    const input = box.querySelector('[role="combobox"]');
    const list = box.querySelector('[role="listbox"]');
    const status = box.querySelector('.combo-box__status');
    if (!input || !list) continue;
    const options = [...list.querySelectorAll('[role="option"]')];
    const texts = options.map((o) => o.textContent);
    const highlight = box.hasAttribute('data-highlight');
    const showAll = box.hasAttribute('data-show-all');
    let shown = [];
    let active = -1;

    const isOpen = () => input.getAttribute('aria-expanded') === 'true';
    const announce = (text) => { if (status) status.textContent = text; };

    // Show only the suggestions that contain the typed text. Bold the matching letters.
    function filter() {
      const query = input.value.trim().toLowerCase();
      shown = [];
      options.forEach((option, i) => {
        const text = texts[i];
        const at = query ? text.toLowerCase().indexOf(query) : 0;
        option.hidden = at < 0;
        option.replaceChildren();
        if (highlight && query && at >= 0) {
          const mark = doc.createElement('mark');
          mark.className = 'combo-box__match';
          mark.textContent = text.slice(at, at + query.length);
          option.append(text.slice(0, at), mark, text.slice(at + query.length));
        } else {
          option.textContent = text;
        }
        if (at >= 0) shown.push(option);
      });
    }

    function move(index) {
      for (const option of options) option.setAttribute('aria-selected', 'false');
      active = index;
      const option = shown[index];
      if (option) {
        option.setAttribute('aria-selected', 'true');
        input.setAttribute('aria-activedescendant', option.id);
        option.scrollIntoView({ block: 'nearest' });
      } else {
        input.removeAttribute('aria-activedescendant');
      }
    }

    function open() {
      if (!shown.length) {
        close();
        announce('No suggestions');
        return;
      }
      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      announce(`${shown.length} suggestion${shown.length === 1 ? '' : 's'}`);
    }

    function close() {
      list.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      move(-1);
    }

    function choose(option) {
      input.value = texts[options.indexOf(option)];
      close();
      announce('');
    }

    input.addEventListener('input', () => {
      filter();
      move(-1);
      if (input.value.trim() || showAll) open();
      else close();
    });

    input.addEventListener('focus', () => {
      if (!showAll || input.disabled) return;
      filter();
      open();
    });

    input.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const down = event.key === 'ArrowDown';
        if (!isOpen()) {
          filter();
          open();
          if (!event.altKey && shown.length) move(down ? 0 : shown.length - 1);
          return;
        }
        if (!shown.length) return;
        if (down) move(active + 1 >= shown.length ? 0 : active + 1);
        else move(active <= 0 ? shown.length - 1 : active - 1);
      } else if (event.key === 'Enter') {
        if (isOpen() && shown[active]) {
          event.preventDefault();
          choose(shown[active]);
        }
      } else if (event.key === 'Escape') {
        event.preventDefault();
        if (isOpen()) close();
        else input.value = '';
      }
    });

    input.addEventListener('blur', close);

    // Keep the focus in the field when a suggestion is clicked.
    list.addEventListener('pointerdown', (event) => event.preventDefault());
    list.addEventListener('click', (event) => {
      const option = event.target.closest('[role="option"]');
      if (option) choose(option);
    });
  }
}
