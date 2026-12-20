// Tabs: the ARIA tabs pattern. Click a tab, or use the arrow keys, Home and End.
// data-activation="manual" on the .tabs element makes the arrow keys move focus only.
export function setup(root = document) {
  for (const tabs of root.querySelectorAll('.tabs')) {
    const list = tabs.querySelector('[role="tablist"]');
    const all = [...list.querySelectorAll('[role="tab"]')];
    const manual = tabs.dataset.activation === 'manual';
    const panelOf = (tab) => tabs.querySelector(`[id="${tab.getAttribute('aria-controls')}"]`);

    function select(tab) {
      for (const other of all) {
        const on = other === tab;
        other.setAttribute('aria-selected', String(on));
        other.tabIndex = on ? 0 : -1;
        const panel = panelOf(other);
        if (panel) panel.hidden = !on;
      }
    }

    for (const tab of all) {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (event) => {
        const i = all.indexOf(tab);
        const next = {
          ArrowRight: all[(i + 1) % all.length],
          ArrowLeft: all[(i - 1 + all.length) % all.length],
          Home: all[0],
          End: all[all.length - 1],
        }[event.key];
        if (!next) return;
        event.preventDefault();
        // With manual activation, the focused tab must still be reachable with Tab, so it gets tabindex 0.
        if (manual) {
          for (const other of all) other.tabIndex = other === next ? 0 : -1;
        } else {
          select(next);
        }
        next.focus();
      });
    }
  }
}
