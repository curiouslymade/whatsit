// Shared parts for the components that are form fields: text field, password field and select.
import { rule } from '../lib/text.js';
import { mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { FIELD_ICONS, ICON_HELP, iconOptions, iconSvg, iconWords } from './icons.js';

export const FIELD_VARIANTS = [
  { value: 'outlined', label: 'Outlined' },
  { value: 'filled', label: 'Filled' },
  { value: 'underlined', label: 'Underlined' },
];

const VARIANT_WORDS = {
  outlined: 'an outlined field (a border on all four sides)',
  filled: 'a filled field (a tinted background with a border only along the bottom)',
  underlined: 'an underlined field (no background, with a border only along the bottom)',
};

const SIZES = {
  small: { height: 40, words: '40px tall' },
  medium: { height: 48, words: '48px tall' },
  large: { height: 56, words: '56px tall' },
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
export const hasBackground = (s) => s.variant !== 'underlined';
export const hasCorners = (s) => s.variant !== 'underlined';
export const hasIcon = (s) => s.icon !== 'none';

// The colour inside the field.
export function fieldFill(s, t) {
  if (s.variant === 'underlined') return 'transparent';
  return s.variant === 'filled' ? mixHex(t.text, s.background, 0.08) : s.background;
}

// The controls that every field has. Each field adds its own controls before these.
export function fieldControls() {
  return [
    { key: 'icon', type: 'choice', section: 'Content', label: 'Icon at the start', default: 'none', options: iconOptions(FIELD_ICONS, true), ...ICON_HELP },
    { key: 'variant', type: 'choice', label: 'Style', default: 'outlined', options: FIELD_VARIANTS },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'background', type: 'colour', label: 'Background colour', from: 'surface', showIf: hasBackground },
    { key: 'borderColour', type: 'colour', label: 'Border colour', from: 'border' },
    { key: 'borderWidth', type: 'range', label: 'Border width', min: 1, max: 3, step: 1, unit: 'px', default: 1, showIf: (s) => s.variant === 'outlined' },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: hasCorners },
    { key: 'required', type: 'toggle', label: 'Required', default: false, help: 'People must fill in the field before they can send the form. The browser and screen readers tell them this.' },
    {
      key: 'requiredMark', type: 'choice', section: 'Behaviour', label: 'Show that it is required with', default: 'text', showIf: (s) => s.required, help: 'The words "(required)" are clearer than a star. If you use a star, explain it once at the top of the form.',
      options: [{ value: 'text', label: '(required)' }, { value: 'star', label: 'A star *' }],
    },
    {
      key: 'state', type: 'choice', section: 'Behaviour', label: 'State', default: 'default', help: 'Error shows a message and a red border after a wrong answer. Disabled shows a field that people cannot use yet.',
      options: [{ value: 'default', label: 'Normal' }, { value: 'error', label: 'Error' }, { value: 'disabled', label: 'Disabled' }],
    },
  ];
}

// The label, with a required marker after it when the field is required.
export function labelHtml(id, text, s) {
  const mark = s.requiredMark === 'star'
    ? ' <span class="field__required" aria-hidden="true">*</span>'
    : ' <span class="field__required">(required)</span>';
  return `<label class="field__label" for="${id}">${text}${s.required ? mark : ''}</label>`;
}

// The icon at the start of the field, or nothing.
export function fieldIcon(s) {
  return hasIcon(s) ? iconSvg(s.icon, 20, 'field__icon') : '';
}

// The attributes of the input or select for the state. "described" is the id of other help
// text, for example a hint, that aria-describedby connects to the field.
export function stateAttrs(s, id, described = '') {
  const ids = [described, s.state === 'error' ? `${id}-error` : ''].filter(Boolean).join(' ');
  return [
    s.state === 'disabled' ? ' disabled' : '',
    s.required && s.state !== 'disabled' ? ' required' : '',
    s.state === 'error' ? ' aria-invalid="true"' : '',
    ids ? ` aria-describedby="${ids}"` : '',
  ].join('');
}

