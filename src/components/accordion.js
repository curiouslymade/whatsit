import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, INDICATOR_ICONS, icon, iconOptions, iconSvg, iconWords } from './icons.js';

const ITEMS = [
  ['What is an accordion?', 'A list of headings. Each heading opens a panel with more content below it.'],
  ['When do I use one?', 'When people need only some of the content, for example in a list of questions and answers.'],
  ['Is it the same as tabs?', 'No. Tabs show one panel at a time in the same place. An accordion opens panels inside the list.'],
];

const SIZES = { small: { font: 15, pad: 12 }, medium: { font: 17, pad: 16 }, large: { font: 20, pad: 20 } };

// How each icon changes when its item opens.
const OPEN = {
  flip: { css: ['transform: rotate(180deg);'], words: 'turns upside down' },
  turn90: { css: ['transform: rotate(90deg);'], words: 'turns a quarter turn to point down' },
  turn45: { css: ['transform: rotate(45deg);'], words: 'turns 45 degrees to become a cross' },
  minus: { css: [], words: 'loses its upright line to become a minus' },
};

// Which settings apply.
const separated = (s) => s.layout === 'separated';
const hasLines = (s) => s.layout !== 'plain';

export default {
  id: 'accordion',
  name: 'Accordion',
  // The gallery tile, the hover card and the Theme window show a simple example: every panel closed.
  thumb: { firstOpen: false },
  group: 'Content',
  aliases: ['expander', 'collapsible', 'disclosure', 'expandable list', 'FAQ list'],
  phrases: ['questions that open when you click', 'faq section that expands', 'sections with plus signs', 'list of headings with arrows', 'stack of dropdown sections', 'click a heading to show the answer', 'boxes that fold open one under another', 'help questions with chevrons'],
  summary: 'A list of headings that open and close to show or hide their content.',
  use: 'Use an accordion to make a long page shorter, when people need only some of the sections. Do not hide content that everyone must read.',
  lookalikes: [
    { name: 'Tabs', note: 'Tabs show one panel at a time in the same place, with the headings in a row.' },
    { name: 'Disclosure', note: 'A disclosure is one heading that shows and hides one panel. An accordion is a group of them.' },
  ],
  controls: [
    { key: 'exclusive', type: 'toggle', label: 'Only one open at a time', default: false, help: 'Opening one item closes the others, so only one answer shows at a time.' },
    { key: 'firstOpen', type: 'toggle', label: 'First item open', default: true },
    { key: 'icon', type: 'choice', section: 'Content', label: 'Icon', default: 'chevronDown', options: iconOptions(INDICATOR_ICONS), ...ICON_HELP },
    {
      key: 'iconSide', type: 'choice', section: 'Content', label: 'Icon position', default: 'end',
      options: [{ value: 'start', label: 'Before' }, { value: 'end', label: 'After' }],
    },
    {
      key: 'layout', type: 'choice', label: 'Layout', default: 'divided',
      options: [{ value: 'divided', label: 'Lines between' }, { value: 'separated', label: 'Separate boxes' }, { value: 'plain', label: 'No lines' }],
    },
    {
      key: 'size', type: 'choice', label: 'Heading size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'headingColour', type: 'colour', label: 'Heading colour', from: 'text' },
    { key: 'iconColour', type: 'colour', label: 'Icon colour', from: 'text' },
    { key: 'answerColour', type: 'colour', label: 'Answer colour', from: 'muted' },
    { key: 'lineColour', type: 'colour', label: 'Line colour', from: 'border', showIf: hasLines },
    { key: 'boxColour', type: 'colour', label: 'Box colour', from: 'surface', showIf: separated },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: separated },
  ],

  render(s, t) {
    const name = s.exclusive ? ' name="faq"' : '';
    const mark = iconSvg(s.icon, 20, 'accordion__icon');
    const items = ITEMS.map(([q, a], i) => [
      `  <details class="accordion__item"${name}${s.firstOpen && i === 0 ? ' open' : ''}>`,
      `    <summary class="accordion__heading"><span>${escapeHtml(q)}</span>${mark}</summary>`,
      `    <div class="accordion__panel"><p>${escapeHtml(a)}</p></div>`,
      '  </details>',
    ].join('\n'));
    const html = `<div class="accordion">\n${items.join('\n')}\n</div>`;

    const size = SIZES[s.size];
    const padX = separated(s) ? size.pad : 4;
    const open = OPEN[icon(s.icon).open];
    const css = sheet(
      rule('.accordion', [
        'display: grid;', separated(s) && 'gap: 8px;', 'width: 100%;', 'max-width: 560px;',
        `font-family: ${fontStack(t)};`, `color: ${t.text};`,
        s.layout === 'divided' && `border-bottom: 1px solid ${s.lineColour};`,
      ]),
      rule('.accordion__item', {
        divided: [`border-top: 1px solid ${s.lineColour};`],
        separated: [`border: 1px solid ${s.lineColour};`, `border-radius: ${s.radius}px;`, `background: ${s.boxColour};`],
        plain: [],
      }[s.layout]),
      rule('.accordion__heading', [
        'display: flex;', 'align-items: center;', 'gap: 12px;',
        s.iconSide === 'end' && 'justify-content: space-between;',
        s.iconSide === 'start' && 'flex-direction: row-reverse;', s.iconSide === 'start' && 'justify-content: flex-end;',
        `padding: ${size.pad}px ${padX}px;`, 'list-style: none;',
        `color: ${s.headingColour};`, `font-size: ${size.font}px;`, 'font-weight: 600;', 'cursor: pointer;',
      ]),
      rule('.accordion__heading::-webkit-details-marker', ['display: none;']),
      rule('.accordion__heading:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      rule('.accordion__icon', ['flex: none;', `color: ${s.iconColour};`, 'transition: transform 150ms ease-out;']),
      open.css.length && rule('.accordion__item[open] .accordion__icon', open.css),
      icon(s.icon).open === 'minus' && rule('.accordion__item[open] .icon-v', ['display: none;']),
      rule('.accordion__panel', [`padding: 0 ${padX}px ${size.pad}px;`, `color: ${s.answerColour};`]),
      rule('.accordion__panel p', ['margin: 0;']),
      rule('@media (prefers-reduced-motion: reduce)', ['.accordion__icon { transition: none; }']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    return [
      'Add an accordion: a list of questions, where each question opens and closes a panel with its answer.',
      'Build each item with the native <details> and <summary> elements, so it works with a keyboard and a screen reader without JavaScript.',
      s.exclusive ? 'Only one item can be open at a time: give each <details> the same name attribute (an exclusive accordion).' : 'More than one item can be open at the same time.',
      s.firstOpen ? 'The first item is open at the start.' : 'All items are closed at the start.',
      `Hide the default marker, and show a 20px ${iconWords(s.icon)} in ${s.iconColour} ${s.iconSide === 'end' ? 'at the right end' : 'before the text'} of each heading. When the item opens, the icon ${OPEN[icon(s.icon).open].words}. Animate it in 150ms, and stop the animation for prefers-reduced-motion. Hide the icon from screen readers.`,
      {
        divided: `Separate the items with 1px ${s.lineColour} lines.`,
        separated: `Put each item in its own ${s.boxColour} box with a 1px ${s.lineColour} border, a ${s.radius}px corner radius and an 8px gap between boxes.`,
        plain: 'Do not draw lines or boxes around the items.',
      }[s.layout],
      `Headings: ${size.font}px semibold ${fontWords(t)} in ${s.headingColour}, with ${size.pad}px padding. Answers: ${s.answerColour}.`,
      `Focus state: a 2px ${t.focus} focus ring on the heading.`,
    ].join(' ');
  },

  checks(s, t) {
    const bg = separated(s) ? s.boxColour : t.background;
    return [
      contrastWarning('The headings', s.headingColour, bg),
      contrastWarning('The answers', s.answerColour, bg),
      contrastWarning('The icons', s.iconColour, bg, 3),
    ];
  },
};
