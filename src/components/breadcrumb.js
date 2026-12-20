import { escapeHtml, listOf, rule, sheet, splitOptions } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { iconSvg } from './icons.js';
import './sidebar-navigation.js'; // it defines the home icon, navAHome

// The separators are drawn in CSS, so screen readers do not read them. A character uses the
// "content: ... / ''" form, which gives it empty alternative text.
const SEPARATORS = {
  slash: { css: ['content: "/";', 'content: "/" / "";'], words: 'a slash (/)' },
  chevron: {
    css: ['content: "";', 'width: 6px;', 'height: 6px;', 'border-top: 2px solid currentColor;', 'border-right: 2px solid currentColor;', 'transform: rotate(45deg);', 'margin-right: 3px;'],
    words: 'a small chevron (›) drawn with two 2px borders of a 6px square turned 45 degrees',
  },
  arrow: { css: ['content: "→";', 'content: "→" / "";'], words: 'an arrow (→)' },
  dot: { css: ['content: "";', 'width: 4px;', 'height: 4px;', 'border-radius: 50%;', 'background: currentColor;'], words: 'a 4px dot' },
  line: { css: ['content: "";', 'width: 1px;', 'height: 1em;', 'background: currentColor;'], words: 'a thin vertical line' },
};

const SIZES = { small: { font: 14, gap: 6 }, medium: { font: 16, gap: 8 }, large: { font: 18, gap: 10 } };

