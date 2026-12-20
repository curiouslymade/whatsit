// The dock: the bar at the bottom centre of each page. This file runs the Dark/Light button.
// public/theme.js sets the first theme. A click saves the reader's choice in localStorage "theme".
// Until the reader chooses, the page is in the day theme.
export function initDock(doc = document, win = window) {
  const button = doc.querySelector('[data-theme-toggle]');
  if (!button) return;
  const root = doc.documentElement;
  const label = button.querySelector('.dock__label');
  const current = () => (root.getAttribute('data-theme') === 'night' ? 'night' : 'day');

  const render = () => {
    const toDark = current() === 'day';
    button.setAttribute('aria-label', toDark ? 'Switch to dark mode' : 'Switch to light mode');
    if (label) label.textContent = toDark ? 'Dark' : 'Light';
  };

  button.addEventListener('click', () => {
    const next = current() === 'day' ? 'night' : 'day';
    root.setAttribute('data-theme', next);
    try { win.localStorage.setItem('theme', next); } catch { /* storage blocked: the choice lasts for this page only */ }
    render();
  });

  button.hidden = false;
  render();
}
