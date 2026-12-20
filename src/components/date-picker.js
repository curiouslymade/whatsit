import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrast, contrastWarning } from '../lib/colour.js';
import { fieldControls, fieldFill, fieldIcon, fieldPromptParts, fieldRules, labelHtml, stateAttrs } from './field-style.js';

// A date in the form that the input uses: YYYY-MM-DD. Other text is ignored.
const validDate = (v) => {
  const text = String(v ?? '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) ? text : '';
};

// The earliest and the latest date that people can choose. If the two are the wrong way round, swap them.
function limits(s) {
  const [a, b] = [validDate(s.min), validDate(s.max)];
  return a && b && a > b ? [b, a] : [a, b];
}

// The colour inside the field. The browser draws its calendar icon and pop-up in light or dark
// colours, so tell it which one suits the field (color-scheme).
const fillOf = (s, t) => (s.variant === 'underlined' ? t.background : fieldFill(s, t));
const scheme = (s, t) => (contrast(fillOf(s, t), '#000000') >= contrast(fillOf(s, t), '#ffffff') ? 'light' : 'dark');

export default {
  id: 'date-picker',
  name: 'Date picker',
  // The gallery tile, the hover card and the Theme window show a simple example: no hint text.
  thumb: { hint: '' },
  group: 'Inputs',
  aliases: ['date input', 'date field', 'calendar picker', 'datepicker'],
  phrases: ['calendar that pops up to pick a day', 'box to choose a date', 'little calendar in a form', 'pick a day from a month grid', 'choose your booking date', 'date of birth box', 'calendar icon in a field', 'select day month and year'],
  summary: 'A field for a date, with a calendar that opens so you can choose a day.',
  use: 'Use the browser\'s own date picker (input type="date"). It is the most accessible choice: it works with a keyboard and a screen reader, shows the date in the format of the visitor\'s country, and uses the phone\'s own date wheel. For a date that people know without a calendar, such as a date of birth, three small text fields (day, month and year) are often easier.',
  lookalikes: [
    { name: 'Time picker', note: 'A time picker takes a time of day, such as 14:30. A date picker takes a day of the year.' },
    { name: 'Text field', note: 'A text field takes any text. A date picker takes only a real date, and has a calendar.' },
  ],
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Delivery date' },
    { key: 'hint', type: 'text', label: 'Hint text', default: 'We deliver from Monday to Saturday.', help: 'Short help under the label. It stays in view while people type, and screen readers read it with the field.' },
    { key: 'min', type: 'text', label: 'Earliest date', default: '', help: 'The first date that people can choose. Write it as year-month-day, for example 2027-01-31. Leave it empty for no limit.' },
    { key: 'max', type: 'text', label: 'Latest date', default: '', help: 'The last date that people can choose. Write it as year-month-day. Leave it empty for no limit.' },
    ...fieldControls(),
    { key: 'errorText', type: 'text', section: 'Behaviour', label: 'Error message', default: 'Choose a delivery date', showIf: (s) => s.state === 'error' },
  ],

  render(s, t) {
    const id = 'date';
    const [min, max] = limits(s);
    const attrs = stateAttrs(s, id, s.hint ? `${id}-hint` : '');
    const html = dedent(`
      <div class="field date-picker">
        ${labelHtml(id, escapeHtml(s.label || 'Label'), s)}
        <div class="field__control">
          ${when(s.icon !== 'none', fieldIcon(s))}
          <input class="field__input date-picker__input" id="${id}" name="${id}" type="date"${min ? ` min="${min}"` : ''}${max ? ` max="${max}"` : ''}${attrs}>
        </div>
        ${when(s.hint, `<p class="field__hint" id="${id}-hint">${escapeHtml(s.hint)}</p>`)}
        ${when(s.state === 'error', `<p class="field__error" id="${id}-error">${escapeHtml(s.errorText)}</p>`)}
      </div>
    `);
    const css = sheet(
      fieldRules(s, t, '.date-picker__input', '.field__control'),
      rule('.date-picker__input', [`color-scheme: ${scheme(s, t)};`, 'padding-right: 8px;']),
      rule('.date-picker__input::-webkit-calendar-picker-indicator', ['cursor: pointer;']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const [min, max] = limits(s);
    const range = min && max
      ? `Only allow dates from ${min} to ${max}: set min="${min}" and max="${max}".`
      : min ? `Only allow dates from ${min}: set min="${min}".`
        : max ? `Only allow dates up to ${max}: set max="${max}".` : '';
    return [
      `Add a date picker (a date input) labelled "${s.label || 'Label'}".`,
      'Use the browser\'s own <input type="date">, not a calendar made with JavaScript, because it is the most accessible: it works with a keyboard and a screen reader, shows the date in the visitor\'s own format, and opens the phone\'s own date wheel. Its value is always in the form YYYY-MM-DD.',
      range,
      `Set color-scheme: ${scheme(s, t)} on the input, so the browser draws its calendar icon and calendar pop-up in ${scheme(s, t)} colours. Give the calendar icon a pointer cursor.`,
      s.hint ? `Put the hint text "${s.hint}" below the field, and connect it with aria-describedby.` : '',
      ...fieldPromptParts(s, t, s.errorText),
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The date in the field', t.text, fillOf(s, t)),
      contrastWarning('The border of the field', s.borderColour, t.background, 3),
    ];
  },
};
