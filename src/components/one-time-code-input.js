import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { FIELD_VARIANTS, fieldFill, fieldRules, hasBackground, hasCorners, stateAttrs } from './field-style.js';

// The box sizes: each box is square.
const SIZES = { small: 40, medium: 48, large: 56 };
const FONT = { small: 18, medium: 22, large: 26 };

// A code input is never marked as required, and has no icon. The shared field rules get these fixed values.
const shared = (s) => ({ ...s, icon: 'none', required: false, size: s.boxSize });
const fillOf = (s, t) => (hasBackground(s) ? fieldFill(s, t) : t.background);

export default {
  id: 'one-time-code-input',
  name: 'One-time code input',
  // The gallery tile, the hover card and the Theme window show a simple example: no hint text.
  thumb: { hint: '' },
  group: 'Inputs',
  aliases: ['OTP input', 'verification code input', 'PIN input', 'security code field', '2FA code input'],
  phrases: ['boxes for the code from a text message', 'six digit code boxes', 'verification code fields', 'enter the code we sent you', 'separate box for each number', 'code from your phone to log in', 'row of little boxes for a code', 'two step login code'],
  summary: 'A row of small boxes for a short code that a website sends to your phone or email, one box for each digit.',
  use: 'Use it to check a code from a text message or an email, for example when someone signs in. Let the phone fill the code, and let people paste it. One wide box is a little easier for screen readers and for autofill. Separate boxes show clearly how many digits to type.',
  lookalikes: [
    { name: 'Password field', note: 'A password field takes a secret that you choose and remember. A one-time code is sent to you and works only one time.' },
    { name: 'Text field', note: 'A text field is one box for any text. A one-time code input splits a short code into one box for each digit.' },
  ],
  behaviour: 'one-time-code-input',
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Enter the code we sent to your phone' },
    { key: 'hint', type: 'text', label: 'Hint text', default: 'The code is in a text message from us. It works for 10 minutes.', help: 'Short help under the label. It stays in view while people type, and screen readers read it with the field.' },
    { key: 'length', type: 'range', section: 'Content', label: 'Number of digits', min: 4, max: 8, step: 1, unit: '', default: 6 },
    { key: 'variant', type: 'choice', label: 'Style', default: 'outlined', options: FIELD_VARIANTS },
    {
      key: 'boxSize', type: 'choice', label: 'Box size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'gap', type: 'range', label: 'Gap between boxes', min: 4, max: 16, step: 1, unit: 'px', default: 8 },
    { key: 'textColour', type: 'colour', label: 'Digit colour', from: 'text' },
    { key: 'background', type: 'colour', label: 'Background colour', from: 'surface', showIf: hasBackground },
    { key: 'borderColour', type: 'colour', label: 'Border colour', from: 'border' },
    { key: 'borderWidth', type: 'range', label: 'Border width', min: 1, max: 3, step: 1, unit: 'px', default: 1, showIf: (s) => s.variant === 'outlined' },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: hasCorners },
    {
      key: 'state', type: 'choice', section: 'Behaviour', label: 'State', default: 'default',
      help: 'Error shows the error message. Disabled greys out the boxes, so people cannot type in them.',
      options: [{ value: 'default', label: 'Normal' }, { value: 'error', label: 'Error' }, { value: 'disabled', label: 'Disabled' }],
    },
    { key: 'errorText', type: 'text', section: 'Behaviour', label: 'Error message', default: 'The code is not correct. Check the message and try again.', showIf: (s) => s.state === 'error' },
  ],

  render(s, t) {
    const id = 'code';
    const f = shared(s);
    const attrs = stateAttrs(f, id, s.hint ? `${id}-hint` : '');
    const boxes = Array.from({ length: s.length }, (_, i) => [
      `<input class="one-time-code__box" type="text" inputmode="numeric" pattern="[0-9]*"`,
      ` autocomplete="${i === 0 ? 'one-time-code' : 'off'}" aria-label="Digit ${i + 1} of ${s.length}"${attrs}>`,
    ].join(''));
    const html = dedent(`
      <fieldset class="field one-time-code">
        <legend class="field__label">${escapeHtml(s.label || 'Label')}</legend>
        ${when(s.hint, `<p class="field__hint" id="${id}-hint">${escapeHtml(s.hint)}</p>`)}
        <div class="one-time-code__boxes">
          ${boxes.join('\n          ')}
        </div>
        <input class="one-time-code__value" type="hidden" name="${id}">
        ${when(s.state === 'error', `<p class="field__error" id="${id}-error">${escapeHtml(s.errorText)}</p>`)}
      </fieldset>
    `);

    const size = SIZES[s.boxSize];
    const css = sheet(
      fieldRules(f, t, '.one-time-code__box', '.one-time-code__boxes'),
      rule('.one-time-code', ['margin: 0;', 'padding: 0;', 'border: 0;', 'min-width: 0;', `max-width: ${s.length * size + (s.length - 1) * s.gap}px;`]),
      rule('.one-time-code .field__label', ['padding: 0;', 'margin-bottom: 6px;']),
      rule('.one-time-code__boxes', ['display: flex;', `gap: ${s.gap}px;`]),
      rule('.one-time-code__box', [
        'flex: 1 1 0;', 'min-width: 0;', `max-width: ${size}px;`, `height: ${size}px;`, 'padding: 0;',
        'text-align: center;', `font-size: ${FONT[s.boxSize]}px;`, 'font-weight: 600;', 'font-variant-numeric: tabular-nums;',
        `color: ${s.textColour};`, `caret-color: ${s.textColour};`,
      ]),
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.boxSize];
    const radius = hasCorners(s) ? s.radius : 0;
    const border = s.state === 'error' ? t.error : s.borderColour;
    const box = {
      outlined: `a ${s.borderWidth}px ${border} border, a ${radius}px corner radius and a ${s.background} background`,
      filled: `a ${fieldFill(s, t)} background (a light tint), a 2px ${border} border only along the bottom and ${radius}px corners at the top`,
      underlined: `no background and a 2px ${border} border only along the bottom`,
    }[s.variant];
    return [
      `Add a one-time code input (also called an OTP or verification code input) for a ${s.length}-digit code.`,
      `Put it in a <fieldset> with the legend "${s.label || 'Label'}" as a visible 15px semibold label, so screen readers read the question for every box.`,
      s.hint ? `Put the hint text "${s.hint}" below the legend, and connect it to each box with aria-describedby.` : '',
      `Show ${s.length} separate boxes in a row, ${s.gap}px apart. Each box is an <input type="text" inputmode="numeric" pattern="[0-9]*">, ${size}px square, with ${box}. Show the digit in the centre, at ${FONT[s.boxSize]}px semibold in ${s.textColour}, with tabular numbers. On a narrow screen, let the boxes shrink so the row fits.`,
      `Give each box aria-label "Digit 1 of ${s.length}", "Digit 2 of ${s.length}" and so on. Give the first box autocomplete="one-time-code", so the phone offers the code from the text message, and give the others autocomplete="off". Do not set maxlength, because autofill puts the whole code in the first box.`,
      'With JavaScript: when a person types a digit, move the focus to the next box. Ignore characters that are not digits. Backspace in an empty box goes back to the box before it and clears it. The Left and Right arrow keys move between boxes. When a person pastes the code, or autofill puts the whole code in one box, spread the digits across the boxes from that box. Select the digit in a box when it gets the focus. Copy the full code into a hidden input named "code" for the form.',
      s.state === 'error' ? `Show the error state: a ${t.error} border on each box, and the error message "${s.errorText}" below the boxes in ${t.error}. Connect the message to each box with aria-describedby and set aria-invalid="true".` : '',
      s.state === 'disabled' ? 'Show it in the disabled state, at 50% opacity, with the disabled attribute on each box.' : '',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the box.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The digits', s.textColour, fillOf(s, t)),
      contrastWarning('The border of the boxes', s.borderColour, t.background, 3),
    ];
  },
};