// The pages of the trail, from the home page to the current page. A trail has at least two pages.
const trailOf = (s) => {
  const items = splitOptions(s.items).slice(0, 10);
  if (items.length >= 2) return items;
  return items.length ? ['Home', items[0]] : ['Home', 'This page'];
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const isLong = (s) => trailOf(s).length > 4;
const collapsed = (s) => s.collapse && isLong(s);
const homeIcon = (s) => s.home !== 'text';
const iconOnly = (s) => s.home === 'icon';
const boxed = (s) => s.boxed;

export default {
  id: 'breadcrumb',
  name: 'Breadcrumb',
  // The gallery tile, the hover card and the Theme window show a short trail.
  thumb: { items: 'Home\nShop\nShoes' },
  group: 'Navigation',
  aliases: ['breadcrumbs', 'breadcrumb trail', 'breadcrumb navigation', 'you are here'],
  phrases: [
    'trail of links at the top of the page',
    'home > shop > shoes links',
    'path showing where you are',
    'page names with arrows between them',
    'small links above the page title',
    'way back to the parent page',
    'chain of page names with slashes',
  ],
  summary: 'A row of links that shows where the page is in the site, from the home page to this page.',
  use: 'Use a breadcrumb on a site with pages inside sections, so people can see where they are and go up a level. Do not use it on a flat site or to show the steps of a form.',
  lookalikes: [
    { name: 'Stepper', note: 'A stepper shows the steps of a task, for example a checkout. A breadcrumb shows where a page is in the site.' },
    { name: 'Navigation bar', note: 'A navigation bar links to the main pages of the site. A breadcrumb links to the pages above this one.' },
    { name: 'Pagination', note: 'Pagination moves between the pages of one long list. A breadcrumb moves up through the sections of the site.' },
  ],
  behaviour: 'breadcrumb',
  controls: [
    {
      key: 'items', type: 'textarea', label: 'Pages (one on each line)', default: 'Home\nShop\nWomen\nShoes\nRunning shoes',
      help: 'Start with the home page. The last line is the current page, so it is not a link.',
    },
    {
      key: 'home', type: 'choice', section: 'Content', label: 'First link shows', default: 'text',
      options: [{ value: 'text', label: 'Words' }, { value: 'icon', label: 'Home icon' }, { value: 'both', label: 'Icon and words' }],
    },
    {
      key: 'separator', type: 'choice', label: 'Separator', default: 'chevron',
      help: 'The small mark between the pages in the trail.',
      options: [{ value: 'slash', label: 'Slash /' }, { value: 'chevron', label: 'Chevron ›' }, { value: 'arrow', label: 'Arrow →' }, { value: 'dot', label: 'Dot ·' }, { value: 'line', label: 'Line |' }],
    },
    {
      key: 'collapse', type: 'toggle', label: 'Shorten a long trail', default: false, showIf: isLong,
      help: 'Hides the middle pages behind a … button, called an ellipsis. A click on the button shows them again.',
    },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    {
      key: 'underline', type: 'choice', label: 'Underline links', default: 'always',
      options: [{ value: 'always', label: 'Always' }, { value: 'hover', label: 'On hover' }],
    },
    { key: 'linkColour', type: 'colour', label: 'Link colour', from: 'link' },
    { key: 'currentColour', type: 'colour', label: 'Current page colour', from: 'text' },
    { key: 'separatorColour', type: 'colour', label: 'Separator colour', from: 'muted' },
    { key: 'boldCurrent', type: 'toggle', section: 'Style', label: 'Bold current page', default: false },
    { key: 'boxed', type: 'toggle', section: 'Style', label: 'Box behind the trail', default: false },
    { key: 'boxColour', type: 'colour', label: 'Box colour', from: 'surface', showIf: boxed },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: boxed },
  ],

  render(s, t) {
    const trail = trailOf(s);
    const last = trail.length - 1;
    const hide = (i) => collapsed(s) && i > 0 && i < last - 1; // the middle pages of a collapsed trail
    const hiddenCount = trail.filter((_, i) => hide(i)).length;
    const first = (text) => {
      if (!homeIcon(s)) return text;
      const icon = iconSvg('navAHome', SIZES[s.size].font + 2, 'breadcrumb__icon');
      return iconOnly(s) ? `${icon}<span class="breadcrumb__hidden">${text}</span>` : `${icon}<span>${text}</span>`;
    };
    const lines = trail.flatMap((page, i) => {
      const text = escapeHtml(page);
      const item = i === last
        ? `<li class="breadcrumb__item"><span class="breadcrumb__current" aria-current="page">${text}</span></li>`
        : `<li class="breadcrumb__item"${hide(i) ? ' hidden' : ''}><a class="breadcrumb__link" href="#">${i === 0 ? first(text) : text}</a></li>`;
      const more = collapsed(s) && i === 0
        ? [`<li class="breadcrumb__item"><button class="breadcrumb__more" type="button" aria-label="Show ${hiddenCount} more pages">…</button></li>`]
        : [];
      return [item, ...more];
    });
    const html = ['<nav class="breadcrumb" aria-label="Breadcrumb">', '  <ol class="breadcrumb__list">', ...lines.map((l) => `    ${l}`), '  </ol>', '</nav>'].join('\n');

    const size = SIZES[s.size];
    const css = sheet(
      rule('.breadcrumb', [
        `font-family: ${fontStack(t)};`, `font-size: ${size.font}px;`, 'line-height: 1.5;',
        boxed(s) && 'padding: 8px 16px;', boxed(s) && `background: ${s.boxColour};`, boxed(s) && `border-radius: ${s.radius}px;`,
      ]),
      rule('.breadcrumb__list', ['display: flex;', 'flex-wrap: wrap;', 'align-items: center;', `gap: 4px ${size.gap}px;`, 'margin: 0;', 'padding: 0;', 'list-style: none;']),
      rule('.breadcrumb__item', ['display: inline-flex;', 'align-items: center;', `gap: ${size.gap}px;`]),
      collapsed(s) && rule('.breadcrumb__item[hidden]', ['display: none;']),
      rule('.breadcrumb__item + .breadcrumb__item::before', [...SEPARATORS[s.separator].css, 'flex: none;', `color: ${s.separatorColour};`]),
      rule('.breadcrumb__link', [
        'display: inline-flex;', 'align-items: center;', 'gap: 4px;', `color: ${s.linkColour};`,
        s.underline === 'always' ? 'text-decoration: underline;' : 'text-decoration: none;', 'text-underline-offset: 3px;',
      ]),
      rule('.breadcrumb__link:hover', s.underline === 'always' ? ['text-decoration-thickness: 2px;'] : ['text-decoration: underline;']),
      rule('.breadcrumb__link:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;', 'border-radius: 2px;']),
      rule('.breadcrumb__current', [`color: ${s.currentColour};`, s.boldCurrent && 'font-weight: 600;']),
      homeIcon(s) && rule('.breadcrumb__icon', ['flex: none;']),
      iconOnly(s) && rule('.breadcrumb__hidden', [
        'position: absolute;', 'width: 1px;', 'height: 1px;', 'margin: -1px;', 'padding: 0;', 'overflow: hidden;',
        'clip: rect(0 0 0 0);', 'white-space: nowrap;', 'border: 0;',
      ]),
      collapsed(s) && [
        rule('.breadcrumb__more', [
          'min-width: 32px;', 'min-height: 28px;', 'padding: 0 6px;', `border: 1px solid ${t.border};`, 'border-radius: 4px;',
          'background: transparent;', `color: ${s.linkColour};`, 'font: inherit;', 'line-height: 1;', 'cursor: pointer;',
        ]),
        rule('.breadcrumb__more:hover', [`border-color: ${s.linkColour};`]),
        rule('.breadcrumb__more:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const trail = trailOf(s);
    const links = trail.slice(0, -1);
    const size = SIZES[s.size];
    return [
      `Add a breadcrumb (a breadcrumb trail): a <nav aria-label="Breadcrumb"> with an ordered list <ol>, one <li> for each page.`,
      `The pages are ${listOf(links.map((p) => `"${p}"`))} as links, then the current page, "${trail.at(-1)}", as plain text (not a link) with aria-current="page".`,
      homeIcon(s)
        ? (iconOnly(s)
          ? `Show the first link as a home icon only (${size.font + 2}px, Material Symbols: home), with the words "${trail[0]}" in visually hidden text, so screen readers still name it.`
          : `Put a home icon (${size.font + 2}px, Material Symbols: home) before the words of the first link, 4px from them.`)
        : '',
      homeIcon(s) ? 'Hide the icon from screen readers with aria-hidden="true".' : '',
      `Between the pages, draw ${SEPARATORS[s.separator].words} in ${s.separatorColour} with a CSS ::before on each <li> after the first, ${size.gap}px from the words, so screen readers do not read it${['slash', 'arrow'].includes(s.separator) ? ' (use content: "…" / "" to give the character empty alternative text)' : ''}.`,
      `Text: ${size.font}px, in ${fontWords(t)}. Links: ${s.linkColour}, ${s.underline === 'always' ? 'underlined, with a thicker underline on hover' : 'underlined only on hover'}. Current page: ${s.currentColour}${s.boldCurrent ? ', semibold' : ''}.`,
      boxed(s) ? `Put the trail in a ${s.boxColour} box with 8px by 16px padding and corner radius ${s.radius}px.` : '',
      'Let the trail wrap onto more lines on a narrow screen.',
      collapsed(s) ? `Shorten the trail: show the first page, then a "…" button (aria-label "Show ${trail.length - 3} more pages", with a 1px ${t.border} border), then the last two pages. Hide the middle pages with the hidden attribute. When the button is pressed, show the middle pages, remove the button and move focus to the first page that was hidden.` : '',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside each link${collapsed(s) ? ' and the button' : ''}.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const bg = boxed(s) ? s.boxColour : t.background;
    return [
      contrastWarning('The links', s.linkColour, bg),
      contrastWarning('The current page', s.currentColour, bg),
      contrastWarning('The separators', s.separatorColour, bg, 3),
    ];
  },
};
