import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, iconOptions, iconSvg, iconWords } from './icons.js';

// Icons for a rating. Each one is a closed shape, so it can be drawn filled or as an outline.
defineIcons({
  inBThumbUp: { label: 'Thumb up', material: 'thumb_up', paths: '<path d="M7 10v10H4V10Z"/><path d="M7 10l4-7a2 2 0 0 1 3 2l-1 4h6a2 2 0 0 1 2 2.3l-1.4 7A2 2 0 0 1 17.6 20H7"/>' },
  inBCircle: { label: 'Circle', material: 'circle', paths: '<circle cx="12" cy="12" r="8"/>' },
  inBSquare: { label: 'Square', material: 'square', paths: '<rect x="4" y="4" width="16" height="16" rx="3"/>' },
  inBDiamond: { label: 'Diamond', material: 'diamond', paths: '<path d="M12 3 21 12 12 21 3 12Z"/>' },
  inBBolt: { label: 'Lightning', material: 'bolt', paths: '<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>' },
  inBFlame: { label: 'Flame', material: 'local_fire_department', paths: '<path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-3 2-5 5-5 8a7 7 0 0 0 7 7Z"/>' },
  inBDrop: { label: 'Drop', material: 'water_drop', paths: '<path d="M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12Z"/>' },
  inBSun: { label: 'Sun', material: 'sunny', paths: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m4.9 19.1 1.4-1.4"/><path d="m17.7 6.3 1.4-1.4"/>' },
});
const RATING_ICONS = ['star', 'heart', 'inBThumbUp', 'inBCircle', 'inBSquare', 'inBDiamond', 'inBBolt', 'inBFlame', 'inBDrop', 'inBSun'];

const SIZES = { small: 20, medium: 28, large: 36 };

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const isDisplay = (s) => s.mode === 'display';
const showsValue = (s) => isDisplay(s) && s.showValue;

// The chosen value stays between 0 and the number of items.
const valueOf = (s) => Math.min(s.value, s.count);

export default {
  id: 'rating',
  name: 'Rating',
  // The gallery tile, the hover card and the Theme window show a simple example: the input.
  thumb: { mode: 'input' },
  group: 'Inputs',
  aliases: ['star rating', 'rating stars', 'review stars', 'score input'],
  phrases: ['row of stars to click', 'give it five stars', 'stars out of five', 'rate this product', 'score with stars', 'leave a star review', 'how many stars would you give', 'hearts to show how much you like it'],
  summary: 'A row of stars or other icons. You choose how many to fill, to give a score, for example 4 out of 5.',
  use: 'Use a rating to collect or show a quick score, for example for a product or a stay. Ask for words in a text area when you need reasons.',
  lookalikes: [
    { name: 'Radio buttons', note: 'A rating is a group of radio buttons drawn as icons. Choosing one also fills the icons before it.' },
    { name: 'Slider', note: 'A slider chooses a number along a line, often from a much larger range.' },
    { name: 'Statistic', note: 'A statistic shows a number as text. A rating shows a score as a row of icons.' },
  ],
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Rate your stay' },
    {
      key: 'mode', type: 'choice', section: 'Behaviour', label: 'Use', default: 'input',
      help: 'Display only shows a score that people cannot change, for example an average of reviews.',
      options: [{ value: 'input', label: 'Input' }, { value: 'display', label: 'Display only' }],
    },
    { key: 'count', type: 'range', section: 'Content', label: 'Number of icons', min: 3, max: 10, step: 1, unit: '', default: 5 },
    { key: 'value', type: 'range', section: 'Content', label: 'Starting score', min: 0, max: 10, step: 1, unit: '', default: 4, help: 'It cannot be more than the number of icons. 0 means no score.' },
    { key: 'showValue', type: 'toggle', section: 'Content', label: 'Show the score as text', default: true, help: 'Adds the score in words after the icons, for example "4 out of 5".', showIf: isDisplay },
    { key: 'icon', type: 'choice', section: 'Content', label: 'Icon', default: 'star', options: iconOptions(RATING_ICONS), ...ICON_HELP },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'gap', type: 'range', label: 'Space between icons', min: 0, max: 16, step: 1, unit: 'px', default: 4 },
    { key: 'filledColour', type: 'colour', label: 'Filled colour', from: 'link' },
    { key: 'emptyColour', type: 'colour', label: 'Empty colour', from: 'border' },
    {
      key: 'emptyStyle', type: 'choice', label: 'Empty icons', default: 'outline',
      options: [{ value: 'outline', label: 'Outline' }, { value: 'solid', label: 'Solid' }],
    },
  ],

  render(s, t) {
    const id = 'rating';
    const size = SIZES[s.size];
    const value = valueOf(s);
    const label = escapeHtml(s.label || 'Rating');
    const icon = iconSvg(s.icon, size, 'rating__icon');
    const out = `out of ${s.count}`;

    let html;
    if (isDisplay(s)) {
      const icons = Array.from({ length: s.count }, (_, i) => iconSvg(s.icon, size, `rating__icon${i < value ? ' rating__icon--on' : ''}`));
      html = dedent(`
        <div class="rating rating--display">
          <p class="rating__label">${label}</p>
          <div class="rating__row">
            <div class="rating__items" role="img" aria-label="Rated ${value} ${out}">
              ${icons.join('\n              ')}
            </div>
            ${when(showsValue(s), `<span class="rating__value" aria-hidden="true">${value} ${out}</span>`)}
          </div>
        </div>
      `);
    } else {
      const items = Array.from({ length: s.count }, (_, i) => [
        `<input class="rating__input" type="radio" id="${id}-${i + 1}" name="${id}" value="${i + 1}"${i + 1 === value ? ' checked' : ''}>`,
        `<label class="rating__item" for="${id}-${i + 1}">${icon}<span class="rating__text">${i + 1} ${out}</span></label>`,
      ].join(''));
      html = dedent(`
        <fieldset class="rating">
          <legend class="rating__label">${label}</legend>
          <div class="rating__items">
            ${items.join('\n            ')}
          </div>
        </fieldset>
      `);
    }

    const on = ['color: var(--rating-on);', 'fill: currentColor;'];
    const off = ['color: var(--rating-off);', `fill: ${s.emptyStyle === 'solid' ? 'currentColor' : 'none'};`];
    const hidden = [
      'position: absolute;', 'width: 1px;', 'height: 1px;', 'margin: -1px;', 'padding: 0;',
      'overflow: hidden;', 'clip-path: inset(50%);', 'white-space: nowrap;', 'border: 0;',
    ];
    const css = sheet(
      rule('.rating', [
        `--rating-on: ${s.filledColour};`, `--rating-off: ${s.emptyColour};`,
        'display: grid;', 'gap: 6px;', 'margin: 0;', 'padding: 0;', 'border: 0;', 'min-width: 0;',
        `font-family: ${fontStack(t)};`, `color: ${t.text};`,
      ]),
      rule('.rating__label', ['margin: 0;', 'padding: 0;', 'font-size: 15px;', 'font-weight: 600;']),
      rule('.rating__items', ['position: relative;', 'display: flex;', 'align-items: center;', `gap: ${s.gap}px;`]),
      rule('.rating__icon', ['display: block;', 'flex: none;', ...off]),
      isDisplay(s)
        ? [
          rule('.rating__row', ['display: flex;', 'align-items: center;', 'gap: 12px;']),
          rule('.rating__icon--on', on),
          showsValue(s) && rule('.rating__value', ['font-size: 15px;', `color: ${t.muted};`]),
          // The page has no focusable part in display mode. This rule is for a link that wraps it.
          rule('.rating--display a:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
        ]
        : [
          rule('.rating__input,\n.rating__text', hidden),
          rule('.rating__item', ['display: inline-flex;', 'padding: 2px;', 'border-radius: 4px;', 'cursor: pointer;']),
          // The chosen icon and each icon before it are filled.
          rule('.rating__input:checked + .rating__item .rating__icon,\n.rating__item:has(~ .rating__input:checked) .rating__icon', on),
          // While the pointer is over the row, fill the icons up to the pointer instead.
          rule('.rating__items:hover .rating__item .rating__icon', off),
          rule('.rating__items:hover .rating__item:hover .rating__icon,\n.rating__items:hover .rating__item:has(~ .rating__item:hover) .rating__icon', on),
          rule('.rating__input:focus-visible + .rating__item', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
          rule('.rating__icon', ['transition: transform 150ms ease-out;']),
          rule('.rating__item:hover .rating__icon', ['transform: scale(1.1);']),
          rule('@media (prefers-reduced-motion: reduce)', ['.rating__icon { transition: none; }', '.rating__item:hover .rating__icon { transform: none; }']),
        ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const value = valueOf(s);
    const empty = s.emptyStyle === 'solid' ? `filled with ${s.emptyColour}` : `drawn as a 2px ${s.emptyColour} outline with no fill`;
    const look = `Draw each icon at ${size}px, ${s.gap}px apart. A filled icon is solid ${s.filledColour}. An empty icon is ${empty}.`;
    if (isDisplay(s)) {
      return [
        `Add a rating display (a read-only star rating) that shows ${value} out of ${s.count}, with the label "${s.label || 'Rating'}" above it in 15px semibold text, in ${fontWords(t)}.`,
        `Show a row of ${s.count} icons, each a ${iconWords(s.icon)}: the first ${value} filled, and the rest empty. ${look}`,
        'It is not an input, so people cannot change it and it gets no keyboard focus.',
        `Put the icons in one element with role="img" and aria-label="Rated ${value} out of ${s.count}", and hide each icon from screen readers with aria-hidden="true".`,
        showsValue(s) ? `After the icons, show the text "${value} out of ${s.count}" in 15px ${t.muted}, hidden from screen readers because the label already says it.` : '',
      ].filter(Boolean).join(' ');
    }
    return [
      `Add a rating input (a star rating) with the question "${s.label || 'Rating'}" and a row of ${s.count} icons, each a ${iconWords(s.icon)}.`,
      `Build it as a <fieldset> with a <legend> in 15px semibold text, in ${fontWords(t)}, and ${s.count} radio buttons with the same name, values 1 to ${s.count}. After each radio button, put a <label> that holds the icon and visually hidden text, for example "3 out of ${s.count}". Hide the radio buttons visually (not with display: none), so they keep the keyboard and screen reader support: Tab goes to the group, and the arrow keys change the score.`,
      value ? `Start with ${value} chosen.` : 'Start with no score chosen.',
      look,
      'Fill the chosen icon and each icon before it, with CSS only: input:checked + label, and label:has(~ input:checked). While the pointer is over the row, fill the icons up to the pointer instead, and make the icon under the pointer 10% larger. Stop that animation for prefers-reduced-motion.',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the icon of the radio button that has keyboard focus.`,
      'Hide the icons from screen readers with aria-hidden="true".',
    ].join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The label', t.text, t.background),
      contrastWarning('The filled icons', s.filledColour, t.background, 3),
      contrastWarning('The empty icons', s.emptyColour, t.background, 3),
      showsValue(s) ? contrastWarning('The score text', t.muted, t.background) : null,
    ];
  },
};
