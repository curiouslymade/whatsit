// Slider: updates the filled part of the track and the shown value as the handle moves.
export function setup(root = document) {
  for (const slider of root.querySelectorAll('.slider')) {
    const input = slider.querySelector('.slider__input');
    if (!input) continue;
    const outputs = slider.querySelectorAll('.slider__output');

    // The unit is the text after the number in the first shown value, for example "%".
    const start = input.getAttribute('aria-valuetext') ?? '';
    const unit = start.startsWith(input.value) ? start.slice(input.value.length) : '';

    function update() {
      const min = Number(input.min);
      const max = Number(input.max);
      const value = Number(input.value);
      const ratio = max > min ? (value - min) / (max - min) : 0;
      slider.style.setProperty('--ratio', String(ratio));
      const text = `${value}${unit}`;
      for (const output of outputs) output.textContent = text;
      if (unit) input.setAttribute('aria-valuetext', text);
    }

    input.addEventListener('input', update);
    update();
  }
}
