import { dedent, escapeHtml, listOf, rule, sheet, splitOptions, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';

// "ring" is the width of the coloured ring around the dot of a chosen radio button.
const SIZES = {
  small: { circle: 16, ring: 5, gap: 8, words: 'small (16px circles)' },
  medium: { circle: 20, ring: 6, gap: 10, words: 'medium (20px circles)' },
  large: { circle: 24, ring: 7, gap: 12, words: 'large (24px circles)' },
};

const SELECTED_WORDS = {
  none: 'No option is chosen at the start, so people make a real choice.',
  first: 'The first option is chosen at the start (it has the checked attribute).',
  second: 'The second option is chosen at the start (it has the checked attribute).',
  last: 'The last option is chosen at the start (it has the checked attribute).',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const cards = (s) => s.layout === 'cards';
const hasError = (s) => s.state === 'error';
const disabled = (s) => s.state === 'disabled';
const items = (s) => {
  const list = splitOptions(s.options);
  return list.length ? list : ['Option'];
};
// One description on each line. Commas are allowed in a description, so split on new lines only.
const descriptions = (s) => (cards(s) ? String(s.descriptions ?? '').split('\n').map((d) => d.trim()) : []);

// The place in the list of the option that is chosen at the start, or -1 for none.
function selectedIndex(s, count) {
  return { none: -1, first: 0, second: Math.min(1, count - 1), last: count - 1 }[s.selected];
}

export default {
  id: 'radio-buttons',
  name: 'Radio buttons',
  // The gallery tile, the hover card and the Theme window show a simple example: no hint text.
  thumb: { hint: '' },
  group: 'Selection',
  aliases: ['radio group', 'radios', 'option buttons', 'radio list'],
  phrases: ['small circles to pick one', 'round dots to choose one option', 'pick only one from a list', 'circle with a dot in the middle', 'multiple choice circles', 'empty circles next to options', 'choose one answer', 'filled dot shows your choice'],
  summary: 'A list of round buttons where you can choose only one option. When you choose one, the one you chose before is cleared.',
  use: 'Use radio buttons when people must choose one option from a short list, usually 2 to 6, and must see all the options. For a long list, use a select.',
  lookalikes: [
    { name: 'Checkbox', note: 'Checkboxes are square, and you can tick more than one. With radio buttons, you can choose only one.' },
    { name: 'Select', note: 'A select hides the options in a list that opens. Radio buttons show all the options at the same time.' },
    { name: 'Segmented control', note: 'A segmented control is a row of joined buttons that does the same job. It suits 2 to 5 short options, often to change a view.' },
  ],
  controls: [
    { key: 'legend', type: 'text', label: 'Question (legend)', default: 'How should we contact you?', help: 'The legend names the whole group. Screen readers read it with the options.' },
    { key: 'options', type: 'textarea', label: 'Options (one on each line)', default: 'Email\nPhone\nText message' },
    {
      key: 'descriptions', type: 'textarea', label: 'Descriptions (one on each line)', showIf: cards,
      default: 'We reply in one working day\nWe call between 9am and 5pm\nWe send a short text to your mobile',
      help: 'The first line goes on the first card, and so on.',
    },
    {
      key: 'selected', type: 'choice', section: 'Content', label: 'Chosen at the start', default: 'first',
      help: 'When no option is chosen at the start, people must make a real choice.',
      options: [{ value: 'none', label: 'None' }, { value: 'first', label: 'First' }, { value: 'second', label: 'Second' }, { value: 'last', label: 'Last' }],
    },
    { key: 'hint', type: 'text', label: 'Hint text', default: 'Choose one.', help: 'Short extra guidance below the question. Screen readers read it with the options.' },
    {
      key: 'layout', type: 'choice', label: 'Layout', default: 'stacked',
      options: [{ value: 'stacked', label: 'One below the other' }, { value: 'inline', label: 'In a row' }, { value: 'cards', label: 'Cards' }],
    },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'colour', type: 'colour', label: 'Colour when chosen', from: 'accent' },
    { key: 'dotColour', type: 'colour', label: 'Dot colour', from: 'onAccent' },
    { key: 'borderColour', type: 'colour', label: 'Border colour', from: 'border' },
    { key: 'cardColour', type: 'colour', label: 'Card colour', from: 'surface', showIf: cards },
    { key: 'radius', type: 'range', label: 'Card corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: cards },
    {
      key: 'state', type: 'choice', section: 'Behaviour', label: 'State', default: 'default',
      help: 'Error shows a message when the answer is not valid. Disabled shows that people cannot change the choice.',
      options: [{ value: 'default', label: 'Normal' }, { value: 'error', label: 'Error' }, { value: 'disabled', label: 'Disabled' }],
    },
    { key: 'errorText', type: 'text', section: 'Behaviour', label: 'Error message', default: 'Choose how we should contact you', showIf: hasError },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const list = items(s);
    const descs = descriptions(s);
    const chosen = selectedIndex(s, list.length);
    const described = [s.hint && 'radio-buttons-hint', hasError(s) && 'radio-buttons-error'].filter(Boolean).join(' ');

    const options = list.flatMap((text, i) => {
      const id = `radio-buttons-${i + 1}`;
      const desc = descs[i] ? escapeHtml(descs[i]) : '';
      return [
        '<div class="radio-buttons__item">',
        `  <input class="radio-buttons__input" type="radio" id="${id}" name="radio-buttons" value="${escapeHtml(text)}"${desc ? ` aria-describedby="${id}-desc"` : ''}${i === chosen ? ' checked' : ''}>`,
        `  <label class="radio-buttons__label" for="${id}">${escapeHtml(text)}</label>`,
        desc && `  <p class="radio-buttons__desc" id="${id}-desc">${desc}</p>`,
        '</div>',
      ].filter(Boolean);
    });
    const html = dedent(`
      <fieldset class="radio-buttons"${described ? ` aria-describedby="${described}"` : ''}${disabled(s) ? ' disabled' : ''}>
        <legend class="radio-buttons__legend">${escapeHtml(s.legend || 'Choose one option')}</legend>
        ${when(s.hint, `<p class="radio-buttons__hint" id="radio-buttons-hint">${escapeHtml(s.hint)}</p>`)}
        ${when(hasError(s), `<p class="radio-buttons__error" id="radio-buttons-error">${escapeHtml(s.errorText)}</p>`)}
        <div class="radio-buttons__list">
          ${options.join(`\n${' '.repeat(10)}`)}
        </div>
      </fieldset>
    `);

    const border = hasError(s) ? t.error : s.borderColour;
    const css = sheet(
      rule('.radio-buttons', [
        'margin: 0;', 'padding: 0;', 'border: 0;', 'min-width: 0;', 'width: 100%;', 'max-width: 400px;',
        `font-family: ${fontStack(t)};`, 'font-size: 16px;', `color: ${t.text};`,
      ]),
      rule('.radio-buttons__legend', ['padding: 0;', 'margin-bottom: 8px;', 'font-size: 17px;', 'font-weight: 600;']),
      rule('.radio-buttons__hint', ['margin: -4px 0 12px;', 'font-size: 14px;', `color: ${t.muted};`]),
      hasError(s) && rule('.radio-buttons__error', ['margin: 0 0 12px;', 'font-size: 14px;', 'font-weight: 600;', `color: ${t.error};`]),
      rule('.radio-buttons__list', s.layout === 'inline'
        ? ['display: flex;', 'flex-wrap: wrap;', 'gap: 12px 24px;']
        : ['display: grid;', `gap: ${cards(s) ? 8 : 12}px;`]),
      rule('.radio-buttons__item', [
        'display: grid;', `grid-template-columns: ${size.circle}px 1fr;`, 'align-items: center;', `column-gap: ${size.gap}px;`,
        cards(s) && 'position: relative;', cards(s) && 'padding: 12px 16px;',
        cards(s) && `border: 1px solid ${border};`, cards(s) && `border-radius: ${s.radius}px;`, cards(s) && `background: ${s.cardColour};`,
      ]),
      cards(s) && [
        rule('.radio-buttons__item:has(.radio-buttons__input:checked)', [`border-color: ${s.colour};`, `box-shadow: inset 0 0 0 1px ${s.colour};`, `background: ${mixHex(s.colour, s.cardColour, 0.08)};`]),
        rule('.radio-buttons__item:hover:not(:has(:disabled))', [`border-color: ${s.colour};`]),
      ],
      rule('.radio-buttons__input', [
        'appearance: none;', 'margin: 0;', `width: ${size.circle}px;`, `height: ${size.circle}px;`, 'box-sizing: border-box;',
        `border: 2px solid ${border};`, 'border-radius: 50%;', `background: ${t.surface};`, 'cursor: pointer;',
      ]),
      rule('.radio-buttons__input:checked', [
        `border-color: ${s.colour};`, `background: ${s.dotColour};`, `box-shadow: inset 0 0 0 ${size.ring - 2}px ${s.colour};`,
      ]),
      rule('.radio-buttons__input:hover:not(:disabled)', [`border-color: ${s.colour};`]),
      rule('.radio-buttons__input:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      rule('.radio-buttons__label', ['cursor: pointer;', cards(s) && 'font-weight: 600;']),
      // The label covers the whole card, so a click anywhere on the card chooses it.
      cards(s) && rule('.radio-buttons__label::after', ['content: "";', 'position: absolute;', 'inset: 0;', `border-radius: ${s.radius}px;`]),
      cards(s) && rule('.radio-buttons__desc', ['grid-column: 2;', 'margin: 2px 0 0;', 'font-size: 14px;', `color: ${t.muted};`]),
      disabled(s) && [
        rule('.radio-buttons:disabled', ['opacity: 0.5;']),
        rule('.radio-buttons:disabled .radio-buttons__input,\n.radio-buttons:disabled .radio-buttons__label', ['cursor: not-allowed;']),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const list = items(s);
    const descs = descriptions(s);
    const border = hasError(s) ? t.error : s.borderColour;
    return [
      `Add a group of radio buttons (a radio group) for the question "${s.legend || 'Choose one option'}". People can choose only one option.`,
      `Put the group in a <fieldset>, with the question in its <legend> (17px semibold), so screen readers read the question with the options. Options: ${listOf(list.map((o) => `"${o}"`))}. Each option is a native <input type="radio"> with the same name attribute and its own <label for>, so a click on the words also chooses it.`,
      SELECTED_WORDS[s.selected],
      s.hint ? `Put the hint text "${s.hint}" in 14px ${t.muted} below the legend, and connect it to the fieldset with aria-describedby.` : '',
      {
        stacked: 'Put the options one below the other, 12px apart.',
        inline: 'Put the options in a row that wraps, 24px apart.',
        cards: `Show each option as a card: a ${s.cardColour} box with a 1px ${border} border, a ${s.radius}px corner radius, 12px by 16px padding and 8px between cards. Make the label semibold${descs.some(Boolean) ? `, and put a 14px ${t.muted} description below it, connected to its radio button with aria-describedby. Descriptions: ${listOf(list.map((o, i) => descs[i] && `"${descs[i]}" for "${o}"`))}` : ''}. Stretch the label over the whole card with a ::after pseudo-element, so a click anywhere on the card chooses it. Give the chosen card a 2px ${s.colour} border and a light ${mixHex(s.colour, s.cardColour, 0.08)} background.`,
      }[s.layout],
      `Size: ${size.words}, ${size.gap}px from the label. Labels: 16px, in ${fontWords(t)}, ${t.text}.`,
      `Draw custom circles: remove the browser look with appearance: none, then give each circle a 2px ${border} border and a ${t.surface} background. When chosen, fill the circle with ${s.colour} and show a ${s.dotColour} dot in the middle (an inset box-shadow of ${s.colour} around a ${s.dotColour} background). On hover, change the border to ${s.colour}.`,
      hasError(s) ? `Show the error state: change the borders to ${t.error}, and show the error message "${s.errorText}" in 14px semibold ${t.error} text below the legend. Connect it to the fieldset with aria-describedby.` : '',
      disabled(s) ? 'Show the group in the disabled state: add the disabled attribute to the fieldset, so every option is disabled, and show it at 50% opacity with a not-allowed cursor.' : '',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the circle. The Tab key moves into the group and out of it. The arrow keys move between the options and choose them. Screen readers read the legend, the label, "radio button", and the position, for example "1 of ${list.length}".`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const bg = cards(s) ? s.cardColour : t.background;
    return [
      contrastWarning('The labels', t.text, bg),
      cards(s) ? contrastWarning('The label on the chosen card', t.text, mixHex(s.colour, s.cardColour, 0.08)) : null,
      cards(s) ? contrastWarning('The descriptions', t.muted, s.cardColour) : null,
      s.hint ? contrastWarning('The hint text', t.muted, t.background) : null,
      contrastWarning('The border of the circles', hasError(s) ? t.error : s.borderColour, bg, 3),
      contrastWarning('The dot', s.dotColour, s.colour, 3),
      hasError(s) ? contrastWarning('The error message', t.error, t.background) : null,
    ];
  },
};
