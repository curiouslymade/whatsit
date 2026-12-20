// One-time code input: move between the boxes, go back with Backspace, and spread a pasted code across the boxes.
export function setup(root = document) {
  for (const group of root.querySelectorAll('.one-time-code')) {
    const boxes = [...group.querySelectorAll('.one-time-code__box')];
    const value = group.querySelector('.one-time-code__value');
    if (!boxes.length) continue;

    // Copy the full code into the hidden input, for the form.
    const save = () => {
      if (value) value.value = boxes.map((b) => b.value).join('');
    };

    // Put the digits in the boxes, from the box at "start". Then move to the next empty box, or the last box.
    const fill = (start, digits) => {
      [...digits].slice(0, boxes.length - start).forEach((d, i) => {
        boxes[start + i].value = d;
      });
      const next = boxes.findIndex((b, i) => i >= start && !b.value);
      boxes[next === -1 ? boxes.length - 1 : next].focus();
      save();
    };

    boxes.forEach((box, i) => {
      // A typed digit, or a full code from autofill. Characters that are not digits are removed.
      box.addEventListener('input', () => {
        const digits = box.value.replace(/\D/g, '');
        if (digits.length > 1) {
          fill(i, digits);
          return;
        }
        box.value = digits;
        if (digits && i < boxes.length - 1) boxes[i + 1].focus();
        save();
      });

      box.addEventListener('keydown', (event) => {
        if (event.key === 'Backspace' && !box.value && i > 0) {
          event.preventDefault();
          boxes[i - 1].value = '';
          boxes[i - 1].focus();
          save();
        } else if (event.key === 'ArrowLeft' && i > 0) {
          event.preventDefault();
          boxes[i - 1].focus();
        } else if (event.key === 'ArrowRight' && i < boxes.length - 1) {
          event.preventDefault();
          boxes[i + 1].focus();
        }
      });

      box.addEventListener('paste', (event) => {
        const digits = (event.clipboardData?.getData('text') ?? '').replace(/\D/g, '');
        if (!digits) return;
        event.preventDefault();
        fill(i, digits);
      });

      // Select the digit, so a new digit replaces it.
      box.addEventListener('focus', () => box.select());
    });
  }
}
