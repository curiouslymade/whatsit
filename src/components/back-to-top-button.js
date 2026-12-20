import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, iconOptions, iconSvg, iconWords } from './icons.js';

// Ten icons that point up. Each one is drawn on a 24 by 24 grid.
defineIcons({
  navBArrowUp: { label: 'Arrow', material: 'arrow_upward', paths: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>' },
  navBChevronUp: { label: 'Chevron', material: 'expand_less', paths: '<path d="m6 15 6-6 6 6"/>' },
  navBDoubleUp: { label: 'Double chevron', material: 'keyboard_double_arrow_up', paths: '<path d="m7 11 5-5 5 5"/><path d="m7 18 5-5 5 5"/>' },
  navBCaretUp: { label: 'Triangle', material: 'arrow_drop_up', fill: true, paths: '<path d="M6 15h12l-6-7Z"/>' },
  navBArrowUpCircle: { label: 'Arrow in a circle', material: 'arrow_circle_up', paths: '<circle cx="12" cy="12" r="9"/><path d="M12 16V8"/><path d="m8.5 11.5 3.5-3.5 3.5 3.5"/>' },
  navBChevronUpCircle: { label: 'Chevron in a circle', material: 'expand_circle_up', paths: '<circle cx="12" cy="12" r="9"/><path d="m8 13.5 4-4 4 4"/>' },
  navBToTop: { label: 'Arrow to a line', material: 'vertical_align_top', paths: '<path d="M5 4h14"/><path d="M12 20V9"/><path d="m7 13 5-5 5 5"/>' },
  navBUpload: { label: 'Arrow from a line', material: 'upload', paths: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/>' },
  navBEject: { label: 'Triangle and line', material: 'eject', paths: '<path d="M12 5 5 14h14Z"/><path d="M5 19h14"/>' },
  navBTriangleUp: { label: 'Outline triangle', material: 'change_history', paths: '<path d="M12 5 4 19h16Z"/>' },
});
const UP_ICONS = ['navBArrowUp', 'navBChevronUp', 'navBDoubleUp', 'navBCaretUp', 'navBArrowUpCircle', 'navBChevronUpCircle', 'navBToTop', 'navBUpload', 'navBEject', 'navBTriangleUp'];

const SIZES = {
  small: { height: 40, icon: 18, font: 14, padX: 14, words: 'small (40px)' },
  medium: { height: 48, icon: 22, font: 15, padX: 18, words: 'medium (48px)' },
  large: { height: 56, icon: 26, font: 16, padX: 22, words: 'large (56px)' },
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const square = (s) => s.shape === 'square';
const radiusOf = (s) => (square(s) ? s.radius : 999);

export default {
  id: 'back-to-top-button',
  name: 'Back to top button',
  thumb: { showLabel: false },
  group: 'Navigation',
  aliases: ['scroll to top button', 'go to top button', 'return to top link', 'jump to top'],
  phrases: [
    'arrow that takes you to the top',
    'button in the bottom corner when you scroll',
    'up arrow in a circle',
    'floating button to scroll up',
    'button that appears on long pages',
    'return to the start of the page',
    'round button with an arrow pointing up',
  ],
  summary: 'A button in a bottom corner that takes you back to the top of a long page. It appears after you scroll down.',
  use: 'Use it on long pages, for example articles and long lists, so people do not have to scroll all the way up. A short page does not need one.',
  lookalikes: [
    { name: 'Floating action button', note: 'A floating action button also sits in a corner, but it does the main action of the screen, for example "New message".' },
    { name: 'Skip link', note: 'A skip link takes keyboard users past the header to the main content. A back to top button takes you up to the start of the page.' },
  ],
  behaviour: 'back-to-top-button',
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Back to top', help: 'Screen readers read this label, also when it is not shown.' },
    { key: 'showLabel', type: 'toggle', section: 'Content', label: 'Show the label', default: false },
    { key: 'icon', type: 'choice', section: 'Content', label: 'Icon', default: 'navBArrowUp', options: iconOptions(UP_ICONS), ...ICON_HELP },
    {
      key: 'shape', type: 'choice', label: 'Shape', default: 'round',
      options: [{ value: 'round', label: 'Round' }, { value: 'square', label: 'Rounded square' }],
    },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 20, step: 1, unit: 'px', from: 'radius', showIf: square },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    {
      key: 'corner', type: 'choice', label: 'Corner', default: 'right',
      options: [{ value: 'right', label: 'Bottom right' }, { value: 'left', label: 'Bottom left' }],
    },
    { key: 'offset', type: 'range', label: 'Space from the edges', min: 8, max: 48, step: 4, unit: 'px', default: 24 },
    { key: 'colour', type: 'colour', label: 'Button colour', from: 'accent' },
    { key: 'iconColour', type: 'colour', label: 'Icon and label colour', from: 'onAccent' },
    { key: 'shadow', type: 'toggle', section: 'Style', label: 'Drop shadow', default: true },
    {
      key: 'showAfter', type: 'range', section: 'Behaviour', label: 'Appear after scrolling', min: 0, max: 1200, step: 100, unit: 'px', default: 400,
      help: 'The button appears only after the person scrolls this far down the page. At 0px it is always there.',
    },
    { key: 'smooth', type: 'toggle', label: 'Smooth scroll', default: true, help: 'The page glides up to the top, and does not jump. People who ask for less motion still jump at once.' },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const label = escapeHtml(s.label || 'Back to top');
    const inner = s.showLabel ? `${iconSvg(s.icon, size.icon)}<span>${label}</span>` : iconSvg(s.icon, size.icon);
    const attrs = [
      !s.showLabel && ` aria-label="${label}"`,
      ` data-show-after="${s.showAfter}"`,
      s.smooth && ' data-smooth',
    ].filter(Boolean).join('');
    const html = `<button class="back-to-top" type="button"${attrs}>${inner}</button>`;

    const css = sheet(
      rule('.back-to-top', [
        'position: fixed;', `bottom: ${s.offset}px;`, `${s.corner}: ${s.offset}px;`, 'z-index: 100;',
        'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'gap: 8px;', 'box-sizing: border-box;',
        `min-width: ${size.height}px;`, `height: ${size.height}px;`, s.showLabel ? `padding: 0 ${size.padX}px;` : 'padding: 0;',
        'border: 0;', `border-radius: ${radiusOf(s)}px;`, `background: ${s.colour};`, `color: ${s.iconColour};`,
        `font-family: ${fontStack(t)};`, `font-size: ${size.font}px;`, 'font-weight: 600;', 'cursor: pointer;',
        s.shadow && 'box-shadow: 0 4px 12px rgb(0 0 0 / 0.25);',
        // Hidden until the page is scrolled. visibility: hidden also takes it out of the Tab order.
        'opacity: 0;', 'visibility: hidden;', 'transform: translateY(12px);',
        'transition: opacity 200ms ease-out, transform 200ms ease-out, visibility 200ms;',
      ]),
      rule('.back-to-top--visible', ['opacity: 1;', 'visibility: visible;', 'transform: none;']),
      rule('.back-to-top:hover', [`background: ${mixHex(s.colour, '#000000', 0.85)};`]),
      rule('.back-to-top:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      rule('.back-to-top svg', ['flex: none;']),
      rule('@media (prefers-reduced-motion: reduce)', ['.back-to-top { transition: none; transform: none; }']),
    );
    // In the preview the button is always visible, in the corner of its box.
    const previewCss = [
      '.stage { position: relative; min-height: max(100%, 160px); }',
      '.back-to-top { position: absolute; opacity: 1; visibility: visible; transform: none; }',
    ].join('\n');
    return { html, css, previewCss };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const label = s.label || 'Back to top';
    const shape = square(s)
      ? `a rounded square with corner radius ${s.radius}px`
      : s.showLabel ? 'a pill shape (fully round ends)' : 'a circle';
    return [
      `Add a back to top button (also called a scroll to top button): a <button type="button"> that scrolls the page back to the top.`,
      s.showLabel
        ? `It shows a ${size.icon}px ${iconWords(s.icon)} and the label "${label}", 8px apart, in ${size.font}px semibold ${fontWords(t)}. Hide the icon from screen readers with aria-hidden="true".`
        : `It shows only a ${size.icon}px ${iconWords(s.icon)}. Give it aria-label="${label}", and hide the icon from screen readers with aria-hidden="true".`,
      `Make it ${shape}, ${size.height}px tall${s.showLabel ? '' : ` and ${size.height}px wide`}, with a ${s.colour} background and the ${s.showLabel ? 'icon and label' : 'icon'} in ${s.iconColour}${s.shadow ? ', and a drop shadow' : ''}. Darken the background by about 15% on hover.`,
      `Fix it to the bottom ${s.corner} corner of the window, ${s.offset}px from the bottom and from the ${s.corner} edge, over the page content (z-index 100).`,
      s.showAfter > 0
        ? `Hide it at the top of the page. Show it when the page is scrolled down more than ${s.showAfter}px, with a 200ms fade and a small upward movement, and hide it again near the top. Hide it with opacity and visibility: hidden, so it is not in the Tab order while it is hidden.`
        : 'Show it at all times.',
      s.smooth
        ? 'On click, scroll to the top with window.scrollTo and behavior: "smooth". If prefers-reduced-motion is set, jump to the top at once with no animation, and do not animate the button.'
        : 'On click, jump to the top at once with window.scrollTo, with no animation.',
      'Then move the keyboard focus to the main heading (<h1>) at the top of the page, with tabindex="-1", so keyboard users start again from the top.',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the button.`,
    ].join(' ');
  },

  checks(s) {
    return [s.showLabel
      ? contrastWarning('The label on the button', s.iconColour, s.colour)
      : contrastWarning('The icon on the button', s.iconColour, s.colour, 3)];
  },
};
