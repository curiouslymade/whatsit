// Alert: the close button hides the alert.
export function setup(root = document) {
  for (const alert of root.querySelectorAll('.alert')) {
    const close = alert.querySelector('.alert__close');
    close?.addEventListener('click', () => {
      alert.hidden = true;
    });
  }
}
