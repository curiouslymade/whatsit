// Error summary: a click on a link moves the focus into the field with the error, and scrolls to
// its label, so the label and the field are both on the screen.
// After a failed submit, the page shows the summary and moves the focus to it:
// summary.hidden = false; summary.focus();
export function setup(root = document) {
  for (const summary of root.querySelectorAll('.error-summary')) {
    for (const link of summary.querySelectorAll('.error-summary__link')) {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        const id = decodeURIComponent(link.hash.slice(1));
        const field = id && root.querySelector(`[id="${id.replace(/"/g, '')}"]`);
        if (!field) return;
        const label = root.querySelector(`label[for="${id.replace(/"/g, '')}"]`);
        (label ?? field).scrollIntoView({ block: 'start' });
        field.focus({ preventScroll: true });
      });
    }
  }
}
