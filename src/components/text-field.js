import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fieldControls, fieldFill, fieldIcon, fieldPromptParts, fieldRules, labelHtml, stateAttrs } from './field-style.js';

const TYPES = {
  text: { autocomplete: '', words: 'plain text' },
  email: { autocomplete: 'email', words: 'an email address (type="email", autocomplete="email")' },
  tel: { autocomplete: 'tel', words: 'a phone number (type="tel", autocomplete="tel")' },
  url: { autocomplete: 'url', words: 'a web address (type="url")' },
  search: { autocomplete: '', words: 'a search term (type="search")' },
};

export default {
  id: 'text-field',
  name: 'Text field',
  // The gallery tile, the hover card and the Theme window show a simple example: no hint text.
  thumb: { hint: '' },
  group: 'Inputs',
  aliases: ['text input', 'input field', 'text box', 'form field'],
  phrases: ['box to type your name in', 'one line box to type in', 'blank box on a form', 'place to enter your email', 'empty bar where you write', 'single line answer box', 'box with a label above it', 'where you fill in your details'],
  summary: 'A box for one line of text, such as a name or an email address.',
  use: 'Use a text field for short answers. Use a text area for answers longer than one line.',
  lookalikes: [
    { name: 'Text area', note: 'A text area is taller and takes many lines of text, for example a message.' },
    { name: 'Combo box', note: 'A combo box is a text field that also shows a list of suggestions as you type.' },
  ],
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Email address' },
    {
      key: 'type', type: 'choice', section: 'Content', label: 'Type of value', default: 'email',
      help: 'The type tells phones which keyboard to show, and helps the browser fill the field.',
      options: [
        { value: 'text', label: 'Text' }, { value: 'email', label: 'Email' }, { value: 'tel', label: 'Phone' },
        { value: 'url', label: 'URL' }, { value: 'search', label: 'Search' },
      ],
    },
    { key: 'placeholder', type: 'text', label: 'Placeholder', default: 'name@example.com', help: 'Grey example text inside the empty field. It disappears when the person types, so do not put instructions here.' },
    { key: 'hint', type: 'text', label: 'Hint text', default: 'We only use this to send your receipt.', help: 'Short help under the label. It stays in view while people type, and screen readers read it with the field.' },
    ...fieldControls(),
    { key: 'errorText', type: 'text', section: 'Behaviour', label: 'Error message', default: 'Enter an email address, like name@example.com', showIf: (s) => s.state === 'error' },
  ],

  render(s, t) {
    const id = 'text-field';
    const type = TYPES[s.type];
    const attrs = stateAttrs(s, id, s.hint ? `${id}-hint` : '');
    const html = dedent(`
      <div class="field">
        ${labelHtml(id, escapeHtml(s.label || 'Label'), s)}
        <div class="field__control">
          ${when(s.icon !== 'none', fieldIcon(s))}
          <input class="field__input" id="${id}" name="${s.type}" type="${s.type}"${type.autocomplete ? ` autocomplete="${type.autocomplete}"` : ''}${s.placeholder ? ` placeholder="${escapeHtml(s.placeholder)}"` : ''}${attrs}>
        </div>
        ${when(s.hint, `<p class="field__hint" id="${id}-hint">${escapeHtml(s.hint)}</p>`)}
        ${when(s.state === 'error', `<p class="field__error" id="${id}-error">${escapeHtml(s.errorText)}</p>`)}
      </div>
    `);
    const css = sheet(
      fieldRules(s, t, '.field__input', '.field__control'),
      rule('.field__input::placeholder', [`color: ${t.muted};`, 'opacity: 0.8;']),
    );
    return { html, css };
  },

  prompt(s, t) {
    return [
      `Add a text field (a single-line text input) labelled "${s.label || 'Label'}" for ${TYPES[s.type].words}.`,
      s.placeholder ? `Placeholder text: "${s.placeholder}".` : 'No placeholder text.',
      s.hint ? `Put the hint text "${s.hint}" below the field, and connect it with aria-describedby.` : '',
      ...fieldPromptParts(s, t, s.errorText),
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const fill = s.variant === 'underlined' ? t.background : fieldFill(s, t);
    return [
      contrastWarning('The text in the field', t.text, fill),
      contrastWarning('The border of the field', s.borderColour, t.background, 3),
    ];
  },
};
