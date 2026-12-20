// Banner: the close button hides the banner. To keep it closed on the next page, save the choice,
// for example with localStorage.setItem('banner-closed', '1'), and check it before you show the banner.
export function setup(root = document) {
  for (const banner of root.querySelectorAll('.banner')) {
    banner.querySelector('.banner__close')?.addEventListener('click', () => {
      banner.hidden = true;
    });
  }
}
