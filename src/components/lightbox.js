import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, iconOptions, iconSvg, iconWords } from './icons.js';
import {
  ARROW_ICONS, animationRules, backdropControls, backdropWords, closeButton, focusRing, lines, previewRules, withOpacity,
} from './overlay-style.js';

// The placeholder pictures: a sun over two hills, drawn with SVG in the colours of the theme.
// Replace them with <img> elements and real pictures.
const SCENES = [
  { hue: 'accent', sun: [118, 30], far: 'M0 70 36 46l32 20 34-28 58 34v28H0Z', near: 'M0 84q40-16 80-2t80-2v20H0Z' },
  { hue: 'success', sun: [40, 26], far: 'M0 62l40 10 40-26 40 22 40-8v40H0Z', near: 'M0 80q30 10 70-6t90 8v18H0Z' },
  { hue: 'link', sun: [80, 34], far: 'M0 74l50-30 30 18 30-14 50 30v22H0Z', near: 'M0 88q50-14 90 0t70-6v18H0Z' },
  { hue: 'error', sun: [130, 22], far: 'M0 58l30 18 46-32 44 34 40-12v34H0Z', near: 'M0 82q36-12 76 2t84-4v20H0Z' },
  { hue: 'focus', sun: [28, 32], far: 'M0 76l44-24 36 20 40-30 40 36v22H0Z', near: 'M0 86q44 6 84-8t76 4v18H0Z' },
];

const DEFAULT_CAPTIONS = 'Hills at sunrise\nA field in summer\nThe valley at noon\nRed hills at dusk\nA quiet morning';

// One picture. The large picture has a name for screen readers. The small one is in a button
// that has its own name, so it is hidden from screen readers.
function picture(t, i, className, label) {
  const scene = SCENES[i];
  const hue = t[scene.hue];
  const name = label === null ? ' aria-hidden="true"' : ` role="img" aria-label="${escapeHtml(label)}"`;
  return [
    `<svg class="${className}" viewBox="0 0 160 100"${name}>`,
    `<rect width="160" height="100" fill="${mixHex(hue, '#ffffff', 0.3)}"/>`,
    `<circle cx="${scene.sun[0]}" cy="${scene.sun[1]}" r="12" fill="${mixHex(hue, '#ffffff', 0.08)}"/>`,
    `<path d="${scene.far}" fill="${mixHex(hue, '#000000', 0.85)}"/>`,
    `<path d="${scene.near}" fill="${mixHex(hue, '#000000', 0.55)}"/>`,
    '</svg>',
  ].join('');
}

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const many = (s) => s.count > 1;
const counter = (s) => many(s) && s.showCounter;
const captionsOf = (s) => {
  const list = lines(s.captions, 5);
  return Array.from({ length: s.count }, (_, i) => list[i] ?? `Picture ${i + 1}`);
};

