import { dedent, escapeHtml, rule, sheet, splitOptions } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, SELECT_ICONS, iconOptions, iconSvg, iconWords } from './icons.js';

const DEFAULT_ITEMS = ['Save as draft', 'Save and close', 'Save a copy'];
const ITEM_HEIGHT = 36;

const SIZES = {
  small: { height: 32, padX: 12, font: 14, icon: 18, words: 'small (32px tall)' },
  medium: { height: 40, padX: 16, font: 15, icon: 20, words: 'medium (40px tall)' },
  large: { height: 48, padX: 20, font: 16, icon: 20, words: 'large (48px tall)' },
};

const VARIANTS = {
  filled: 'a filled split button (a solid colour behind the label)',
  soft: 'a soft split button (a light tint behind the label)',
  outlined: 'an outlined split button (a border around both parts)',
};

const WEIGHTS = { 400: 'regular', 500: 'medium', 600: 'semibold', 700: 'bold' };

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const filled = (s) => s.variant === 'filled';
const outlined = (s) => s.variant === 'outlined';
const disabled = (s) => s.state === 'disabled';
const opensAtStart = (s) => s.startOpen && !disabled(s);
const fillOf = (s, t) => ({ filled: s.colour, soft: mixHex(s.colour, t.surface, 0.1) }[s.variant] ?? 'transparent');
const inkOf = (s) => (filled(s) ? s.textColour : s.colour);
const menuRadius = (s) => Math.min(s.radius, 12);

// The menu items: one to six. With none, the menu uses the first items.
function itemsOf(s) {
  const items = splitOptions(s.items).slice(0, 6);
  return items.length ? items : DEFAULT_ITEMS;
}

// The line between the main button and the arrow button.
function dividerOf(s, t) {
  if (outlined(s)) return s.colour;
  if (filled(s)) return mixHex(s.textColour, s.colour, 0.4);
  return mixHex(s.colour, t.surface, 0.35);
}

