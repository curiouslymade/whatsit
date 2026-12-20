import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';

// The example puts the divider between other content, so the space around it shows.
const LINKS = ['Help', 'Privacy', 'Terms'];
const HREF = '#divider'; // the links point at this page, so a click in the preview stays here
// No commas in this comment: the tests read the CSS between rules as a list of selectors.
const NO_FOCUS = '/* A divider cannot take focus. It needs no :focus-visible style. */';

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const horizontal = (s) => s.orientation === 'horizontal';
const vertical = (s) => s.orientation === 'vertical';
const labelled = (s) => horizontal(s) && Boolean(s.label);

export default {
  id: 'divider',
  name: 'Divider',
  // The gallery tile, the hover card and the Theme window show a plain line with no label.
  thumb: { orientation: 'horizontal', label: '' },
  group: 'Content',
  aliases: ['separator', 'horizontal rule', 'rule', 'hr', 'line'],
  phrases: ['thin grey line between sections', 'horizontal line across the page', 'line with text in the middle', 'line that splits content', 'stripe between two parts of a page', 'faint line under a heading', 'border between list items', 'vertical line between menu items'],
  summary: 'A thin line that separates two groups of content.',
  use: 'Use a divider to separate groups that are hard to tell apart with space alone. Space is often enough, so do not put a line between every item.',
  lookalikes: [
    { name: 'Card', note: 'A card puts a group of content in its own box. A divider only draws a line between two groups.' },
    { name: 'Breadcrumb', note: 'A breadcrumb also puts marks between links, but the marks show a path from a page to the pages above it.' },
  ],
  controls: [
    {
      key: 'orientation', type: 'choice', label: 'Direction', default: 'horizontal',
      help: 'A vertical divider sits between items in a row, for example links in a footer.',
      options: [{ value: 'horizontal', label: 'Horizontal' }, { value: 'vertical', label: 'Vertical' }],
    },
    { key: 'label', type: 'text', label: 'Label on the line', default: 'or', showIf: horizontal, help: 'A short word in the line, for example "or". Leave it empty for a plain line.' },
    {
      key: 'labelPosition', type: 'choice', section: 'Content', label: 'Label position', default: 'center', showIf: labelled,
      options: [{ value: 'center', label: 'Centre' }, { value: 'start', label: 'Start' }],
    },
    {
      key: 'lineStyle', type: 'choice', label: 'Line style', default: 'solid',
      options: [{ value: 'solid', label: 'Solid' }, { value: 'dashed', label: 'Dashed' }, { value: 'dotted', label: 'Dotted' }],
    },
    { key: 'thickness', type: 'range', label: 'Thickness', min: 1, max: 4, step: 1, unit: 'px', default: 1 },
    { key: 'colour', type: 'colour', label: 'Line colour', from: 'border' },
    { key: 'labelColour', type: 'colour', label: 'Label colour', from: 'muted', showIf: labelled },
    { key: 'spacing', type: 'range', label: 'Space on each side', min: 0, max: 48, step: 4, unit: 'px', default: 16 },
    {
      key: 'inset', type: 'range', label: 'Indent at the start', min: 0, max: 64, step: 4, unit: 'px', default: 0, showIf: horizontal,
      help: 'An inset divider starts in line with the text, not at the edge.',
    },
    { key: 'length', type: 'range', label: 'Line height', min: 12, max: 48, step: 2, unit: 'px', default: 20, showIf: vertical, help: 'How tall the vertical line is.' },
  ],

  render(s, t) {
    const line = `${s.thickness}px ${s.lineStyle} ${s.colour}`;
    let html;
    if (vertical(s)) {
      const sep = '<span class="divider divider--vertical" aria-hidden="true"></span>';
      html = dedent(`
        <div class="divider-row">
          ${LINKS.map((l) => `<a class="divider-row__link" href="${HREF}">${l}</a>`).join(`\n          ${sep}\n          `)}
        </div>
      `);
    } else {
      const divider = labelled(s)
        ? `<div class="divider divider--labelled"><span class="divider__label">${escapeHtml(s.label)}</span></div>`
        : '<hr class="divider">';
      html = dedent(`
        <div class="divider-demo">
          <p class="divider-demo__text">Text above the divider.</p>
          ${divider}
          <p class="divider-demo__text">Text below the divider.</p>
        </div>
      `);
    }

    const css = sheet(
      vertical(s) && [
        rule('.divider-row', ['display: flex;', 'flex-wrap: wrap;', 'align-items: center;', `font-family: ${fontStack(t)};`, 'font-size: 15px;']),
        rule('.divider-row__link', [`color: ${t.link};`, 'text-underline-offset: 3px;']),
        rule('.divider-row__link:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
        rule('.divider--vertical', ['flex: none;', 'width: 0;', `height: ${s.length}px;`, `border-left: ${line};`, `margin: 0 ${s.spacing}px;`]),
      ],
      horizontal(s) && [
        rule('.divider-demo', ['width: 100%;', 'max-width: 480px;', `font-family: ${fontStack(t)};`, `color: ${t.text};`, 'font-size: 15px;']),
        rule('.divider-demo__text', ['margin: 0;']),
        // A divider cannot take focus. The comment tells the person who copies the code why it has no focus style.
        NO_FOCUS,
        labelled(s)
          ? [
            rule('.divider--labelled', [
              'display: flex;', 'align-items: center;', 'gap: 12px;', `margin: ${s.spacing}px 0 ${s.spacing}px ${s.inset}px;`,
              `color: ${s.labelColour};`, 'font-size: 14px;',
            ]),
            rule(s.labelPosition === 'center' ? '.divider--labelled::before,\n.divider--labelled::after' : '.divider--labelled::after', [
              'content: "";', 'flex: 1;', `border-top: ${line};`,
            ]),
          ]
          : rule('.divider', ['height: 0;', 'border: 0;', `border-top: ${line};`, `margin: ${s.spacing}px 0 ${s.spacing}px ${s.inset}px;`]),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const line = `a ${s.thickness}px ${s.lineStyle} line in ${s.colour}`;
    if (vertical(s)) {
      return [
        'Add vertical dividers (also called separators) between the links of a row: "Help", "Privacy" and "Terms".',
        `Draw each divider as an empty <span> with ${line} on its left side, ${s.length}px tall, with ${s.spacing}px of space on each side. Centre it on the text.`,
        'Hide the dividers from screen readers with aria-hidden="true", because they only decorate. Put the links in a flex row that wraps on small screens.',
        `Links: 15px text in ${fontWords(t)}, in ${t.link}, underlined. Focus state: a 2px ${t.focus} focus ring, 2px outside each link.`,
      ].join(' ');
    }
    return [
      labelled(s)
        ? `Add a divider (also called a separator) with the label "${s.label}" ${s.labelPosition === 'center' ? 'in the middle of the line, with a line on each side' : 'at the start, with the line after it'}.`
        : 'Add a divider (also called a separator or a horizontal rule): a thin line that separates two groups of content.',
      labelled(s)
        ? `Build it as a <div> with display: flex, a <span> for the label and ${s.labelPosition === 'center' ? 'a ::before and an ::after' : 'an ::after'} pseudo-element with flex: 1 for the line. Leave a 12px gap between the label and the line. The label is 14px text in ${fontWords(t)}, in ${s.labelColour}. A screen reader reads the label as normal text.`
        : 'Use an <hr> element, so screen readers announce a separator. Remove the browser border and draw the line with border-top.',
      `The line is ${line}.`,
      `Leave ${s.spacing}px of space above and below it.`,
      s.inset ? `Indent it ${s.inset}px from the start (an inset divider), so it starts in line with the text.` : 'It goes across the full width of its container.',
      'A divider cannot take focus, so it needs no focus state.',
    ].join(' ');
  },

  checks(s, t) {
    return [
      labelled(s) ? contrastWarning('The label', s.labelColour, t.background) : null,
      vertical(s) ? contrastWarning('The links', t.link, t.background) : null,
    ];
  },
};