// The CSS rules for the label, the box of the control, the icon, the hint and the error message.
// "control" is the CSS selector of the input or select. "wrap" is the box around it, which holds the icon.
export function fieldRules(s, t, control, wrap) {
  const radius = hasCorners(s) ? s.radius : 0;
  const border = s.state === 'error' ? t.error : s.borderColour;
  const box = {
    outlined: [`border: ${s.borderWidth}px solid ${border};`, `border-radius: ${radius}px;`],
    filled: ['border: 0;', `border-bottom: 2px solid ${border};`, `border-radius: ${radius}px ${radius}px 0 0;`],
    underlined: ['border: 0;', `border-bottom: 2px solid ${border};`, 'border-radius: 0;'],
  }[s.variant];
  const padX = s.variant === 'underlined' ? 2 : 14;
  return [
    rule('.field', ['display: grid;', 'gap: 6px;', 'width: 100%;', 'max-width: 360px;', `font-family: ${fontStack(t)};`, `color: ${t.text};`]),
    rule('.field__label', ['font-size: 15px;', 'font-weight: 600;']),
    s.required && rule('.field__required', s.requiredMark === 'star' ? [`color: ${t.error};`] : ['font-weight: 400;', `color: ${t.muted};`]),
    rule(wrap, ['position: relative;']),
    rule(control, [
      'box-sizing: border-box;', 'width: 100%;', `min-height: ${SIZES[s.size].height}px;`,
      `padding: 0 ${padX}px;`,
      hasIcon(s) && `padding-left: ${padX + 30}px;`,
      ...box,
      `background: ${fieldFill(s, t)};`,
      `color: ${t.text};`, 'font: inherit;', 'font-size: 16px;',
    ]),
    rule(`${control}:focus-visible`, [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
    hasIcon(s) && rule('.field__icon', ['position: absolute;', 'top: 50%;', `left: ${padX}px;`, 'transform: translateY(-50%);', `color: ${t.muted};`, 'pointer-events: none;']),
    s.state === 'disabled' && rule(`${control}:disabled`, ['opacity: 0.5;', 'cursor: not-allowed;']),
    rule('.field__hint', ['margin: 0;', 'font-size: 14px;', `color: ${t.muted};`]),
    s.state === 'error' && rule('.field__error', ['margin: 0;', 'font-size: 14px;', 'font-weight: 600;', `color: ${t.error};`]),
  ];
}

// The sentences of a prompt that describe the field style and state.
export function fieldPromptParts(s, t, errorText) {
  const shape = {
    outlined: `a ${s.borderWidth}px ${s.borderColour} border and a ${s.radius}px corner radius`,
    filled: `a 2px ${s.borderColour} bottom border and ${s.radius}px corners at the top`,
    underlined: `a 2px ${s.borderColour} bottom border`,
  }[s.variant];
  return [
    `Make it ${VARIANT_WORDS[s.variant]}, ${SIZES[s.size].words}, with ${shape}${hasBackground(s) ? `, on a ${fieldFill(s, t)} background` : ''}.`,
    hasIcon(s) ? `Put a 20px ${iconWords(s.icon)} inside the start of the field, in ${t.muted}. Hide it from screen readers with aria-hidden="true".` : '',
    `Use 16px ${fontWords(t)} for the value, and put a visible 15px semibold label above the field. A placeholder is not a label.`,
    s.required
      ? s.requiredMark === 'star'
        ? `Mark it as required: add the required attribute, and put a ${t.error} star (*) after the label. Hide the star from screen readers, because the required attribute already tells them. Explain the star once at the top of the form.`
        : 'Mark it as required: add the required attribute, and write "(required)" after the label.'
      : '',
    s.state === 'error' ? `Show the error state: a ${t.error} border, and the error message "${errorText}" below the field in ${t.error}. Connect the message to the field with aria-describedby and set aria-invalid="true".` : '',
    s.state === 'disabled' ? 'Show it in the disabled state, at 50% opacity.' : '',
    `Focus state: a 2px ${t.focus} focus ring, 2px outside the field.`,
  ];
}
