// Toggle button: each click switches aria-pressed between "true" and "false".
// The CSS styles the pressed state with [aria-pressed="true"], so the look follows the attribute.
export function setup(root = document) {
  for (const button of root.querySelectorAll('.toggle-button')) {
    button.addEventListener('click', () => {
      const pressed = button.getAttribute('aria-pressed') === 'true';
      button.setAttribute('aria-pressed', String(!pressed));
    });
  }
}
