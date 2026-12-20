import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { ICON_HELP, defineIcons, icon, iconOptions, iconSvg, iconWords } from './icons.js';

// The icons that an icon button often shows. Only the keys that do not exist yet are added, so the
// file can load again (for example after a change in the development server).
const NEW_ICONS = {
  actClose: { label: 'Close', material: 'close', paths: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>' },
  actMenu: { label: 'Menu', material: 'menu', paths: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>' },
  actMore: { label: 'More', material: 'more_vert', paths: '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>' },
  actTune: { label: 'Settings', material: 'tune', paths: '<path d="M4 7h10"/><path d="M18 7h2"/><circle cx="16" cy="7" r="2"/><path d="M4 17h2"/><path d="M10 17h10"/><circle cx="8" cy="17" r="2"/>' },
  actShare: { label: 'Share', material: 'share', paths: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4"/><path d="m15.4 6.5-6.8 4"/>' },
  actEdit: { label: 'Pencil', material: 'edit', paths: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>' },
};
defineIcons(Object.fromEntries(Object.entries(NEW_ICONS).filter(([key]) => !icon(key))));

const ICONS = ['heart', 'actClose', 'actMenu', 'actMore', 'actTune', 'actShare', 'actEdit', 'search', 'trash', 'download'];

const SIZES = {
  small: { box: 32, icon: 18 },
  medium: { box: 40, icon: 20 },
  large: { box: 48, icon: 24 },
};

const VARIANTS = {
  filled: 'a filled icon button (a solid colour behind the icon)',
  soft: 'a soft icon button (also called a tonal icon button: a light tint behind the icon)',
  outlined: 'an outlined icon button (a border around the icon)',
  plain: 'a plain icon button (also called a standard icon button: no background and no border)',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasBox = (s) => s.variant !== 'plain'; // a plain button has no background or border at rest
const rounded = (s) => s.shape === 'rounded';
const radiusOf = (s, size) => ({ square: 0, rounded: s.radius, circle: size.box / 2 }[s.shape]);
const fillOf = (s, t) => ({ filled: s.colour, soft: mixHex(s.colour, t.surface, 0.1) }[s.variant] ?? 'transparent');
const inkOf = (s) => (s.variant === 'filled' ? s.iconColour : s.colour);

export default {
  id: 'icon-button',
  name: 'Icon button',
  // The gallery tile, the hover card and the Theme window show a simple example.
  thumb: { shadow: false, state: 'default' },
  group: 'Actions',
  aliases: ['icon-only button', 'toolbar button', 'action icon'],
  phrases: ['button with just an icon', 'small round icon you click', 'heart icon button', 'bin icon to delete', 'cross to close', 'x in the corner', 'three dots button', 'clickable symbol with no text', 'gear icon for settings'],
  summary: 'A small button that shows only an icon, for example a heart, a bin or a cross to close.',
  use: 'Use an icon button for a common action in a small space, such as a toolbar or a card. Use an icon that most people know. If the icon is not clear, use a button with a label.',
  lookalikes: [
    { name: 'Button', note: 'A button shows words. An icon button shows only an icon, and its name is hidden for screen readers.' },
    { name: 'Toggle button', note: 'A toggle button stays pressed until you press it again, for example a Mute button. An icon button does its action each time.' },
    { name: 'Floating action button', note: 'A floating action button is a large icon button that floats in a corner of the screen for the main action of the page.' },
  ],
  controls: [
    {
      key: 'label', type: 'text', label: 'Name for screen readers', default: 'Add to favourites',
      help: 'The button does not show this name, but screen readers read it. Describe the action.',
    },
    { key: 'icon', type: 'choice', section: 'Content', label: 'Icon', default: 'heart', options: iconOptions(ICONS), ...ICON_HELP },
    {
      key: 'variant', type: 'choice', label: 'Style', default: 'soft',
      options: [{ value: 'filled', label: 'Filled' }, { value: 'soft', label: 'Soft' }, { value: 'outlined', label: 'Outlined' }, { value: 'plain', label: 'Plain' }],
    },
    {
      key: 'shape', type: 'choice', label: 'Shape', default: 'circle',
      options: [{ value: 'circle', label: 'Circle' }, { value: 'rounded', label: 'Rounded square' }, { value: 'square', label: 'Square' }],
    },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 2, max: 16, step: 1, unit: 'px', from: 'radius', showIf: rounded },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'colour', type: 'colour', label: 'Button colour', from: (s) => (s.variant === 'filled' ? 'accent' : 'link') },
    { key: 'iconColour', type: 'colour', label: 'Icon colour', from: 'onAccent', showIf: (s) => s.variant === 'filled' },
    { key: 'borderWidth', type: 'range', label: 'Border width', min: 1, max: 3, step: 1, unit: 'px', default: 1, showIf: (s) => s.variant === 'outlined' },
    { key: 'shadow', type: 'toggle', section: 'Style', label: 'Drop shadow', default: false, showIf: hasBox },
    {
      key: 'tooltip', type: 'toggle', section: 'Behaviour', label: 'Ask for a tooltip', default: true,
      help: 'A tooltip is a small label that shows the name on hover and on focus. The prompt asks for it, but the example does not show it.',
    },
    {
      key: 'state', type: 'choice', section: 'Behaviour', label: 'State', default: 'default',
      help: 'A disabled button is faded and does nothing when people click it.',
      options: [{ value: 'default', label: 'Normal' }, { value: 'disabled', label: 'Disabled' }],
    },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const label = escapeHtml(s.label || 'Button');
    const html = `<button class="icon-button icon-button--${s.variant}" type="button" aria-label="${label}"${s.state === 'disabled' ? ' disabled' : ''}>${iconSvg(s.icon, size.icon, 'icon-button__icon')}</button>`;

    const hover = {
      filled: mixHex(s.colour, '#000000', 0.85),
      soft: mixHex(s.colour, t.surface, 0.18),
      outlined: mixHex(s.colour, t.surface, 0.1),
      plain: mixHex(s.colour, t.surface, 0.1),
    }[s.variant];
    const css = sheet(
      rule('.icon-button', [
        'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'flex: none;',
        'box-sizing: border-box;', `width: ${size.box}px;`, `height: ${size.box}px;`, 'padding: 0;',
        s.variant === 'outlined' ? `border: ${s.borderWidth}px solid ${s.colour};` : 'border: 0;',
        `border-radius: ${radiusOf(s, size)}px;`,
        `background: ${fillOf(s, t)};`,
        `color: ${inkOf(s)};`,
        s.shadow && hasBox(s) && 'box-shadow: 0 2px 6px rgb(0 0 0 / 0.2);',
        'cursor: pointer;',
        'transition: background-color 150ms ease-out;',
      ]),
      rule('.icon-button__icon', ['flex: none;']),
      rule('.icon-button:hover:not(:disabled)', [`background: ${hover};`]),
      rule('.icon-button:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      s.state === 'disabled' && rule('.icon-button:disabled', ['opacity: 0.5;', 'cursor: not-allowed;']),
      rule('@media (prefers-reduced-motion: reduce)', ['.icon-button { transition: none; }']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const name = s.label || 'Button';
    const shape = {
      circle: 'Make it a circle',
      rounded: `Make it a square with a ${s.radius}px corner radius`,
      square: 'Make it a square with sharp corners',
    }[s.shape];
    return [
      `Add ${VARIANTS[s.variant]} that shows only a ${size.icon}px ${iconWords(s.icon)}.`,
      `Use a real <button> element with type="button" and aria-label="${name}", so screen readers read "${name}, button". Hide the icon from screen readers with aria-hidden="true". Do not use the title attribute as the only name.`,
      `${shape}, ${size.box}px by ${size.box}px, with the icon in the centre.`,
      {
        filled: `Background ${s.colour}, icon ${s.iconColour}.`,
        soft: `Background ${mixHex(s.colour, t.surface, 0.1)} (a light tint of ${s.colour}), icon ${s.colour}.`,
        outlined: `Transparent background with a ${s.borderWidth}px ${s.colour} border, icon ${s.colour}.`,
        plain: `No background and no border, icon ${s.colour}.`,
      }[s.variant],
      s.shadow && hasBox(s) ? 'Give it a small drop shadow.' : '',
      `Hover state: ${s.variant === 'filled' ? 'make the background about 15% darker' : `show a ${mixHex(s.colour, t.surface, s.variant === 'soft' ? 0.18 : 0.1)} background`}.`,
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the button, for keyboard users.`,
      s.size === 'small' ? 'The button is 32px, so keep 8px of space around it, so that each touch target is 48px or more.' : '',
      s.tooltip ? `Add a tooltip: a small label with the words "${name}" that shows above the button on hover and on keyboard focus, and hides when the Escape key is pressed. Its words are the same as the aria-label, so hide the tooltip from screen readers with aria-hidden="true".` : '',
      s.state === 'disabled' ? 'Show it in the disabled state: the disabled attribute, 50% opacity and a not-allowed cursor.' : '',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    if (s.variant === 'filled') return [contrastWarning('The icon on the button', s.iconColour, s.colour, 3)];
    if (s.variant === 'soft') return [contrastWarning('The icon on the button', s.colour, fillOf(s, t), 3)];
    return [contrastWarning('The icon', s.colour, t.background, 3)];
  },
};
