// Text area: the character counter below the box.
export function setup(root = document) {
  for (const field of root.querySelectorAll('.text-area')) {
    const input = field.querySelector('textarea');
    const count = field.querySelector('.text-area__count');
    if (!input || !count) continue;
    const limit = Number(count.dataset.limit);
    const plural = (n) => (n === 1 ? 'character' : 'characters');

    // The counter does not stop people typing. It tells them how many characters are left, or how many are too many.
    const update = () => {
      const left = limit - input.value.length;
      count.textContent = left < 0
        ? `You have ${-left} ${plural(-left)} too many`
        : `You have ${left} ${plural(left)} remaining`;
      count.classList.toggle('text-area__count--over', left < 0);
    };
    input.addEventListener('input', update);
    update();
  }
}
