import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';

const SIZES = {
  small: { font: 14, padY: 8, padX: 12 },
  medium: { font: 16, padY: 12, padX: 16 },
  large: { font: 18, padY: 14, padX: 20 },
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const filled = (s) => s.variant === 'filled';
const centred = (s) => s.position === 'centre';

// The id of the main content: letters, digits, dashes and underscores only.
const targetOf = (s) => String(s.target ?? '').trim().replace(/^#/, '').replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'main-content';

export default {
  id: 'skip-link',
  name: 'Skip link',
  thumb: { shadow: false },
  group: 'Navigation',
  aliases: ['skip to content link', 'skip navigation link', 'bypass link', 'jump link'],
  phrases: [
    'hidden link for keyboard users',
    'link that appears when you press tab',
    'jump past the menu to the content',
    'invisible link at the very top',
    'shortcut for screen reader users',
    'skip the menu link',
    'first thing tab takes you to',
  ],
  summary: 'A hidden link at the very top of the page. It shows when a keyboard user presses Tab, and jumps past the menus to the main content.',
  use: 'Put a skip link on every page that has a header or a menu before the main content. Keyboard and screen reader users then do not have to go through every menu link on every page.',
  lookalikes: [
    { name: 'Back to top button', note: 'A back to top button takes you up to the start of the page. A skip link takes you past the header to the main content.' },
    { name: 'Table of contents', note: 'A table of contents links to each section of a page and is always visible. A skip link has one link and shows only for the keyboard.' },
    { name: 'Link', note: 'A skip link is a link. It is special because it is hidden until it gets the keyboard focus.' },
  ],
  controls: [
    { key: 'text', type: 'text', label: 'Link text', default: 'Skip to main content' },
    {
      key: 'target', type: 'text', label: 'Id of the main content', default: 'main-content',
      help: 'The name (id) of the part of the page where the main content starts, usually the <main> element. The link jumps there.',
    },
    {
      key: 'variant', type: 'choice', label: 'Style', default: 'filled',
      options: [{ value: 'filled', label: 'Filled' }, { value: 'light', label: 'Light with a border' }],
    },
    { key: 'colour', type: 'colour', label: 'Link colour', from: (s) => (filled(s) ? 'accent' : 'link') },
    { key: 'textColour', type: 'colour', label: 'Text colour', from: 'onAccent', showIf: filled },
    {
      key: 'position', type: 'choice', label: 'Position', default: 'left',
      options: [{ value: 'left', label: 'Top left' }, { value: 'centre', label: 'Top centre' }],
    },
    { key: 'offset', type: 'range', label: 'Space from the top', min: 0, max: 40, step: 2, unit: 'px', default: 12 },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius' },
    { key: 'underline', type: 'toggle', section: 'Style', label: 'Underline the text', default: true },
    { key: 'shadow', type: 'toggle', section: 'Style', label: 'Drop shadow', default: true },
    { key: 'slide', type: 'toggle', label: 'Slide in', default: true, help: 'The link slides down from above the page when it gets keyboard focus. People who ask for less motion see it appear at once.' },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const html = `<a class="skip-link" href="#${escapeHtml(targetOf(s))}">${escapeHtml(s.text || 'Skip to main content')}</a>`;
    // The link waits above the top of the page, out of sight, until it has the focus.
    const across = centred(s) ? 'translateX(-50%) ' : '';
    const css = sheet(
      rule('.skip-link', [
        'position: absolute;', `top: ${s.offset}px;`, centred(s) ? 'left: 50%;' : `left: ${Math.max(s.offset, 8)}px;`, 'z-index: 1000;',
        `padding: ${size.padY}px ${size.padX}px;`,
        filled(s) ? 'border: 0;' : `border: 2px solid ${s.colour};`, `border-radius: ${s.radius}px;`,
        `background: ${filled(s) ? s.colour : t.surface};`, `color: ${filled(s) ? s.textColour : s.colour};`,
        `font-family: ${fontStack(t)};`, `font-size: ${size.font}px;`, 'font-weight: 600;', 'line-height: 1.3;',
        s.underline ? 'text-decoration: underline;' : 'text-decoration: none;', s.underline && 'text-underline-offset: 3px;',
        s.shadow && 'box-shadow: 0 4px 12px rgb(0 0 0 / 0.25);',
        `transform: ${across}translateY(calc(-100% - ${s.offset + 16}px));`,
        s.slide && 'transition: transform 150ms ease-out;',
      ]),
      rule('.skip-link:focus', [`transform: ${centred(s) ? 'translateX(-50%)' : 'none'};`]),
      rule('.skip-link:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      s.slide && rule('@media (prefers-reduced-motion: reduce)', ['.skip-link { transition: none; }']),
    );
    // The preview shows the link, which is normally hidden, and says why it is hidden.
    const previewCss = [
      '.stage { gap: 12px; align-content: center; }',
      '.skip-link { position: static; transform: none; }',
      `.stage::after { content: "On a real page this link stays hidden until someone presses the Tab key."; max-width: 260px; text-align: center; font-family: ${fontStack(t)}; font-size: 14px; color: ${t.muted}; }`,
    ].join('\n');
    return { html, css, previewCss };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const target = targetOf(s);
    return [
      `Add a skip link (also called a "skip to content" link): a link with the text "${s.text || 'Skip to main content'}" that goes to href="#${target}".`,
      `Make it the first element inside <body>, before the header and the menus. Give the main content the same id, for example <main id="${target}" tabindex="-1">, so the focus moves there when the link is used.`,
      'Hide it until it gets the keyboard focus: position it absolutely and move it up above the top of the page with transform. Do not hide it with display: none or visibility: hidden, because then it cannot get the focus.',
      `When it has the focus, show it ${centred(s) ? 'centred at the top of the page' : 'at the top left of the page'}, ${s.offset}px from the top${centred(s) ? '' : ` and ${Math.max(s.offset, 8)}px from the left`}, over the other content (z-index 1000).`,
      s.slide ? 'Let it slide down in 150ms. For prefers-reduced-motion, show it at once with no animation.' : 'Show it at once, with no animation.',
      filled(s)
        ? `Style: ${s.colour} background with ${s.textColour} text`
        : `Style: ${t.surface} background with a 2px ${s.colour} border and ${s.colour} text`,
      `, ${size.font}px semibold ${fontWords(t)}, ${size.padY}px by ${size.padX}px padding, corner radius ${s.radius}px${s.underline ? ', underlined text' : ', no underline'}${s.shadow ? ', and a drop shadow' : ''}.`,
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the link.`,
    ].join(' ').replace(' , ', ', ');
  },

  checks(s, t) {
    return [filled(s) ? contrastWarning('The link text', s.textColour, s.colour) : contrastWarning('The link text', s.colour, t.surface)];
  },
};
