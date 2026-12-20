import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, icon, iconOptions, iconSvg, iconWords } from './icons.js';

// Icons for settings that stay on or off. Only the keys that do not exist yet are added, so the file
// can load again (for example after a change in the development server).
const NEW_ICONS = {
  actBold: { label: 'Bold', material: 'format_bold', paths: '<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7V5Z"/><path d="M7 12h7a3.5 3.5 0 0 1 0 7H7v-7Z"/>' },
  actItalic: { label: 'Italic', material: 'format_italic', paths: '<path d="M10 5h8"/><path d="M6 19h8"/><path d="m14 5-4 14"/>' },
  actUnderline: { label: 'Underline', material: 'format_underlined', paths: '<path d="M7 4v7a5 5 0 0 0 10 0V4"/><path d="M5 20h14"/>' },
  actMute: { label: 'Speaker with a cross', material: 'volume_off', paths: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m16 9 5 6"/><path d="m21 9-5 6"/>' },
  actMic: { label: 'Microphone', material: 'mic', paths: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>' },
  actPin: { label: 'Pin', material: 'push_pin', paths: '<path d="M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6Z"/><path d="M12 15v6"/>' },
  actBookmark: { label: 'Bookmark', material: 'bookmark', paths: '<path d="M6 4h12v17l-6-4-6 4V4Z"/>' },
  actBell: { label: 'Bell', material: 'notifications', paths: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4l2-2Z"/><path d="M10 21h4"/>' },
};
defineIcons(Object.fromEntries(Object.entries(NEW_ICONS).filter(([key]) => !icon(key))));

const ICONS = ['actMute', 'actBold', 'actItalic', 'actUnderline', 'actMic', 'actPin', 'actBookmark', 'actBell', 'heart', 'star'];

const SIZES = {
  small: { height: 32, padX: 12, font: 14, icon: 18, words: 'small (32px tall)' },
  medium: { height: 40, padX: 16, font: 15, icon: 20, words: 'medium (40px tall)' },
  large: { height: 48, padX: 20, font: 16, icon: 20, words: 'large (48px tall)' },
};

const VARIANTS = {
  outlined: 'an outlined toggle button (a border when it is not pressed)',
  soft: 'a soft toggle button (a light tint when it is not pressed)',
  plain: 'a plain toggle button (no background and no border when it is not pressed)',
};

const WEIGHTS = { 400: 'regular', 500: 'medium', 600: 'semibold', 700: 'bold' };

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasIcon = (s) => s.iconPosition !== 'none';
const iconOnly = (s) => s.iconPosition === 'only';
const outlined = (s) => s.variant === 'outlined';
const disabled = (s) => s.state === 'disabled';
const restFill = (s, t) => (s.variant === 'soft' ? mixHex(s.colour, t.surface, 0.1) : 'transparent');

export default {
  id: 'toggle-button',
  name: 'Toggle button',
  // The gallery tile, the hover card and the Theme window show a simple example.
  thumb: { state: 'default' },
  group: 'Actions',
  aliases: ['pressed button', 'on/off button', 'stateful button', 'toolbar toggle'],
  phrases: ['button that stays pressed', 'bold button in a text editor', 'mute button that stays on', 'press once on press again off', 'button that looks pushed in', 'highlighted button when active', 'like button that stays filled', 'button you click to switch on'],
  summary: 'A button that stays pressed when you click it, and comes back up when you click it again, for example Bold or Mute.',
  use: 'Use a toggle button to turn one thing on or off at once, often in a toolbar. For a setting in a form or a settings page, a toggle switch is often clearer.',
  lookalikes: [
    { name: 'Toggle switch', note: 'A toggle switch looks like a light switch and is for settings. A toggle button looks like a button and is often in a toolbar.' },
    { name: 'Checkbox', note: 'A checkbox is for a choice in a form that you send later. A toggle button changes something at once.' },
    { name: 'Segmented control', note: 'In a segmented control only one option is selected. Each toggle button is on or off by itself.' },
  ],
  behaviour: 'toggle-button',
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Mute', help: 'Keep the same label when it is pressed. Screen readers say "pressed" or "not pressed".' },
    {
      key: 'iconPosition', type: 'choice', section: 'Content', label: 'Icon', default: 'leading',
      help: 'An icon-only button does not show the label, but screen readers still read it.',
      options: [{ value: 'none', label: 'None' }, { value: 'leading', label: 'Before' }, { value: 'only', label: 'Icon only' }],
    },
    { key: 'icon', type: 'choice', section: 'Content', label: 'Which icon', default: 'actMute', options: iconOptions(ICONS), showIf: hasIcon, ...ICON_HELP },
    {
      key: 'variant', type: 'choice', label: 'Style', default: 'outlined',
      options: [{ value: 'outlined', label: 'Outlined' }, { value: 'soft', label: 'Soft' }, { value: 'plain', label: 'Plain' }],
    },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'colour', type: 'colour', label: 'Colour when not pressed', from: 'link' },
    { key: 'pressedColour', type: 'colour', label: 'Background when pressed', from: 'accent' },
    { key: 'pressedText', type: 'colour', label: 'Text when pressed', from: 'onAccent' },
    { key: 'borderWidth', type: 'range', label: 'Border width', min: 1, max: 3, step: 1, unit: 'px', default: 1, showIf: outlined },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius' },
    {
      key: 'weight', type: 'choice', label: 'Text weight', default: '600', showIf: (s) => !iconOnly(s),
      options: [{ value: '400', label: 'Regular' }, { value: '500', label: 'Medium' }, { value: '600', label: 'Semibold' }, { value: '700', label: 'Bold' }],
    },
    { key: 'startPressed', type: 'toggle', label: 'Pressed at the start', default: true, help: 'A pressed toggle button is on. It stays pressed until someone clicks it again.' },
    {
      key: 'state', type: 'choice', section: 'Behaviour', label: 'State', default: 'default',
      help: 'A disabled button is faded and does nothing when people click it.',
      options: [{ value: 'default', label: 'Normal' }, { value: 'disabled', label: 'Disabled' }],
    },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const label = escapeHtml(s.label || 'Toggle');
    const only = iconOnly(s);
    const inner = (hasIcon(s) ? iconSvg(s.icon, size.icon, 'toggle-button__icon') : '') + (only ? '' : `<span class="toggle-button__label">${label}</span>`);
    const attrs = [
      ` aria-pressed="${s.startPressed}"`,
      only && ` aria-label="${label}"`,
      disabled(s) && ' disabled',
    ].filter(Boolean).join('');
    const html = `<button class="toggle-button toggle-button--${s.variant}" type="button"${attrs}>${inner}</button>`;

    const css = sheet(
      rule('.toggle-button', [
        'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'gap: 8px;',
        'box-sizing: border-box;', `min-height: ${size.height}px;`,
        only ? `width: ${size.height}px;` : `padding: 0 ${size.padX}px;`,
        only && 'padding: 0;',
        outlined(s) ? `border: ${s.borderWidth}px solid ${s.colour};` : 'border: 0;',
        `border-radius: ${s.radius}px;`,
        `background: ${restFill(s, t)};`, `color: ${s.colour};`,
        `font-family: ${fontStack(t)};`, `font-size: ${size.font}px;`,
        !only && `font-weight: ${s.weight};`,
        'line-height: 1;', 'cursor: pointer;',
        'transition: background-color 150ms ease-out, color 150ms ease-out;',
      ]),
      hasIcon(s) && rule('.toggle-button__icon', ['flex: none;']),
      rule('.toggle-button:hover:not(:disabled)', [`background: ${mixHex(s.colour, t.surface, s.variant === 'soft' ? 0.18 : 0.1)};`]),
      rule('.toggle-button[aria-pressed="true"]', [
        `background: ${s.pressedColour};`, `color: ${s.pressedText};`,
        outlined(s) && `border-color: ${s.pressedColour};`,
      ]),
      rule('.toggle-button[aria-pressed="true"]:hover:not(:disabled)', [`background: ${mixHex(s.pressedColour, '#000000', 0.85)};`]),
      rule('.toggle-button:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      disabled(s) && rule('.toggle-button:disabled', ['opacity: 0.5;', 'cursor: not-allowed;']),
      rule('@media (prefers-reduced-motion: reduce)', ['.toggle-button { transition: none; }']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const name = s.label || 'Toggle';
    const only = iconOnly(s);
    return [
      only
        ? `Add ${VARIANTS[s.variant]} that shows only a ${size.icon}px ${iconWords(s.icon)}. Give it aria-label="${name}". Make it square, ${size.height}px by ${size.height}px.`
        : `Add ${VARIANTS[s.variant]} labelled "${name}".`,
      'A toggle button stays pressed when you click it, and comes back up when you click it again.',
      `Use a real <button type="button"> with aria-pressed. ${s.startPressed ? 'It starts pressed: aria-pressed="true".' : 'It starts not pressed: aria-pressed="false".'} Each click switches aria-pressed between "true" and "false" with a small script. Keep the same ${only ? 'aria-label' : 'label'} in both states, so a screen reader says "${name}, toggle button, pressed" or "not pressed". Enter and Space work, because it is a real button.`,
      {
        outlined: `Not pressed: a transparent background, a ${s.borderWidth}px ${s.colour} border and ${s.colour} text.`,
        soft: `Not pressed: background ${mixHex(s.colour, t.surface, 0.1)} (a light tint of ${s.colour}) and ${s.colour} text.`,
        plain: `Not pressed: no background, no border and ${s.colour} text.`,
      }[s.variant],
      `Pressed: background ${s.pressedColour}${outlined(s) ? ' and a border of the same colour' : ''}, text ${s.pressedText}. Style the pressed state with the [aria-pressed="true"] selector, so the look always matches what screen readers read.`,
      only
        ? `Corner radius ${s.radius}px.`
        : `Size: ${size.words}, ${size.padX}px padding on the left and right, ${size.font}px ${WEIGHTS[s.weight]} text in ${fontWords(t)}, corner radius ${s.radius}px.`,
      hasIcon(s) && !only ? `Put a ${size.icon}px ${iconWords(s.icon)} before the label, 8px from it. Hide it from screen readers with aria-hidden="true".` : '',
      `Hover state: a light tint of ${s.colour} when not pressed, and a background about 15% darker when pressed.`,
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the button, for keyboard users.`,
      disabled(s) ? 'Show it in the disabled state: the disabled attribute, 50% opacity and a not-allowed cursor.' : '',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const min = iconOnly(s) ? 3 : 4.5;
    return [
      contrastWarning('The button when it is not pressed', s.colour, s.variant === 'soft' ? restFill(s, t) : t.background, min),
      contrastWarning('The button when it is pressed', s.pressedText, s.pressedColour, min),
    ];
  },
};
