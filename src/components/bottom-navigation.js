import { escapeHtml, listOf, rule, sheet, splitOptions } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, iconOptions, iconSvg, iconWords } from './icons.js';
import { NAV_ICONS } from './sidebar-navigation.js';

const MAX_ITEMS = 5;

// "a" or "an" before some words.
const withArticle = (words) => `${/^[aeiou]/i.test(words) ? 'an' : 'a'} ${words}`;
const DEFAULT_ICONS = ['navAHome', 'search', 'heart', 'navACart', 'user'];

const INDICATORS = {
  pill: 'a tinted pill shape behind its icon',
  bar: 'a 3px bar along the top edge of the item',
  colour: 'colour only',
};

const LABELS = {
  always: 'Show the label under every icon.',
  current: 'Show the label only under the current item. Keep the other labels for screen readers as visually hidden text.',
  never: 'Do not show labels. Give each link an aria-label with its name, so screen readers can name it.',
};

// The items: 3 to 5 of them.
const itemsOf = (s) => {
  const items = splitOptions(s.labels).slice(0, MAX_ITEMS);
  while (items.length < 3) items.push(`Item ${items.length + 1}`);
  return items;
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const iconShown = (n) => (s) => itemsOf(s).length >= n;
const pill = (s) => s.indicator === 'pill';
const hasBorder = (s) => s.edge === 'border';

const pillFill = (s) => mixHex(s.activeColour, s.background, 0.16);

const iconControls = DEFAULT_ICONS.map((icon, i) => ({
  key: `icon${i + 1}`, type: 'choice', section: 'Content', label: `Icon of item ${i + 1}`, default: icon,
  options: iconOptions(NAV_ICONS), showIf: iconShown(i + 1), ...ICON_HELP,
}));

export default {
  id: 'bottom-navigation',
  name: 'Bottom navigation',
  // The gallery tile, the hover card and the Theme window show three items.
  thumb: { labels: 'Home\nSearch\nProfile', icon3: 'user' },
  group: 'Navigation',
  aliases: ['bottom navigation bar', 'bottom nav', 'tab bar', 'bottom tab bar', 'app bar'],
  phrases: [
    'icons along the bottom of a phone app',
    'bar at the bottom with home and profile',
    'row of icons fixed to the bottom',
    'mobile app menu at the bottom',
    'buttons at the bottom of the screen',
    'icons with small labels at the bottom',
    'switch between main app screens',
  ],
  summary: 'A bar fixed to the bottom of a phone screen, with 3 to 5 icons that go to the main parts of an app.',
  use: 'Use bottom navigation in a phone app or a mobile web app with 3 to 5 main sections that people switch between often. On a large screen, use a navigation bar or sidebar navigation instead.',
  lookalikes: [
    { name: 'Navigation bar', note: 'A navigation bar sits across the top of the page and usually shows words only.' },
    { name: 'Tabs', note: 'Tabs change a panel inside the page. Bottom navigation goes to the main sections of the app.' },
    { name: 'Navigation drawer', note: 'A navigation drawer slides in from the side and holds more links. Bottom navigation is always visible, with 5 items or fewer.' },
  ],
  controls: [
    { key: 'labels', type: 'textarea', label: 'Items (one on each line)', default: 'Home\nSearch\nSaved\nBasket\nProfile', help: 'Use 3 to 5 short labels of one word.' },
    ...iconControls,
    { key: 'current', type: 'range', section: 'Content', label: 'Current item', min: 1, max: MAX_ITEMS, step: 1, unit: '', default: 1, help: 'Marks the item for the screen the person is on. 1 is the first item.' },
    {
      key: 'labelDisplay', type: 'choice', section: 'Content', label: 'Show labels', default: 'always',
      options: [{ value: 'always', label: 'Always' }, { value: 'current', label: 'Current item only' }, { value: 'never', label: 'Never' }],
    },
    {
      key: 'indicator', type: 'choice', label: 'Current item style', default: 'pill',
      help: 'How the item for the current screen stands out from the other items.',
      options: [{ value: 'pill', label: 'Pill' }, { value: 'bar', label: 'Top bar' }, { value: 'colour', label: 'Colour only' }],
    },
    { key: 'height', type: 'range', label: 'Height', min: 56, max: 88, step: 4, unit: 'px', default: 64 },
    { key: 'background', type: 'colour', label: 'Background colour', from: 'surface' },
    { key: 'activeColour', type: 'colour', label: 'Current item colour', from: 'link' },
    { key: 'inactiveColour', type: 'colour', label: 'Other items colour', from: 'muted' },
    {
      key: 'edge', type: 'choice', label: 'Top edge', default: 'border',
      options: [{ value: 'border', label: 'Line' }, { value: 'shadow', label: 'Shadow' }, { value: 'none', label: 'None' }],
    },
  ],

  render(s, t) {
    const items = itemsOf(s);
    const current = Math.min(s.current, items.length) - 1;
    const lines = items.map((label, i) => {
      const text = escapeHtml(label);
      const on = i === current;
      const name = s.labelDisplay === 'never' ? ` aria-label="${text}"` : '';
      const words = s.labelDisplay === 'never' ? '' : `<span class="bottom-navigation__label">${text}</span>`;
      return `    <li><a class="bottom-navigation__link" href="#"${on ? ' aria-current="page"' : ''}${name}><span class="bottom-navigation__icon">${iconSvg(s[`icon${i + 1}`], 24)}</span>${words}</a></li>`;
    });
    const html = ['<nav class="bottom-navigation" aria-label="Main">', '  <ul class="bottom-navigation__list">', ...lines, '  </ul>', '</nav>'].join('\n');

    const css = sheet(
      rule('.bottom-navigation', [
        'position: fixed;', 'left: 0;', 'right: 0;', 'bottom: 0;', 'z-index: 10;',
        'padding-bottom: env(safe-area-inset-bottom);', `background: ${s.background};`, `font-family: ${fontStack(t)};`,
        hasBorder(s) && `border-top: 1px solid ${t.border};`,
        s.edge === 'shadow' && 'box-shadow: 0 -2px 8px rgb(0 0 0 / 0.12);',
      ]),
      rule('.bottom-navigation__list', [
        'display: grid;', `grid-template-columns: repeat(${items.length}, 1fr);`, 'max-width: 600px;',
        'margin: 0 auto;', 'padding: 0;', 'list-style: none;',
      ]),
      rule('.bottom-navigation__link', [
        'display: flex;', 'flex-direction: column;', 'align-items: center;', 'justify-content: center;', 'gap: 4px;',
        'box-sizing: border-box;', `min-height: ${s.height}px;`, 'padding: 6px 4px;',
        `color: ${s.inactiveColour};`, 'font-size: 12px;', 'font-weight: 500;', 'text-decoration: none;',
      ]),
      rule('.bottom-navigation__icon', [
        'display: inline-flex;', 'align-items: center;', 'justify-content: center;',
        pill(s) && 'width: 56px;', pill(s) && 'height: 32px;', pill(s) && 'border-radius: 16px;',
        pill(s) && 'transition: background-color 150ms ease-out;',
      ]),
      rule('.bottom-navigation__link:hover:not([aria-current="page"])', [`color: ${mixHex(s.inactiveColour, t.text, 0.5)};`]),
      rule('.bottom-navigation__link[aria-current="page"]', [
        `color: ${s.activeColour};`, 'font-weight: 700;',
        s.indicator === 'bar' && `box-shadow: inset 0 3px 0 ${s.activeColour};`,
      ]),
      pill(s) && rule('.bottom-navigation__link[aria-current="page"] .bottom-navigation__icon', [`background: ${pillFill(s)};`]),
      s.labelDisplay === 'current' && rule('.bottom-navigation__link:not([aria-current="page"]) .bottom-navigation__label', [
        'position: absolute;', 'width: 1px;', 'height: 1px;', 'margin: -1px;', 'padding: 0;', 'overflow: hidden;',
        'clip: rect(0 0 0 0);', 'white-space: nowrap;', 'border: 0;',
      ]),
      rule('.bottom-navigation__link:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: -4px;', 'border-radius: 8px;']),
      pill(s) && rule('@media (prefers-reduced-motion: reduce)', ['.bottom-navigation__icon { transition: none; }']),
    );
    // In the preview the bar stays at the bottom of its box, not of the whole page.
    const previewCss = '.stage { position: relative; } .bottom-navigation { position: absolute; }';
    return { html, css, previewCss };
  },

  prompt(s, t) {
    const items = itemsOf(s);
    const current = Math.min(s.current, items.length) - 1;
    return [
      `Add bottom navigation (a bottom navigation bar, also called a tab bar) fixed to the bottom of the screen on phones: a <nav aria-label="Main"> with a <ul> of ${items.length} links that share the width equally: ${listOf(items.map((label, i) => `"${label}" with ${withArticle(iconWords(s[`icon${i + 1}`]))}`))}.`,
      `Each link is at least ${s.height}px tall, with a 24px icon above a 12px medium label in ${fontWords(t)}. ${LABELS[s.labelDisplay]} Hide the icons from screen readers with aria-hidden="true".`,
      `Use position: fixed with left, right and bottom 0, a ${s.background} background, and padding-bottom: env(safe-area-inset-bottom) for phones with a home bar. ${{ border: `Draw a 1px ${t.border} line along the top.`, shadow: 'Give it a soft shadow along the top.', none: 'Do not draw a line or a shadow along the top.' }[s.edge]} Add bottom padding to the page, so the bar does not cover the end of the content.`,
      `The other items are ${s.inactiveColour}. Mark the current item, "${items[current]}", with aria-current="page", and show it in bold ${s.activeColour} with ${INDICATORS[s.indicator]}${pill(s) ? ` (${pillFill(s)}, 56px by 32px, fully rounded)` : ''}.`,
      `Hover state: the icon and label get a little darker. Focus state: a 2px ${t.focus} focus ring just inside the link.`,
      'On large screens, a navigation bar or sidebar navigation is often a better fit.',
    ].join(' ');
  },

  checks(s) {
    return [
      s.labelDisplay !== 'never' ? contrastWarning('The current label', s.activeColour, s.background) : null,
      contrastWarning('The current icon', s.activeColour, pill(s) ? pillFill(s) : s.background, 3),
      s.labelDisplay === 'always' ? contrastWarning('The other labels', s.inactiveColour, s.background) : null,
      contrastWarning('The other icons', s.inactiveColour, s.background, 3),
    ];
  },
};
