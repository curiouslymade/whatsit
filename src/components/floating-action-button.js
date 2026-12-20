import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, icon, iconOptions, iconSvg, iconWords } from './icons.js';

// Icons for the main action of a page. Only the keys that do not exist yet are added, so the file
// can load again (for example after a change in the development server).
const NEW_ICONS = {
  actCompose: { label: 'Write', material: 'edit_square', paths: '<path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/><path d="M18.5 3.5a2.1 2.1 0 0 1 3 3L13 15l-4 1 1-4 8.5-8.5Z"/>' },
  actChat: { label: 'Chat', material: 'chat_bubble', paths: '<path d="M4 5h16v11H9l-5 4V5Z"/>' },
};
defineIcons(Object.fromEntries(Object.entries(NEW_ICONS).filter(([key]) => !icon(key))));

const ICONS = ['plus', 'actCompose', 'actChat', 'send', 'phone', 'search', 'download', 'heart', 'star', 'check'];

const SIZES = {
  small: { box: 40, icon: 20, font: 14, padX: 12, words: 'small (40px)' },
  medium: { box: 56, icon: 24, font: 15, padX: 16, words: 'medium (56px)' },
  large: { box: 72, icon: 32, font: 17, padX: 24, words: 'large (72px)' },
};

const SHADOWS = {
  small: { rest: '0 2px 6px rgb(0 0 0 / 0.25)', hover: '0 4px 10px rgb(0 0 0 / 0.3)', words: 'a small shadow' },
  large: { rest: '0 6px 16px rgb(0 0 0 / 0.3)', hover: '0 8px 22px rgb(0 0 0 / 0.35)', words: 'a large, soft shadow' },
};

const WEIGHTS = { 400: 'regular', 500: 'medium', 600: 'semibold', 700: 'bold' };

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const extended = (s) => s.extended;
const rounded = (s) => s.shape === 'rounded';
const radiusOf = (s, size) => (rounded(s) ? s.radius : size.box / 2);
const hasShadow = (s) => s.shadow !== 'none';

