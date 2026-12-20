import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { defineIcons, iconSvg } from './icons.js';

// The small arrows next to the change.
defineIcons({
  conBTrendUp: { label: 'Trend up', material: 'trending_up', paths: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>' },
  conBTrendDown: { label: 'Trend down', material: 'trending_down', paths: '<path d="m3 7 6 6 4-4 8 8"/><path d="M15 17h6v-6"/>' },
  conBTrendFlat: { label: 'No change', material: 'trending_flat', paths: '<path d="M3 12h17"/><path d="m16 8 4 4-4 4"/>' },
});

const SIZES = {
  small: { value: 28, label: 14, words: '28px' },
  medium: { value: 40, label: 15, words: '40px' },
  large: { value: 56, label: 16, words: '56px' },
};

// The points of the small trend line, on a 100 by 32 grid, for each direction.
const TRENDS = {
  up: '0,26 14,22 28,24 42,16 56,18 70,10 84,12 100,4',
  down: '0,6 14,10 28,8 42,16 56,14 70,22 84,20 100,28',
  flat: '0,16 14,13 28,18 42,15 56,17 70,14 84,17 100,15',
};

const ICONS = { up: 'conBTrendUp', down: 'conBTrendDown', flat: 'conBTrendFlat' };
const WORDS = { up: 'Up', down: 'Down', flat: 'No change' };

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasChange = (s) => s.showChange;
const isCard = (s) => s.style === 'card';
const hasMeaning = (s) => hasChange(s) && s.direction !== 'flat';
const trend = (s) => (hasChange(s) ? s.direction : 'up'); // with no change shown, the line goes up

// The colour of the change: success when the change is good news, error when it is bad news.
function changeColour(s, t) {
  if (s.direction === 'flat') return s.labelColour;
  return s.direction === s.goodWhen ? t.success : t.error;
}

export default {
  id: 'statistic',
  name: 'Statistic',
  // The gallery tile, the hover card and the Theme window show a simple example: no trend line.
  thumb: { trendLine: false },
  group: 'Content',
  aliases: ['stat', 'KPI', 'metric', 'key figure', 'stat card', 'big number'],
  phrases: ['large number with a label', 'number with a green arrow up', 'dashboard numbers at the top', 'total sales figure', 'percentage change since last month', 'big figure in a box with small text', 'counter showing how many users', 'numbers that show results'],
  summary: 'Shows one important number, with a label and often the change since last time.',
  use: 'Use a statistic for a number that people check often, for example on a dashboard. Use a table to show many numbers.',
  lookalikes: [
    { name: 'Card', note: 'A card holds many kinds of content and often links to more. A statistic is about one number.' },
    { name: 'Badge', note: 'A badge is a small count or status next to something else. A statistic makes the number the main content.' },
    { name: 'Progress bar', note: 'A progress bar shows how much of a task is done. A statistic shows a value and how it changed.' },
  ],
  controls: [
    { key: 'value', type: 'text', label: 'Value', default: '2,481' },
    { key: 'label', type: 'text', label: 'Label', default: 'New customers' },
    { key: 'showChange', type: 'toggle', section: 'Content', label: 'Show the change', default: true },
    { key: 'change', type: 'text', label: 'Change', default: '+12% from last month', showIf: hasChange },
    {
      key: 'direction', type: 'choice', section: 'Content', label: 'Direction', default: 'up', showIf: hasChange,
      help: 'Sets the arrow next to the change. Together with Good news is, it also sets the colour.',
      options: [{ value: 'up', label: 'Up' }, { value: 'down', label: 'Down' }, { value: 'flat', label: 'No change' }],
    },
    {
      key: 'goodWhen', type: 'choice', section: 'Content', label: 'Good news is', default: 'up', showIf: hasMeaning,
      help: 'For costs or errors, down is good news, so it shows in the success colour.',
      options: [{ value: 'up', label: 'Up' }, { value: 'down', label: 'Down' }],
    },
    { key: 'trendLine', type: 'toggle', section: 'Content', label: 'Trend line', default: true, help: 'A small line chart that shows the direction of the change over time. The code draws a sample line, not your data.' },
    { key: 'linkText', type: 'text', label: 'Link', default: '', help: 'For example "View report". Leave it empty for no link.' },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    {
      key: 'align', type: 'choice', label: 'Alignment', default: 'start',
      options: [{ value: 'start', label: 'Left' }, { value: 'center', label: 'Centre' }],
    },
    {
      key: 'style', type: 'choice', label: 'Style', default: 'card',
      options: [{ value: 'card', label: 'Card' }, { value: 'plain', label: 'Plain' }],
    },
    { key: 'valueColour', type: 'colour', label: 'Value colour', from: 'text' },
    { key: 'labelColour', type: 'colour', label: 'Label colour', from: 'muted' },
    { key: 'lineColour', type: 'colour', label: 'Trend line colour', from: 'link', showIf: (s) => s.trendLine },
    { key: 'cardColour', type: 'colour', label: 'Card colour', from: 'surface', showIf: isCard },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: isCard },
  ],

  render(s, t) {
    const value = escapeHtml(s.value.trim() || '0');
    const change = hasChange(s) && [
      '  <p class="statistic__change">',
      `    ${iconSvg(ICONS[s.direction], 18, 'statistic__icon')}`,
      `    <span class="statistic__hidden">${WORDS[s.direction]}: </span>${escapeHtml(s.change.trim())}`,
      '  </p>',
    ].join('\n');
    const line = s.trendLine && `  <svg class="statistic__trend" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polyline points="${TRENDS[trend(s)]}"/></svg>`;
    const html = [
      '<div class="statistic">',
      s.label.trim() && `  <p class="statistic__label">${escapeHtml(s.label.trim())}</p>`,
      `  <p class="statistic__value">${value}</p>`,
      change,
      line,
      s.linkText.trim() && `  <a class="statistic__link" href="#">${escapeHtml(s.linkText.trim())}</a>`,
      '</div>',
    ].filter(Boolean).join('\n');

    const size = SIZES[s.size];
    const centre = s.align === 'center';
    const css = sheet(
      rule('.statistic', [
        'display: grid;', 'gap: 4px;', centre && 'justify-items: center;', centre && 'text-align: center;',
        'width: 100%;', 'max-width: 280px;', 'box-sizing: border-box;', `font-family: ${fontStack(t)};`,
        isCard(s) && 'padding: 20px;', isCard(s) && `background: ${s.cardColour};`,
        isCard(s) && `border: 1px solid ${t.border};`, isCard(s) && `border-radius: ${s.radius}px;`,
      ]),
      rule('.statistic__label', ['margin: 0;', `color: ${s.labelColour};`, `font-size: ${size.label}px;`, 'font-weight: 600;']),
      rule('.statistic__value', [
        'margin: 0;', `color: ${s.valueColour};`, `font-size: ${size.value}px;`, 'font-weight: 700;', 'line-height: 1.1;',
        'font-variant-numeric: tabular-nums;', 'letter-spacing: -0.01em;',
      ]),
      hasChange(s) && [
        rule('.statistic__change', [
          'display: flex;', 'align-items: center;', 'gap: 4px;', 'margin: 0;',
          `color: ${changeColour(s, t)};`, 'font-size: 14px;', 'font-weight: 600;',
        ]),
        rule('.statistic__icon', ['flex: none;']),
        rule('.statistic__hidden', ['position: absolute;', 'width: 1px;', 'height: 1px;', 'overflow: hidden;', 'clip-path: inset(50%);', 'white-space: nowrap;']),
      ],
      s.trendLine && [
        rule('.statistic__trend', ['display: block;', 'width: 100%;', 'max-width: 160px;', 'height: 32px;', 'margin-top: 8px;', 'overflow: visible;']),
        rule('.statistic__trend polyline', [
          'fill: none;', `stroke: ${s.lineColour};`, 'stroke-width: 2;', 'stroke-linecap: round;', 'stroke-linejoin: round;', 'vector-effect: non-scaling-stroke;',
        ]),
      ],
      s.linkText.trim() && rule('.statistic__link', ['margin-top: 8px;', `color: ${t.link};`, 'font-size: 14px;', 'font-weight: 600;', 'text-underline-offset: 3px;']),
      rule('.statistic a:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const label = s.label.trim();
    const link = s.linkText.trim();
    const good = s.direction === s.goodWhen;
    return [
      `Add a statistic (also called a KPI or stat card): one important number${label ? ` with the label "${label}"` : ''}.`,
      label ? `Put the label first, in ${size.label}px semibold text in ${s.labelColour}, then the value "${s.value.trim() || '0'}" below it.` : `Show the value "${s.value.trim() || '0'}".`,
      `Value: ${size.words} bold text in ${fontWords(t)}, in ${s.valueColour}, with a 1.1 line height and tabular numbers (font-variant-numeric: tabular-nums). Use <p> elements, not headings, unless the number is the title of a section.`,
      hasChange(s)
        ? `Below the value, show the change "${s.change.trim()}" in 14px semibold text, with an 18px ${WORDS[s.direction].toLowerCase()} trend icon before it (Material Symbols: ${{ up: 'trending_up', down: 'trending_down', flat: 'trending_flat' }[s.direction]}). ${s.direction === 'flat' ? `Show it in ${changeColour(s, t)}.` : `This change is ${good ? 'good' : 'bad'} news, so show the icon and text in ${changeColour(s, t)} (the ${good ? 'success' : 'error'} colour).`} Hide the icon from screen readers, and put a visually hidden "${WORDS[s.direction]}:" before the text, so the direction is not given by colour alone.`
        : 'Do not show a change.',
      s.trendLine ? `Add a small trend line below: an inline SVG polyline that goes ${{ up: 'up', down: 'down', flat: 'across, with small ups and downs' }[trend(s)]}, up to 160px wide and 32px tall, with a 2px ${s.lineColour} line and round ends. Hide it from screen readers with aria-hidden="true", because the text gives the same information.` : '',
      link ? `At the bottom, add a "${link}" link in 14px semibold ${t.link} text.` : '',
      `Align the content to the ${s.align === 'center' ? 'centre' : 'left'}.`,
      isCard(s) ? `Put it in a card: a ${s.cardColour} background, a 1px ${t.border} border, a ${s.radius}px corner radius and 20px padding, up to 280px wide.` : 'Do not put it in a box.',
      link ? `Focus state: a 2px ${t.focus} focus ring on the link.` : '',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const bg = isCard(s) ? s.cardColour : t.background;
    return [
      contrastWarning('The value', s.valueColour, bg, 3),
      s.label.trim() ? contrastWarning('The label', s.labelColour, bg) : null,
      hasChange(s) ? contrastWarning('The change', changeColour(s, t), bg) : null,
      s.trendLine ? contrastWarning('The trend line', s.lineColour, bg, 3) : null,
      s.linkText.trim() ? contrastWarning('The link', t.link, bg) : null,
    ];
  },
};
