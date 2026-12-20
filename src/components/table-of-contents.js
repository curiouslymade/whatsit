import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';

const SIZES = {
  small: { font: 14, padY: 3, words: '14px' },
  medium: { font: 15, padY: 5, words: '15px' },
  large: { font: 16, padY: 7, words: '16px' },
};

const MARKERS = {
  line: (s) => `a 2px ${s.markColour} line at its left edge. This line covers a 2px ${s.railColour} line that runs down the left of the whole list`,
  dot: (s) => `a 6px round ${s.markColour} dot before it`,
  bold: () => 'bold text only',
};

const MAX_ITEMS = 14;
const FALLBACK = 'Introduction\nExamples';

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasTitle = (s) => Boolean(String(s.title ?? '').trim());
const hasMark = (s) => s.marker !== 'bold';
const hasRail = (s) => s.marker === 'line';

// The sections: each line is a section, and a line that starts with two spaces is a part of the
// section above it. Each section gets an id from its words, for the link.
function sectionsOf(s) {
  const text = String(s.items ?? '').trim() ? s.items : FALLBACK;
  const used = new Set();
  const out = [];
  for (const raw of text.split('\n')) {
    const name = raw.trim();
    if (!name || out.length >= MAX_ITEMS) continue;
    const nested = /^ {2,}|^\t/.test(raw) && out.length > 0;
    let id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'section';
    for (let n = 2; used.has(id); n += 1) id = `${id.replace(/-\d+$/, '')}-${n}`;
    used.add(id);
    out.push({ name, id, nested });
  }
  // The number of each section, for example 2 or 2.1.
  let top = 0;
  let sub = 0;
  for (const item of out) {
    if (item.nested) sub += 1;
    else { top += 1; sub = 0; }
    item.number = item.nested ? `${top}.${sub}` : `${top}`;
  }
  return out;
}
const currentOf = (s, count) => Math.min(Math.max(1, s.current), count) - 1;

