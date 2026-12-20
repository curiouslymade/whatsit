import { escapeHtml, listOf, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';

const SIZES = {
  small: { font: 14, key: 12, height: 22, pad: 6 },
  medium: { font: 16, key: 14, height: 26, pad: 8 },
  large: { font: 18, key: 16, height: 32, pad: 10 },
};

const STYLES = {
  raised: 'a 3D key: a 1px border and a thicker bottom edge, like a real key',
  flat: 'a flat key: a light tint behind the letters, with no border',
  outlined: 'an outlined key: a 1px border and no background',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasFill = (s) => s.style !== 'outlined';
const hasEdge = (s) => s.style !== 'flat';

// The keys, separated by "+". For example "Ctrl + Shift + C".
function keysOf(text) {
  const keys = String(text ?? '').split('+').map((k) => k.trim()).filter(Boolean).slice(0, 6);
  return keys.length ? keys : ['Ctrl', 'C'];
}

// The colour behind the letters on a key.
function keyFill(s) {
  if (s.style === 'flat') return mixHex(s.keyTextColour, s.keyColour, 0.1);
  return s.style === 'raised' ? s.keyColour : 'transparent';
}

export default {
  id: 'keyboard-key',
  name: 'Keyboard key',
  // The gallery tile, the hover card and the Theme window show a simple example: a short sentence.
  thumb: { after: 'to copy.' },
  group: 'Content',
  aliases: ['kbd', 'keyboard shortcut', 'key combination', 'keycap', 'hotkey'],
  phrases: ['little key shapes like ctrl c', 'text that looks like a keyboard key', 'press ctrl and c', 'shortcut keys in help text', 'small boxed letters for keys', 'key to press shown as a box', 'cmd and shift shown as keys', 'raised grey box around a letter'],
  summary: 'Shows a key, or a set of keys, to press on a keyboard, such as Ctrl + C.',
  use: 'Use it in instructions and help text, when you tell people which keys to press. Do not use it for buttons that people click.',
  lookalikes: [
    { name: 'Code block', note: 'A code block shows lines of computer code. A keyboard key shows a key to press.' },
    { name: 'Badge', note: 'A badge is a small label for a count or a status. A keyboard key looks like a key and names one.' },
  ],
  controls: [
    { key: 'before', type: 'text', label: 'Text before the keys', default: 'Press' },
    { key: 'keys', type: 'text', label: 'Keys', default: 'Ctrl + C', help: 'Put a + between the keys, for example Ctrl + Shift + S.' },
    { key: 'after', type: 'text', label: 'Text after the keys', default: 'to copy the selected text.' },
    {
      key: 'style', type: 'choice', label: 'Key style', default: 'raised',
      options: [{ value: 'raised', label: '3D key' }, { value: 'flat', label: 'Flat' }, { value: 'outlined', label: 'Outlined' }],
    },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'separator', type: 'toggle', section: 'Content', label: 'Show + between keys', default: true, help: 'When it is off, screen readers still hear "plus".' },
    { key: 'keyTextColour', type: 'colour', label: 'Key letter colour', from: 'text' },
    { key: 'keyColour', type: 'colour', label: 'Key colour', from: 'surface', showIf: hasFill },
    { key: 'edgeColour', type: 'colour', label: 'Key edge colour', from: 'border', showIf: hasEdge },
    { key: 'textColour', type: 'colour', label: 'Sentence colour', from: 'text', help: 'The colour of the text before and after the keys.' },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 12, step: 1, unit: 'px', default: 4 },
  ],

  render(s, t) {
    const keys = keysOf(s.keys).map((k) => `<kbd class="keyboard-key__key">${escapeHtml(k)}</kbd>`);
    const plus = s.separator
      ? '<span class="keyboard-key__plus">+</span>'
      : '<span class="keyboard-key__plus keyboard-key__plus--hidden">+</span>';
    const before = s.before.trim() ? `${escapeHtml(s.before.trim())} ` : '';
    const after = s.after.trim() ? ` ${escapeHtml(s.after.trim())}` : '';
    const html = `<p class="keyboard-key">${before}<kbd class="keyboard-key__combo">${keys.join(plus)}</kbd>${after}</p>`;

    const size = SIZES[s.size];
    const css = sheet(
      rule('.keyboard-key', [
        'max-width: 560px;', 'margin: 0;', `color: ${s.textColour};`, `font-family: ${fontStack(t)};`, `font-size: ${size.font}px;`, 'line-height: 2;',
      ]),
      rule('.keyboard-key__combo', ['display: inline-flex;', 'align-items: center;', `gap: ${s.separator ? 4 : 3}px;`, 'font: inherit;', 'white-space: nowrap;']),
      rule('.keyboard-key__key', [
        'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'box-sizing: border-box;',
        `min-width: ${size.height}px;`, `height: ${size.height}px;`, `padding: 0 ${size.pad}px;`,
        `font-family: ${fontStack(t)};`, `font-size: ${size.key}px;`, 'font-weight: 600;', 'line-height: 1;',
        `color: ${s.keyTextColour};`, `background: ${keyFill(s)};`,
        hasEdge(s) ? `border: 1px solid ${s.edgeColour};` : 'border: 0;',
        s.style === 'raised' && `border-bottom-width: 3px;`,
        `border-radius: ${s.radius}px;`,
      ]),
      s.separator
        ? rule('.keyboard-key__plus', [`color: ${s.textColour};`])
        : rule('.keyboard-key__plus--hidden', [
          'position: absolute;', 'width: 1px;', 'height: 1px;', 'overflow: hidden;', 'clip-path: inset(50%);', 'white-space: nowrap;',
        ]),
      rule('.keyboard-key a:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const keys = keysOf(s.keys);
    const size = SIZES[s.size];
    const sentence = [s.before.trim(), keys.join(' + '), s.after.trim()].filter(Boolean).join(' ');
    return [
      `Add keyboard keys inside a sentence (the <kbd> element, also called a keyboard shortcut or key combination). The sentence is "${sentence}"${/[.!?]$/.test(sentence) ? '' : '.'}`,
      `Put each key (${listOf(keys.map((k) => `"${k}"`))}) in its own <kbd> element, and put the keys of the combination together in one outer <kbd>, as the HTML specification says.`,
      s.separator
        ? `Put a "+" between the keys, in ${s.textColour}.`
        : 'Do not show a "+" between the keys, but keep a visually hidden "+" between them, so screen readers read "Ctrl plus C".',
      `Draw each key as ${STYLES[s.style]}${hasFill(s) ? `, with a ${keyFill(s)} background` : ''}${hasEdge(s) ? ` and a ${s.edgeColour} border${s.style === 'raised' ? ' (3px at the bottom)' : ''}` : ''}, a ${s.radius}px corner radius, at least ${size.height}px wide and ${size.height}px tall, with ${size.pad}px padding at the sides.`,
      `Use ${fontWords(t)}. Key letters: ${size.key}px semibold text in ${s.keyTextColour}. Sentence: ${size.font}px text in ${s.textColour}, with a line height of 2, so the keys fit in the line.`,
      'Keep the keys of one combination on one line (white-space: nowrap). The keys are not buttons, so they do not take keyboard focus.',
      `If the sentence has a link, give it a 2px ${t.focus} focus ring.`,
    ].join(' ');
  },

  checks(s, t) {
    const fill = s.style === 'outlined' ? t.background : keyFill(s);
    return [
      contrastWarning('The letters on the keys', s.keyTextColour, fill),
      contrastWarning('The sentence', s.textColour, t.background),
      hasEdge(s) ? contrastWarning('The edge of the keys', s.edgeColour, t.background, 3) : null,
    ];
  },
};
