// Number input: the minus and plus buttons.
export function setup(root = document) {
  for (const field of root.querySelectorAll('.number-input')) {
    const input = field.querySelector('.number-input__input');
    const down = field.querySelector('[data-step="down"]');
    const up = field.querySelector('[data-step="up"]');
    const live = field.querySelector('.number-input__live');
    const unit = field.querySelector('.number-input__unit');
    if (!input || !down || !up) continue;

    // Disable the minus button at the smallest number, and the plus button at the largest number.
    const sync = () => {
      if (input.disabled) return;
      const value = input.valueAsNumber;
      const known = !Number.isNaN(value);
      down.disabled = known && input.min !== '' && value <= Number(input.min);
      up.disabled = known && input.max !== '' && value >= Number(input.max);
    };

    const change = (direction) => {
      if (input.value === '') input.value = input.min || '0';
      else if (direction === 'up') input.stepUp();
      else input.stepDown();
      // Tell the page that the value changed, as it does when a person types.
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      if (live) live.textContent = unit ? `${input.value} ${unit.textContent}` : input.value;
    };

    down.addEventListener('click', () => change('down'));
    up.addEventListener('click', () => change('up'));
    input.addEventListener('input', sync);
    sync();
  }
}
