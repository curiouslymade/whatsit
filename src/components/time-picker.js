import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrast, contrastWarning } from '../lib/colour.js';
import { fieldControls, fieldFill, fieldIcon, fieldPromptParts, fieldRules, labelHtml, stateAttrs } from './field-style.js';

// The step is in seconds, as the input uses it.
const STEPS = {
  60: 'one minute',
  300: '5 minutes',
  900: '15 minutes',
  1800: '30 minutes',
  1: 'one second (the field shows seconds too)',
};

// A time in the form that the input uses: HH:MM or HH:MM:SS, on a 24-hour clock. Other text is ignored.
const validTime = (v) => {
  const text = String(v ?? '').trim();
  return /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(text) ? text : '';
};

// The earliest and the latest time that people can choose.
const limits = (s) => [validTime(s.min), validTime(s.max)];

// The colour inside the field. The browser draws its clock icon and pop-up in light or dark
// colours, so tell it which one suits the field (color-scheme).
const fillOf = (s, t) => (s.variant === 'underlined' ? t.background : fieldFill(s, t));
const scheme = (s, t) => (contrast(fillOf(s, t), '#000000') >= contrast(fillOf(s, t), '#ffffff') ? 'light' : 'dark');

export default {
  id: 'time-picker',
  name: 'Time picker',
  // The gallery tile, the hover card and the Theme window show a simple example: no hint text.
  thumb: { hint: '' },
  group: 'Inputs',
  aliases: ['time input', 'time field', 'clock picker', 'timepicker'],
  phrases: ['box to choose a time', 'pick hours and minutes', 'clock that opens in a form', 'choose an appointment time', 'field with hours and minutes', 'select a time of day', 'scroll wheel for the time', 'set an alarm time box'],
  summary: 'A field for a time of day, such as 14:30, with a list or a clock that opens to help you choose.',
  use: 'Use the browser\'s own time picker (input type="time"). It works with a keyboard and a screen reader, and shows a 12-hour or a 24-hour clock to match the visitor\'s device. For a short list of fixed times, such as appointment slots, radio buttons or a select are often easier.',
  lookalikes: [
    { name: 'Date picker', note: 'A date picker takes a day of the year. A time picker takes a time of day.' },
    { name: 'Select', note: 'A select lists fixed times to choose from. A time picker lets people set any time.' },
  ],
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Appointment time' },
    { key: 'hint', type: 'text', label: 'Hint text', default: 'We are open from 9am to 5pm.', help: 'Short help under the label. It stays in view while people type, and screen readers read it with the field.' },
    {
      key: 'step', type: 'choice', section: 'Content', label: 'Step', default: '900',
      help: 'The gap between times that people can choose. The browser checks it when the form is sent.',
      options: [
        { value: '60', label: '1 minute' }, { value: '300', label: '5 minutes' }, { value: '900', label: '15 minutes' },
        { value: '1800', label: '30 minutes' }, { value: '1', label: 'Seconds' },
      ],
    },
    { key: 'min', type: 'text', label: 'Earliest time', default: '09:00', help: 'The earliest time that people can choose, on a 24-hour clock, for example 09:00. Leave it empty for no limit.' },
    { key: 'max', type: 'text', label: 'Latest time', default: '17:00', help: 'The latest time that people can choose, on a 24-hour clock, for example 17:30. Leave it empty for no limit.' },
    ...fieldControls(),
    { key: 'errorText', type: 'text', section: 'Behaviour', label: 'Error message', default: 'Choose a time between 9am and 5pm', showIf: (s) => s.state === 'error' },
  ],

  render(s, t) {
    const id = 'time';
    const [min, max] = limits(s);
    const attrs = stateAttrs(s, id, s.hint ? `${id}-hint` : '');
    const html = dedent(`
      <div class="field time-picker">
        ${labelHtml(id, escapeHtml(s.label || 'Label'), s)}
        <div class="field__control">
          ${when(s.icon !== 'none', fieldIcon(s))}
          <input class="field__input time-picker__input" id="${id}" name="${id}" type="time" step="${s.step}"${min ? ` min="${min}"` : ''}${max ? ` max="${max}"` : ''}${attrs}>
        </div>
        ${when(s.hint, `<p class="field__hint" id="${id}-hint">${escapeHtml(s.hint)}</p>`)}
        ${when(s.state === 'error', `<p class="field__error" id="${id}-error">${escapeHtml(s.errorText)}</p>`)}
      </div>
    `);
    const css = sheet(
      fieldRules(s, t, '.time-picker__input', '.field__control'),
      rule('.time-picker__input', [`color-scheme: ${scheme(s, t)};`, 'padding-right: 8px;']),
      rule('.time-picker__input::-webkit-calendar-picker-indicator', ['cursor: pointer;']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const [min, max] = limits(s);
    const range = min && max
      ? `Only allow times from ${min} to ${max}: set min="${min}" and max="${max}".`
      : min ? `Only allow times from ${min}: set min="${min}".`
        : max ? `Only allow times up to ${max}: set max="${max}".` : '';
    return [
      `Add a time picker (a time input) labelled "${s.label || 'Label'}".`,
      'Use the browser\'s own <input type="time">, not a clock made with JavaScript, because it works with a keyboard and a screen reader, and shows a 12-hour or 24-hour clock to match the visitor\'s device. Its value is always on a 24-hour clock, for example 14:30.',
      `Set step="${s.step}", so the times go up in steps of ${STEPS[s.step]}.`,
      range,
      `Set color-scheme: ${scheme(s, t)} on the input, so the browser draws its clock icon and pop-up in ${scheme(s, t)} colours. Give the clock icon a pointer cursor.`,
      s.hint ? `Put the hint text "${s.hint}" below the field, and connect it with aria-describedby.` : '',
      ...fieldPromptParts(s, t, s.errorText),
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The time in the field', t.text, fillOf(s, t)),
      contrastWarning('The border of the field', s.borderColour, t.background, 3),
    ];
  },
};
