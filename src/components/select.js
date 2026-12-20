import { dedent, escapeHtml, rule, sheet, splitOptions, when } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fieldControls, fieldFill, fieldIcon, fieldPromptParts, fieldRules, labelHtml, stateAttrs } from './field-style.js';
import { ICON_HELP, SELECT_ICONS, iconOptions, iconSvg, iconWords } from './icons.js';

export default {
  id: 'select',
  name: 'Select',
  // The gallery tile, the hover card and the Theme window show a simple example: no hint text.
  thumb: { hint: '' },
  group: 'Inputs',
  aliases: ['dropdown', 'dropdown list', 'select menu', 'picker', 'pick list'],
  phrases: ['box with an arrow that opens a list', 'click to choose from a list', 'list that drops down', 'pick one option from a menu', 'choose your country box', 'menu with a down arrow', 'closed list you cannot type in', 'drop down to pick one item'],
  summary: 'A closed box that opens a list, so you can choose one option.',
  use: 'Use a select for a choice from a long list that people know, for example a country. For fewer than six options, radio buttons are often easier.',
  lookalikes: [
    { name: 'Combo box', note: 'A combo box lets you type to filter the list. A select only lets you choose.' },
    { name: 'Dropdown menu', note: 'A dropdown menu lists actions, for example "Rename" or "Delete". A select lists values for a form.' },
    { name: 'Radio buttons', note: 'Radio buttons show all the options at the same time. A select hides them until you open it.' },
  ],
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Country' },
    { key: 'options', type: 'textarea', label: 'Options (one on each line)', default: 'United Kingdom\nIreland\nFrance\nGermany\nSpain' },
    { key: 'placeholder', type: 'text', label: 'First line (no choice yet)', default: 'Choose a country', help: 'Text on the first line before people choose, for example "Choose a country". Leave it empty to start with the first option chosen.' },
    { key: 'hint', type: 'text', label: 'Hint text', default: '', help: 'Short help under the label. It stays in view while people type, and screen readers read it with the field.' },
    {
      key: 'arrow', type: 'choice', section: 'Content', label: 'Arrow', default: 'chevronDown', options: iconOptions(SELECT_ICONS),
      help: 'Only arrows that point down, or up and down, show that a list opens.', helpLink: ICON_HELP.helpLink,
    },
    ...fieldControls(),
    { key: 'arrowColour', type: 'colour', label: 'Arrow colour', from: 'text' },
    { key: 'errorText', type: 'text', section: 'Behaviour', label: 'Error message', default: 'Choose a country', showIf: (s) => s.state === 'error' },
  ],

  render(s, t) {
    const id = 'select';
    const options = splitOptions(s.options);
    const attrs = stateAttrs(s, id, s.hint ? `${id}-hint` : '');
    const lines = [
      s.placeholder && `<option value="">${escapeHtml(s.placeholder)}</option>`,
      ...options.map((o) => `<option>${escapeHtml(o)}</option>`),
    ].filter(Boolean);
    const html = dedent(`
      <div class="field">
        ${labelHtml(id, escapeHtml(s.label || 'Label'), s)}
        <div class="field__control select">
          ${when(s.icon !== 'none', fieldIcon(s))}
          <select class="field__input select__control" id="${id}" name="${id}"${attrs}>
            ${lines.join('\n            ')}
          </select>
          ${iconSvg(s.arrow, 20, 'select__arrow')}
        </div>
        ${when(s.hint, `<p class="field__hint" id="${id}-hint">${escapeHtml(s.hint)}</p>`)}
        ${when(s.state === 'error', `<p class="field__error" id="${id}-error">${escapeHtml(s.errorText)}</p>`)}
      </div>
    `);
    const css = sheet(
      fieldRules(s, t, '.select__control', '.field__control'),
      rule('.select__control', ['appearance: none;', 'padding-right: 44px;', 'cursor: pointer;']),
      rule('.select__arrow', ['position: absolute;', 'top: 50%;', `right: ${s.variant === 'underlined' ? 2 : 14}px;`, 'transform: translateY(-50%);', `color: ${s.arrowColour};`, 'pointer-events: none;']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const options = splitOptions(s.options);
    return [
      `Add a select (a native <select> dropdown list) labelled "${s.label || 'Label'}".`,
      options.length ? `Options: ${options.map((o) => `"${o}"`).join(', ')}.` : '',
      s.placeholder ? `Make the first option "${s.placeholder}", with an empty value, so that no choice is made at the start.` : 'Start with the first option chosen.',
      `Remove the browser arrow with appearance: none, and draw a 20px ${iconWords(s.arrow)} in ${s.arrowColour} near the right edge. Keep the native <select>, so it works with a keyboard and on phones.`,
      s.hint ? `Put the hint text "${s.hint}" below the field, and connect it with aria-describedby.` : '',
      ...fieldPromptParts(s, t, s.errorText),
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const fill = s.variant === 'underlined' ? t.background : fieldFill(s, t);
    return [
      contrastWarning('The text in the select', t.text, fill),
      contrastWarning('The border of the select', s.borderColour, t.background, 3),
      contrastWarning('The arrow', s.arrowColour, fill, 3),
    ];
  },
};
