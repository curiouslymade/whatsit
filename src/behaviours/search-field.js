// Search field: the Clear button. It shows only when the field has text.
export function setup(root = document) {
  for (const form of root.querySelectorAll('.search-field')) {
    const input = form.querySelector('.search-field__input');
    const clear = form.querySelector('.search-field__clear');
    if (!input || !clear) continue;

    const sync = () => {
      clear.hidden = input.value === '';
    };
    clear.addEventListener('click', () => {
      input.value = '';
      sync();
      input.focus();
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    input.addEventListener('input', sync);
    sync();
  }
}
