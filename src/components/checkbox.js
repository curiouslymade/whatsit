import { dedent, escapeHtml, listOf, rule, sheet, splitOptions, when } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';

const SIZES = {
  small: { box: 16, gap: 8, words: 'small (16px boxes)' },
  medium: { box: 20, gap: 10, words: 'medium (20px boxes)' },
  large: { box: 24, gap: 12, words: 'large (24px boxes)' },
};

// Which options are ticked at the start, by their place in the list (0 is the first).
const TICKED = {
  none: () => false,
  first: (i) => i === 0,
  two: (i) => i < 2,
  all: () => true,
};
const TICKED_WORDS = {
  none: 'No box is ticked at the start.',
  first: 'The first box is ticked at the start.',
  two: 'The first two boxes are ticked at the start.',
  all: 'All the boxes are ticked at the start.',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasError = (s) => s.state === 'error';
const disabled = (s) => s.state === 'disabled';
const items = (s) => {
  const list = splitOptions(s.options);
  return list.length ? list : ['Option'];
};

// A tick and a dash, drawn over the box. CSS shows the tick when the box is ticked, and the dash
// when a "Select all" box is only partly ticked (indeterminate).
const MARK = '<svg class="checkbox__mark" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path class="checkbox__tick" d="M19 7 10 16.5 5 11.5"/><path class="checkbox__dash" d="M6 12h12"/></svg>';

function itemHtml(id, label, attrs, extraClass = '') {
  return [
    `<div class="checkbox__item${extraClass}">`,
    '  <span class="checkbox__control">',
    `    <input class="checkbox__input" type="checkbox" id="${id}"${attrs}>`,
    `    ${MARK}`,
    '  </span>',
    `  <label class="checkbox__label" for="${id}">${label}</label>`,
    '</div>',
  ];
}

export default {
  id: 'checkbox',
  name: 'Checkbox',
  // The gallery tile, the hover card and the Theme window show a simple example: no hint text and three options.
  thumb: { hint: '', options: 'Product news\nEvents near you\nSpecial offers' },
  group: 'Selection',
  aliases: ['check box', 'tick box', 'checkbox group', 'checklist'],
  phrases: ['small square you tick', 'box with a tick in it', 'tick to agree to terms', 'square with a check mark', 'choose more than one option', 'remember me box', 'list of options with ticks', 'empty square next to text'],
  summary: 'A small square box that you tick to choose an option. In a group, you can tick none, one or more of the options.',
  use: 'Use checkboxes when people can choose more than one option, or for one yes or no answer, such as "I agree to the terms". When people must choose only one option, use radio buttons.',
  lookalikes: [
    { name: 'Radio buttons', note: 'Radio buttons are round, and you can choose only one option in the group. With checkboxes, you can choose many.' },
    { name: 'Toggle switch', note: 'A switch turns a setting on or off at once. A checkbox is often part of a form that you send with a button.' },
    { name: 'Filter chips', note: 'Filter chips do the same job as checkboxes, but they look like small rounded buttons in a row. They are often used to filter a list.' },
  ],
  behaviour: 'checkbox',
  controls: [
    { key: 'legend', type: 'text', label: 'Question (legend)', default: 'Which emails do you want?', help: 'The legend names the whole group. Screen readers read it before each option.' },
    { key: 'options', type: 'textarea', label: 'Options (one on each line)', default: 'Product news\nEvents near you\nSpecial offers\nTips and guides' },
    {
      key: 'checked', type: 'choice', section: 'Content', label: 'Ticked at the start', default: 'first',
      options: [{ value: 'none', label: 'None' }, { value: 'first', label: 'First' }, { value: 'two', label: 'First two' }, { value: 'all', label: 'All' }],
    },
    {
      key: 'selectAll', type: 'toggle', section: 'Content', label: 'A "Select all" box', default: false,
      help: 'It ticks or clears every option. When only some are ticked, it shows a dash (it is "indeterminate").',
    },
    { key: 'hint', type: 'text', label: 'Hint text', default: 'Choose all that apply.', help: 'Short extra guidance below the question. Screen readers read it with the options.' },
    {
      key: 'layout', type: 'choice', label: 'Layout', default: 'stacked',
      options: [{ value: 'stacked', label: 'One below the other' }, { value: 'inline', label: 'In a row' }],
    },
    {
      key: 'labelSide', type: 'choice', label: 'Label position', default: 'after',
      options: [{ value: 'after', label: 'After the box' }, { value: 'before', label: 'Before the box' }],
    },
    {
      key: 'size', type: 'choice', label: 'Box size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'radius', type: 'range', label: 'Box corner radius', min: 0, max: 6, step: 1, unit: 'px', default: 4, help: 'Keep the corners small. A round box looks like a radio button.' },
    { key: 'boxColour', type: 'colour', label: 'Box colour when ticked', from: 'accent' },
    { key: 'tickColour', type: 'colour', label: 'Tick colour', from: 'onAccent' },
    { key: 'borderColour', type: 'colour', label: 'Border colour', from: 'border' },
    {
      key: 'state', type: 'choice', section: 'Behaviour', label: 'State', default: 'default',
      help: 'Error shows a message when the answer is not valid. Disabled shows that people cannot change the options.',
      options: [{ value: 'default', label: 'Normal' }, { value: 'error', label: 'Error' }, { value: 'disabled', label: 'Disabled' }],
    },
    { key: 'errorText', type: 'text', section: 'Behaviour', label: 'Error message', default: 'Choose at least one type of email', showIf: hasError },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const list = items(s);
    const ids = list.map((_, i) => `checkbox-${i + 1}`);
    const ticked = list.map((_, i) => TICKED[s.checked](i));
    const described = [s.hint && 'checkbox-hint', hasError(s) && 'checkbox-error'].filter(Boolean).join(' ');

    const options = list.flatMap((text, i) => itemHtml(ids[i], escapeHtml(text), `${ticked[i] ? ' checked' : ''}`));
    // The "Select all" box is ticked only when every option is ticked. The script shows the dash.
    const all = s.selectAll
      ? itemHtml('checkbox-all', 'Select all', ` aria-controls="${ids.join(' ')}"${ticked.every(Boolean) ? ' checked' : ''}`, ' checkbox__item--all')
      : [];
    // The lines of each list go in at the indent of the line that holds them.
    const html = dedent(`
      <fieldset class="checkbox"${described ? ` aria-describedby="${described}"` : ''}${disabled(s) ? ' disabled' : ''}>
        <legend class="checkbox__legend">${escapeHtml(s.legend || 'Choose options')}</legend>
        ${when(s.hint, `<p class="checkbox__hint" id="checkbox-hint">${escapeHtml(s.hint)}</p>`)}
        ${when(hasError(s), `<p class="checkbox__error" id="checkbox-error">${escapeHtml(s.errorText)}</p>`)}
        ${when(s.selectAll, all.join(`\n${' '.repeat(8)}`))}
        <div class="checkbox__list${s.selectAll ? ' checkbox__list--nested' : ''}">
          ${options.join(`\n${' '.repeat(10)}`)}
        </div>
      </fieldset>
    `);

    const before = s.labelSide === 'before';
    const css = sheet(
      rule('.checkbox', [
        'margin: 0;', 'padding: 0;', 'border: 0;', 'min-width: 0;', 'width: 100%;', 'max-width: 360px;',
        `font-family: ${fontStack(t)};`, 'font-size: 16px;', `color: ${t.text};`,
      ]),
      rule('.checkbox__legend', ['padding: 0;', 'margin-bottom: 8px;', 'font-size: 17px;', 'font-weight: 600;']),
      rule('.checkbox__hint', ['margin: -4px 0 12px;', 'font-size: 14px;', `color: ${t.muted};`]),
      hasError(s) && rule('.checkbox__error', ['margin: 0 0 12px;', 'font-size: 14px;', 'font-weight: 600;', `color: ${t.error};`]),
      rule('.checkbox__list', s.layout === 'inline'
        ? ['display: flex;', 'flex-wrap: wrap;', 'gap: 12px 24px;']
        : ['display: grid;', 'gap: 12px;']),
      s.selectAll && rule('.checkbox__list--nested', ['margin-top: 12px;', `padding-${before ? 'right' : 'left'}: ${size.box + size.gap}px;`]),
      rule('.checkbox__item', [
        'display: flex;', 'align-items: center;', `gap: ${size.gap}px;`,
        before && 'flex-direction: row-reverse;', before && s.layout === 'stacked' && 'justify-content: space-between;',
      ]),
      rule('.checkbox__control', ['position: relative;', 'flex: none;', `width: ${size.box}px;`, `height: ${size.box}px;`]),
      rule('.checkbox__input', [
        'appearance: none;', 'margin: 0;', 'width: 100%;', 'height: 100%;', 'box-sizing: border-box;',
        `border: 2px solid ${hasError(s) ? t.error : s.borderColour};`, `border-radius: ${s.radius}px;`,
        `background: ${t.surface};`, 'cursor: pointer;',
      ]),
      rule('.checkbox__input:checked,\n.checkbox__input:indeterminate', [`border-color: ${s.boxColour};`, `background: ${s.boxColour};`]),
      rule('.checkbox__input:hover:not(:disabled)', [`border-color: ${s.boxColour};`]),
      rule('.checkbox__input:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      rule('.checkbox__mark', ['position: absolute;', 'inset: 0;', 'width: 100%;', 'height: 100%;', `color: ${s.tickColour};`, 'pointer-events: none;']),
      rule('.checkbox__tick,\n.checkbox__dash', ['display: none;']),
      rule('.checkbox__input:checked:not(:indeterminate) + .checkbox__mark .checkbox__tick', ['display: inline;']),
      rule('.checkbox__input:indeterminate + .checkbox__mark .checkbox__dash', ['display: inline;']),
      rule('.checkbox__label', ['cursor: pointer;']),
      s.selectAll && rule('.checkbox__item--all .checkbox__label', ['font-weight: 600;']),
      disabled(s) && [
        rule('.checkbox:disabled', ['opacity: 0.5;']),
        rule('.checkbox:disabled .checkbox__input,\n.checkbox:disabled .checkbox__label', ['cursor: not-allowed;']),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const list = items(s);
    return [
      `Add a group of checkboxes (also called tick boxes) for the question "${s.legend || 'Choose options'}".`,
      `Put the group in a <fieldset>, with the question in its <legend> (17px semibold), so screen readers read the question with each option. Options: ${listOf(list.map((o) => `"${o}"`))}. Each option is a native <input type="checkbox"> with its own <label for>, so a click on the words also ticks the box.`,
      TICKED_WORDS[s.checked],
      s.hint ? `Put the hint text "${s.hint}" in 14px ${t.muted} below the legend, and connect it to the fieldset with aria-describedby.` : '',
      s.selectAll ? 'Above the options, add a "Select all" checkbox in semibold text, and indent the options below it. A small script ticks or clears every option when it changes. When some, but not all, options are ticked, the script sets its indeterminate property to true, so it shows a dash and screen readers read "mixed". Give it aria-controls with the ids of the options.' : '',
      s.layout === 'inline' ? 'Put the options in a row that wraps, 24px apart.' : 'Put the options one below the other, 12px apart.',
      s.labelSide === 'before' ? `Put each label before its box${s.layout === 'stacked' ? ', with the boxes lined up at the right end' : ''}.` : 'Put each label after its box.',
      `Size: ${size.words}, ${size.gap}px from the label. Labels: 16px, in ${fontWords(t)}, ${t.text}.`,
      `Draw custom boxes: remove the browser look with appearance: none, then give each box a 2px ${s.borderColour} border, a ${s.radius}px corner radius and a ${t.surface} background. When ticked, fill the box with ${s.boxColour} and draw a ${s.tickColour} tick on it with an SVG that is hidden from screen readers. On hover, change the border to ${s.boxColour}.`,
      hasError(s) ? `Show the error state: change the box borders to ${t.error}, and show the error message "${s.errorText}" in 14px semibold ${t.error} text below the legend. Connect it to the fieldset with aria-describedby.` : '',
      disabled(s) ? 'Show the group in the disabled state: add the disabled attribute to the fieldset, so every box is disabled, and show it at 50% opacity with a not-allowed cursor.' : '',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the box. The Space key ticks and clears the box that has focus.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The labels', t.text, t.background),
      s.hint ? contrastWarning('The hint text', t.muted, t.background) : null,
      contrastWarning('The border of the boxes', hasError(s) ? t.error : s.borderColour, t.background, 3),
      contrastWarning('The tick', s.tickColour, s.boxColour, 3),
      hasError(s) ? contrastWarning('The error message', t.error, t.background) : null,
    ];
  },
};
