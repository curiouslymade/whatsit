import { rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, iconOptions, iconSvg, iconWords } from './icons.js';
import { ARROW_ICONS } from './carousel.js';

const SIZES = {
  small: { height: 32, font: 14, icon: 16 },
  medium: { height: 40, font: 15, icon: 18 },
  large: { height: 48, font: 16, icon: 20 },
};

// The arrows of Previous and Next are the ten arrows of the carousel. Previous is the same icon, flipped with CSS.

const SHAPES = {
  box: 'square boxes',
  circle: 'circles',
  text: 'plain numbers with no box',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const numbers = (s) => s.layout === 'numbers';
const hasArrows = (s) => s.prevNext !== 'words';
const hasWords = (s) => s.prevNext !== 'icons';
const boxShape = (s) => numbers(s) && s.shape !== 'text';
const hasCorners = (s) => numbers(s) && s.shape === 'box';
const bordered = (s) => boxShape(s) && s.border;

const currentOf = (s) => Math.min(s.current, s.total);

// The page numbers to show, with "gap" for an ellipsis. A gap never hides only one page:
// that page is shown instead.
function pagesOf(s) {
  const total = s.total;
  const current = currentOf(s);
  const start = Math.max(1, current - s.siblings);
  const end = Math.min(total, current + s.siblings);
  const out = [];
  for (let p = start; p <= end; p += 1) out.push(p);
  if (s.firstLast) {
    if (start === 3) out.unshift(2);
    else if (start > 3) out.unshift('gap');
    if (start > 1) out.unshift(1);
    if (end === total - 2) out.push(total - 1);
    else if (end < total - 2) out.push('gap');
    if (end < total) out.push(total);
  } else {
    if (start > 1) out.unshift('gap');
    if (end < total) out.push('gap');
  }
  return out;
}

export default {
  id: 'pagination',
  name: 'Pagination',
  // The gallery tile, the hover card and the Theme window show five pages and arrows only.
  thumb: { total: 5, current: 2, prevNext: 'icons', size: 'small' },
  group: 'Navigation',
  aliases: ['pager', 'page numbers', 'paging', 'page navigation'],
  phrases: [
    'page 1 2 3 next',
    'numbers at the bottom of a list',
    'previous and next links',
    'go to the next page of results',
    'row of numbered boxes with arrows',
    'search results split into pages',
    'numbers with three dots between',
    'older and newer posts links',
  ],
  summary: 'A row of page numbers with Previous and Next links, to move through a long list that is split into pages.',
  use: 'Use pagination for long lists of results, such as search results or products, when people want to know where they are. For a feed that people scroll through, load more items as they scroll instead.',
  lookalikes: [
    { name: 'Stepper', note: 'A stepper shows the steps of a task in order, for example a checkout. Pagination moves between pages of the same list.' },
    { name: 'Breadcrumb', note: 'A breadcrumb shows where the page is in the site. Pagination shows which page of a list you are on.' },
    { name: 'Carousel', note: 'A carousel moves between slides in one place on the page, often with dots. Pagination loads another page of a list.' },
  ],
  controls: [
    { key: 'total', type: 'range', section: 'Content', label: 'Number of pages', min: 2, max: 50, step: 1, unit: '', default: 10 },
    { key: 'current', type: 'range', section: 'Content', label: 'Current page', min: 1, max: 50, step: 1, unit: '', default: 3, help: 'The page the person is on. It is marked, so they know where they are.' },
    {
      key: 'layout', type: 'choice', section: 'Content', label: 'Layout', default: 'numbers',
      options: [{ value: 'numbers', label: 'Page numbers' }, { value: 'compact', label: 'Page 3 of 10' }],
    },
    { key: 'siblings', type: 'range', section: 'Content', label: 'Numbers on each side of the current page', min: 0, max: 3, step: 1, unit: '', default: 1, showIf: numbers, help: 'How many page numbers show next to the current page. A … (an ellipsis) stands in for the hidden pages.' },
    { key: 'firstLast', type: 'toggle', section: 'Content', label: 'Always show the first and last page', default: true, showIf: numbers, help: 'Keeps links to page 1 and the last page, so people can jump to either end.' },
    {
      key: 'prevNext', type: 'choice', section: 'Content', label: 'Previous and Next show', default: 'both',
      options: [{ value: 'words', label: 'Words' }, { value: 'icons', label: 'Arrows' }, { value: 'both', label: 'Arrows and words' }],
    },
    { key: 'arrow', type: 'choice', section: 'Content', label: 'Arrow', default: 'chevron', options: iconOptions(ARROW_ICONS), showIf: hasArrows, ...ICON_HELP },
    {
      key: 'shape', type: 'choice', label: 'Page number shape', default: 'box', showIf: numbers,
      options: [{ value: 'box', label: 'Square' }, { value: 'circle', label: 'Circle' }, { value: 'text', label: 'No box' }],
    },
    { key: 'border', type: 'toggle', section: 'Style', label: 'Border around each number', default: true, showIf: boxShape },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 16, step: 1, unit: 'px', from: 'radius', showIf: hasCorners },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'linkColour', type: 'colour', label: 'Link colour', from: 'link' },
    { key: 'currentColour', type: 'colour', label: 'Current page colour', from: (s) => (boxShape(s) ? 'accent' : 'link'), showIf: numbers },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const current = currentOf(s);
    const step = (dir) => {
      const word = dir === 'prev' ? 'Previous' : 'Next';
      const off = dir === 'prev' ? current === 1 : current === s.total;
      const icon = hasArrows(s) ? iconSvg(s.arrow, size.icon, 'pagination__icon') : '';
      const words = hasWords(s) ? `<span>${word}<span class="pagination__hidden"> page</span></span>` : '';
      const inner = dir === 'prev' ? `${icon}${words}` : `${words}${icon}`;
      const label = hasWords(s) ? '' : ` aria-label="${word} page"`;
      return off
        ? `<li><a class="pagination__step pagination__step--${dir}" role="link" aria-disabled="true"${label}>${inner}</a></li>`
        : `<li><a class="pagination__step pagination__step--${dir}" href="#" rel="${dir}"${label}>${inner}</a></li>`;
    };
    const middle = numbers(s)
      ? pagesOf(s).map((p) => (p === 'gap'
        ? '<li class="pagination__gap">…</li>'
        : `<li><a class="pagination__page" href="#" aria-label="Page ${p}"${p === current ? ' aria-current="page"' : ''}>${p}</a></li>`))
      : [`<li class="pagination__status">Page ${current} of ${s.total}</li>`];
    const html = [
      '<nav class="pagination" aria-label="Pagination">',
      '  <ul class="pagination__list">',
      ...[step('prev'), ...middle, step('next')].map((l) => `    ${l}`),
      '  </ul>',
      '</nav>',
    ].join('\n');

    const tint = mixHex(s.linkColour, t.background, 0.1);
    const css = sheet(
      rule('.pagination', [`font-family: ${fontStack(t)};`, `font-size: ${size.font}px;`]),
      rule('.pagination__list', ['display: flex;', 'flex-wrap: wrap;', 'align-items: center;', 'gap: 4px;', 'margin: 0;', 'padding: 0;', 'list-style: none;']),
      rule('.pagination__step', [
        'display: inline-flex;', 'align-items: center;', 'gap: 6px;', 'box-sizing: border-box;', `min-height: ${size.height}px;`,
        hasWords(s) ? 'padding: 0 8px;' : `min-width: ${size.height}px;`, !hasWords(s) && 'justify-content: center;',
        'border-radius: 4px;', `color: ${s.linkColour};`, 'font-weight: 600;', 'text-decoration: none;',
      ]),
      rule('.pagination__step[href]:hover', hasWords(s) ? ['text-decoration: underline;', 'text-underline-offset: 4px;'] : [`background: ${tint};`]),
      rule('.pagination__step[aria-disabled="true"]', ['opacity: 0.5;', 'cursor: not-allowed;']),
      hasArrows(s) && rule('.pagination__icon', ['flex: none;']),
      hasArrows(s) && rule('.pagination__step--prev .pagination__icon', ['transform: scaleX(-1);']),
      hasWords(s) && rule('.pagination__hidden', [
        'position: absolute;', 'width: 1px;', 'height: 1px;', 'margin: -1px;', 'padding: 0;', 'overflow: hidden;',
        'clip: rect(0 0 0 0);', 'white-space: nowrap;', 'border: 0;',
      ]),
      numbers(s) && [
        rule('.pagination__page', [
          'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'box-sizing: border-box;',
          `min-width: ${size.height}px;`, `height: ${size.height}px;`, `padding: 0 ${s.shape === 'circle' ? 0 : 8}px;`,
          `border-radius: ${{ box: hasCorners(s) ? s.radius : 0, circle: 999, text: 4 }[s.shape]}px;`,
          bordered(s) ? `border: 1px solid ${t.border};` : 'border: 0;',
          `color: ${s.linkColour};`, 'font-weight: 500;', 'text-decoration: none;', 'font-variant-numeric: tabular-nums;',
        ]),
        rule('.pagination__page:hover:not([aria-current="page"])', boxShape(s)
          ? [`background: ${tint};`]
          : ['text-decoration: underline;', 'text-underline-offset: 4px;']),
        rule('.pagination__page[aria-current="page"]', boxShape(s)
          ? [`background: ${s.currentColour};`, `border-color: ${s.currentColour};`, `color: ${t.onAccent};`, 'font-weight: 700;']
          : [`color: ${s.currentColour};`, 'font-weight: 700;', 'text-decoration: underline;', 'text-decoration-thickness: 2px;', 'text-underline-offset: 6px;']),
        rule('.pagination__gap', ['min-width: 24px;', 'text-align: center;', `color: ${t.muted};`]),
      ],
      !numbers(s) && rule('.pagination__status', ['padding: 0 12px;', `color: ${t.text};`]),
      rule('.pagination__step:focus-visible,\n.pagination__page:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const current = currentOf(s);
    const arrowWords = `${iconWords(s.arrow)}, flipped for Previous`;
    const shown = pagesOf(s).map((p) => (p === 'gap' ? '…' : p)).join(' ');
    const stepWords = {
      words: 'the words "Previous" and "Next"',
      icons: `only a ${size.icon}px ${arrowWords}, with aria-label="Previous page" and aria-label="Next page"`,
      both: `a ${size.icon}px ${arrowWords} and the words "Previous" and "Next"`,
    }[s.prevNext];
    return [
      `Add pagination (a pager) for a list of ${s.total} pages: a <nav aria-label="Pagination"> with a <ul> of links. Page ${current} is the current page.`,
      `Start with a Previous link and end with a Next link, which show ${stepWords}.`,
      hasWords(s) ? 'Add visually hidden text " page" after each word, so a screen reader reads "Previous page" and "Next page".' : '',
      hasArrows(s) ? 'Hide the icons from screen readers with aria-hidden="true".' : '',
      'On the first page, Previous has no href, aria-disabled="true" and 50% opacity. On the last page, Next is the same.',
      numbers(s)
        ? `Between them, show the page numbers as links: ${shown}. ${s.siblings ? `Show ${s.siblings} ${s.siblings === 1 ? 'number' : 'numbers'} on each side of the current page` : 'Show no other numbers next to the current page'}${s.firstLast ? ', always show the first and last page,' : ''} and put an ellipsis (…) in ${t.muted} where numbers are left out. Give each number aria-label="Page N", and give the current page aria-current="page".`
        : `Between them, show the words "Page ${current} of ${s.total}" in ${t.text}, with no page numbers.`,
      numbers(s)
        ? `Draw the page numbers as ${SHAPES[s.shape]}, ${size.height}px tall and at least ${size.height}px wide${hasCorners(s) ? `, corner radius ${s.radius}px` : ''}${bordered(s) ? `, and a 1px ${t.border} border` : ''}.`
        : '',
      numbers(s)
        ? (boxShape(s)
          ? `Show the current page filled with ${s.currentColour}, with bold ${t.onAccent} text. On hover, give the other numbers a light ${mixHex(s.linkColour, t.background, 0.1)} background.`
          : `Show the current page in bold ${s.currentColour} with a 2px underline. Underline the other numbers on hover.`)
        : '',
      `Links: ${s.linkColour}, ${size.font}px text in ${fontWords(t)}. Previous and Next are semibold, ${size.height}px tall${hasWords(s) ? ', and underlined on hover' : ''}.`,
      `Focus state: a 2px ${t.focus} focus ring, 2px outside each link.`,
      'Wrap onto a second line on a narrow screen.',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The links', s.linkColour, t.background),
      numbers(s) && boxShape(s) ? contrastWarning('The current page number', t.onAccent, s.currentColour) : null,
      numbers(s) && !boxShape(s) ? contrastWarning('The current page number', s.currentColour, t.background) : null,
      numbers(s) ? contrastWarning('The ellipsis', t.muted, t.background) : null,
    ];
  },
};
