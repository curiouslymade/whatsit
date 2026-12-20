import { escapeHtml, rule, sheet, splitOptions } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';

const DEFAULT_LABELS = ['Previous', 'Today', 'Next'];

const SIZES = {
  small: { height: 32, padX: 12, font: 14, words: 'small (32px tall)' },
  medium: { height: 40, padX: 16, font: 15, words: 'medium (40px tall)' },
  large: { height: 48, padX: 20, font: 16, words: 'large (48px tall)' },
};

const WEIGHTS = { 400: 'regular', 500: 'medium', 600: 'semibold', 700: 'bold' };

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const joined = (s) => s.layout === 'joined';
const spaced = (s) => s.layout === 'spaced';
const vertical = (s) => s.orientation === 'vertical';
const filled = (s) => s.variant === 'filled';
const outlined = (s) => s.variant === 'outlined';
const fillOf = (s, t) => ({ filled: s.colour, soft: mixHex(s.colour, t.surface, 0.1) }[s.variant] ?? 'transparent');
const inkOf = (s) => (filled(s) ? s.textColour : s.colour);

// The labels: two to five. With fewer than two, the group uses the first labels.
function labelsOf(s) {
  const labels = splitOptions(s.labels).slice(0, 5);
  return labels.length >= 2 ? labels : DEFAULT_LABELS;
}

// The line between two joined buttons.
function dividerOf(s, t) {
  if (outlined(s)) return s.colour;
  if (filled(s)) return mixHex(s.textColour, s.colour, 0.4);
  return mixHex(s.colour, t.surface, 0.35);
}

