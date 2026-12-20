// Back to top button: it appears after the page is scrolled down, and takes you back to the top.
// signal: the Whatsit preview uses it to remove the scroll listener. A page does not need it.
export function setup(root = document, signal) {
  for (const button of root.querySelectorAll('.back-to-top')) {
    const distance = Number(button.dataset.showAfter) || 0;

    // Show the button when the page is scrolled further than the distance.
    const update = () => button.classList.toggle('back-to-top--visible', window.scrollY > distance || distance === 0);
    update();
    window.addEventListener('scroll', update, { passive: true, signal });

    button.addEventListener('click', () => {
      const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const smooth = button.hasAttribute('data-smooth') && !lessMotion;
      window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'instant' });

      // Move the keyboard focus to the main heading, so the next Tab starts from the top.
      const heading = root.querySelector('h1');
      if (heading) {
        if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    });
  }
}
