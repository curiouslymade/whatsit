// Table of contents: as the page scrolls, mark the link of the section that is on the screen.
// It works only when the nav has the data-track attribute, and the page has the section headings.
export function setup(root = document) {
  for (const nav of root.querySelectorAll('.table-of-contents[data-track]')) {
    const links = [...nav.querySelectorAll('.table-of-contents__link')];

    // Mark one link as current, and remove the mark from the others.
    const mark = (current) => {
      for (const link of links) {
        const on = link === current;
        link.classList.toggle('table-of-contents__link--current', on);
        if (on) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
    };
    for (const link of links) link.addEventListener('click', () => mark(link));

    // Find the heading of each link on the page.
    const pairs = links
      .map((link) => {
        const id = decodeURIComponent((link.getAttribute('href') || '').slice(1));
        return [link, id ? root.querySelector(`[id="${CSS.escape(id)}"]`) : null];
      })
      .filter(([, heading]) => heading);
    if (!pairs.length || !('IntersectionObserver' in window)) continue;

    // A heading counts when it is in the top 40% of the window. The first one that counts wins.
    const seen = new Set();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) seen.add(entry.target);
        else seen.delete(entry.target);
      }
      const first = pairs.find(([, heading]) => seen.has(heading));
      if (first) mark(first[0]);
    }, { rootMargin: '0px 0px -60% 0px' });
    for (const [, heading] of pairs) observer.observe(heading);
  }
}
