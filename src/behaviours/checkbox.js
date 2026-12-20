// Checkbox: the "Select all" box. It ticks or clears every option, and shows a dash
// (the indeterminate state) when only some options are ticked.
export function setup(root = document) {
  for (const group of root.querySelectorAll('.checkbox')) {
    const all = group.querySelector('.checkbox__item--all .checkbox__input');
    if (!all) continue;
    const boxes = [...group.querySelectorAll('.checkbox__list .checkbox__input')];

    // Make the "Select all" box agree with the options.
    const update = () => {
      const ticked = boxes.filter((box) => box.checked).length;
      all.checked = ticked === boxes.length;
      all.indeterminate = ticked > 0 && ticked < boxes.length;
    };

    all.addEventListener('change', () => {
      for (const box of boxes) box.checked = all.checked;
      update();
    });
    for (const box of boxes) box.addEventListener('change', update);
    update();
  }
}
