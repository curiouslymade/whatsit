import { dedent, escapeHtml, listOf, rule, sheet, splitOptions } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { iconSvg } from './icons.js';

// Why native checkboxes (and radio buttons for single choice), not buttons with aria-pressed:
// - they work with no JavaScript: a click on the label turns the chip on and off;
// - they send their values with a form, so a filter page also works when a script fails;
// - screen readers read "checkbox, checked" or "radio button, 1 of 5", and the Space key and the
//   arrow keys work as people expect, with no extra code.
// Buttons with aria-pressed need a script to change their state, so they break more easily.

const SIZES = {
  small: { height: 28, padX: 12, font: 13, icon: 14, words: 'small (28px tall)' },
  medium: { height: 32, padX: 14, font: 14, icon: 16, words: 'medium (32px tall)' },
  large: { height: 40, padX: 18, font: 16, icon: 18, words: 'large (40px tall)' },
};

const ON_WORDS = {
  none: 'No chip is on at the start.',
  first: 'The first chip is on at the start.',
  two: 'The first two chips are on at the start.',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const single = (s) => s.choice === 'single';
const rounded = (s) => s.shape === 'rounded';
const items = (s) => {
  const list = splitOptions(s.chips);
  return list.length ? list : ['Chip'];
};
// With single choice, only one chip can be on, so "First two" turns on only the first.
const isOn = (s, i) => (s.on === 'none' ? false : i === 0 || (s.on === 'two' && i === 1 && !single(s)));
const radiusOf = (s, size) => ({ pill: size.height / 2, rounded: s.radius, square: 0 }[s.shape]);

export default {
  id: 'filter-chips',
  name: 'Filter chips',
  // The gallery tile, the hover card and the Theme window show a simple example: three chips and no label.
  thumb: { showLegend: false, chips: 'Vegetarian\nVegan\nQuick' },
  group: 'Selection',
  aliases: ['filter pills', 'choice chips', 'toggle chips', 'facet chips', 'filter tags'],
  phrases: ['small rounded tags to filter', 'pills you click to filter results', 'tags above search results', 'bubbles to narrow down a list', 'rounded labels you turn on and off', 'category buttons above a list', 'filter tags with a tick', 'little oval buttons for options'],
  summary: 'A row of small rounded buttons that you turn on and off to filter a list, for example to show only vegetarian recipes.',
  use: 'Use filter chips above a list or search results, for a few quick filters. For a long list of filters, use checkboxes in a sidebar.',
  lookalikes: [
    { name: 'Tag', note: 'A tag is a label that shows a fact about an item, such as "New". You cannot turn it on or off.' },
    { name: 'Checkbox', note: 'Checkboxes do the same job, with a box and a label. Chips are more compact and look like buttons.' },
    { name: 'Segmented control', note: 'A segmented control is one joined bar where exactly one option is always chosen.' },
    { name: 'Toggle button', note: 'A toggle button is one button that stays pressed in or not. Chips are a group of them for filters.' },
  ],
  controls: [
    { key: 'legend', type: 'text', label: 'Label (legend)', default: 'Filter recipes', help: 'Screen readers read it with the chips, also when it is hidden.' },
    { key: 'showLegend', type: 'toggle', section: 'Content', label: 'Show the label', default: true },
    { key: 'chips', type: 'textarea', label: 'Chips (one on each line)', default: 'Vegetarian\nVegan\nGluten free\nUnder 30 minutes\nBudget' },
    {
      key: 'on', type: 'choice', section: 'Content', label: 'On at the start', default: 'first',
      help: 'When only one chip can be on, "First two" turns on only the first chip.',
      options: [{ value: 'none', label: 'None' }, { value: 'first', label: 'First' }, { value: 'two', label: 'First two' }],
    },
    {
      key: 'choice', type: 'choice', section: 'Behaviour', label: 'How many can be on', default: 'multiple',
      help: 'With only one, the chips work like radio buttons. When one chip turns on, the others turn off.',
      options: [{ value: 'multiple', label: 'Many' }, { value: 'single', label: 'Only one' }],
    },
    { key: 'tick', type: 'toggle', section: 'Content', label: 'Tick when on', default: true, help: 'A tick shows which chips are on, so people do not need to see the colour.' },
    {
      key: 'shape', type: 'choice', label: 'Shape', default: 'pill',
      options: [{ value: 'pill', label: 'Pill' }, { value: 'rounded', label: 'Rounded' }, { value: 'square', label: 'Square' }],
    },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 2, max: 12, step: 1, unit: 'px', from: 'radius', showIf: rounded },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'colour', type: 'colour', label: 'Colour when on', from: 'accent' },
    { key: 'textColour', type: 'colour', label: 'Text colour when on', from: 'onAccent' },
    { key: 'borderColour', type: 'colour', label: 'Border colour', from: 'border' },
    {
      key: 'layout', type: 'choice', label: 'Layout', default: 'wrap',
      options: [{ value: 'wrap', label: 'Wrap onto more lines' }, { value: 'scroll', label: 'One row that scrolls' }],
    },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const type = single(s) ? 'radio' : 'checkbox';
    const tick = s.tick ? iconSvg('check', size.icon, 'filter-chips__tick') : '';
    const chips = items(s).flatMap((text, i) => {
      const id = `filter-chips-${i + 1}`;
      return [
        `<input class="filter-chips__input" type="${type}" id="${id}" name="filter-chips" value="${escapeHtml(text)}"${isOn(s, i) ? ' checked' : ''}>`,
        `<label class="filter-chips__chip" for="${id}">${tick}${escapeHtml(text)}</label>`,
      ];
    });
    const html = dedent(`
      <fieldset class="filter-chips">
        <legend class="filter-chips__legend">${escapeHtml(s.legend || 'Filter')}</legend>
        <div class="filter-chips__list">
          ${chips.join(`\n${' '.repeat(10)}`)}
        </div>
      </fieldset>
    `);

    const scroll = s.layout === 'scroll';
    const css = sheet(
      rule('.filter-chips', ['margin: 0;', 'padding: 0;', 'border: 0;', 'min-width: 0;', 'width: 100%;', 'max-width: 560px;', `font-family: ${fontStack(t)};`, `color: ${t.text};`]),
      rule('.filter-chips__legend', s.showLegend
        ? ['padding: 0;', 'margin-bottom: 8px;', 'font-size: 15px;', 'font-weight: 600;']
        : ['position: absolute;', 'width: 1px;', 'height: 1px;', 'padding: 0;', 'margin: -1px;', 'overflow: hidden;', 'clip: rect(0 0 0 0);', 'white-space: nowrap;', 'border: 0;']),
      rule('.filter-chips__list', [
        'position: relative;', 'display: flex;', 'gap: 8px;',
        scroll ? 'flex-wrap: nowrap;' : 'flex-wrap: wrap;',
        // The padding keeps the focus ring inside the scrolling row, where it would be cut off.
        scroll && 'overflow-x: auto;', scroll && 'padding: 4px;', scroll && 'scrollbar-width: thin;',
      ]),
      // The real checkboxes are hidden from view. The labels show the state, and the keyboard still works.
      rule('.filter-chips__input', ['position: absolute;', 'width: 1px;', 'height: 1px;', 'margin: 0;', 'opacity: 0;', 'pointer-events: none;']),
      rule('.filter-chips__chip', [
        'display: inline-flex;', 'align-items: center;', 'gap: 6px;', 'flex: none;', 'box-sizing: border-box;',
        `min-height: ${size.height}px;`, `padding: 0 ${size.padX}px;`,
        `border: 1px solid ${s.borderColour};`, `border-radius: ${radiusOf(s, size)}px;`,
        `background: ${t.surface};`, `color: ${t.text};`, `font-size: ${size.font}px;`, 'font-weight: 500;',
        'white-space: nowrap;', 'cursor: pointer;', 'user-select: none;', 'transition: background-color 150ms ease-out;',
      ]),
      rule('.filter-chips__input:not(:checked) + .filter-chips__chip:hover', [`background: ${mixHex(t.text, t.surface, 0.06)};`]),
      rule('.filter-chips__input:checked + .filter-chips__chip', [`border-color: ${s.colour};`, `background: ${s.colour};`, `color: ${s.textColour};`]),
      rule('.filter-chips__input:focus-visible + .filter-chips__chip', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      s.tick && [
        rule('.filter-chips__tick', ['flex: none;', 'display: none;']),
        rule('.filter-chips__input:checked + .filter-chips__chip .filter-chips__tick', ['display: block;']),
      ],
      rule('@media (prefers-reduced-motion: reduce)', ['.filter-chips__chip { transition: none; }']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const list = items(s);
    const shape = { pill: 'pill-shaped (fully rounded ends)', rounded: `with a ${s.radius}px corner radius`, square: 'with square corners' }[s.shape];
    return [
      `Add filter chips (also called filter pills) for "${s.legend || 'Filter'}": ${listOf(list.map((c) => `"${c}"`))}.`,
      single(s)
        ? 'Only one chip can be on at a time: build each chip from a native <input type="radio">, all with the same name, so turning one on turns the others off and the arrow keys move between them.'
        : 'People can turn on as many chips as they want: build each chip from a native <input type="checkbox">.',
      `Put a <label for> after each input that shows the chip, and hide the input from view (opacity 0 and 1px in size) but keep it in the page, so the keyboard and screen readers still use it. This works with no JavaScript and sends the values with a form. Put the group in a <fieldset> with a <legend>${s.showLegend ? ' shown above the chips in 15px semibold text' : ' that is hidden from view but read by screen readers (a visually hidden class)'}.`,
      single(s) ? ON_WORDS[s.on === 'none' ? 'none' : 'first'] : ON_WORDS[s.on],
      `Each chip is ${size.words}, ${shape}, with ${size.padX}px padding on each side, ${size.font}px medium-weight text in ${fontWords(t)}, a 1px ${s.borderColour} border, a ${t.surface} background and ${t.text} text. Put 8px between chips.`,
      `When a chip is on: background and border ${s.colour}, text ${s.textColour}.${s.tick ? ` Show a ${size.icon}px tick icon (Material Symbols: check) before the words, 6px from them, so the state does not depend only on colour. Hide the tick from screen readers.` : ''}`,
      s.layout === 'scroll'
        ? 'Keep the chips in one row that scrolls sideways when they do not fit (overflow-x: auto), with 4px padding so the focus ring is not cut off.'
        : 'Let the chips wrap onto more lines when they do not fit.',
      `Hover state: a light grey tint on chips that are off. Focus state: a 2px ${t.focus} focus ring, 2px outside the chip of the input that has focus. Space turns a chip on and off.`,
      'When the chips change, update the list they filter at once, and tell screen reader users how many results there are now, in an aria-live="polite" region.',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The words on a chip that is off', t.text, t.surface),
      contrastWarning('The words on a chip that is on', s.textColour, s.colour),
      contrastWarning('The border of the chips', s.borderColour, t.background, 3),
      s.showLegend ? contrastWarning('The label', t.text, t.background) : null,
    ];
  },
};
