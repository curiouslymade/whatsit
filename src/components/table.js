import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';

const DATA = 'Product, Orders, Price\nNotebook, 120, £8.00\nPen set, 85, £5.00\nDesk lamp, 42, £30.00\nBackpack, 18, £45.00';

const DENSITY = { compact: { y: 6, x: 10, words: 'compact' }, medium: { y: 10, x: 14, words: 'medium' }, roomy: { y: 14, x: 18, words: 'roomy' } };

const HEADERS = {
  plain: 'bold text with a 2px line below the header row',
  tinted: 'bold text on a light tint of the header colour',
  solid: 'bold text on a solid header colour',
};

// A number, with an optional currency mark, sign, thousands commas, decimals and per cent sign.
const NUMBER = /^[-+]?[£$€]?[-+]?\d[\d,]*(\.\d+)?%?$/;

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasLines = (s) => s.borders !== 'none';
const hasHeaderFill = (s) => s.headerStyle !== 'plain';
const isSolid = (s) => s.headerStyle === 'solid';
const hasFrame = (s) => s.borders === 'all';

// The rows of the table: the first line is the header row. Cells are separated by commas.
function rowsOf(text) {
  let lines = String(text ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (!lines.length) lines = DATA.split('\n');
  const rows = lines.slice(0, 11).map((l) => l.split(',').map((c) => c.trim()).slice(0, 6));
  const width = rows[0].length;
  return rows.map((r) => Array.from({ length: width }, (_, i) => r[i] ?? ''));
}

// The columns in which every body cell is a number. They are aligned to the right.
function numberColumns(rows, s) {
  const body = rows.slice(1);
  return rows[0].map((_, i) => s.numbersRight && body.length > 0 && (i > 0 || !s.rowHeaders)
    && body.every((r) => NUMBER.test(r[i].replace(/\s/g, ''))));
}

// The colour behind the header row.
function headerFill(s) {
  if (s.headerStyle === 'solid') return s.headerColour;
  if (s.headerStyle === 'tinted') return mixHex(s.headerColour, s.background, 0.12);
  return s.background;
}
const headerInk = (s) => (isSolid(s) ? s.headerTextColour : s.textColour);
const stripe = (s) => mixHex(s.textColour, s.background, 0.04);

export default {
  id: 'table',
  name: 'Table',
  // The gallery tile, the hover card and the Theme window show a simple example: no caption, three rows.
  thumb: { caption: '', data: 'Product, Orders\nNotebook, 120\nPen set, 85\nDesk lamp, 42' },
  group: 'Content',
  aliases: ['data table', 'data grid', 'grid', 'spreadsheet view'],
  phrases: ['rows and columns of data', 'information in a grid with headings', 'list with columns like excel', 'compare plans in rows and columns', 'striped rows of information', 'list of orders with columns', 'boxes of data with a header row', 'sortable columns of numbers'],
  summary: 'Shows data in rows and columns, with a header for each column.',
  use: 'Use a table to compare data across many items. Do not use a table for page layout. For facts about one item, use a description list.',
  lookalikes: [
    { name: 'Description list', note: 'A description list gives the details of one item, as pairs of terms and values. A table compares many items.' },
    { name: 'Card', note: 'Cards show items as separate boxes, which are easy to scan on a phone but hard to compare.' },
  ],
  controls: [
    { key: 'caption', type: 'text', label: 'Caption', default: 'Orders this week', help: 'The caption names the table for screen readers. Keep one if you can.' },
    {
      key: 'data', type: 'textarea', label: 'Data (the first line is the headers)', default: DATA,
      help: 'Put one row on each line, with a comma between the cells.',
    },
    { key: 'rowHeaders', type: 'toggle', section: 'Content', label: 'First column names the row', default: true, help: 'Makes the first cell of each row a header. Screen readers then read it with each cell in that row.' },
    { key: 'numbersRight', type: 'toggle', section: 'Content', label: 'Right-align number columns', default: true, help: 'Puts numbers on the right of their cells, so the digits line up and are easy to compare.' },
    {
      key: 'headerStyle', type: 'choice', label: 'Header style', default: 'plain',
      options: [{ value: 'plain', label: 'Bold' }, { value: 'tinted', label: 'Tinted' }, { value: 'solid', label: 'Solid' }],
    },
    { key: 'headerColour', type: 'colour', label: 'Header colour', from: 'accent', showIf: hasHeaderFill },
    { key: 'headerTextColour', type: 'colour', label: 'Header text colour', from: 'onAccent', showIf: isSolid },
    {
      key: 'borders', type: 'choice', label: 'Borders', default: 'rows',
      options: [{ value: 'all', label: 'All' }, { value: 'rows', label: 'Rows only' }, { value: 'none', label: 'None' }],
    },
    { key: 'borderColour', type: 'colour', label: 'Border colour', from: 'border', showIf: hasLines },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: hasFrame },
    {
      key: 'density', type: 'choice', label: 'Row height', default: 'medium',
      options: [{ value: 'compact', label: 'Compact' }, { value: 'medium', label: 'Medium' }, { value: 'roomy', label: 'Roomy' }],
    },
    { key: 'striped', type: 'toggle', section: 'Style', label: 'Striped rows', default: false, help: 'Every second row gets a light tint. This helps the eye follow a long row across the table.' },
    { key: 'textColour', type: 'colour', label: 'Text colour', from: 'text' },
    { key: 'background', type: 'colour', label: 'Background colour', from: 'surface' },
    { key: 'hover', type: 'toggle', label: 'Highlight the row under the pointer', default: true, help: 'The row under the mouse pointer gets a light tint. Touch screens have no pointer, so they do not show it.' },
    { key: 'stickyHeader', type: 'toggle', label: 'Sticky header', default: false, help: 'The header row stays at the top when the table scrolls.' },
  ],

  render(s, t) {
    const rows = rowsOf(s.data);
    const numbers = numberColumns(rows, s);
    const caption = s.caption.trim();
    const cls = (i, base) => `${base}${numbers[i] ? ' table__cell--number' : ''}`;
    const head = rows[0].map((c, i) => `<th class="${cls(i, 'table__head')}" scope="col">${escapeHtml(c)}</th>`).join('');
    const body = rows.slice(1).map((r) => {
      const cells = r.map((c, i) => (i === 0 && s.rowHeaders
        ? `<th class="${cls(i, 'table__cell table__cell--head')}" scope="row">${escapeHtml(c)}</th>`
        : `<td class="${cls(i, 'table__cell')}">${escapeHtml(c)}</td>`));
      return `      <tr class="table__row">${cells.join('')}</tr>`;
    });
    const html = [
      // The box scrolls sideways on a narrow screen. It takes focus, so keyboard users can scroll it.
      `<div class="table" role="region" aria-label="${escapeHtml(caption || 'Table')}" tabindex="0">`,
      '  <table class="table__table">',
      caption && `    <caption class="table__caption">${escapeHtml(caption)}</caption>`,
      `    <thead><tr>${head}</tr></thead>`,
      '    <tbody>',
      ...body,
      '    </tbody>',
      '  </table>',
      '</div>',
    ].filter(Boolean).join('\n');

    const d = DENSITY[s.density];
    const line = hasLines(s) ? `1px solid ${s.borderColour}` : '';
    const css = sheet(
      rule('.table', [
        'width: 100%;', 'max-width: 640px;', 'overflow-x: auto;', 'box-sizing: border-box;',
        s.stickyHeader && 'max-height: 280px;', s.stickyHeader && 'overflow-y: auto;',
        hasFrame(s) && `border: ${line};`, hasFrame(s) && `border-radius: ${s.radius}px;`,
        `background: ${s.background};`,
      ]),
      rule('.table:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      rule('.table__table', [
        'width: 100%;', 'border-collapse: collapse;', `font-family: ${fontStack(t)};`, 'font-size: 15px;', `color: ${s.textColour};`,
      ]),
      caption && rule('.table__caption', ['padding: 8px 0;', 'text-align: left;', 'font-weight: 600;', 'font-size: 16px;', `color: ${s.textColour};`, hasFrame(s) && `padding-left: ${d.x}px;`]),
      rule('.table__head, .table__cell', [
        `padding: ${d.y}px ${d.x}px;`, 'text-align: left;', 'vertical-align: top;', 'white-space: nowrap;',
        hasFrame(s) && `border: ${line};`,
        s.borders === 'rows' && `border-bottom: ${line};`,
      ]),
      hasFrame(s) && [
        rule('.table__row:last-child > *', ['border-bottom: 0;']),
        rule('.table__head:first-child, .table__cell:first-child', ['border-left: 0;']),
        rule('.table__head:last-child, .table__cell:last-child', ['border-right: 0;']),
        rule('.table__head', ['border-top: 0;']),
      ],
      rule('.table__head', [
        'font-weight: 700;', `color: ${headerInk(s)};`, `background: ${headerFill(s)};`,
        s.headerStyle === 'plain' && `border-bottom: 2px solid ${hasLines(s) ? s.borderColour : s.textColour};`,
        s.stickyHeader && 'position: sticky;', s.stickyHeader && 'top: 0;', s.stickyHeader && 'z-index: 1;',
      ]),
      s.rowHeaders && rule('.table__cell--head', ['font-weight: 600;']),
      rule('.table__cell--number', ['text-align: right;', 'font-variant-numeric: tabular-nums;']),
      s.striped && rule('.table__row:nth-child(even)', [`background: ${stripe(s)};`]),
      s.hover && rule('.table__row:hover', [`background: ${mixHex(t.accent, s.background, 0.08)};`]),
    );
    return { html, css };
  },

  prompt(s, t) {
    const rows = rowsOf(s.data);
    const numbers = numberColumns(rows, s);
    const caption = s.caption.trim();
    const d = DENSITY[s.density];
    const numberNames = rows[0].filter((_, i) => numbers[i]);
    return [
      'Add a data table: a <table> that shows data in rows and columns.',
      caption ? `Give it a <caption> "${caption}" in 16px semibold text above the table, aligned left.` : 'It has no visible caption, so name it with an aria-label on the box around it.',
      `Put the header row "${rows[0].join('", "')}" in a <thead>, with each header in a <th scope="col">.`,
      `Put these rows in the <tbody>: ${rows.slice(1).map((r) => `"${r.join(', ')}"`).join('; ')}.`,
      s.rowHeaders ? 'The first cell of each body row names the row: make it a <th scope="row"> in semibold text.' : 'Use <td> for every body cell.',
      numberNames.length ? `Align the number columns (${numberNames.map((n) => `"${n}"`).join(', ')}) to the right, headers included, and use font-variant-numeric: tabular-nums, so the digits line up.` : '',
      `Use 15px text in ${fontWords(t)}, in ${s.textColour}, on a ${s.background} background, with ${d.y}px by ${d.x}px cell padding (${d.words} rows) and border-collapse: collapse.`,
      `Header row: ${HEADERS[s.headerStyle]}${hasHeaderFill(s) ? `, background ${headerFill(s)}` : ''}, text ${headerInk(s)}.`,
      {
        all: `Draw 1px ${s.borderColour} lines between all the cells, and a 1px ${s.borderColour} border with a ${s.radius}px corner radius around the table.`,
        rows: `Draw a 1px ${s.borderColour} line below each row.`,
        none: 'Do not draw lines between the cells.',
      }[s.borders],
      s.striped ? `Give every second body row a ${stripe(s)} background (striped rows).` : '',
      s.hover ? `When the pointer is over a body row, give the row a ${mixHex(t.accent, s.background, 0.08)} background.` : '',
      s.stickyHeader ? 'Make the header row sticky: limit the height of the box to 280px, let it scroll, and give the header cells position: sticky and top: 0, so the headers stay in view.' : '',
      `Put the table in a <div> with overflow-x: auto, role="region", tabindex="0" and aria-label="${caption || 'Table'}", so it scrolls sideways on a narrow screen and keyboard users can scroll it. Give that box a 2px ${t.focus} focus ring.`,
      'Do not use the table for page layout.',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The text in the table', s.textColour, s.background),
      contrastWarning('The header text', headerInk(s), headerFill(s)),
      s.striped ? contrastWarning('The text on the striped rows', s.textColour, stripe(s)) : null,
    ];
  },
};
