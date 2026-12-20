import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fieldControls, fieldFill, fieldPromptParts, fieldRules, labelHtml, stateAttrs } from './field-style.js';
import { defineIcons, iconSvg } from './icons.js';

defineIcons({
  inAMinus: { label: 'Minus', material: 'remove', paths: '<path d="M5 12h14"/>' },
});

// The heights of the shared field sizes. The stepper buttons are square, so they use the same height.
const HEIGHTS = { small: 40, medium: 48, large: 56 };

// Which settings apply. The controls, the drawing and the prompt all use these.
const hasSteppers = (s) => s.steppers;
const hasUnit = (s) => Boolean(s.unit.trim());
// A number field has no icon at the start: the minus button can be there.
const shared = (s) => ({ ...s, icon: 'none' });

// The smallest and the largest value. If the two are the wrong way round, swap them.
const limits = (s) => [Math.min(s.min, s.max), Math.max(s.min, s.max)];
const errorText = (s) => {
  const [lo, hi] = limits(s);
  return `Enter a number between ${lo} and ${hi}${hasUnit(s) ? ` ${s.unit.trim()}` : ''}`;
};

export default {
  id: 'number-input',
  name: 'Number input',
  // The gallery tile, the hover card and the Theme window show a simple example: no hint text.
  thumb: { hint: '' },
  group: 'Inputs',
  aliases: ['number field', 'numeric input', 'stepper', 'spin button', 'quantity selector'],
  phrases: ['box with plus and minus buttons', 'up and down arrows next to a number', 'box that only takes numbers', 'choose how many items', 'quantity box in a basket', 'counter with buttons either side', 'field to type an amount'],
  summary: 'A field for a number, often with minus and plus buttons that make the number smaller or larger.',
  use: 'Use a number input for an amount that people count or measure, such as a quantity or a weight. Do not use it for numbers that are really codes, such as a phone number or a card number: use a text field for those.',
  lookalikes: [
    { name: 'Slider', note: 'A slider is a bar with a handle that you drag. It is good for a rough value. A number input is better for an exact value.' },
    { name: 'Text field', note: 'A text field takes any text. A number input takes only a number, and can have buttons that change it.' },
    { name: 'Stepper', note: 'A stepper shows the steps of a long task, such as a checkout. The minus and plus buttons of a number input are sometimes also called a stepper.' },
  ],
  behaviour: 'number-input',
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Weight' },
    { key: 'hint', type: 'text', label: 'Hint text', default: 'Weigh the parcel with its box.', help: 'Short help under the label. It stays in view while people type, and screen readers read it with the field.' },
    { key: 'unit', type: 'text', label: 'Unit after the number', default: 'kg', help: 'For example kg, cm or %. Leave it empty for no unit.' },
    { key: 'min', type: 'range', section: 'Content', label: 'Smallest number (min)', min: 0, max: 100, step: 1, unit: '', default: 1, help: 'The lowest number that people can enter. The field also starts at this number.' },
    { key: 'max', type: 'range', section: 'Content', label: 'Largest number (max)', min: 1, max: 1000, step: 1, unit: '', default: 30, help: 'The highest number that people can enter.' },
    {
      key: 'step', type: 'choice', section: 'Content', label: 'Step', default: '0.5',
      help: 'How much the number changes for each press of a button or an arrow key.',
      options: [{ value: '0.1', label: '0.1' }, { value: '0.5', label: '0.5' }, { value: '1', label: '1' }, { value: '5', label: '5' }, { value: '10', label: '10' }],
    },
    { key: 'steppers', type: 'toggle', section: 'Content', label: 'Minus and plus buttons', default: true },
    ...fieldControls().filter((c) => c.key !== 'icon'),
  ],

  render(s, t) {
    const id = 'weight';
    const f = shared(s);
    const [lo, hi] = limits(s);
    const label = escapeHtml(s.label || 'Label');
    const unit = escapeHtml(s.unit.trim());
    const described = [s.hint && `${id}-hint`, hasUnit(s) && `${id}-unit`].filter(Boolean).join(' ');
    const attrs = stateAttrs(f, id, described);
    const off = s.state === 'disabled' ? ' disabled' : '';
    const mode = Number(s.step) % 1 === 0 ? 'numeric' : 'decimal';
    const html = dedent(`
      <div class="field number-input">
        ${labelHtml(id, label, f)}
        <div class="field__control">
          ${when(hasSteppers(s), `<button class="number-input__step number-input__step--down" type="button" data-step="down" tabindex="-1" aria-label="Decrease ${label}"${off}>${iconSvg('inAMinus', 20)}</button>`)}
          <input class="field__input number-input__input" id="${id}" name="${id}" type="number" inputmode="${mode}" min="${lo}" max="${hi}" step="${s.step}" value="${lo}"${attrs}>
          ${when(hasUnit(s), `<span class="number-input__unit" id="${id}-unit">${unit}</span>`)}
          ${when(hasSteppers(s), `<button class="number-input__step number-input__step--up" type="button" data-step="up" tabindex="-1" aria-label="Increase ${label}"${off}>${iconSvg('plus', 20)}</button>`)}
        </div>
        ${when(hasSteppers(s), '<span class="number-input__live" aria-live="polite"></span>')}
        ${when(s.hint, `<p class="field__hint" id="${id}-hint">${escapeHtml(s.hint)}</p>`)}
        ${when(s.state === 'error', `<p class="field__error" id="${id}-error">${escapeHtml(errorText(s))}</p>`)}
      </div>
    `);

    const h = HEIGHTS[s.size];
    const padX = s.variant === 'underlined' ? 2 : 14;
    const edge = hasSteppers(s) ? h : padX; // the space at each end of the field
    const corner = s.variant === 'underlined' ? 4 : Math.max(0, s.radius - 2);
    const css = sheet(
      fieldRules(f, t, '.number-input__input', '.field__control'),
      rule('.number-input__input', [
        `padding-left: ${edge}px;`,
        `padding-right: ${hasUnit(s) ? `calc(${edge + 4}px + ${s.unit.trim().length}ch)` : `${edge}px`};`,
        hasSteppers(s) && 'appearance: textfield;',
        hasSteppers(s) && '-moz-appearance: textfield;',
      ]),
      hasSteppers(s) && rule('.number-input__input::-webkit-inner-spin-button,\n.number-input__input::-webkit-outer-spin-button', ['-webkit-appearance: none;', 'margin: 0;']),
      hasUnit(s) && rule('.number-input__unit', [
        'position: absolute;', 'top: 50%;', `right: ${edge}px;`, 'transform: translateY(-50%);',
        'font-size: 16px;', `color: ${t.text};`, 'pointer-events: none;',
      ]),
      hasSteppers(s) && [
        rule('.number-input__step', [
          'position: absolute;', 'top: 4px;', 'bottom: 4px;', `width: ${h - 8}px;`,
          'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'padding: 0;', 'border: 0;',
          `border-radius: ${corner}px;`, 'background: transparent;', `color: ${t.text};`, 'cursor: pointer;',
        ]),
        rule('.number-input__step--down', ['left: 4px;']),
        rule('.number-input__step--up', ['right: 4px;']),
        rule('.number-input__step:hover:not(:disabled)', [`background: color-mix(in srgb, ${t.text} 10%, transparent);`]),
        rule('.number-input__step:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 0;']),
        rule('.number-input__step:disabled', ['opacity: 0.4;', 'cursor: not-allowed;']),
        // Visible only to screen readers: it reads the new number after a press of a button.
        rule('.number-input__live', ['position: absolute;', 'width: 1px;', 'height: 1px;', 'overflow: hidden;', 'clip-path: inset(50%);', 'white-space: nowrap;']),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const [lo, hi] = limits(s);
    const h = HEIGHTS[s.size];
    const unit = s.unit.trim();
    return [
      `Add a number input (a number field${hasSteppers(s) ? ' with minus and plus buttons, also called a stepper or spin button' : ''}) labelled "${s.label || 'Label'}".`,
      `Use <input type="number"> with min="${lo}", max="${hi}", step="${s.step}" and inputmode="${Number(s.step) % 1 === 0 ? 'numeric' : 'decimal'}", and start it at ${lo}. The Up and Down arrow keys change the number by one step.`,
      unit ? `Show the unit "${unit}" in ${t.text} inside the end of the field${hasSteppers(s) ? ', before the plus button' : ''}. Give it an id, and connect it to the input with aria-describedby, so screen readers read it after the number.` : '',
      hasSteppers(s)
        ? `Put a minus button inside the start of the field and a plus button inside the end. Each is a <button type="button">, ${h - 8}px square, with a 20px icon in ${t.text} (Material Symbols: remove and add) and no border. On hover, give it a light tint. Give them aria-label "Decrease ${s.label || 'Label'}" and "Increase ${s.label || 'Label'}", and tabindex="-1", because keyboard users change the number with the arrow keys. Each press changes the number by one step with stepDown() or stepUp(), and fires an input event. Disable the minus button at ${lo} and the plus button at ${hi}. After each press, put the new number in a visually hidden aria-live="polite" region, so screen readers read it. Hide the browser's own spin arrows.`
        : 'Keep the browser\'s own small spin arrows.',
      s.hint ? `Put the hint text "${s.hint}" below the field, and connect it with aria-describedby.` : '',
      ...fieldPromptParts(shared(s), t, errorText(s)),
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const fill = s.variant === 'underlined' ? t.background : fieldFill(s, t);
    return [
      contrastWarning('The number in the field', t.text, fill),
      contrastWarning('The border of the field', s.borderColour, t.background, 3),
    ];
  },
};