export default {
  id: 'table-of-contents',
  name: 'Table of contents',
  thumb: { items: 'Introduction\nGetting started\nExamples\nQuestions' },
  group: 'Navigation',
  aliases: ['on this page', 'contents list', 'in-page navigation', 'page outline', 'TOC'],
  phrases: [
    'list of section links at the start',
    'links to headings on this page',
    'jump to a section of the page',
    'contents list beside a long article',
    'menu that follows you as you scroll',
    'highlights the section you are reading',
    'list of chapters in a guide',
    'side list of headings',
  ],
  summary: 'A list of links to the sections of a long page. It often marks the section that you are reading.',
  use: 'Use it on a long page with several headings, for example a guide or an article. It often sits at the side of the page, and stays in view as you scroll.',
  lookalikes: [
    { name: 'Sidebar navigation', note: 'Sidebar navigation links to other pages of the site. A table of contents links to sections of this page.' },
    { name: 'Breadcrumb', note: 'A breadcrumb shows where this page is in the site. A table of contents shows the parts of this page.' },
    { name: 'Skip link', note: 'A skip link is one hidden link to the main content. A table of contents is always visible and links to every section.' },
  ],
  behaviour: 'table-of-contents',
  controls: [
    { key: 'title', type: 'text', label: 'Title', default: 'On this page', help: 'Leave it empty for no title. Screen readers then read "On this page".' },
    {
      key: 'items', type: 'textarea', label: 'Sections (one on each line)', default: 'Introduction\nGetting started\n  Install\n  Set up\nExamples\nQuestions',
      help: 'Start a line with two spaces to put it inside the section above it.',
    },
    { key: 'current', type: 'range', section: 'Content', label: 'Current section', min: 1, max: MAX_ITEMS, step: 1, unit: '', default: 2, help: 'Marks the section the person is reading now. 1 is the first line of the list.' },
    { key: 'numbered', type: 'toggle', section: 'Content', label: 'Numbers before sections', default: false },
    {
      key: 'marker', type: 'choice', label: 'Current section mark', default: 'line',
      help: 'How the section the person is reading stands out from the other sections.',
      options: [{ value: 'line', label: 'Line at the left' }, { value: 'dot', label: 'Dot' }, { value: 'bold', label: 'Bold' }],
    },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'titleColour', type: 'colour', label: 'Title colour', from: 'text', showIf: hasTitle },
    { key: 'linkColour', type: 'colour', label: 'Link colour', from: 'muted' },
    { key: 'currentColour', type: 'colour', label: 'Current section colour', from: 'link' },
    { key: 'markColour', type: 'colour', label: 'Mark colour', from: 'link', showIf: hasMark, help: 'The colour of the line or dot next to the current section.' },
    { key: 'railColour', type: 'colour', label: 'Thin line colour', from: 'border', showIf: hasRail, help: 'The colour of the thin line along the left side of the list.' },
    { key: 'sticky', type: 'toggle', label: 'Stays in view when you scroll', default: true, help: 'The list stays on the screen while the page scrolls past it. Developers call this "sticky".' },
    {
      key: 'track', type: 'toggle', label: 'Follow the reading position', default: true,
      help: 'As the person scrolls, the current section mark moves to the section on the screen.',
    },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const sections = sectionsOf(s);
    const current = currentOf(s, sections.length);
    const tag = s.numbered ? 'ol' : 'ul';

    const link = (item, i, pad) => {
      const on = i === current;
      const number = s.numbered ? `<span class="table-of-contents__number" aria-hidden="true">${item.number}</span>` : '';
      return `${pad}<a class="table-of-contents__link${on ? ' table-of-contents__link--current' : ''}" href="#${item.id}"${on ? ' aria-current="true"' : ''}>${number}${escapeHtml(item.name)}</a>`;
    };
    // Build the list, with a list inside an item for its parts.
    const lines = [`  <${tag} class="table-of-contents__list" role="list">`];
    sections.forEach((item, i) => {
      const next = sections[i + 1];
      if (!item.nested) {
        if (next?.nested) {
          lines.push('    <li>', link(item, i, '      '), `      <${tag} class="table-of-contents__list table-of-contents__list--nested" role="list">`);
        } else {
          lines.push(`    <li>${link(item, i, '')}</li>`);
        }
      } else {
        lines.push(`        <li>${link(item, i, '')}</li>`);
        if (!next?.nested) lines.push(`      </${tag}>`, '    </li>');
      }
    });
    lines.push(`  </${tag}>`);
    const label = hasTitle(s)
      ? ' aria-labelledby="table-of-contents-title"'
      : ' aria-label="On this page"';
    const html = [
      `<nav class="table-of-contents"${label}${s.track ? ' data-track' : ''}>`,
      hasTitle(s) && `  <h2 class="table-of-contents__title" id="table-of-contents-title">${escapeHtml(s.title.trim())}</h2>`,
      ...lines,
      '</nav>',
    ].filter(Boolean).join('\n');

    const indent = hasMark(s) ? 14 : 0;
    const css = sheet(
      rule('.table-of-contents', [
        // The padding keeps the focus ring visible inside a sticky list that scrolls.
        'box-sizing: border-box;', 'width: 100%;', 'max-width: 260px;', 'padding: 4px;',
        `font-family: ${fontStack(t)};`, `font-size: ${size.font}px;`, 'line-height: 1.4;',
        s.sticky && 'position: sticky;', s.sticky && 'top: 24px;', s.sticky && 'max-height: calc(100vh - 48px);', s.sticky && 'overflow-y: auto;',
      ]),
      hasTitle(s) && rule('.table-of-contents__title', [
        'margin: 0 0 8px;', `color: ${s.titleColour};`, 'font-size: 13px;', 'font-weight: 700;', 'letter-spacing: 0.04em;', 'text-transform: uppercase;',
      ]),
      rule('.table-of-contents__list', ['margin: 0;', 'padding: 0;', 'list-style: none;']),
      hasRail(s) && rule('.table-of-contents > .table-of-contents__list', [`border-left: 2px solid ${s.railColour};`]),
      rule('.table-of-contents__list--nested .table-of-contents__link', [`padding-left: ${indent + 16}px;`]),
      rule('.table-of-contents__link', [
        'position: relative;', 'display: block;', `padding: ${size.padY}px 0 ${size.padY}px ${indent}px;`,
        hasRail(s) && 'margin-left: -2px;', hasRail(s) && 'border-left: 2px solid transparent;',
        `color: ${s.linkColour};`, 'text-decoration: none;',
      ]),
      rule('.table-of-contents__link:hover', [`color: ${s.currentColour};`, 'text-decoration: underline;', 'text-underline-offset: 3px;']),
      rule('.table-of-contents__link:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      rule('.table-of-contents__link--current', [`color: ${s.currentColour};`, `font-weight: ${hasMark(s) ? 600 : 700};`]),
      hasRail(s) && rule('.table-of-contents__link--current', [`border-left-color: ${s.markColour};`]),
      s.marker === 'dot' && rule('.table-of-contents__link--current::before', [
        'content: "";', 'position: absolute;', 'top: 50%;', 'left: 2px;', 'width: 6px;', 'height: 6px;', 'border-radius: 50%;',
        `background: ${s.markColour};`, 'transform: translateY(-50%);',
      ]),
      s.marker === 'dot' && rule('.table-of-contents__list--nested .table-of-contents__link--current::before', ['left: 18px;']),
      s.numbered && rule('.table-of-contents__number', ['display: inline-block;', 'min-width: 2em;', 'font-variant-numeric: tabular-nums;']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const sections = sectionsOf(s);
    const current = currentOf(s, sections.length);
    const tag = s.numbered ? 'an ordered list (<ol>)' : 'a list (<ul>)';
    const named = sections.map((x) => `"${x.name}"${x.nested ? ' (a part of the section above)' : ''}`);
    const nested = sections.some((x) => x.nested);
    return [
      `Add a table of contents (also called "On this page" navigation): a list of links to the sections of this page.`,
      hasTitle(s)
        ? `Put it in a <nav> element labelled by its title, "${s.title.trim()}", which is an <h2> in 13px bold capital letters, in ${s.titleColour}.`
        : 'Put it in a <nav> element with aria-label="On this page". It has no visible title.',
      `The sections, in order: ${named.join(', ')}. Each link goes to the id of its section heading, for example href="#${sections[0].id}".`,
      `Use ${tag} with role="list"${nested ? `, and put the parts of a section in a list inside its <li>, indented by 16px` : ''}.`,
      s.numbered ? 'Put the section number before each link, for example 2 or 2.1, and hide it from screen readers because the ordered list gives the numbers.' : '',
      `Links: ${size.words} ${fontWords(t)} in ${s.linkColour}, with no underline, ${size.padY}px of space above and below. On hover, change the colour to ${s.currentColour} and underline the link.`,
      `Mark the current section ("${sections[current].name}") with aria-current="true", ${s.currentColour} text and ${MARKERS[s.marker](s)}.`,
      s.track ? 'As the visitor scrolls, move the current mark to the section on the screen: use an IntersectionObserver on the section headings, with a root margin that ignores the lower 60% of the window.' : '',
      s.sticky ? 'Make it sticky: position: sticky with top: 24px, so it stays in view as the page scrolls, with max-height calc(100vh - 48px) and overflow-y: auto. Put it in a column beside the content on wide screens, and above the content on small screens.' : 'It scrolls with the page.',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside each link.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      hasTitle(s) ? contrastWarning('The title', s.titleColour, t.background) : null,
      contrastWarning('The links', s.linkColour, t.background),
      contrastWarning('The current section', s.currentColour, t.background),
      hasMark(s) ? contrastWarning('The current section mark', s.markColour, t.background, 3) : null,
    ];
  },
};
