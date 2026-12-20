// Lightbox: open a picture large from its small picture, move between the pictures with the
// Previous and Next buttons or the arrow keys, and close it again.
export function setup(root = document) {
  // On a page, showModal() opens the viewer over the whole page, with the real backdrop, a focus
  // trap and the Escape key. In the Whatsit preview (root is not the document) the viewer must stay
  // inside its box, so it opens with show() and the preview draws the backdrop.
  const preview = root !== document;

  for (const box of root.querySelectorAll('.lightbox')) {
    const dialog = box.querySelector('.lightbox__dialog');
    if (!dialog) continue;
    const thumbs = [...box.querySelectorAll('.lightbox__thumb')];
    const slides = [...dialog.querySelectorAll('.lightbox__slide')];
    const prev = dialog.querySelector('.lightbox__arrow--prev');
    const next = dialog.querySelector('.lightbox__arrow--next');
    const counter = dialog.querySelector('.lightbox__counter');
    const loop = dialog.hasAttribute('data-loop');
    let current = 0;
    let opener = null;

    // Show one picture. Without "loop", the first and the last pictures are the ends.
    const show = (index) => {
      const last = slides.length - 1;
      current = loop ? (index + slides.length) % slides.length : Math.max(0, Math.min(last, index));
      slides.forEach((slide, i) => { slide.hidden = i !== current; });
      if (counter) counter.textContent = `${current + 1} of ${slides.length}`;
      if (!loop && prev && next) {
        // A disabled button cannot keep the focus, so the focus moves to the other arrow.
        const focused = box.getRootNode().activeElement;
        prev.disabled = current === 0;
        next.disabled = current === last;
        if (focused === prev && prev.disabled) next.focus();
        if (focused === next && next.disabled) prev.focus();
      }
    };

    thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => {
      opener = thumb;
      show(i);
      if (dialog.open) return;
      if (preview) dialog.show();
      else dialog.showModal();
    }));
    prev?.addEventListener('click', () => show(current - 1));
    next?.addEventListener('click', () => show(current + 1));
    dialog.querySelector('.lightbox__close')?.addEventListener('click', () => dialog.close());

    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' && prev) show(current - 1);
      else if (event.key === 'ArrowRight' && next) show(current + 1);
      // A dialog that is not modal does not close with the Escape key by itself.
      else if (event.key === 'Escape' && !dialog.matches(':modal')) {
        event.preventDefault();
        dialog.close();
      }
    });

    // Give the focus back to the small picture that opened the viewer.
    dialog.addEventListener('close', () => (opener ?? thumbs[current])?.focus());

    // The viewer fills the screen, so a click on the dark area around the picture is a click on
    // the <dialog> element itself.
    if (dialog.hasAttribute('data-backdrop-close')) {
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
      });
    }

    // The preview shows the viewer open at the start. It does not move the focus, because the
    // example is drawn again after each change to a setting, and it skips the opening animation.
    show(0);
    if (preview) {
      dialog.setAttribute('open', '');
      for (const animation of dialog.getAnimations?.() ?? []) animation.finish();
    }
  }
}
