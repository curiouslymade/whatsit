import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fieldControls, fieldFill, fieldPromptParts, fieldRules, labelHtml, stateAttrs } from './field-style.js';

// Which settings apply. The controls, the drawing and the prompt all use these.
const counted = (s) => s.counter;

// A text area has no icon and no fixed height: the number of rows sets its height.
// The shared field helpers get these fixed values, so they add no icon and no "tall" size.
const shared = (s) => ({ ...s, icon: 'none', size: 'small' });

// The words for the box, in place of the first sentence of the shared field prompt (that sentence gives a fixed height).
function boxWords(s, t) {
  return {
    outlined: `Make it an outlined box: a ${s.borderWidth}px ${s.borderColour} border, a ${s.radius}px corner radius and a ${s.background} background.`,
    filled: `Make it a filled box: a ${fieldFill(s, t)} background (a light tint), a 2px ${s.borderColour} border only along the bottom, and ${s.radius}px corners at the top.`,
    underlined: `Make it an underlined box: no background, with a 2px ${s.borderColour} border only along the bottom.`,
  }[s.variant];
}

export default {
  id: 'text-area',
  name: 'Text area',
  // The gallery tile, the hover card and the Theme window show a simple example: no hint text and no counter.
  thumb: { hint: '', counter: false },
  group: 'Inputs',
  aliases: ['textarea', 'multi-line text field', 'text box', 'comment box', 'message box'],
  phrases: ['big box for a long message', 'large typing box with many lines', 'box to write a paragraph', 'tall box for feedback', 'where you write a description', 'box you can drag to make bigger', 'notes box on a form', 'free text box for comments'],
  summary: 'A tall box for many lines of text, such as a message or a comment.',
  use: 'Use a text area when the answer can be longer than one line. Make it as tall as the answer you expect, so people can see what they wrote. For a short answer, use a text field.',
  lookalikes: [
    { name: 'Text field', note: 'A text field takes one line of text. A text area takes many lines.' },
    { name: 'Code block', note: 'A code block shows code for people to read. A text area is a form field where people type.' },
  ],
  behaviour: 'text-area',
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Message' },
    { key: 'hint', type: 'text', label: 'Hint text', default: 'Tell us what happened, and when.', help: 'Short help under the label. It stays in view while people type, and screen readers read it with the field.' },
    { key: 'rows', type: 'range', section: 'Content', label: 'Height in lines (rows)', min: 2, max: 10, step: 1, unit: '', default: 4 },
    {
      key: 'resize', type: 'choice', section: 'Behaviour', label: 'Resize handle', default: 'vertical',
      help: 'The handle in the corner lets people make the box taller.',
      options: [{ value: 'vertical', label: 'Up and down' }, { value: 'none', label: 'None' }],
    },
    { key: 'counter', type: 'toggle', section: 'Content', label: 'Character counter', default: true, help: 'Shows how many characters people have typed, and how many they have left.' },
    {
      key: 'limit', type: 'range', section: 'Content', label: 'Character limit', min: 50, max: 2000, step: 50, unit: '', default: 500, showIf: counted,
      help: 'The counter tells people when they go over the limit. It does not stop them typing.',
    },
    ...fieldControls().filter((c) => c.key !== 'icon' && c.key !== 'size'),
    { key: 'errorText', type: 'text', section: 'Behaviour', label: 'Error message', default: 'Enter a message', showIf: (s) => s.state === 'error' },
  ],

  render(s, t) {
    const id = 'message';
    const f = shared(s);
    const described = [s.hint && `${id}-hint`, counted(s) && `${id}-count`].filter(Boolean).join(' ');
    const attrs = stateAttrs(f, id, described);
    const html = dedent(`
      <div class="field text-area">
        ${labelHtml(id, escapeHtml(s.label || 'Label'), f)}
        ${when(s.hint, `<p class="field__hint" id="${id}-hint">${escapeHtml(s.hint)}</p>`)}
        <div class="field__control">
          <textarea class="field__input text-area__input" id="${id}" name="${id}" rows="${s.rows}"${attrs}></textarea>
        </div>
        ${when(counted(s), `<p class="text-area__count" id="${id}-count" data-limit="${s.limit}" aria-live="polite">You have ${s.limit} characters remaining</p>`)}
        ${when(s.state === 'error', `<p class="field__error" id="${id}-error">${escapeHtml(s.errorText)}</p>`)}
      </div>
    `);
    const padX = s.variant === 'underlined' ? 2 : 14;
    const css = sheet(
      fieldRules(f, t, '.text-area__input', '.field__control'),
      rule('.text-area__input', [
        'display: block;', `padding: 10px ${padX}px;`, 'line-height: 1.5;',
        `resize: ${s.resize};`,
      ]),
      counted(s) && [
        rule('.text-area__count', ['margin: 0;', 'font-size: 14px;', `color: ${t.muted};`]),
        rule('.text-area__count--over', [`color: ${t.error};`, 'font-weight: 600;']),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const f = shared(s);
    return [
      `Add a text area (a multi-line text field, the <textarea> element) labelled "${s.label || 'Label'}".`,
      `Make it ${s.rows} lines tall with rows="${s.rows}", with 10px padding at the top and bottom and a line height of 1.5.`,
      s.resize === 'vertical'
        ? 'Let people make it taller with the resize handle in the corner (resize: vertical), but not wider.'
        : 'Remove the resize handle (resize: none).',
      s.hint ? `Put the hint text "${s.hint}" between the label and the box, and connect it with aria-describedby.` : '',
      counted(s)
        ? `Below the box, add a character counter for a limit of ${s.limit} characters, in 14px ${t.muted} text. It starts as "You have ${s.limit} characters remaining" and updates as the person types. When they go over the limit, it says "You have 3 characters too many" in semibold ${t.error}. Do not use the maxlength attribute, because it cuts off pasted text without a warning. Put the counter in an aria-live="polite" region, and connect it to the text area with aria-describedby.`
        : '',
      boxWords(s, t),
      // The rest of the shared field prompt: the first sentence (the size) does not apply to a text area.
      ...fieldPromptParts(f, t, s.errorText).slice(1),
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const fill = s.variant === 'underlined' ? t.background : fieldFill(s, t);
    return [
      contrastWarning('The text in the box', t.text, fill),
      contrastWarning('The border of the box', s.borderColour, t.background, 3),
      counted(s) ? contrastWarning('The character counter', t.muted, t.background) : null,
    ];
  },
};
