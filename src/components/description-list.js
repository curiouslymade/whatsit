import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';

const PAIRS = 'Order number: 1234\nDate: 21 November 2026\nDelivery: Standard, 3 to 5 days\nTotal: £48.00';

const SPACING = { compact: 6, medium: 12, roomy: 18 };
const WEIGHTS = { 400: 'regular', 600: 'semibold', 700: 'bold' };

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const isRow = (s) => s.layout === 'row';
const isCards = (s) => s.layout === 'cards';
const hasLines = (s) => !isCards(s) && s.dividers; // a card has its own border, so it has no dividers
const hasBorder = (s) => isCards(s) || hasLines(s);

// One pair on each line: the term, a colon, then the value. A line with no colon is a term with no value.
function pairsOf(text) {
  const pairs = String(text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 12)
    .map((line) => {
      const at = line.indexOf(':');
      return at < 0 ? [line, ''] : [line.slice(0, at).trim(), line.slice(at + 1).trim()];
    });
  return pairs.length ? pairs : [['Term', 'Value']];
}

export default {
  id: 'description-list',
  name: 'Description list',
  // The gallery tile, the hover card and the Theme window show a simple example: three short pairs.
  thumb: { pairs: 'Order: 1234\nDate: 21 Nov\nTotal: £48.00' },
  group: 'Content',
  aliases: ['definition list', 'key-value list', 'summary list', 'details list', 'property list'],
  phrases: ['label and value pairs', 'order details with names and answers', 'check your answers page', 'two columns of labels and info', 'list of facts about one thing', 'name on the left, value on the right', 'bold words with text next to them', 'product specifications list'],
  summary: 'A list of pairs, where each term has a value, such as "Order number: 1234".',
  use: 'Use a description list to show facts about one thing, for example the details of an order or a check-your-answers page. Use a table to compare many things.',
  lookalikes: [
    { name: 'Table', note: 'A table has rows and columns, so you can compare many items. A description list describes one item.' },
    { name: 'Statistic', note: 'A statistic makes one number big and important. A description list gives each value the same weight.' },
  ],
  controls: [
    {
      key: 'pairs', type: 'textarea', label: 'Pairs (one on each line, "Term: value")', default: PAIRS,
      help: 'Put a colon between the term and its value.',
    },
    {
      key: 'layout', type: 'choice', label: 'Layout', default: 'row',
      options: [{ value: 'row', label: 'Side by side' }, { value: 'stacked', label: 'Stacked' }, { value: 'cards', label: 'Cards' }],
    },
    { key: 'termWidth', type: 'range', label: 'Term column width', min: 20, max: 60, step: 5, unit: '%', default: 40, showIf: isRow, help: 'How much of each row the term takes. The value fills the rest.' },
    {
      key: 'valueAlign', type: 'choice', label: 'Value alignment', default: 'start', showIf: isRow,
      options: [{ value: 'start', label: 'Left' }, { value: 'end', label: 'Right' }],
    },
    {
      key: 'spacing', type: 'choice', label: 'Spacing', default: 'medium',
      options: [{ value: 'compact', label: 'Compact' }, { value: 'medium', label: 'Medium' }, { value: 'roomy', label: 'Roomy' }],
    },
    {
      key: 'termWeight', type: 'choice', label: 'Term weight', default: '600',
      options: [{ value: '400', label: 'Regular' }, { value: '600', label: 'Semibold' }, { value: '700', label: 'Bold' }],
    },
    { key: 'termColour', type: 'colour', label: 'Term colour', from: 'text' },
    { key: 'valueColour', type: 'colour', label: 'Value colour', from: 'text' },
    { key: 'dividers', type: 'toggle', section: 'Style', label: 'Lines between rows', default: true, showIf: (s) => !isCards(s) },
    { key: 'lineColour', type: 'colour', label: 'Line colour', from: 'border', showIf: hasBorder },
    { key: 'cardColour', type: 'colour', label: 'Card colour', from: 'surface', showIf: isCards },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: isCards },
    {
      key: 'changeLinks', type: 'toggle', section: 'Content', label: 'Change link on each row', default: false,
      help: 'A link that takes people back to change the answer, as on a check-your-answers page.',
    },
    { key: 'linkColour', type: 'colour', label: 'Link colour', from: 'link', showIf: (s) => s.changeLinks },
  ],

  render(s, t) {
    const gap = SPACING[s.spacing];
    const rows = pairsOf(s.pairs).map(([term, value]) => [
      '  <div class="description-list__row">',
      `    <dt class="description-list__term">${escapeHtml(term)}</dt>`,
      `    <dd class="description-list__value">${escapeHtml(value)}</dd>`,
      s.changeLinks && `    <dd class="description-list__action"><a class="description-list__link" href="#">Change<span class="description-list__hidden"> ${escapeHtml(term.toLowerCase())}</span></a></dd>`,
      '  </div>',
    ].filter(Boolean).join('\n'));
    const html = `<dl class="description-list description-list--${s.layout}">\n${rows.join('\n')}\n</dl>`;

    const columns = `${s.termWidth}% 1fr${s.changeLinks ? ' auto' : ''}`;
    const css = sheet(
      rule('.description-list', [
        'width: 100%;', 'max-width: 560px;', 'margin: 0;', `font-family: ${fontStack(t)};`, 'font-size: 15px;', 'line-height: 1.5;',
        isCards(s) && 'display: grid;', isCards(s) && 'grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));', isCards(s) && 'gap: 12px;',
        hasLines(s) && `border-bottom: 1px solid ${s.lineColour};`,
      ]),
      rule('.description-list__row', [
        isRow(s) && 'display: grid;', isRow(s) && `grid-template-columns: ${columns};`, isRow(s) && 'gap: 16px;',
        s.layout === 'stacked' && 'display: grid;', s.layout === 'stacked' && 'gap: 2px;',
        isCards(s) && 'display: grid;', isCards(s) && 'align-content: start;', isCards(s) && 'gap: 4px;',
        isCards(s) ? `padding: ${gap + 4}px 16px;` : `padding: ${gap}px 0;`,
        hasLines(s) && `border-top: 1px solid ${s.lineColour};`,
        isCards(s) && `border: 1px solid ${s.lineColour};`, isCards(s) && `border-radius: ${s.radius}px;`, isCards(s) && `background: ${s.cardColour};`,
      ]),
      rule('.description-list__term', [`color: ${s.termColour};`, `font-weight: ${s.termWeight};`, isCards(s) && 'font-size: 14px;']),
      rule('.description-list__value', [
        'margin: 0;', `color: ${s.valueColour};`,
        isRow(s) && s.valueAlign === 'end' && 'text-align: right;',
        isCards(s) && 'font-size: 20px;', isCards(s) && 'font-weight: 600;',
      ]),
      s.changeLinks && [
        rule('.description-list__action', ['margin: 0;']),
        rule('.description-list__link', [`color: ${s.linkColour};`, 'text-underline-offset: 3px;']),
        rule('.description-list__hidden', [
          'position: absolute;', 'width: 1px;', 'height: 1px;', 'overflow: hidden;', 'clip-path: inset(50%);', 'white-space: nowrap;',
        ]),
      ],
      rule('.description-list a:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;', 'border-radius: 2px;']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const pairs = pairsOf(s.pairs);
    const gap = SPACING[s.spacing];
    return [
      'Add a description list (also called a definition list, key-value list or summary list): pairs of terms and values that describe one thing.',
      `Use a <dl> element. Put each pair in a <div> inside it, with the term in a <dt> and the value in a <dd>. The pairs are: ${pairs.map(([k, v]) => `"${k}": "${v}"`).join(', ')}.`,
      {
        row: `Show each term and its value side by side on one line: the terms in a column ${s.termWidth}% wide, and the values in the rest of the row${s.valueAlign === 'end' ? ', aligned to the right' : ''}. Use CSS grid on each row, with a 16px gap.`,
        stacked: 'Stack each value below its term.',
        cards: `Show each pair as a small card in a grid (columns at least 140px wide, 12px apart): a ${s.cardColour} background, a 1px ${s.lineColour} border, a ${s.radius}px corner radius and 16px padding. Show the term in 14px text, and the value below it in 20px semibold text.`,
      }[s.layout],
      isCards(s) ? `Put ${gap + 4}px of padding above and below the text in each card.` : `Put ${gap}px of space above and below each row.`,
      hasLines(s) ? `Separate the rows with 1px ${s.lineColour} lines, with a line above the first row and below the last row.` : '',
      `Terms: ${WEIGHTS[s.termWeight]} weight, in ${s.termColour}. Values: ${s.valueColour}. Use 15px text in ${fontWords(t)}, with a 1.5 line height.`,
      s.changeLinks ? `At the end of each row, add a "Change" link in ${s.linkColour}, inside its own <dd>. Add visually hidden text with the term after "Change" (for example "Change order number"), so screen reader users know what each link changes.` : '',
      s.changeLinks ? `Focus state: a 2px ${t.focus} focus ring around each link, 2px outside it.` : `If a value has a link, give it a 2px ${t.focus} focus ring.`,
      'Screen readers announce the list and read each term with its value.',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const bg = isCards(s) ? s.cardColour : t.background;
    return [
      contrastWarning('The terms', s.termColour, bg),
      contrastWarning('The values', s.valueColour, bg),
      s.changeLinks ? contrastWarning('The Change links', s.linkColour, bg) : null,
    ];
  },
};