export default {
  id: 'floating-action-button',
  name: 'Floating action button',
  // The gallery tile, the hover card and the Theme window show a simple example: the icon only.
  thumb: { extended: false },
  group: 'Actions',
  aliases: ['FAB', 'extended FAB', 'floating button', 'action button'],
  phrases: ['round button in the bottom corner', 'plus button floating over the page', 'circle button that stays on screen', 'big plus in the corner', 'button that hovers over content', 'compose button bottom right', 'add new button in a circle', 'button that does not scroll'],
  summary: 'A round button that floats above the page in a corner, for the main action of the screen.',
  use: 'Use one floating action button for the most important action of a screen, for example "New message" in an email app. Do not use one for small or less common actions.',
  lookalikes: [
    { name: 'Icon button', note: 'An icon button sits in the page with the other content. A floating action button floats above the page and stays in the corner when you scroll.' },
    { name: 'Back to top button', note: 'A back to top button also floats in a corner, but it only moves you to the top of the page.' },
    { name: 'Button', note: 'A button sits in the page next to the content that it acts on.' },
  ],
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'New message', help: 'Screen readers read the label, also when it is hidden.' },
    { key: 'icon', type: 'choice', section: 'Content', label: 'Icon', default: 'actCompose', options: iconOptions(ICONS), ...ICON_HELP },
    { key: 'extended', type: 'toggle', section: 'Content', label: 'Show the label', default: true, help: 'A floating action button with the icon and the label is an extended FAB. Without the label, it shows only the icon.' },
    {
      key: 'position', type: 'choice', label: 'Corner', default: 'end',
      options: [{ value: 'end', label: 'Bottom right' }, { value: 'start', label: 'Bottom left' }, { value: 'centre', label: 'Bottom centre' }],
    },
    { key: 'offset', type: 'range', label: 'Space from the edges', min: 8, max: 48, step: 4, unit: 'px', default: 24 },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    {
      key: 'shape', type: 'choice', label: 'Shape', default: 'circle',
      options: [{ value: 'circle', label: 'Round' }, { value: 'rounded', label: 'Rounded square' }],
    },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: rounded },
    { key: 'colour', type: 'colour', label: 'Button colour', from: 'accent' },
    { key: 'iconColour', type: 'colour', label: 'Icon and label colour', from: 'onAccent' },
    {
      key: 'weight', type: 'choice', label: 'Label weight', default: '600', showIf: extended,
      options: [{ value: '400', label: 'Regular' }, { value: '500', label: 'Medium' }, { value: '600', label: 'Semibold' }, { value: '700', label: 'Bold' }],
    },
    {
      key: 'shadow', type: 'choice', label: 'Shadow', default: 'large',
      options: [{ value: 'none', label: 'None' }, { value: 'small', label: 'Small' }, { value: 'large', label: 'Large' }],
    },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const label = escapeHtml(s.label || 'New item');
    const inner = iconSvg(s.icon, size.icon, 'fab__icon') + (extended(s) ? `<span class="fab__label">${label}</span>` : '');
    const html = `<button class="fab${extended(s) ? ' fab--extended' : ''}" type="button"${extended(s) ? '' : ` aria-label="${label}"`}>${inner}</button>`;

    const place = {
      end: [`right: ${s.offset}px;`],
      start: [`left: ${s.offset}px;`],
      centre: ['left: 50%;', 'transform: translateX(-50%);'],
    }[s.position];
    const shadow = SHADOWS[s.shadow];
    const css = sheet(
      rule('.fab', [
        'position: fixed;', `bottom: ${s.offset}px;`, ...place, 'z-index: 100;',
        'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'gap: 12px;',
        'box-sizing: border-box;', `height: ${size.box}px;`,
        extended(s) ? `min-width: ${size.box}px;` : `width: ${size.box}px;`,
        extended(s) ? `padding: 0 ${size.padX + 4}px 0 ${size.padX}px;` : 'padding: 0;',
        'border: 0;', `border-radius: ${radiusOf(s, size)}px;`,
        `background: ${s.colour};`, `color: ${s.iconColour};`,
        hasShadow(s) && `box-shadow: ${shadow.rest};`,
        extended(s) && `font-family: ${fontStack(t)};`,
        extended(s) && `font-size: ${size.font}px;`,
        extended(s) && `font-weight: ${s.weight};`,
        extended(s) && 'line-height: 1;',
        'cursor: pointer;',
        'transition: background-color 150ms ease-out, box-shadow 150ms ease-out;',
      ]),
      rule('.fab__icon', ['flex: none;']),
      rule('.fab:hover', [`background: ${mixHex(s.colour, '#000000', 0.85)};`, hasShadow(s) && `box-shadow: ${shadow.hover};`]),
      rule('.fab:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 3px;']),
      rule('@media (prefers-reduced-motion: reduce)', ['.fab { transition: none; }']),
    );
    // In the preview, the button floats in a corner of the example box, not of the whole page.
    const previewCss = '.stage { position: relative; min-height: 140px; overflow: hidden; }\n.fab { position: absolute; }';
    return { html, css, previewCss };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const name = s.label || 'New item';
    const corner = {
      end: `in the bottom-right corner, ${s.offset}px from the bottom and right edges of the window`,
      start: `in the bottom-left corner, ${s.offset}px from the bottom and left edges of the window`,
      centre: `at the bottom centre of the window, ${s.offset}px from the bottom edge`,
    }[s.position];
    const shape = rounded(s) ? `a ${s.radius}px corner radius` : extended(s) ? 'fully round ends (a pill shape)' : 'a circle shape';
    return [
      extended(s)
        ? `Add an extended floating action button (an extended FAB): a button that floats above the page and shows a ${size.icon}px ${iconWords(s.icon)} and the label "${name}".`
        : `Add a floating action button (FAB): a button that floats above the page and shows only a ${size.icon}px ${iconWords(s.icon)}. Give it aria-label="${name}", so screen readers read "${name}, button".`,
      `Use a real <button type="button">. Hide the icon from screen readers with aria-hidden="true".`,
      `Fix it ${corner}, with position: fixed and a z-index of 100, so it stays in place when the page scrolls. Add space at the bottom of the page, so the button does not cover the last content.`,
      extended(s)
        ? `It is ${size.box}px tall, with ${size.padX}px padding on the left, ${size.padX + 4}px on the right, 12px between the icon and the label, and ${shape}. The label is ${size.font}px ${WEIGHTS[s.weight]} text in ${fontWords(t)}.`
        : `It is ${size.box}px by ${size.box}px, ${size.words}, with ${shape} and the icon in the centre.`,
      `Background ${s.colour}, icon${extended(s) ? ' and label' : ''} ${s.iconColour}.`,
      hasShadow(s) ? `Give it ${SHADOWS[s.shadow].words}, so it looks raised above the page.` : 'Do not give it a shadow.',
      `Hover state: make the background about 15% darker${hasShadow(s) ? ' and the shadow a little larger' : ''}.`,
      `Focus state: a 2px ${t.focus} focus ring, 3px outside the button.`,
      'Put it after the main content in the HTML, so the keyboard reaches it in a logical order. Show only one floating action button on a screen.',
    ].filter(Boolean).join(' ');
  },

  checks(s) {
    return [
      contrastWarning('The icon on the button', s.iconColour, s.colour, 3),
      extended(s) ? contrastWarning('The label on the button', s.iconColour, s.colour) : null,
    ];
  },
};
