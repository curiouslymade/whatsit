import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, INDICATOR_ICONS, icon, iconOptions, iconSvg, iconWords } from './icons.js';

const SIZES = {
  small: { font: 14, icon: 16, pad: 10 },
  medium: { font: 16, icon: 20, pad: 12 },
  large: { font: 18, icon: 22, pad: 16 },
};

// How each icon changes when the panel opens.
const OPEN = {
  flip: { css: ['transform: rotate(180deg);'], words: 'turns upside down' },
  turn90: { css: ['transform: rotate(90deg);'], words: 'turns a quarter turn to point down' },
  turn45: { css: ['transform: rotate(45deg);'], words: 'turns 45 degrees to become a cross' },
  minus: { css: [], words: 'loses its upright line to become a minus' },
};

// Which settings apply.
const boxed = (s) => s.style === 'boxed';
const swapsText = (s) => Boolean(s.summaryOpen);

export default {
  id: 'disclosure',
  name: 'Disclosure',
  // The gallery tile, the hover card and the Theme window show the panel open, so the picture shows both parts.
  thumb: { open: true, summaryOpen: '' },
  group: 'Content',
  aliases: ['show more', 'read more', 'expander', 'collapsible', 'details and summary', 'toggle'],
  phrases: ['one line that opens extra text', 'click to see more details', 'small arrow that hides a paragraph', 'hidden text under one heading', 'single expandable section', 'link that reveals more information', 'triangle that opens a hidden panel'],
  summary: 'One button-like line that shows and hides one panel of extra content.',
  use: 'Use a disclosure for extra detail that only some people need, for example "How we use your data". For a list of many sections, use an accordion.',
  lookalikes: [
    { name: 'Accordion', note: 'An accordion is a group of disclosures, usually a list of questions. A disclosure is one on its own.' },
    { name: 'Tooltip', note: 'A tooltip shows a few words when you point at or focus something. A disclosure opens a panel in the page when you click it.' },
    { name: 'Popover', note: 'A popover opens over the page. A disclosure opens inside the page and pushes the content below it down.' },
  ],
  controls: [
    { key: 'summary', type: 'text', label: 'Summary text', default: 'Show more', help: 'The words that you click to open the panel.' },
    { key: 'summaryOpen', type: 'text', label: 'Summary text when open', default: 'Show less', help: 'Leave it empty to keep the same words when the panel is open.' },
    { key: 'content', type: 'textarea', label: 'Panel text', default: 'We send one email a month. You can stop the emails at any time with the link at the bottom of each email.' },
    { key: 'open', type: 'toggle', label: 'Open at the start', default: false },
    { key: 'icon', type: 'choice', section: 'Content', label: 'Icon', default: 'chevronDown', options: iconOptions(INDICATOR_ICONS), ...ICON_HELP },
    {
      key: 'iconSide', type: 'choice', section: 'Content', label: 'Icon position', default: 'end',
      options: [{ value: 'start', label: 'Before' }, { value: 'end', label: 'After' }],
    },
    {
      key: 'style', type: 'choice', label: 'Style', default: 'plain',
      options: [{ value: 'plain', label: 'Plain, like a link' }, { value: 'boxed', label: 'In a box' }],
    },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'summaryColour', type: 'colour', label: 'Summary colour', from: (s) => (boxed(s) ? 'text' : 'link') },
    { key: 'contentColour', type: 'colour', label: 'Panel text colour', from: 'muted', showIf: (s) => Boolean(s.content) },
    { key: 'boxColour', type: 'colour', label: 'Box colour', from: 'surface', showIf: boxed },
    { key: 'borderColour', type: 'colour', label: 'Border colour', from: 'border', showIf: boxed },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: boxed },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const summary = escapeHtml(s.summary || 'Show more');
    const label = swapsText(s)
      ? `<span class="disclosure__label">${summary}</span><span class="disclosure__label-open">${escapeHtml(s.summaryOpen)}</span>`
      : `<span class="disclosure__label">${summary}</span>`;
    const mark = iconSvg(s.icon, size.icon, 'disclosure__icon');
    const html = dedent(`
      <details class="disclosure disclosure--${s.style}"${s.open ? ' open' : ''}>
        <summary class="disclosure__summary">${label}${mark}</summary>
        ${when(s.content, `<div class="disclosure__panel"><p>${escapeHtml(s.content)}</p></div>`)}
      </details>
    `);

    const open = OPEN[icon(s.icon).open];
    const padX = boxed(s) ? size.pad + 4 : 0;
    const css = sheet(
      rule('.disclosure', [
        'box-sizing: border-box;', 'width: 100%;', 'max-width: 520px;',
        `font-family: ${fontStack(t)};`, `font-size: ${size.font}px;`,
        boxed(s) && `border: 1px solid ${s.borderColour};`,
        boxed(s) && `border-radius: ${s.radius}px;`,
        boxed(s) && `background: ${s.boxColour};`,
      ]),
      rule('.disclosure__summary', [
        boxed(s) ? 'display: flex;' : 'display: inline-flex;',
        'align-items: center;', 'gap: 8px;',
        boxed(s) && s.iconSide === 'end' && 'justify-content: space-between;',
        s.iconSide === 'start' && 'flex-direction: row-reverse;', s.iconSide === 'start' && 'justify-content: flex-end;',
        boxed(s) ? `padding: ${size.pad}px ${padX}px;` : 'padding: 4px 0;',
        boxed(s) && `border-radius: ${s.radius}px;`,
        'list-style: none;', `color: ${s.summaryColour};`, 'font-weight: 600;', 'cursor: pointer;',
      ]),
      rule('.disclosure__summary::-webkit-details-marker', ['display: none;']),
      !boxed(s) && rule('.disclosure__summary:hover .disclosure__label,\n.disclosure__summary:hover .disclosure__label-open', ['text-decoration: underline;', 'text-underline-offset: 3px;']),
      rule('.disclosure__summary:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      swapsText(s) && [
        rule('.disclosure[open] .disclosure__label', ['display: none;']),
        rule('.disclosure:not([open]) .disclosure__label-open', ['display: none;']),
      ],
      rule('.disclosure__icon', ['flex: none;', 'transition: transform 150ms ease-out;']),
      open.css.length && rule('.disclosure[open] .disclosure__icon', open.css),
      icon(s.icon).open === 'minus' && rule('.disclosure[open] .icon-v', ['display: none;']),
      s.content && rule('.disclosure__panel', [boxed(s) ? `padding: 0 ${padX}px ${size.pad + 4}px;` : 'padding: 8px 0 0;', `color: ${s.contentColour};`, 'line-height: 1.5;']),
      s.content && rule('.disclosure__panel p', ['margin: 0;']),
      rule('@media (prefers-reduced-motion: reduce)', ['.disclosure__icon { transition: none; }']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    return [
      `Add a disclosure (also called a "show more" or an expander): one line, "${s.summary || 'Show more'}", that shows and hides one panel of extra content.`,
      'Build it with the native <details> and <summary> elements, so it works with a keyboard (Enter and Space) and a screen reader hears "collapsed" or "expanded", without JavaScript.',
      s.content ? `The panel holds the text "${s.content}", in ${s.contentColour} with a line height of 1.5.` : 'The panel is empty for now.',
      s.open ? 'The panel is open at the start (the open attribute).' : 'The panel is closed at the start.',
      swapsText(s) ? `When the panel is open, the summary says "${s.summaryOpen}" in place of "${s.summary || 'Show more'}". Put both texts in the summary, each in a <span>, and hide one of them with CSS on details[open], so a screen reader reads only the visible text.` : '',
      `Hide the default marker, and show a ${size.icon}px ${iconWords(s.icon)} ${s.iconSide === 'end' ? 'after' : 'before'} the summary text, 8px from it. When the panel opens, the icon ${OPEN[icon(s.icon).open].words}. Animate it in 150ms, and stop the animation for prefers-reduced-motion. Hide the icon from screen readers.`,
      boxed(s)
        ? `Put it in a ${s.boxColour} box with a 1px ${s.borderColour} border and a ${s.radius}px corner radius. The summary fills the width of the box, with ${size.pad}px by ${size.pad + 4}px padding${s.iconSide === 'end' ? ', and the icon at the right end' : ''}.`
        : 'Make the summary look like a link: no box, and the text underlined on hover.',
      `Summary: ${size.font}px semibold text in ${fontWords(t)}, in ${s.summaryColour}.`,
      `Focus state: a 2px ${t.focus} focus ring around the summary, 2px outside it.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const bg = boxed(s) ? s.boxColour : t.background;
    return [
      contrastWarning('The summary text', s.summaryColour, bg),
      s.content ? contrastWarning('The panel text', s.contentColour, bg) : null,
    ];
  },
};
