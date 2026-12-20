import { dedent, escapeHtml, rule, sheet, splitOptions, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fieldControls, fieldFill, fieldPromptParts, fieldRules, hasCorners, labelHtml, stateAttrs } from './field-style.js';
import { defineIcons, iconSvg } from './icons.js';

defineIcons({
  inBClose: { label: 'Cross', material: 'close', paths: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>' },
});

const ERROR_TEXT = 'Add at least one tag';

const STYLES = {
  soft: 'soft tags (a light tint of the tag colour behind the text)',
  filled: 'filled tags (a solid colour behind the text)',
  outlined: 'outlined tags (a border and no fill)',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const filled = (s) => s.tagStyle === 'filled';

// A tag input has no icon at the start, because the tags fill the start of the field.
const asField = (s) => ({ ...s, icon: 'none' });

// The starting tags, without repeats, and no more than the limit.
function startTags(s) {
  const seen = new Set();
  const tags = splitOptions(s.tags).filter((x) => !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase()));
  return s.maxTags > 0 ? tags.slice(0, s.maxTags) : tags;
}

// The colours of one tag.
function tagLook(s, t) {
  return {
    soft: { fill: mixHex(s.tagColour, t.surface, 0.12), ink: t.text, border: 'transparent' },
    filled: { fill: s.tagColour, ink: s.tagTextColour, border: s.tagColour },
    outlined: { fill: 'transparent', ink: t.text, border: s.tagColour },
  }[s.tagStyle];
}

const tagRadius = (s) => (hasCorners(s) ? Math.max(2, s.radius - 2) : 4);

export default {
  id: 'tag-input',
  name: 'Tag input',
  // The gallery tile, the hover card and the Theme window show a simple example: not required.
  thumb: { required: false, state: 'default' },
  group: 'Inputs',
  aliases: ['tags input', 'chip input', 'token field', 'multi-value input', 'keyword input'],
  phrases: ['box that turns words into little bubbles', 'type a word and press enter to add', 'words with a small cross to remove', 'add several keywords in one box', 'labels you add in a field', 'list of words inside a box', 'enter skills one by one', 'email recipients as bubbles'],
  summary: 'A text field that turns each word or phrase you add into a small tag, so you can enter a list of values.',
  use: 'Use a tag input for a short list of free values, for example skills or keywords. When people must choose from a fixed list, use checkboxes or filter chips.',
  lookalikes: [
    { name: 'Filter chips', note: 'Filter chips are a fixed set of choices that you turn on and off. In a tag input, you type the values.' },
    { name: 'Tag', note: 'A tag is one small label. A tag input is a field that makes tags as you type.' },
    { name: 'Combo box', note: 'A combo box suggests values from a list, and keeps only one of them.' },
  ],
  behaviour: 'tag-input',
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Skills' },
    { key: 'tags', type: 'textarea', label: 'Starting tags (one on each line)', default: 'Design\nResearch' },
    { key: 'placeholder', type: 'text', label: 'Placeholder', default: 'Add a skill', help: 'Grey text inside the empty field, for example "Add a skill". It disappears when the person types.' },
    { key: 'maxTags', type: 'range', section: 'Behaviour', label: 'Most tags allowed', min: 0, max: 20, step: 1, unit: '', default: 5, help: 'The most tags that people can add. 0 means no limit.' },
    {
      key: 'tagStyle', type: 'choice', label: 'Tag style', default: 'soft',
      options: [{ value: 'soft', label: 'Soft' }, { value: 'filled', label: 'Filled' }, { value: 'outlined', label: 'Outlined' }],
    },
    { key: 'tagColour', type: 'colour', label: 'Tag colour', from: (s) => (s.tagStyle === 'filled' ? 'accent' : 'link') },
    { key: 'tagTextColour', type: 'colour', label: 'Tag text colour', from: 'onAccent', showIf: filled },
    ...fieldControls().filter((c) => c.key !== 'icon'),
  ],

  render(s, t) {
    const id = 'tag-input';
    const f = asField(s);
    const label = escapeHtml(s.label || 'Tags');
    const off = s.state === 'disabled' ? ' disabled' : '';
    const close = iconSvg('inBClose', 16);
    const tag = (text) => `<li class="tag-input__tag"><span class="tag-input__text">${text}</span><button class="tag-input__remove" type="button" aria-label="Remove ${text}"${off}>${close}</button></li>`;
    const tags = startTags(s).map((x) => tag(escapeHtml(x)));
    const attrs = stateAttrs(f, id, `${id}-help`);
    const html = dedent(`
      <div class="field tag-input"${s.maxTags > 0 ? ` data-max="${s.maxTags}"` : ''}>
        ${labelHtml(id, label, f)}
        <div class="field__control tag-input__box${off ? ' tag-input__box--disabled' : ''}">
          <ul class="tag-input__list" aria-label="${label}, chosen tags">${tags.length ? '' : '</ul>'}
          ${when(tags.length, `  ${tags.join('\n            ')}`)}
          ${when(tags.length, '</ul>')}
          <input class="tag-input__input" id="${id}" name="${id}" type="text" autocomplete="off"${s.placeholder ? ` placeholder="${escapeHtml(s.placeholder)}"` : ''}${attrs}>
        </div>
        <template class="tag-input__template">${tag('')}</template>
        <p class="tag-input__help" id="${id}-help">Press Enter or a comma to add a tag. Press Backspace in the empty field to remove the last tag.</p>
        <p class="tag-input__status" aria-live="polite"></p>
        ${when(s.state === 'error', `<p class="field__error" id="${id}-error">${ERROR_TEXT}</p>`)}
      </div>
    `);

    const look = tagLook(s, t);
    const hidden = [
      'position: absolute;', 'width: 1px;', 'height: 1px;', 'margin: -1px;', 'padding: 0;',
      'overflow: hidden;', 'clip-path: inset(50%);', 'white-space: nowrap;', 'border: 0;',
    ];
    const css = sheet(
      fieldRules(f, t, '.tag-input__box', '.field__control'),
      rule('.tag-input__box', [
        'display: flex;', 'flex-wrap: wrap;', 'align-items: center;', 'gap: 6px;',
        `padding: 6px ${s.variant === 'underlined' ? 2 : 8}px;`, 'cursor: text;',
      ]),
      rule('.tag-input__box:focus-within', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      s.state === 'disabled' && rule('.tag-input__box--disabled', ['opacity: 0.5;', 'cursor: not-allowed;']),
      rule('.tag-input__list', ['display: flex;', 'flex-wrap: wrap;', 'gap: 6px;', 'margin: 0;', 'padding: 0;', 'list-style: none;']),
      rule('.tag-input__tag', [
        'box-sizing: border-box;', 'display: inline-flex;', 'align-items: center;', 'gap: 2px;', 'min-height: 28px;',
        'padding: 0 2px 0 10px;', `border: 1px solid ${look.border};`, `border-radius: ${tagRadius(s)}px;`,
        `background: ${look.fill};`, `color: ${look.ink};`, 'font-size: 14px;', 'font-weight: 500;',
      ]),
      rule('.tag-input__remove', [
        'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'width: 24px;', 'height: 24px;',
        'padding: 0;', 'border: 0;', `border-radius: ${Math.max(2, tagRadius(s) - 2)}px;`,
        'background: transparent;', 'color: inherit;', 'cursor: pointer;',
      ]),
      rule('.tag-input__remove:hover', ['background: color-mix(in srgb, currentColor 15%, transparent);']),
      rule('.tag-input__remove:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 0;']),
      rule('.tag-input__input', [
        'flex: 1 1 120px;', 'min-width: 0;', 'min-height: 28px;', 'padding: 0 4px;', 'border: 0;',
        'background: transparent;', 'color: inherit;', 'font: inherit;', 'font-size: 16px;',
      ]),
      // The box around the field shows the focus ring, so the field itself does not need one.
      rule('.tag-input__input:focus', ['outline: none;']),
      rule('.tag-input__input::placeholder', [`color: ${t.muted};`, 'opacity: 0.8;']),
      rule('.tag-input__help,\n.tag-input__status', hidden),
    );
    return { html, css };
  },

  prompt(s, t) {
    const f = asField(s);
    const tags = startTags(s);
    const look = tagLook(s, t);
    const colours = {
      soft: `a ${look.fill} background (a light tint of ${s.tagColour}) and ${t.text} text`,
      filled: `a ${s.tagColour} background and ${s.tagTextColour} text`,
      outlined: `a 1px ${s.tagColour} border, no fill and ${t.text} text`,
    }[s.tagStyle];
    return [
      `Add a tag input (also called a chip input or token field) labelled "${s.label || 'Tags'}": a field that holds a list of tags.`,
      tags.length ? `Start with the tags ${tags.map((x) => `"${x}"`).join(', ')}.` : 'Start with no tags.',
      'Put the tags and a plain <input type="text"> together in one box that looks like a single field. List the tags in a <ul> with an aria-label, one <li> for each tag. A click in the empty part of the box puts the focus in the input.',
      s.placeholder ? `Placeholder text: "${s.placeholder}".` : '',
      'Keyboard: Enter or a comma adds the typed text as a tag. Backspace in the empty input removes the last tag. Ignore empty text, and a tag that is already in the list. Text pasted with commas becomes one tag for each part.',
      s.maxTags > 0 ? `Allow no more than ${s.maxTags} tags. When the list is full, say "You can add up to ${s.maxTags} tags."` : 'Allow any number of tags.',
      'Each tag has a remove button with a 16px cross icon (Material Symbols: close) and aria-label="Remove" plus the tag text, for example "Remove Design". After a removal, put the focus back in the input.',
      'Add a visually hidden message with aria-live="polite" that announces each change, for example "Design added." or "Design removed.". Add visually hidden instructions, "Press Enter or a comma to add a tag. Press Backspace in the empty field to remove the last tag.", and connect them to the input with aria-describedby. Build each tag with textContent, never innerHTML.',
      `Draw ${STYLES[s.tagStyle]}: 28px tall, 14px medium text, a ${tagRadius(s)}px corner radius and ${colours}, with 6px gaps between them.`,
      ...fieldPromptParts(f, t, ERROR_TEXT),
      'Show the focus ring on the whole box when the input has focus (:focus-within), and on each remove button when it has keyboard focus.',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const fill = s.variant === 'underlined' ? t.background : fieldFill(s, t);
    const look = tagLook(s, t);
    return [
      contrastWarning('The text in the field', t.text, fill),
      contrastWarning('The border of the field', s.borderColour, t.background, 3),
      contrastWarning('The text of the tags', look.ink, s.tagStyle === 'outlined' ? fill : look.fill),
      s.tagStyle === 'outlined' ? contrastWarning('The border of the tags', s.tagColour, fill, 3) : null,
    ];
  },
};
