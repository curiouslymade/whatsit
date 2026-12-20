import { dedent, escapeHtml, rule, sheet, splitOptions, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fieldControls, fieldFill, fieldIcon, fieldPromptParts, fieldRules, hasCorners, labelHtml, stateAttrs } from './field-style.js';

export default {
  id: 'combo-box',
  name: 'Combo box',
  // The gallery tile, the hover card and the Theme window show a simple example: no icon, not required.
  thumb: { icon: 'none', required: false, state: 'default' },
  group: 'Inputs',
  aliases: ['combobox', 'autocomplete', 'autosuggest', 'typeahead', 'type-ahead search', 'editable dropdown'],
  phrases: ['box that suggests answers as you type', 'type and pick from a list', 'dropdown you can type in', 'suggestions appear while typing', 'start typing to see matches', 'search and choose from a list', 'type a few letters to find a city', 'list that filters as you type'],
  summary: 'A text field that shows a list of suggestions as you type, so you can choose one or keep typing.',
  use: 'Use a combo box for a long list, when typing a few letters is quicker than scrolling, for example a country or a city.',
  lookalikes: [
    { name: 'Select', note: 'A select only lets you choose from its list. A combo box lets you type to filter the list.' },
    { name: 'Search field', note: 'A search field sends what you type to a search. A combo box helps you fill a field with one value from a list.' },
    { name: 'Text field', note: 'A text field has no list of suggestions.' },
  ],
  behaviour: 'combo-box',
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Country' },
    {
      key: 'options', type: 'textarea', label: 'Options (one on each line)',
      default: 'Australia\nAustria\nBelgium\nCanada\nFrance\nGermany\nIreland\nItaly\nNetherlands\nSpain\nUnited Kingdom\nUnited States',
    },
    { key: 'placeholder', type: 'text', label: 'Placeholder', default: 'Start typing a country', help: 'Grey text inside the empty field, for example "Start typing a country". It disappears when the person types.' },
    { key: 'highlight', type: 'toggle', label: 'Show the matching letters in bold', default: true },
    { key: 'showAll', type: 'toggle', label: 'Show the whole list on focus', default: false, help: 'Opens the full list when people click or tab into the field. Otherwise the list opens when they type or press the Down arrow key.' },
    ...fieldControls(),
    { key: 'errorText', type: 'text', section: 'Behaviour', label: 'Error message', default: 'Choose a country from the list', showIf: (s) => s.state === 'error' },
  ],

  render(s, t) {
    const id = 'combo-box';
    const label = escapeHtml(s.label || 'Label');
    const options = splitOptions(s.options);
    const attrs = stateAttrs(s, id);
    const data = `${s.highlight ? ' data-highlight' : ''}${s.showAll ? ' data-show-all' : ''}`;
    const items = options.map((o, i) => `<li class="combo-box__option" id="${id}-option-${i + 1}" role="option" aria-selected="false">${escapeHtml(o)}</li>`);
    const html = dedent(`
      <div class="field combo-box"${data}>
        ${labelHtml(id, label, s)}
        <div class="field__control">
          ${when(s.icon !== 'none', fieldIcon(s))}
          <input class="field__input combo-box__input" id="${id}" name="${id}" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-list" autocomplete="off"${s.placeholder ? ` placeholder="${escapeHtml(s.placeholder)}"` : ''}${attrs}>
          <ul class="combo-box__list" id="${id}-list" role="listbox" aria-label="${label}" hidden>
            ${items.join('\n            ')}
          </ul>
        </div>
        <p class="combo-box__status" role="status"></p>
        ${when(s.state === 'error', `<p class="field__error" id="${id}-error">${escapeHtml(s.errorText)}</p>`)}
      </div>
    `);

    const radius = hasCorners(s) ? s.radius : 0;
    const css = sheet(
      fieldRules(s, t, '.field__input', '.field__control'),
      rule('.field__input::placeholder', [`color: ${t.muted};`, 'opacity: 0.8;']),
      rule('.combo-box__list', [
        'position: absolute;', 'top: calc(100% + 4px);', 'left: 0;', 'right: 0;', 'z-index: 10;',
        'box-sizing: border-box;', 'max-height: 240px;', 'overflow-y: auto;', 'margin: 0;', 'padding: 4px;', 'list-style: none;',
        `border: 1px solid ${s.borderColour};`, `border-radius: ${radius}px;`, `background: ${t.surface};`,
        'box-shadow: 0 4px 12px rgb(0 0 0 / 0.15);',
      ]),
      rule('.combo-box__option', [
        'padding: 8px 12px;', `border-radius: ${Math.min(radius, 6)}px;`, `color: ${t.text};`, 'font-size: 16px;', 'cursor: pointer;',
      ]),
      rule('.combo-box__option:hover', [`background: ${mixHex(t.text, t.surface, 0.06)};`]),
      // The option that the arrow keys moved to. The focus stays in the text field.
      rule('.combo-box__option[aria-selected="true"]', [`background: ${mixHex(t.text, t.surface, 0.1)};`, `box-shadow: inset 3px 0 0 ${t.focus};`]),
      s.highlight && rule('.combo-box__match', ['background: transparent;', 'color: inherit;', 'font-weight: 700;']),
      // The status message is for screen readers only.
      rule('.combo-box__status', [
        'position: absolute;', 'width: 1px;', 'height: 1px;', 'margin: -1px;', 'padding: 0;',
        'overflow: hidden;', 'clip-path: inset(50%);', 'white-space: nowrap;', 'border: 0;',
      ]),
    );
    return { html, css };
  },

  prompt(s, t) {
    const options = splitOptions(s.options);
    return [
      `Add a combo box (also called an autocomplete or typeahead) labelled "${s.label || 'Label'}": a text field that shows a list of suggestions below it, and filters the list as the person types.`,
      options.length ? `Suggestions: ${options.map((o) => `"${o}"`).join(', ')}.` : 'Add the suggestions as a list.',
      s.placeholder ? `Placeholder text: "${s.placeholder}".` : 'No placeholder text.',
      'Follow the ARIA 1.2 combobox pattern: an <input type="text"> with role="combobox", aria-autocomplete="list", aria-expanded (true when the list is open), aria-controls (the id of the list) and autocomplete="off". The list is a <ul> with role="listbox", and each suggestion is an <li> with role="option" and its own id.',
      'Show only the suggestions that contain the typed text, without matching capital letters.',
      s.highlight ? 'Show the matching letters of each suggestion in bold, with a <mark> element that has no background. Build it with textContent, never innerHTML.' : '',
      s.showAll ? 'When the field gets focus, open the whole list.' : 'Open the list when the person types, or presses the Down arrow key.',
      'Keyboard: Down and Up arrows move through the suggestions and wrap at the ends. Keep the focus in the text field, and point aria-activedescendant at the current suggestion, with aria-selected="true" on it. Enter chooses it, puts its text in the field and closes the list. Escape closes the list, or clears the field when the list is closed. A click on a suggestion chooses it too. Close the list when the field loses focus.',
      `Draw the list just below the field, 4px from it, with a ${t.surface} background, a 1px ${s.borderColour} border${hasCorners(s) ? `, a ${s.radius}px corner radius` : ''}, a soft shadow, 4px padding and at most 240px tall, with a scroll bar if needed. Each suggestion has 8px by 12px padding and 16px ${t.text} text. Show the current suggestion with a ${mixHex(t.text, t.surface, 0.1)} background and a 3px ${t.focus} bar at its left edge.`,
      'Add a visually hidden status message with role="status" that says how many suggestions there are, for example "5 suggestions", or "No suggestions".',
      ...fieldPromptParts(s, t, s.errorText),
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const fill = s.variant === 'underlined' ? t.background : fieldFill(s, t);
    return [
      contrastWarning('The text in the field', t.text, fill),
      contrastWarning('The border of the field', s.borderColour, t.background, 3),
      contrastWarning('The suggestions', t.text, mixHex(t.text, t.surface, 0.1)),
    ];
  },
};
