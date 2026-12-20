import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, iconOptions, iconSvg, iconWords } from './icons.js';

// Icons that point to the right, for the Next button. The Previous button shows the same icon, flipped.
defineIcons({
  conBChevronDouble: { label: 'Double chevron', material: 'keyboard_double_arrow_right', paths: '<path d="m6 6 6 6-6 6"/><path d="m13 6 6 6-6 6"/>' },
  conBChevronCircle: { label: 'Chevron in a circle', material: 'expand_circle_right', paths: '<circle cx="12" cy="12" r="9"/><path d="m10.5 8 4 4-4 4"/>' },
  conBArrowCircle: { label: 'Arrow in a circle', material: 'arrow_circle_right', paths: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/><path d="m12.5 8.5 3.5 3.5-3.5 3.5"/>' },
  conBArrowLong: { label: 'Long arrow', material: 'arrow_right_alt', paths: '<path d="M3 12h17"/><path d="m16 8 4 4-4 4"/>' },
  conBChevronTall: { label: 'Tall chevron', material: 'arrow_forward_ios', paths: '<path d="m8 3 9 9-9 9"/>' },
  conBPlay: { label: 'Play triangle', material: 'play_arrow', fill: true, paths: '<path d="M8 5v14l11-7Z"/>' },
  conBPlayCircle: { label: 'Triangle in a circle', material: 'play_circle', paths: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5-3.5Z"/>' },
  // The Pause and Play icons of the button that stops and starts the slide show.
  conBPause: { label: 'Pause', material: 'pause', paths: '<path d="M9 6v12"/><path d="M15 6v12"/>' },
});

// Pagination uses the same ten arrows.
export const ARROW_ICONS = ['chevron', 'arrow', 'caretSide', 'conBChevronDouble', 'conBChevronCircle', 'conBArrowCircle', 'conBArrowLong', 'conBChevronTall', 'conBPlay', 'conBPlayCircle'];

// The tint of the slide colour on each slide, so the slides look different from each other.
const tint = (i) => 0.08 + 0.04 * i;
const slideFill = (s, t, i) => mixHex(s.slideColour, t.surface, tint(i));

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasArrows = (s) => s.showArrows;
const onSides = (s) => hasArrows(s) && s.arrowPosition === 'sides';
const hasDots = (s) => s.showDots || !hasArrows(s); // with no arrows, the dots are the only way to move
const isAuto = (s) => s.autoAdvance;

export default {
  id: 'carousel',
  name: 'Carousel',
  // The gallery tile, the hover card and the Theme window show a simple example: three slides.
  thumb: { slides: 3 },
  group: 'Content',
  aliases: ['slider', 'slideshow', 'image slider', 'rotator', 'gallery slider'],
  phrases: ['pictures that slide left and right', 'dots under a slideshow', 'image slider with arrows', 'banner that changes every few seconds', 'swipe through photos', 'next and previous arrows on pictures', 'rotating images on the home page', 'scrolling pictures one at a time'],
  summary: 'Shows a set of slides one at a time, with buttons to move to the previous or next slide.',
  use: 'Use a carousel for a few items of equal importance, when space is short. Many people see only the first slide, so do not hide important content in the later slides.',
  lookalikes: [
    { name: 'Tabs', note: 'Tabs have a named button for each panel, so people can see all the choices. A carousel shows slides in order.' },
    { name: 'Lightbox', note: 'A lightbox shows one picture large, over the page. A carousel stays in the page.' },
    { name: 'Stepper', note: 'A stepper shows the steps of a task, such as a form. A carousel shows content that people can look through in any order.' },
  ],
  behaviour: 'carousel',
  controls: [
    { key: 'label', type: 'text', label: 'Name for screen readers', default: 'Highlights', help: 'Screen readers read this name with the word "carousel".' },
    { key: 'slides', type: 'range', section: 'Content', label: 'Number of slides', min: 2, max: 6, step: 1, unit: '', default: 4 },
    { key: 'showArrows', type: 'toggle', section: 'Content', label: 'Previous and Next buttons', default: true },
    { key: 'arrowIcon', type: 'choice', section: 'Content', label: 'Arrow icon', default: 'chevron', options: iconOptions(ARROW_ICONS), showIf: hasArrows, ...ICON_HELP },
    {
      key: 'arrowPosition', type: 'choice', label: 'Button position', default: 'sides', showIf: hasArrows,
      options: [{ value: 'sides', label: 'On the sides' }, { value: 'below', label: 'Below' }],
    },
    { key: 'showDots', type: 'toggle', section: 'Content', label: 'Dots', default: true, showIf: hasArrows, help: 'A dot for each slide. Press a dot to go to its slide.' },
    { key: 'slideColour', type: 'colour', label: 'Slide colour', from: 'accent', help: 'The placeholder slides use tints of this colour.' },
    { key: 'slideTextColour', type: 'colour', label: 'Slide text colour', from: 'text' },
    { key: 'controlColour', type: 'colour', label: 'Button colour', from: 'link', help: 'The colour of the Previous and Next buttons and of the dots.' },
    { key: 'height', type: 'range', label: 'Slide height', min: 120, max: 320, step: 10, unit: 'px', default: 180 },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius' },
    { key: 'loop', type: 'toggle', label: 'Loop from the last slide to the first', default: false, help: 'Next on the last slide goes back to the first slide. When it is off, the buttons stop at each end.' },
    { key: 'autoAdvance', type: 'toggle', label: 'Move on by itself', default: false, help: 'The slides change on their own. This also adds a button to stop them, because accessibility rules require one.' },
    { key: 'speed', type: 'range', section: 'Behaviour', label: 'Time on each slide', min: 3, max: 10, step: 1, unit: ' s', default: 5, showIf: isAuto },
  ],

  render(s, t) {
    const count = s.slides;
    const name = escapeHtml(s.label.trim() || 'Slide show');
    const arrow = hasArrows(s) ? iconSvg(s.arrowIcon, 20, 'carousel__icon') : '';
    const prev = `<button class="carousel__arrow carousel__prev" type="button" aria-label="Previous slide" aria-controls="carousel-slides"${s.loop ? '' : ' aria-disabled="true"'}>${arrow}</button>`;
    const next = `<button class="carousel__arrow carousel__next" type="button" aria-label="Next slide" aria-controls="carousel-slides">${arrow}</button>`;
    const slides = Array.from({ length: count }, (_, i) => [
      `      <div class="carousel__slide carousel__slide--${i + 1}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${count}"${i ? ' hidden' : ''}>`,
      `        <p class="carousel__title">Slide ${i + 1}</p>`,
      '        <p class="carousel__text">Put a picture or a message here.</p>',
      '      </div>',
    ].join('\n'));
    const dots = hasDots(s) && Array.from({ length: count }, (_, i) => `<button class="carousel__dot" type="button" aria-label="Slide ${i + 1}" aria-controls="carousel-slides"${i ? '' : ' aria-current="true"'}></button>`).join('');
    const nav = [
      hasArrows(s) && !onSides(s) && prev,
      dots && `<div class="carousel__dots">${dots}</div>`,
      hasArrows(s) && !onSides(s) && next,
    ].filter(Boolean).join('');
    const data = ` data-loop="${s.loop}"${isAuto(s) ? ` data-delay="${s.speed}"` : ''}`;
    const html = [
      `<section class="carousel" aria-roledescription="carousel" aria-label="${name}"${data}>`,
      // The button that stops the slide show comes first, so keyboard users reach it first.
      isAuto(s) && `  <button class="carousel__pause" type="button" aria-label="Stop the slide show">${iconSvg('conBPause', 18, 'carousel__pause-icon')}${iconSvg('conBPlay', 18, 'carousel__play-icon')}</button>`,
      '  <div class="carousel__viewport">',
      `    <div class="carousel__slides" id="carousel-slides" aria-live="${isAuto(s) ? 'off' : 'polite'}">`,
      ...slides,
      '    </div>',
      onSides(s) && `    ${prev}`,
      onSides(s) && `    ${next}`,
      '  </div>',
      nav && `  <div class="carousel__nav">${nav}</div>`,
      '</section>',
    ].filter(Boolean).join('\n');

    const focus = [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;'];
    const round = (size) => [
      'display: inline-grid;', 'place-items: center;', `width: ${size}px;`, `height: ${size}px;`, 'padding: 0;', 'border-radius: 50%;',
      `border: 1px solid ${s.controlColour};`, `background: ${t.surface};`, `color: ${s.controlColour};`, 'cursor: pointer;',
    ];
    const css = sheet(
      rule('.carousel', ['position: relative;', 'display: grid;', 'gap: 12px;', 'width: 100%;', 'max-width: 560px;', `font-family: ${fontStack(t)};`]),
      rule('.carousel__viewport', ['position: relative;']),
      rule('.carousel__slide', [
        'display: grid;', 'align-content: center;', 'justify-items: center;', 'gap: 4px;', 'box-sizing: border-box;',
        `height: ${s.height}px;`, `padding: 16px ${onSides(s) ? 60 : 24}px;`, `border-radius: ${s.radius}px;`,
        `color: ${s.slideTextColour};`, 'text-align: center;', 'animation: carousel-fade 300ms ease-out;',
      ]),
      rule('.carousel__slide[hidden]', ['display: none;']),
      Array.from({ length: s.slides }, (_, i) => rule(`.carousel__slide--${i + 1}`, [`background: ${slideFill(s, t, i)};`])),
      rule('.carousel__title', ['margin: 0;', 'font-size: 20px;', 'font-weight: 700;']),
      rule('.carousel__text', ['margin: 0;', 'font-size: 15px;']),
      hasArrows(s) && [
        rule('.carousel__arrow', round(40)),
        onSides(s) && rule('.carousel__arrow', ['position: absolute;', 'top: 50%;', 'transform: translateY(-50%);']),
        onSides(s) && rule('.carousel__prev', ['left: 10px;']),
        onSides(s) && rule('.carousel__next', ['right: 10px;']),
        rule('.carousel__prev .carousel__icon', ['transform: scaleX(-1);']),
        rule('.carousel__arrow:hover:not([aria-disabled="true"])', [`background: ${mixHex(s.controlColour, t.surface, 0.12)};`]),
        rule('.carousel__arrow[aria-disabled="true"]', ['opacity: 0.4;', 'cursor: not-allowed;']),
        rule('.carousel__arrow:focus-visible', focus),
      ],
      rule('.carousel__nav', ['display: flex;', 'align-items: center;', 'justify-content: center;', 'gap: 8px;']),
      hasDots(s) && [
        rule('.carousel__dots', ['display: flex;']),
        rule('.carousel__dot', ['display: grid;', 'place-items: center;', 'width: 24px;', 'height: 24px;', 'padding: 0;', 'border: 0;', 'background: transparent;', 'cursor: pointer;']),
        rule('.carousel__dot::before', ['content: "";', 'box-sizing: border-box;', 'width: 10px;', 'height: 10px;', 'border-radius: 50%;', `border: 2px solid ${s.controlColour};`]),
        rule('.carousel__dot[aria-current="true"]::before', [`background: ${s.controlColour};`]),
        rule('.carousel__dot:focus-visible', [...focus, 'border-radius: 50%;']),
      ],
      isAuto(s) && [
        rule('.carousel__pause', ['position: absolute;', 'top: 8px;', 'right: 8px;', 'z-index: 1;', ...round(36)]),
        rule('.carousel__play-icon', ['display: none;']),
        rule('.carousel__pause:focus-visible', focus),
      ],
      rule('@keyframes carousel-fade', ['from { opacity: 0; }']),
      rule('@media (prefers-reduced-motion: reduce)', ['.carousel__slide { animation: none; }']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const name = s.label.trim() || 'Slide show';
    const fills = Array.from({ length: s.slides }, (_, i) => slideFill(s, t, i));
    const dots = hasDots(s);
    return [
      `Add a carousel (also called a slider or slideshow) with ${s.slides} slides that shows one slide at a time. Follow the WAI-ARIA Authoring Practices carousel pattern.`,
      `Use a <section> with aria-roledescription="carousel" and aria-label="${name}". Put each slide in a <div> with role="group", aria-roledescription="slide" and aria-label "1 of ${s.slides}", "2 of ${s.slides}" and so on. Hide the slides that are not shown with the hidden attribute.`,
      `For now, each slide is a placeholder: the heading "Slide 1" (20px bold) and the text "Put a picture or a message here." (15px), centred, in ${s.slideTextColour}, in ${fontWords(t)}. Each slide is ${s.height}px tall, with a ${s.radius}px corner radius, on these backgrounds in order: ${fills.join(', ')}.`,
      hasArrows(s)
        ? `Add Previous and Next <button>s with aria-label="Previous slide" and aria-label="Next slide": 40px circles with a ${t.surface} background, a 1px ${s.controlColour} border and a 20px ${iconWords(s.arrowIcon)} in ${s.controlColour} (flip the icon for Previous, and hide the icons from screen readers). ${onSides(s) ? 'Put them over the left and right edges of the slides, centred from top to bottom, 10px in from the edges.' : 'Put them below the slides, on each side of the dots.'} On hover, tint their background.`
        : 'Do not add Previous and Next buttons.',
      dots ? `Below the slides, add a dot <button> for each slide, with aria-label "Slide 1", "Slide 2" and so on. Make each dot a 10px circle with a 2px ${s.controlColour} border inside a 24px by 24px button, so it is easy to press. Fill the dot of the current slide with ${s.controlColour} and give its button aria-current="true".` : '',
      s.loop ? 'After the last slide, Next goes to the first slide. Before the first slide, Previous goes to the last slide.' : 'Do not loop: on the first slide, set aria-disabled="true" on Previous, and on the last slide on Next, at 40% opacity. Keep them focusable.',
      isAuto(s)
        ? `Move to the next slide every ${s.speed} seconds. Put a Stop button (a 36px circle with a pause icon, in the top-right corner of the slides) first in the carousel, with aria-label "Stop the slide show". When pressed, it stops the slide show and changes to a play icon with aria-label "Start the slide show". Pause while the pointer is over the carousel or focus is in it. While the slides move by themselves, set aria-live="off" on the slide container. Otherwise set aria-live="polite". If prefers-reduced-motion is set, do not start the slide show by itself.`
        : `Do not move the slides by themselves. Put aria-live="polite" on the slide container, so screen readers read the new slide.`,
      'Fade each new slide in over 300ms, and turn the fade off for prefers-reduced-motion.',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside each button.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const darkest = Array.from({ length: s.slides }, (_, i) => contrastWarning('The text on the slides', s.slideTextColour, slideFill(s, t, i))).find(Boolean);
    const onPage = hasDots(s) || (hasArrows(s) && !onSides(s));
    return [
      darkest ?? null,
      hasArrows(s) || isAuto(s) ? contrastWarning('The buttons', s.controlColour, t.surface, 3) : null,
      onPage ? contrastWarning('The dots and buttons below the slides', s.controlColour, t.background, 3) : null,
    ];
  },
};