export default {
  id: 'button-group',
  name: 'Button group',
  // The gallery tile, the hover card and the Theme window show a simple example.
  thumb: { fullWidth: false },
  group: 'Actions',
  aliases: ['grouped buttons', 'button bar', 'button set', 'toolbar group'],
  phrases: ['row of buttons joined together', 'previous and next buttons', 'buttons side by side in a row', 'group of buttons in a bar', 'back today next buttons', 'buttons stuck together', 'several buttons in one strip'],
  summary: 'Two to five related buttons in one row, for example Previous, Today and Next.',
  use: 'Use a button group to keep related actions together. Each button does its own action. To choose one option from a set, use a segmented control.',
  lookalikes: [
    { name: 'Segmented control', note: 'A segmented control looks the same, but one segment stays selected. It chooses an option. A button group does actions.' },
    { name: 'Split button', note: 'A split button is one action with an arrow that opens a menu of other actions.' },
    { name: 'Toggle button', note: 'A toggle button stays pressed. A toolbar of toggle buttons, for example Bold and Italic, can look like a button group.' },
  ],
  controls: [
    { key: 'labels', type: 'textarea', label: 'Buttons (one on each line)', default: DEFAULT_LABELS.join('\n'), help: 'Write two to five labels. Keep them short.' },
    { key: 'groupLabel', type: 'text', label: 'Name of the group', default: 'Change the date', help: 'Screen readers read this name when you move into the group.' },
    {
      key: 'layout', type: 'choice', label: 'Layout', default: 'joined',
      options: [{ value: 'joined', label: 'Joined' }, { value: 'spaced', label: 'Spaced' }],
    },
    { key: 'gap', type: 'range', label: 'Space between buttons', min: 4, max: 24, step: 2, unit: 'px', default: 8, showIf: spaced },
    {
      key: 'orientation', type: 'choice', label: 'Direction', default: 'horizontal',
      options: [{ value: 'horizontal', label: 'In a row' }, { value: 'vertical', label: 'In a column' }],
    },
    {
      key: 'variant', type: 'choice', label: 'Style', default: 'outlined',
      options: [{ value: 'filled', label: 'Filled' }, { value: 'soft', label: 'Soft' }, { value: 'outlined', label: 'Outlined' }],
    },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'colour', type: 'colour', label: 'Button colour', from: (s) => (s.variant === 'filled' ? 'accent' : 'link') },
    { key: 'textColour', type: 'colour', label: 'Label colour', from: 'onAccent', showIf: filled },
    { key: 'borderWidth', type: 'range', label: 'Border width', min: 1, max: 3, step: 1, unit: 'px', default: 1, showIf: outlined },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius' },
    {
      key: 'weight', type: 'choice', label: 'Text weight', default: '600',
      options: [{ value: '400', label: 'Regular' }, { value: '500', label: 'Medium' }, { value: '600', label: 'Semibold' }, { value: '700', label: 'Bold' }],
    },
    { key: 'fullWidth', type: 'toggle', section: 'Style', label: 'Full width', default: false, help: 'The group fills its container, and the buttons share the space.' },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const labels = labelsOf(s);
    const buttons = labels.map((l) => `  <button class="button-group__button" type="button">${escapeHtml(l)}</button>`);
    const html = `<div class="button-group" role="group" aria-label="${escapeHtml(s.groupLabel || 'Actions')}">\n${buttons.join('\n')}\n</div>`;

    const r = s.radius;
    const bw = outlined(s) ? s.borderWidth : 0;
    // In a joined group, only the outer corners are round.
    const corners = vertical(s)
      ? { first: `${r}px ${r}px 0 0`, last: `0 0 ${r}px ${r}px` }
      : { first: `${r}px 0 0 ${r}px`, last: `0 ${r}px ${r}px 0` };
    const hover = filled(s) ? mixHex(s.colour, '#000000', 0.85) : mixHex(s.colour, t.surface, s.variant === 'soft' ? 0.18 : 0.1);
    const css = sheet(
      rule('.button-group', [
        `display: ${s.fullWidth ? 'flex' : 'inline-flex'};`,
        vertical(s) && 'flex-direction: column;',
        s.fullWidth && 'width: 100%;',
        'max-width: 100%;',
        spaced(s) && `gap: ${s.gap}px;`,
      ]),
      rule('.button-group__button', [
        'position: relative;',
        s.fullWidth && 'flex: 1 1 0;',
        'display: inline-flex;', 'align-items: center;', 'justify-content: center;',
        'box-sizing: border-box;', `min-height: ${size.height}px;`, `padding: 0 ${size.padX}px;`, 'margin: 0;',
        outlined(s) ? `border: ${bw}px solid ${s.colour};` : 'border: 0;',
        `border-radius: ${spaced(s) ? `${r}px` : '0'};`,
        `background: ${fillOf(s, t)};`,
        `color: ${inkOf(s)};`,
        `font-family: ${fontStack(t)};`, `font-size: ${size.font}px;`, `font-weight: ${s.weight};`, 'line-height: 1;',
        'white-space: nowrap;', 'cursor: pointer;',
        'transition: background-color 150ms ease-out;',
      ]),
      joined(s) && [
        rule('.button-group__button:first-child', [`border-radius: ${corners.first};`]),
        rule('.button-group__button:last-child', [`border-radius: ${corners.last};`]),
        // Joined outlined buttons share one border. Filled and soft buttons get a thin line between them.
        rule('.button-group__button + .button-group__button', outlined(s)
          ? [vertical(s) ? `margin-top: -${bw}px;` : `margin-left: -${bw}px;`]
          : [vertical(s) ? `border-top: 1px solid ${dividerOf(s, t)};` : `border-left: 1px solid ${dividerOf(s, t)};`]),
      ],
      rule('.button-group__button:hover', [`background: ${hover};`, 'z-index: 1;']),
      rule('.button-group__button:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;', 'z-index: 2;']),
      rule('@media (prefers-reduced-motion: reduce)', ['.button-group__button { transition: none; }']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const labels = labelsOf(s);
    const name = s.groupLabel || 'Actions';
    const look = {
      filled: `background ${s.colour}, label text ${s.textColour}`,
      soft: `background ${mixHex(s.colour, t.surface, 0.1)} (a light tint of ${s.colour}), label text ${s.colour}`,
      outlined: `a transparent background, a ${s.borderWidth}px ${s.colour} border and label text ${s.colour}`,
    }[s.variant];
    return [
      `Add a button group (a set of related buttons) with ${labels.length} buttons: ${labels.map((l) => `"${l}"`).join(', ')}.`,
      `Use a <div> with role="group" and aria-label="${name}" around real <button type="button"> elements, so a screen reader says "${name}, group" when focus moves into it. Each button does its own action, and each one is a normal stop for the Tab key.`,
      vertical(s) ? 'Stack the buttons in a column.' : 'Put the buttons in a row.',
      joined(s)
        ? `Join the buttons with no space between them: only the outer corners of the first and last buttons are round (${s.radius}px), and the corners between buttons are square. ${outlined(s) ? `Overlap the borders by ${s.borderWidth}px, so the line between two buttons is not twice as thick.` : `Draw a 1px ${dividerOf(s, t)} line between the buttons.`}`
        : `Put ${s.gap}px of space between the buttons, and give each button a ${s.radius}px corner radius.`,
      `Each button has ${look}.`,
      `Size: ${size.words}, ${size.padX}px padding on the left and right, ${size.font}px ${WEIGHTS[s.weight]} text in ${fontWords(t)}.`,
      s.fullWidth ? 'Make the group fill the full width of its container, and share the space equally between the buttons.' : '',
      `Hover state: ${filled(s) ? 'make the background about 15% darker' : `change the background to ${mixHex(s.colour, t.surface, s.variant === 'soft' ? 0.18 : 0.1)}`}.`,
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the button, drawn above the buttons next to it.`,
      'If one button must stay selected, use a segmented control instead.',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    if (filled(s)) return [contrastWarning('The labels on the buttons', s.textColour, s.colour)];
    if (s.variant === 'soft') return [contrastWarning('The labels on the buttons', s.colour, fillOf(s, t))];
    return [contrastWarning('The labels', s.colour, t.background)];
  },
};
