// Breadcrumb: the … button of a shortened trail shows the hidden pages again.
export function setup(root = document) {
  for (const more of root.querySelectorAll('.breadcrumb__more')) {
    more.addEventListener('click', () => {
      const item = more.closest('.breadcrumb__item');
      const hidden = [...item.parentElement.querySelectorAll('.breadcrumb__item[hidden]')];
      for (const li of hidden) li.hidden = false;
      // Move focus to the first page that was hidden, so keyboard users do not lose their place.
      hidden[0]?.querySelector('a')?.focus();
      item.remove();
    });
  }
}
