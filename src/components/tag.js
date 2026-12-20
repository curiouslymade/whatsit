import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrast, contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, iconOptions, iconSvg, iconWords } from './icons.js';

// Icons for status and category labels, and the cross of the remove button. Drawn on a 24 by 24 grid.
defineIcons({
  conAInfo: { label: 'Information', material: 'info', paths: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>' },
  conAAlert: { label: 'Warning', material: 'warning', paths: '<path d="M12 4 21 20H3L12 4Z"/><path d="M12 10v4"/><path d="M12 17h.01"/>' },
  conAClock: { label: 'Clock', material: 'schedule', paths: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' },
  conALabel: { label: 'Label', material: 'sell', paths: '<path d="M3 4h8l9 9-8 8-9-9V4Z"/><circle cx="7.5" cy="8.5" r="1.5"/>' },
  conAFlag: { label: 'Flag', material: 'flag', paths: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>' },
  conABolt: { label: 'Lightning', material: 'bolt', paths: '<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z"/>' },
  conAClose: { label: 'Cross', material: 'close', paths: '<path d="m6 6 12 12"/><path d="M18 6 6 18"/>' },
});

const TAG_ICONS = ['check', 'conAInfo', 'conAAlert', 'conAClock', 'conALabel', 'conAFlag', 'star', 'heart', 'lock', 'conABolt'];

const SIZES = {
  small: { height: 24, font: 12, pad: 8, icon: 14, words: 'small (24px tall)' },
  medium: { height: 28, font: 13, pad: 10, icon: 16, words: 'medium (28px tall)' },
  large: { height: 32, font: 14, pad: 12, icon: 18, words: 'large (32px tall)' },
};

const SHAPES = {
  pill: { radius: (size) => size.height / 2, words: 'a pill shape (fully round ends)' },
  rounded: { radius: () => 4, words: 'slightly rounded corners (4px)' },
  square: { radius: () => 0, words: 'square corners' },
};

const TONES = {
  neutral: 'neutral',
  info: 'information',
  success: 'success',
  warning: 'warning',
  error: 'error',
  custom: 'custom',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const isCustom = (s) => s.tone === 'custom';
const hasIcon = (s) => s.lead === 'icon';
const hasDot = (s) => s.lead === 'dot';

// The colour of each tone. The theme has no warning colour, so warning mixes the error and success colours.
function base(s, t) {
  return {
    neutral: t.muted, info: t.link, success: t.success, warning: mixHex(t.error, t.success, 0.5), error: t.error, custom: s.colour,
  }[s.tone];
}

// The colours of the tag: the fill, the text and the border.
function paint(s, t) {
  const c = base(s, t);
  if (s.variant === 'solid') {
    const ink = contrast(t.background, c) >= contrast(t.text, c) ? t.background : t.text;
    return { fill: c, ink, border: c, dot: ink };
  }
  // A soft or outlined tag has darker (or, at night, lighter) text than its colour: the colour mixed
  // with the text colour, a little more each step, until it is easy to read on the fill.
  const fill = s.variant === 'soft' ? mixHex(c, t.background, 0.14) : t.background;
  let ink = c;
  for (let amount = 0.7; amount >= 0; amount -= 0.1) {
    ink = mixHex(c, t.text, Math.max(0, amount));
    if (contrast(ink, fill) >= 4.5) break;
  }
  return s.variant === 'soft'
    ? { fill, ink, border: '', dot: c }
    : { fill: 'transparent', ink, border: c, dot: c };
}

export default {
  id: 'tag',
  name: 'Tag',
  // The gallery tile, the hover card and the Theme window show the simplest tag: a word and nothing else.
  thumb: { lead: 'none', removable: false },
  group: 'Content',
  aliases: ['chip', 'label', 'pill', 'status label', 'lozenge'],
  phrases: ['small coloured word in a rounded box', 'status word like draft or paid', 'little rounded label on its own', 'category word next to a title', 'coloured pill that shows a status', 'keyword labels under a blog post', 'small box with one word in it', 'green label that says active'],
  summary: 'A short label that names a category or a status, such as "Draft" or "Paid".',
  use: 'Use a tag to show the status or the type of an item at a glance. Keep it to one or two words. Do not use colour as the only way to show the meaning: the word must say it.',
  lookalikes: [
    { name: 'Badge', note: 'A badge is attached to something else and usually shows a count, for example "3" on an inbox. A tag is a label on its own.' },
    { name: 'Filter chips', note: 'Filter chips are buttons that you select to filter a list. A tag only shows information.' },
    { name: 'Tag input', note: 'A tag input is a field where you type to add tags, and remove them again.' },
  ],
  controls: [
    { key: 'text', type: 'text', label: 'Text', default: 'Draft' },
    {
      key: 'tone', type: 'choice', label: 'Meaning (colour)', default: 'neutral',
      help: 'Each meaning has its own colour, for example green for success. Choose Custom to pick your own colour.',
      options: [
        { value: 'neutral', label: 'Neutral' }, { value: 'info', label: 'Info' }, { value: 'success', label: 'Success' },
        { value: 'warning', label: 'Warning' }, { value: 'error', label: 'Error' }, { value: 'custom', label: 'Custom' },
      ],
    },
    { key: 'colour', type: 'colour', label: 'Tag colour', from: 'accent', showIf: isCustom },
    {
      key: 'variant', type: 'choice', label: 'Style', default: 'soft',
      options: [{ value: 'soft', label: 'Soft' }, { value: 'solid', label: 'Solid' }, { value: 'outlined', label: 'Outlined' }],
    },
    {
      key: 'shape', type: 'choice', label: 'Shape', default: 'pill',
      options: [{ value: 'pill', label: 'Pill' }, { value: 'rounded', label: 'Rounded' }, { value: 'square', label: 'Square' }],
    },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    {
      key: 'lead', type: 'choice', section: 'Content', label: 'Before the text', default: 'none',
      options: [{ value: 'none', label: 'Nothing' }, { value: 'dot', label: 'A dot' }, { value: 'icon', label: 'An icon' }],
    },
    { key: 'icon', type: 'choice', section: 'Content', label: 'Icon', default: 'conAClock', options: iconOptions(TAG_ICONS), showIf: hasIcon, ...ICON_HELP },
    {
      key: 'textCase', type: 'choice', label: 'Letters', default: 'normal',
      options: [{ value: 'normal', label: 'As typed' }, { value: 'upper', label: 'CAPITALS' }],
    },
    { key: 'removable', type: 'toggle', section: 'Behaviour', label: 'Remove button', default: false, help: 'A small cross that removes the tag, for example from a list of filters.' },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const text = escapeHtml(s.text || 'Tag');
    const lead = (hasDot(s) && '<span class="tag__dot" aria-hidden="true"></span>') || (hasIcon(s) && iconSvg(s.icon, size.icon, 'tag__icon')) || '';
    const remove = s.removable
      ? `<button class="tag__remove" type="button" aria-label="Remove ${text}">${iconSvg('conAClose', size.icon - 2)}</button>`
      : '';
    const html = `<span class="tag tag--${s.variant}">${lead}<span class="tag__text">${text}</span>${remove}</span>`;

    const p = paint(s, t);
    const css = sheet(
      rule('.tag', [
        'box-sizing: border-box;', 'display: inline-flex;', 'align-items: center;', 'gap: 6px;', 'max-width: 100%;',
        `height: ${size.height}px;`, `padding: 0 ${s.removable ? 4 : size.pad}px 0 ${size.pad}px;`,
        p.border ? `border: 1px solid ${p.border};` : 'border: 0;',
        `border-radius: ${SHAPES[s.shape].radius(size)}px;`,
        `background: ${p.fill};`, `color: ${p.ink};`,
        `font-family: ${fontStack(t)};`, `font-size: ${size.font}px;`, 'font-weight: 600;', 'line-height: 1;', 'white-space: nowrap;',
        s.textCase === 'upper' && 'text-transform: uppercase;', s.textCase === 'upper' && 'letter-spacing: 0.05em;',
      ]),
      rule('.tag__text', ['overflow: hidden;', 'text-overflow: ellipsis;']),
      hasDot(s) && rule('.tag__dot', ['flex: none;', 'width: 8px;', 'height: 8px;', 'border-radius: 50%;', `background: ${p.dot};`]),
      hasIcon(s) && rule('.tag__icon', ['flex: none;']),
      s.removable
        ? [
          rule('.tag__remove', [
            'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'flex: none;',
            'width: 24px;', 'height: 24px;', 'margin: 0;', 'padding: 0;', 'border: 0;',
            `border-radius: ${s.shape === 'pill' ? '50%' : `${SHAPES[s.shape].radius(size)}px`};`,
            'background: transparent;', 'color: inherit;', 'cursor: pointer;',
          ]),
          rule('.tag__remove:hover', [`background: ${mixHex(p.ink, s.variant === 'outlined' ? t.background : p.fill, 0.15)};`]),
          rule('.tag__remove:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 1px;']),
        ]
        : '/* A tag without a remove button cannot take focus. It needs no :focus-visible style. */',
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const p = paint(s, t);
    const text = s.text || 'Tag';
    const look = {
      soft: `a soft style: a ${p.fill} background (a light tint of ${base(s, t)}) and ${p.ink} text, with no border`,
      solid: `a solid style: a ${p.fill} background and ${p.ink} text`,
      outlined: `an outlined style: a transparent background, a 1px ${p.border} border and ${p.ink} text`,
    }[s.variant];
    return [
      `Add a tag (also called a chip or a status label) with the text "${text}"${s.tone !== 'custom' ? `, in the ${TONES[s.tone]} colour` : ''}.`,
      `Use a <span> with the text inside it. Give it ${look}.`,
      `Make it ${size.words}, with ${size.pad}px padding at the sides, ${SHAPES[s.shape].words}, and ${size.font}px semibold text in ${fontWords(t)}${s.textCase === 'upper' ? ' in capital letters with 0.05em letter spacing' : ''}. Keep the text on one line, and cut it short with an ellipsis if there is no space.`,
      hasDot(s) ? `Put an 8px round dot in ${p.dot} before the text, 6px from it, and hide it from screen readers.` : '',
      hasIcon(s) ? `Put a ${size.icon}px ${iconWords(s.icon)} before the text, 6px from it, in the text colour, and hide it from screen readers with aria-hidden="true".` : '',
      'The colour must not be the only way to show the meaning: the word says it.',
      s.removable
        ? `After the text, add a remove button: a <button type="button"> 24px by 24px with a ${size.icon - 2}px cross icon (Material Symbols: close) in the text colour, and aria-label="Remove ${text}", so a screen reader says what it removes. Show a light tint behind it on hover. When it is clicked, remove the tag, and move the focus to the next tag or to the field that adds tags. Focus state: a 2px ${t.focus} focus ring around the remove button.`
        : 'The tag does not take focus and has no hover state, because it is not interactive.',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const p = paint(s, t);
    return [contrastWarning('The text of the tag', p.ink, s.variant === 'outlined' ? t.background : p.fill)];
  },
};
