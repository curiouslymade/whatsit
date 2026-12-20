import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fieldControls, fieldFill, fieldIcon, fieldPromptParts, fieldRules, labelHtml, stateAttrs } from './field-style.js';
import { iconSvg } from './icons.js';

// Which settings apply.
const meterShown = (s) => s.meter && s.purpose === 'new';
const iconToggle = (s) => s.toggle && s.toggleStyle === 'icon';

export default {
  id: 'password-field',
  name: 'Password field',
  // The gallery tile, the hover card and the Theme window show a simple example: no hint text.
  thumb: { hint: '', meter: false },
  group: 'Inputs',
  aliases: ['password input', 'masked input', 'secure text field'],
  phrases: ['box that shows dots when you type', 'hidden typing box', 'stars instead of letters', 'eye icon to show password', 'field where you enter your password', 'box that hides your secret', 'show and hide password box', 'login password box'],
  summary: 'A text field that hides what you type behind dots.',
  use: 'Use it for a password or another secret. Add a Show button, so people can check what they typed.',
  lookalikes: [
    { name: 'Text field', note: 'A text field shows the characters you type. A password field hides them.' },
    { name: 'One-time code input', note: 'A one-time code input takes a short code from a text message, often in separate boxes, one for each digit.' },
  ],
  behaviour: 'password-field',
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Password' },
    {
      key: 'purpose', type: 'choice', section: 'Content', label: 'Purpose', default: 'new',
      help: 'This tells password managers to fill a saved password, or to offer a new strong one.',
      options: [{ value: 'new', label: 'New password' }, { value: 'current', label: 'Sign in' }],
    },
    { key: 'toggle', type: 'toggle', section: 'Content', label: 'Show and Hide button', default: true, help: 'A button that shows the password as plain text, so people can check what they typed.' },
    {
      key: 'toggleStyle', type: 'choice', section: 'Content', label: 'Show and Hide button style', default: 'text', showIf: (s) => s.toggle,
      options: [{ value: 'text', label: 'Words' }, { value: 'icon', label: 'Eye icon' }],
    },
    { key: 'meter', type: 'toggle', section: 'Content', label: 'Strength meter', default: true, help: 'A bar that shows how hard the password is to guess. It shows only when the purpose is a new password.', showIf: (s) => s.purpose === 'new' },
    { key: 'hint', type: 'text', label: 'Hint text', default: 'Use 12 or more characters. A short sentence is easy to remember.', help: 'Short help under the label. It stays in view while people type, and screen readers read it with the field.' },
    { key: 'toggleColour', type: 'colour', label: 'Show button colour', from: 'link', showIf: (s) => s.toggle },
    ...fieldControls(),
    { key: 'errorText', type: 'text', section: 'Behaviour', label: 'Error message', default: 'Enter a password', showIf: (s) => s.state === 'error' },
  ],

  render(s, t) {
    const id = 'password';
    const meter = meterShown(s);
    const attrs = stateAttrs(s, id, s.hint ? `${id}-hint` : '');
    const toggleInner = iconToggle(s)
      ? `${iconSvg('eye', 20, 'password-field__show')}${iconSvg('eyeOff', 20, 'password-field__hide')}`
      : 'Show';
    const html = dedent(`
      <div class="field password-field">
        ${labelHtml(id, escapeHtml(s.label || 'Password'), s)}
        <div class="field__control">
          ${when(s.icon !== 'none', fieldIcon(s))}
          <input class="field__input" id="${id}" name="password" type="password" autocomplete="${s.purpose === 'new' ? 'new-password' : 'current-password'}" spellcheck="false"${attrs}>
          ${when(s.toggle, `<button class="password-field__toggle" type="button" aria-controls="${id}" aria-label="Show password"${s.state === 'disabled' ? ' disabled' : ''}>${toggleInner}</button>`)}
        </div>
        ${when(meter, '<div class="password-field__strength" data-strength="0" aria-live="polite">')}
        ${when(meter, '  <span class="password-field__bars" aria-hidden="true"><span></span><span></span><span></span><span></span></span>')}
        ${when(meter, '  <span class="password-field__strength-text"></span>')}
        ${when(meter, '</div>')}
        ${when(s.hint, `<p class="field__hint" id="${id}-hint">${escapeHtml(s.hint)}</p>`)}
        ${when(s.state === 'error', `<p class="field__error" id="${id}-error">${escapeHtml(s.errorText)}</p>`)}
      </div>
    `);

    const css = sheet(
      fieldRules(s, t, '.field__input', '.field__control'),
      s.toggle && [
        rule('.password-field .field__input', [`padding-right: ${iconToggle(s) ? 52 : 76}px;`]),
        rule('.password-field__toggle', [
          'position: absolute;', 'top: 4px;', 'right: 4px;', 'bottom: 4px;', `min-width: ${iconToggle(s) ? 44 : 64}px;`,
          'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'border: 0;',
          `border-radius: ${s.variant === 'underlined' ? 4 : Math.max(0, s.radius - 2)}px;`, 'background: transparent;', `color: ${s.toggleColour};`,
          'font: inherit;', 'font-size: 15px;', 'font-weight: 600;', 'cursor: pointer;',
        ]),
        iconToggle(s)
          ? rule('.password-field__toggle:hover', [`background: color-mix(in srgb, ${s.toggleColour} 10%, transparent);`])
          : rule('.password-field__toggle:hover', ['text-decoration: underline;']),
        rule('.password-field__toggle:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 0;']),
      ],
      meter && [
        rule('.password-field__strength', ['display: flex;', 'align-items: center;', 'gap: 12px;', 'min-height: 20px;', 'font-size: 14px;']),
        rule('.password-field__bars', ['display: grid;', 'grid-template-columns: repeat(4, 1fr);', 'gap: 4px;', 'flex: 1;']),
        rule('.password-field__bars span', ['height: 4px;', 'border-radius: 2px;', `background: color-mix(in srgb, ${t.text} 15%, transparent);`]),
        rule('[data-strength="1"] .password-field__bars span:nth-child(-n + 1),\n[data-strength="2"] .password-field__bars span:nth-child(-n + 2)', [`background: ${t.error};`]),
        rule('[data-strength="3"] .password-field__bars span:nth-child(-n + 3),\n[data-strength="4"] .password-field__bars span', [`background: ${t.success};`]),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const toggle = iconToggle(s)
      ? `Put an eye icon button inside the right end of the field, in ${s.toggleColour} (Material Symbols: visibility). It switches the input between type="password" and type="text", and changes to an eye with a line through it (Material Symbols: visibility_off). Give it aria-label "Show password" or "Hide password", and aria-controls the input. Hide the icons from screen readers.`
      : `Put a "Show" text button inside the right end of the field, in ${s.toggleColour}. It switches the input between type="password" and type="text", and changes its text to "Hide". Give it aria-label "Show password" or "Hide password", and aria-controls the input.`;
    return [
      `Add a password field (an input with type="password") labelled "${s.label || 'Password'}".`,
      s.purpose === 'new'
        ? 'It is for a new password: set autocomplete="new-password", so password managers offer a strong password.'
        : 'It is for signing in: set autocomplete="current-password", so password managers fill it.',
      s.toggle ? toggle : '',
      meterShown(s) ? `Below the field, add a password strength meter: four short bars and a word (Weak, Fair, Good or Strong) that update as the person types, in an aria-live="polite" region. Colour the bars ${t.error} for Weak and Fair, and ${t.success} for Good and Strong. Score the length (8 and 12 characters), mixed case, and digits with symbols.` : '',
      s.hint ? `Put the hint text "${s.hint}" below the field, and connect it with aria-describedby.` : '',
      ...fieldPromptParts(s, t, s.errorText),
      'Do not block paste into the field.',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const fill = s.variant === 'underlined' ? t.background : fieldFill(s, t);
    return [
      contrastWarning('The text in the field', t.text, fill),
      contrastWarning('The border of the field', s.borderColour, t.background, 3),
      s.toggle ? contrastWarning('The Show button', s.toggleColour, fill) : null,
    ];
  },
};