export default {
  id: 'lightbox',
  name: 'Lightbox',
  // The gallery tile, the hover card and the Theme window show a simple example: no caption or counter.
  thumb: { showCaption: false, showCounter: false },
  group: 'Overlays',
  aliases: ['image viewer', 'photo viewer', 'gallery viewer', 'picture zoom'],
  phrases: [
    'photo opens big on a dark background',
    'click a picture to see it larger',
    'full screen image with arrows',
    'gallery that opens over the page',
    'enlarge photo popup',
    'image pop up with next and previous',
    'zoomed picture with a black background',
    'slideshow of photos over the page',
  ],
  summary: 'Shows a picture large over a dimmed page, with Previous and Next buttons to move through a set.',
  use: 'Use a lightbox when small pictures on the page need a closer look, for example product photos or a photo gallery. For pictures that move through a space on the page itself, use a carousel.',
  lookalikes: [
    { name: 'Carousel', note: 'A carousel shows one picture at a time inside the page. A lightbox opens the picture large, over the whole page.' },
    { name: 'Modal dialog', note: 'A modal dialog holds a short task, such as a form. A lightbox holds only pictures.' },
    { name: 'Figure', note: 'A figure is one picture with its caption, in the page.' },
  ],
  behaviour: 'lightbox',
  controls: [
    { key: 'count', type: 'range', section: 'Content', label: 'Number of pictures', min: 1, max: 5, step: 1, unit: '', default: 3 },
    {
      key: 'captions', type: 'textarea', label: 'Descriptions (one on each line)', default: DEFAULT_CAPTIONS,
      help: 'Each description is the alternative text of a picture. Screen readers read it, so say what the picture shows.',
    },
    { key: 'showCaption', type: 'toggle', section: 'Content', label: 'Show the description as a caption', default: true, help: 'A caption is text under the picture. Screen readers read the description in all cases.' },
    { key: 'showCounter', type: 'toggle', section: 'Content', label: 'Counter ("2 of 5")', default: true, showIf: many },
    { key: 'arrowIcon', type: 'choice', section: 'Content', label: 'Arrow icon', default: 'chevron', options: iconOptions(ARROW_ICONS), showIf: many, ...ICON_HELP },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius' },
    { key: 'frameColour', type: 'colour', label: 'Frame and button colour', from: 'surface' },
    ...backdropControls(undefined, 85),
    { key: 'loop', type: 'toggle', label: 'Go round from the last picture to the first', default: true, showIf: many },
    { key: 'backdropClose', type: 'toggle', label: 'A click on the backdrop closes it', default: true, help: 'The backdrop is the dark layer around the picture. With this on, a click there closes the lightbox.' },
  ],

  render(s, t) {
    const captions = captionsOf(s);
    const arrow = iconSvg(s.arrowIcon, 24);
    const thumbs = captions.map((c, i) => `  <li><button class="lightbox__thumb" type="button" aria-haspopup="dialog" aria-label="Open picture${many(s) ? ` ${i + 1} of ${s.count}` : ''}: ${escapeHtml(c)}">${picture(t, i, 'lightbox__thumb-image', null)}</button></li>`);
    const slides = captions.map((c, i) => [
      `<figure class="lightbox__slide"${i ? ' hidden' : ''}>`,
      `  ${picture(t, i, 'lightbox__image', c)}`,
      s.showCaption && `  <figcaption class="lightbox__caption">${escapeHtml(c)}</figcaption>`,
      '</figure>',
    ].filter(Boolean).join('\n          '));
    const attrs = [
      many(s) && s.loop && ' data-loop',
      s.backdropClose && ' data-backdrop-close',
    ].filter(Boolean).join('');
    const html = dedent(`
      <div class="lightbox">
        <ul class="lightbox__thumbs">
        ${thumbs.join('\n        ')}
        </ul>
        <dialog class="lightbox__dialog" aria-label="Pictures"${attrs}>
          ${closeButton('lightbox__close')}
          ${when(counter(s), `<p class="lightbox__counter" aria-live="polite">1 of ${s.count}</p>`)}
          ${when(many(s), `<button class="lightbox__arrow lightbox__arrow--prev" type="button" aria-label="Previous picture">${arrow}</button>`)}
          ${slides.join('\n          ')}
          ${when(many(s), `<button class="lightbox__arrow lightbox__arrow--next" type="button" aria-label="Next picture">${arrow}</button>`)}
        </dialog>
      </div>
    `);

    const backdrop = withOpacity(s.backdropColour, s.backdropOpacity);
    const round = ['display: grid;', 'place-items: center;', 'padding: 0;', 'border: 0;', 'border-radius: 50%;', `background: ${s.frameColour};`, `color: ${t.text};`, 'box-shadow: 0 2px 8px rgb(0 0 0 / 0.25);', 'cursor: pointer;'];
    const css = sheet(
      rule('.lightbox__thumbs', ['display: flex;', 'flex-wrap: wrap;', 'justify-content: center;', 'gap: 8px;', 'margin: 0;', 'padding: 0;', 'list-style: none;']),
      rule('.lightbox__thumb', ['display: block;', 'width: 96px;', 'padding: 0;', 'border: 0;', `border-radius: ${s.radius}px;`, 'overflow: hidden;', 'background: none;', 'cursor: zoom-in;']),
      rule('.lightbox__thumb-image', ['display: block;', 'width: 100%;', 'height: auto;']),
      rule('.lightbox__thumb:focus-visible', focusRing(t)),
      rule('.lightbox__dialog', [
        'box-sizing: border-box;', 'width: 100%;', 'height: 100%;', 'max-width: 100%;', 'max-height: 100%;', 'margin: 0;',
        'padding: 64px 16px;', 'border: 0;', 'overflow: hidden;', 'background: transparent;', `color: ${t.text};`, `font-family: ${fontStack(t)};`,
      ]),
      rule('.lightbox__dialog[open]', ['display: grid;', `grid-template-columns: ${many(s) ? 'auto minmax(0, 1fr) auto' : 'minmax(0, 1fr)'};`, 'align-items: center;', 'gap: 12px;']),
      rule('.lightbox__dialog::backdrop', [`background: ${backdrop};`]),
      animationRules('.lightbox__dialog', 'lightbox', null),
      rule('.lightbox__slide', [
        `grid-column: ${many(s) ? 2 : 1};`, 'grid-row: 1;', 'box-sizing: border-box;', 'width: 100%;',
        // The picture keeps its shape and fits the height of the screen.
        'max-width: min(960px, (100vh - 180px) * 1.6);', 'margin: 0 auto;', 'padding: 8px;',
        `border-radius: ${s.radius}px;`, `background: ${s.frameColour};`,
      ]),
      rule('.lightbox__image', ['display: block;', 'width: 100%;', 'height: auto;', `border-radius: ${Math.max(0, s.radius - 4)}px;`]),
      s.showCaption && rule('.lightbox__caption', ['padding: 10px 4px 2px;', 'font-size: 15px;', 'line-height: 1.4;']),
      rule('.lightbox__close', ['position: absolute;', 'top: 12px;', 'right: 12px;', 'width: 44px;', 'height: 44px;', ...round]),
      counter(s) && rule('.lightbox__counter', [
        'position: absolute;', 'top: 18px;', 'left: 16px;', 'margin: 0;', 'padding: 6px 12px;', 'border-radius: 999px;',
        `background: ${s.frameColour};`, 'font-size: 14px;', 'font-weight: 600;',
      ]),
      many(s) && [
        rule('.lightbox__arrow', ['grid-row: 1;', 'width: 48px;', 'height: 48px;', ...round]),
        rule('.lightbox__arrow--prev', ['grid-column: 1;']),
        rule('.lightbox__arrow--prev svg', ['transform: scaleX(-1);']),
        rule('.lightbox__arrow--next', ['grid-column: 3;']),
        rule('.lightbox__arrow:disabled', ['opacity: 0.4;', 'cursor: default;']),
      ],
      rule('.lightbox__close:focus-visible,\n.lightbox__arrow:focus-visible', focusRing(t)),
    );

    const previewCss = previewRules(t, { root: '.lightbox', panel: '.lightbox__dialog', height: 380, display: 'grid', backdrop },
      rule('.lightbox__dialog', ['inset: 0;', 'padding: 56px 12px;']),
      rule(':host([inert]) .lightbox__dialog', ['padding: 8px;']),
      rule('.lightbox__slide', ['max-width: 340px;', 'align-self: center;']),
      rule('.lightbox__close', ['top: 8px;', 'right: 8px;', 'width: 40px;', 'height: 40px;']),
      counter(s) && rule('.lightbox__counter', ['top: 12px;', 'left: 12px;']),
      many(s) && rule('.lightbox__arrow', ['width: 44px;', 'height: 44px;']),
    );
    return { html, css, previewCss };
  },

  prompt(s, t) {
    const captions = captionsOf(s);
    return [
      `Add a lightbox (an image viewer): ${many(s) ? `a row of ${s.count} small pictures` : 'a small picture'} on the page that opens large over a dimmed page when clicked.`,
      many(s)
        ? `Show the small pictures 96px wide, with ${s.radius}px corners, in a row with 8px gaps. Each one is a <button> with aria-haspopup="dialog", an aria-label such as "Open picture 1 of ${s.count}: ${captions[0]}", and a zoom-in cursor.`
        : `Show the small picture 96px wide, with ${s.radius}px corners. It is a <button> with aria-haspopup="dialog", aria-label="Open picture: ${captions[0]}" and a zoom-in cursor.`,
      `${many(s) ? `The pictures are: ${captions.map((c) => `"${c}"`).join(', ')}. Use each description` : `The picture is "${captions[0]}". Use the description`} as the alt text of the large picture${s.showCaption ? ', and show it as a caption (a <figcaption>, 15px) below the picture' : ''}.`,
      `Build the viewer with the native <dialog> element, full screen (100% wide and tall, no border, a transparent background), and open it with showModal(), so the page behind is inert and the focus stays in the viewer. Style the ::backdrop: ${backdropWords(s)}. It fades in over 200ms.`,
      `Show ${many(s) ? 'one picture at a time' : 'the picture'} in a <figure>, centred, up to 960px wide and never taller than the screen, in a ${s.frameColour} frame with 8px padding and ${s.radius}px corners.`,
      `In the top right corner, a round 44px Close button (a 20px cross icon, Material Symbols: close, with aria-label="Close") in ${s.frameColour} with a ${t.text} icon and a small shadow.`,
      counter(s) ? `In the top left corner, a counter such as "1 of ${s.count}" (14px semibold, ${t.text} on a ${s.frameColour} pill) in an aria-live="polite" region, so screen readers hear the change.` : '',
      many(s) ? `On the left and right of the picture, round 48px Previous and Next buttons in the same colours, with a 24px ${iconWords(s.arrowIcon)} for Next, and the same icon turned to face left for Previous. Give them aria-label="Previous picture" and aria-label="Next picture", and hide the icons from screen readers. The Left and Right arrow keys also move between pictures.` : '',
      many(s) ? (s.loop ? 'After the last picture, Next goes back to the first one, and Previous goes from the first to the last.' : 'Disable Previous on the first picture and Next on the last one (40% opacity).') : '',
      `The Escape key and the Close button close the viewer${s.backdropClose ? ', and so does a click on the dark area around the picture' : ''}. When it closes, the focus goes back to the small picture that opened it.`,
      `Use ${fontWords(t)}. Focus state: a 2px ${t.focus} focus ring on each button.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      s.showCaption && contrastWarning('The caption', t.text, s.frameColour),
      counter(s) && contrastWarning('The counter', t.text, s.frameColour),
      contrastWarning('The icons on the buttons', t.text, s.frameColour, 3),
    ];
  },
};
