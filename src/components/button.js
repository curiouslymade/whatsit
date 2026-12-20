import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { BUTTON_ICONS, ICON_HELP, iconOptions, iconSvg, iconWords } from './icons.js';

const SIZES = {
  small: { height: 32, padX: 12, font: 14, icon: 16, words: 'small (32px tall)' },
  medium: { height: 40, padX: 16, font: 15, icon: 18, words: 'medium (40px tall)' },
  large: { height: 48, padX: 24, font: 16, icon: 20, words: 'large (48px tall)' },
};

const VARIANTS = {
  filled: 'a primary button (also called a filled or solid button)',
  soft: 'a soft button (also called a tonal button): a light tint of the colour behind the label',
  outlined: 'a secondary button (also called an outlined or ghost button)',
  text: 'a tertiary button (also called a text button)',
};

const WEIGHTS = { 400: 'regular', 500: 'medium', 600: 'semibold', 700: 'bold' };

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasIcon = (s) => s.iconPosition !== 'none';
const iconOnly = (s) => s.iconPosition === 'only';
const hasBox = (s) => s.variant !== 'text'; // a text button has no background, border or corners
const loading = (s) => s.state === 'loading';

export default {
  id: 'button',
  name: 'Button',
  group: 'Actions',
  aliases: ['call to action (CTA)', 'action button', 'submit button'],
  phrases: ['clickable box with words on it', 'button to submit a form', 'save button', 'big coloured button', 'click here box', 'send button at the bottom of a form', 'rounded box you press', 'main action on a page'],
  summary: 'Does one action when you click or tap it, such as "Save" or "Send".',
  use: 'Use a button for an action on this page. Use one primary button for the main action, and secondary buttons for the other actions.',
  lookalikes: [
    { name: 'Link', note: 'A link goes to another page or place. A button does something. If it changes the address, it is a link.' },
    { name: 'Toggle switch', note: 'A switch turns a setting on or off, and stays in that position. A button does its action each time you press it.' },
  ],
  controls: [
    {
      key: 'label', type: 'text', label: 'Label', default: 'Save changes',
    },
    {
      key: 'iconPosition', type: 'choice', section: 'Content', label: 'Icon', default: 'none',
      help: 'An icon-only button does not show the label, but screen readers still read it.',
      options: [{ value: 'none', label: 'None' }, { value: 'leading', label: 'Before' }, { value: 'trailing', label: 'After' }, { value: 'only', label: 'Icon only' }],
    },
    { key: 'icon', type: 'choice', section: 'Content', label: 'Which icon', default: 'arrow', options: iconOptions(BUTTON_ICONS), showIf: hasIcon, ...ICON_HELP },
    {
      key: 'variant', type: 'choice', label: 'Style', default: 'filled',
      options: [{ value: 'filled', label: 'Filled' }, { value: 'soft', label: 'Soft' }, { value: 'outlined', label: 'Outlined' }, { value: 'text', label: 'Text' }],
    },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'large',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'colour', type: 'colour', label: 'Button colour', from: (s) => (s.variant === 'filled' ? 'accent' : 'link') },
    { key: 'textColour', type: 'colour', label: 'Label colour', from: 'onAccent', showIf: (s) => s.variant === 'filled' },
    { key: 'borderWidth', type: 'range', label: 'Border width', min: 1, max: 4, step: 1, unit: 'px', default: 1, showIf: (s) => s.variant === 'outlined' },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 32, step: 1, unit: 'px', from: 'radius', showIf: hasBox },
    {
      key: 'weight', type: 'choice', label: 'Text weight', default: '600', showIf: (s) => !iconOnly(s),
      options: [{ value: '400', label: 'Regular' }, { value: '500', label: 'Medium' }, { value: '600', label: 'Semibold' }, { value: '700', label: 'Bold' }],
    },
    {
      key: 'textCase', type: 'choice', label: 'Letters', default: 'normal', showIf: (s) => !iconOnly(s),
      options: [{ value: 'normal', label: 'As typed' }, { value: 'upper', label: 'CAPITALS' }],
    },
    { key: 'shadow', type: 'toggle', section: 'Style', label: 'Drop shadow', default: false, showIf: hasBox },
    { key: 'fullWidth', type: 'toggle', section: 'Style', label: 'Full width', default: false, showIf: (s) => !iconOnly(s) },
    {
      key: 'state', type: 'choice', section: 'Behaviour', label: 'State', default: 'default',
      help: 'Disabled shows that the button cannot be used yet. Loading shows a spinner while the action runs, so a second click does nothing.',
      options: [{ value: 'default', label: 'Normal' }, { value: 'disabled', label: 'Disabled' }, { value: 'loading', label: 'Loading' }],
    },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const label = escapeHtml(s.label || 'Button');
    const only = iconOnly(s);
    const icon = hasIcon(s) && !loading(s) ? iconSvg(s.icon, size.icon, 'button__icon') : '';
    const spinner = loading(s) ? '<span class="button__spinner" aria-hidden="true"></span>' : '';
    const text = only ? '' : `<span class="button__label">${label}</span>`;
    const inner = s.iconPosition === 'trailing' ? `${text}${spinner}${icon}` : `${spinner}${icon}${text}`;
    const attrs = [
      only && ` aria-label="${label}"`,
      s.state === 'disabled' && ' disabled',
      loading(s) && ' aria-disabled="true" aria-busy="true"',
    ].filter(Boolean).join('');
    const html = `<button class="button button--${s.variant}" type="button"${attrs}>${inner}</button>`;

    const fill = { filled: s.colour, soft: mixHex(s.colour, t.surface, 0.1) }[s.variant];
    const ink = s.variant === 'filled' ? s.textColour : s.colour;
    const css = sheet(
      rule('.button', [
        `display: ${s.fullWidth && !only ? 'flex' : 'inline-flex'};`,
        s.fullWidth && !only && 'width: 100%;',
        'align-items: center;',
        'justify-content: center;',
        'gap: 8px;',
        `min-height: ${size.height}px;`,
        only ? `width: ${size.height}px;` : `padding: 0 ${hasBox(s) ? size.padX : 4}px;`,
        only && 'padding: 0;',
        s.variant === 'outlined' ? `border: ${s.borderWidth}px solid ${s.colour};` : 'border: 0;',
        `border-radius: ${hasBox(s) ? s.radius : 4}px;`,
        `background: ${fill ?? 'transparent'};`,
        `color: ${ink};`,
        `font-family: ${fontStack(t)};`,
        `font-size: ${size.font}px;`,
        !only && `font-weight: ${s.weight};`,
        !only && s.textCase === 'upper' && 'text-transform: uppercase;',
        !only && s.textCase === 'upper' && 'letter-spacing: 0.04em;',
        'line-height: 1;',
        s.shadow && hasBox(s) && 'box-shadow: 0 2px 6px rgb(0 0 0 / 0.2);',
        'cursor: pointer;',
        'transition: background-color 150ms ease-out;',
      ]),
      rule('.button:hover:not(:disabled):not([aria-disabled="true"])', hasBox(s)
        ? [s.variant === 'filled'
          ? `background: ${mixHex(s.colour, '#000000', 0.85)};`
          : `background: ${mixHex(s.colour, t.surface, s.variant === 'soft' ? 0.18 : 0.1)};`]
        : ['text-decoration: underline;', 'text-underline-offset: 4px;']),
      rule('.button:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      s.state === 'disabled' && rule('.button:disabled', ['opacity: 0.5;', 'cursor: not-allowed;']),
      icon && rule('.button__icon', ['flex: none;']),
      loading(s) && [
        rule('.button[aria-busy="true"]', ['cursor: progress;']),
        rule('.button__spinner', [
          'flex: none;', `width: ${size.icon - 2}px;`, `height: ${size.icon - 2}px;`,
          'box-sizing: border-box;', 'border: 2px solid currentColor;', 'border-right-color: transparent;', 'border-radius: 50%;',
          'animation: button-spin 800ms linear infinite;',
        ]),
        rule('@keyframes button-spin', ['to { transform: rotate(360deg); }']),
        rule('@media (prefers-reduced-motion: reduce)', ['.button__spinner { animation-duration: 2400ms; }']),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const only = iconOnly(s);
    const parts = [
      only
        ? `Add ${VARIANTS[s.variant]} that shows only an icon: a ${iconWords(s.icon)}. Give it aria-label="${s.label || 'Button'}", so screen readers can name it. Make it square, ${size.height}px by ${size.height}px, with a ${size.icon}px icon.`
        : `Add ${VARIANTS[s.variant]} labelled "${s.label || 'Button'}".`,
      {
        filled: `Background ${s.colour}, label text ${s.textColour}.`,
        soft: `Background ${mixHex(s.colour, t.surface, 0.1)} (a light tint of ${s.colour}), label text ${s.colour}.`,
        outlined: `Transparent background with a ${s.borderWidth}px ${s.colour} border, label text ${s.colour}.`,
        text: `No background, no border and no corner radius, label text ${s.colour}. Underline the label on hover.`,
      }[s.variant],
      only
        ? (hasBox(s) ? `Corner radius ${s.radius}px.` : '')
        : `Size: ${size.words}, ${size.font}px ${WEIGHTS[s.weight]} text in ${fontWords(t)}${s.textCase === 'upper' ? ', in capital letters with 0.04em letter spacing' : ''}${hasBox(s) ? `, corner radius ${s.radius}px` : ''}.`,
      hasIcon(s) && !only ? `Put a ${size.icon}px ${iconWords(s.icon)} ${s.iconPosition === 'leading' ? 'before' : 'after'} the label, 8px from it. Hide the icon from screen readers with aria-hidden="true".` : '',
      s.shadow && hasBox(s) ? 'Give it a small drop shadow.' : '',
      s.fullWidth && !only ? 'Make it fill the full width of its container.' : '',
      s.state === 'disabled' ? 'Show it in the disabled state: the disabled attribute, 50% opacity and a not-allowed cursor.' : '',
      loading(s) ? `Show it in the loading state: a small spinning circle ${hasIcon(s) ? 'in place of the icon' : 'before the label'}, aria-busy="true" and aria-disabled="true", so a second click does nothing. Slow the spinner down for prefers-reduced-motion.` : '',
      hasBox(s) ? `Hover state: ${s.variant === 'filled' ? 'make the background about 15% darker' : 'make the tint behind the label a little stronger'}.` : '',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the button, for keyboard users.`,
      'Use a real <button> element with type="button".',
    ];
    return parts.filter(Boolean).join(' ');
  },

  checks(s, t) {
    if (s.variant === 'filled') return [contrastWarning('The label on the button', s.textColour, s.colour)];
    if (s.variant === 'soft') return [contrastWarning('The label on the button', s.colour, mixHex(s.colour, t.surface, 0.1))];
    return [contrastWarning('The label', s.colour, t.background)];
  },
};
