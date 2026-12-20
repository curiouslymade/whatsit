// Tag input: Enter or a comma adds a tag, Backspace removes the last tag, and each tag has a
// remove button. A polite live region announces each change to screen readers.
export function setup(root = document) {
  for (const field of root.querySelectorAll('.tag-input')) {
    const box = field.querySelector('.tag-input__box');
    const list = field.querySelector('.tag-input__list');
    const input = field.querySelector('.tag-input__input');
    const template = field.querySelector('.tag-input__template');
    const status = field.querySelector('.tag-input__status');
    if (!list || !input || !template) continue;
    const max = Number(field.dataset.max) || 0;

    const announce = (text) => { if (status) status.textContent = text; };
    const items = () => [...list.querySelectorAll('.tag-input__tag')];
    const textOf = (item) => item.querySelector('.tag-input__text').textContent;

    function add(raw) {
      const text = raw.trim();
      if (!text) return;
      if (items().some((item) => textOf(item).toLowerCase() === text.toLowerCase())) {
        announce(`${text} is already in the list.`);
        return;
      }
      if (max && items().length >= max) {
        announce(`You can add up to ${max} tags.`);
        return;
      }
      // Copy the empty tag from the template, then fill it with textContent, so the text stays safe.
      const item = template.content.firstElementChild.cloneNode(true);
      item.querySelector('.tag-input__text').textContent = text;
      item.querySelector('.tag-input__remove').setAttribute('aria-label', `Remove ${text}`);
      list.append(item);
      announce(`${text} added.`);
    }

    function remove(item) {
      const text = textOf(item);
      item.remove();
      announce(`${text} removed.`);
      input.focus();
    }

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ',') {
        event.preventDefault();
        add(input.value);
        input.value = '';
      } else if (event.key === 'Backspace' && input.value === '') {
        const last = items().at(-1);
        if (last) {
          event.preventDefault();
          remove(last);
        }
      }
    });

    // Pasted text with commas becomes one tag for each part. The text after the last comma stays in the field.
    input.addEventListener('input', () => {
      if (!input.value.includes(',')) return;
      const parts = input.value.split(',');
      input.value = parts.pop();
      for (const part of parts) add(part);
    });

    list.addEventListener('click', (event) => {
      const button = event.target.closest('.tag-input__remove');
      if (button && !button.disabled) remove(button.closest('.tag-input__tag'));
    });

    // A click in the empty part of the box puts the focus in the field.
    box?.addEventListener('click', (event) => {
      if (event.target === box || event.target === list) input.focus();
    });
  }
}