export default {
  id: 'split-button',
  name: 'Split button',
  // The gallery tile, the hover card and the Theme window show a simple example: the menu closed.
  thumb: { startOpen: false },
  group: 'Actions',
  aliases: ['split menu button', 'split dropdown button', 'button with a dropdown'],
  phrases: ['button with an arrow next to it', 'button with a small dropdown arrow', 'save button with more options', 'button that has two parts', 'main button plus menu', 'arrow beside a button opens menu', 'dropdown attached to a button', 'button with extra choices'],
  summary: 'A button for the main action, joined to an arrow button that opens a menu of other actions.',
  use: 'Use a split button when one action is the most common, and a few other actions are related to it, for example Save, with Save as draft in the menu.',
  lookalikes: [
    { name: 'Dropdown menu', note: 'A dropdown menu has one button that only opens the menu. A split button also does the main action when you click its label.' },
    { name: 'Button group', note: 'A button group shows all its actions as buttons in a row. A split button hides the other actions in a menu.' },
    { name: 'Select', note: 'A select chooses a value for a form. A split button does actions.' },
  ],
  behaviour: 'split-button',
  controls: [
    { key: 'label', type: 'text', label: 'Main button label', default: 'Save' },
    { key: 'items', type: 'textarea', label: 'Menu items (one on each line)', default: DEFAULT_ITEMS.join('\n'), help: 'Write one to six other actions.' },
    { key: 'menuLabel', type: 'text', label: 'Name of the arrow button', default: 'More save options', help: 'The arrow button has no words, so screen readers read this name.' },
    {
      key: 'arrow', type: 'choice', section: 'Content', label: 'Arrow', default: 'chevronDown', options: iconOptions(SELECT_ICONS),
      help: 'Only arrows that point down, or up and down, show that a menu opens.', helpLink: ICON_HELP.helpLink,
    },
    {
      key: 'variant', type: 'choice', label: 'Style', default: 'filled',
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
    {
      key: 'menuAlign', type: 'choice', label: 'Menu lines up with', default: 'end',
      help: 'The menu opens below the button. This sets which edge of the button the menu lines up with.',
      options: [{ value: 'start', label: 'Left edge' }, { value: 'end', label: 'Right edge' }],
    },
    { key: 'startOpen', type: 'toggle', label: 'Menu open at the start', default: true, showIf: (s) => !disabled(s), help: 'This shows the menu in the example. On a real page the menu starts closed.' },
    {
      key: 'state', type: 'choice', section: 'Behaviour', label: 'State', default: 'default',
      help: 'A disabled button is faded and does nothing when people click it.',
      options: [{ value: 'default', label: 'Normal' }, { value: 'disabled', label: 'Disabled' }],
    },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const items = itemsOf(s);
    const open = opensAtStart(s);
    const off = disabled(s) ? ' disabled' : '';
    const menuName = escapeHtml(s.menuLabel || 'More options');
    const html = dedent(`
      <div class="split-button">
        <button class="split-button__main" type="button"${off}>${escapeHtml(s.label || 'Save')}</button>
        <button class="split-button__toggle" type="button" aria-label="${menuName}" aria-haspopup="menu" aria-expanded="${open}" aria-controls="split-button-menu"${off}>${iconSvg(s.arrow, size.icon, 'split-button__arrow')}</button>
        <ul class="split-button__menu" id="split-button-menu" role="menu" aria-label="${menuName}"${open ? '' : ' hidden'}>
          ${items.map((i) => `<li role="none"><button class="split-button__item" type="button" role="menuitem" tabindex="-1">${escapeHtml(i)}</button></li>`).join('\n          ')}
        </ul>
      </div>
    `);

    const r = s.radius;
    const bw = outlined(s) ? s.borderWidth : 0;
    const hover = filled(s) ? mixHex(s.colour, '#000000', 0.85) : mixHex(s.colour, t.surface, s.variant === 'soft' ? 0.18 : 0.1);
    const itemHover = mixHex(t.text, t.surface, 0.08);
    const css = sheet(
      rule('.split-button', ['position: relative;', 'display: inline-flex;', `font-family: ${fontStack(t)};`]),
      rule('.split-button__main,\n.split-button__toggle', [
        'position: relative;', 'display: inline-flex;', 'align-items: center;', 'justify-content: center;',
        'box-sizing: border-box;', `min-height: ${size.height}px;`, 'margin: 0;',
        outlined(s) ? `border: ${bw}px solid ${s.colour};` : 'border: 0;',
        `background: ${fillOf(s, t)};`, `color: ${inkOf(s)};`,
        'font: inherit;', `font-size: ${size.font}px;`, `font-weight: ${s.weight};`, 'line-height: 1;',
        'cursor: pointer;', 'transition: background-color 150ms ease-out;',
      ]),
      rule('.split-button__main', [`padding: 0 ${size.padX}px;`, `border-radius: ${r}px 0 0 ${r}px;`]),
      rule('.split-button__toggle', [
        `width: ${size.height}px;`, 'padding: 0;', `border-radius: 0 ${r}px ${r}px 0;`,
        outlined(s) ? `margin-left: -${bw}px;` : `border-left: 1px solid ${dividerOf(s, t)};`,
      ]),
      rule('.split-button__arrow', ['flex: none;', 'transition: transform 150ms ease-out;']),
      rule('.split-button__toggle[aria-expanded="true"] .split-button__arrow', ['transform: rotate(180deg);']),
      rule('.split-button__main:hover:not(:disabled),\n.split-button__toggle:hover:not(:disabled)', [`background: ${hover};`, 'z-index: 1;']),
      rule('.split-button__main:focus-visible,\n.split-button__toggle:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;', 'z-index: 2;']),
      disabled(s) && rule('.split-button__main:disabled,\n.split-button__toggle:disabled', ['opacity: 0.5;', 'cursor: not-allowed;']),
      rule('.split-button__menu', [
        'position: absolute;', 'top: calc(100% + 4px);', s.menuAlign === 'end' ? 'right: 0;' : 'left: 0;', 'z-index: 10;',
        'box-sizing: border-box;', 'min-width: 100%;', 'width: max-content;', 'max-width: 280px;',
        'margin: 0;', 'padding: 4px;', 'list-style: none;',
        `background: ${t.surface};`, `border: 1px solid ${t.border};`, `border-radius: ${menuRadius(s)}px;`,
        'box-shadow: 0 6px 20px rgb(0 0 0 / 0.18);',
      ]),
      rule('.split-button__menu[hidden]', ['display: none;']),
      rule('.split-button__item', [
        'display: block;', 'box-sizing: border-box;', 'width: 100%;', `min-height: ${ITEM_HEIGHT}px;`, 'padding: 8px 12px;',
        'border: 0;', `border-radius: ${Math.max(0, menuRadius(s) - 4)}px;`, 'background: transparent;', `color: ${t.text};`,
        'font: inherit;', `font-size: ${size.font}px;`, 'text-align: left;', 'cursor: pointer;',
      ]),
      rule('.split-button__item:hover,\n.split-button__item:focus', [`background: ${itemHover};`]),
      rule('.split-button__item:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: -2px;']),
      rule('@media (prefers-reduced-motion: reduce)', ['.split-button__main, .split-button__toggle, .split-button__arrow { transition: none; }']),
    );
    // In the preview, keep room below the button for the open menu, so it stays inside the box.
    const previewCss = open ? `.split-button { margin-bottom: ${items.length * ITEM_HEIGHT + 16}px; }` : '';
    return { html, css, ...(previewCss && { previewCss }) };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const items = itemsOf(s);
    const label = s.label || 'Save';
    const menuName = s.menuLabel || 'More options';
    return [
      `Add ${VARIANTS[s.variant]}: a main button labelled "${label}" that does the main action, joined to a square arrow button on its right that opens a menu of other actions.`,
      `Menu items: ${items.map((i) => `"${i}"`).join(', ')}.`,
      {
        filled: `Both parts have background ${s.colour} and label text ${s.textColour}, with a 1px ${dividerOf(s, t)} line between them.`,
        soft: `Both parts have background ${mixHex(s.colour, t.surface, 0.1)} (a light tint of ${s.colour}) and text ${s.colour}, with a 1px ${dividerOf(s, t)} line between them.`,
        outlined: `Both parts have a transparent background, a ${s.borderWidth}px ${s.colour} border and text ${s.colour}. Overlap the borders, so the line between the parts is ${s.borderWidth}px.`,
      }[s.variant],
      `Size: ${size.words}, ${size.font}px ${WEIGHTS[s.weight]} text in ${fontWords(t)}. The outer corners have a ${s.radius}px radius, and the corners where the parts join are square. The arrow button is ${size.height}px wide, with a ${size.icon}px ${iconWords(s.arrow)} that turns upside down when the menu is open.`,
      `Put the menu below the button, 4px from it, lined up with its ${s.menuAlign === 'end' ? 'right' : 'left'} edge: background ${t.surface}, a 1px ${t.border} border, a ${menuRadius(s)}px corner radius, 4px padding and a soft shadow. Each item is ${ITEM_HEIGHT}px tall, with ${t.text} text and a ${mixHex(t.text, t.surface, 0.08)} background on hover and focus.`,
      'Use the menu button pattern of the ARIA Authoring Practices.',
      `The main button is a normal <button>. The arrow button is a <button> with aria-label="${menuName}", aria-haspopup="menu", aria-expanded ("false" when closed, "true" when open) and aria-controls with the id of the menu.`,
      `The menu is a <ul role="menu"> with aria-label="${menuName}", and each item is a <button role="menuitem" tabindex="-1"> inside an <li role="none">. Hide the menu with the hidden attribute when it is closed.`,
      'Keyboard: Enter, Space or Down Arrow on the arrow button opens the menu and moves focus to the first item. Up Arrow opens it and moves focus to the last item. In the menu, Up and Down Arrow move between items and wrap around, Home and End go to the first and last item, Enter does the action, and Escape closes the menu and moves focus back to the arrow button. Tab and a click outside close the menu.',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside each button.`,
      disabled(s) ? 'Show it in the disabled state: both buttons have the disabled attribute, at 50% opacity with a not-allowed cursor.' : '',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const bg = filled(s) || s.variant === 'soft' ? fillOf(s, t) : t.background;
    return [
      contrastWarning('The label on the button', inkOf(s), bg),
      contrastWarning('The menu items', t.text, t.surface),
    ];
  },
};
