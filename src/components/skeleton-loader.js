import { escapeHtml, rule, sheet } from '../lib/text.js';
import { mixHex } from '../lib/colour.js';
import { visuallyHidden } from './alert.js';

const LAYOUT_WORDS = {
  text: 'lines of text',
  card: 'a card',
  list: 'a list of people or messages, each with a picture and two lines of text',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const isList = (s) => s.layout === 'list';
const isCard = (s) => s.layout === 'card';

// The colour of the shapes: a light mix of the shape colour into the page, and a lighter shine.
const baseOf = (s, t) => mixHex(s.colour, t.background, s.strength / 100);
const shineOf = (s, t) => mixHex(s.colour, t.background, s.strength / 250);

// The width of each line of text: the last line is shorter, like the end of a paragraph.
const lineWidths = (n) => Array.from({ length: n }, (_, i) => (i === n - 1 && n > 1 ? 60 : [100, 92, 96, 88, 94][i % 5]));

export default {
  id: 'skeleton-loader',
  name: 'Skeleton loader',
  // The gallery tile, the hover card and the Theme window show a simple example.
  thumb: { lines: 2 },
  group: 'Feedback',
  aliases: ['skeleton screen', 'content placeholder', 'loading placeholder', 'ghost element', 'shimmer'],
  phrases: [
    'grey boxes while the page loads',
    'placeholder shapes before content appears',
    'loading outline',
    'grey lines in place of text',
    'blank cards that shimmer while loading',
    'faded outline of the page before it loads',
    'pale grey blocks that pulse',
    'empty layout before the real content',
  ],
  summary: 'Grey shapes in the layout of the page, shown in the place of content while it loads.',
  use: 'Use a skeleton loader when content takes a moment to load and you know its layout, for example a list of cards. It makes the wait feel shorter and stops the page jumping when the content arrives. For a wait with no known layout, use a spinner.',
  lookalikes: [
    { name: 'Spinner', note: 'A spinner is one small moving shape. A skeleton loader shows the shape of the content that is coming.' },
    { name: 'Progress bar', note: 'A progress bar shows how much of a task is done.' },
    { name: 'Empty state', note: 'An empty state shows that there is no content. A skeleton loader shows that content is on its way.' },
  ],
  controls: [
    { key: 'label', type: 'text', label: 'Words for screen readers', default: 'Loading content', help: 'Screen readers read these words. They do not show on the screen.' },
    {
      key: 'layout', type: 'choice', section: 'Content', label: 'Layout', default: 'card',
      options: [{ value: 'text', label: 'Text' }, { value: 'card', label: 'Card' }, { value: 'list', label: 'List' }],
    },
    { key: 'lines', type: 'range', section: 'Content', label: 'Lines of text', min: 1, max: 6, step: 1, unit: '', default: 3, showIf: (s) => !isList(s) },
    { key: 'items', type: 'range', section: 'Content', label: 'Rows', min: 2, max: 5, step: 1, unit: '', default: 3, showIf: isList },
    { key: 'image', type: 'toggle', section: 'Content', label: 'Picture at the top', default: true, showIf: isCard },
    {
      key: 'avatar', type: 'choice', label: 'Picture shape', default: 'circle', showIf: isList,
      options: [{ value: 'circle', label: 'Circle' }, { value: 'square', label: 'Square' }],
    },
    { key: 'colour', type: 'colour', label: 'Shape colour', from: 'text' },
    { key: 'strength', type: 'range', label: 'Shape strength', min: 6, max: 24, step: 1, unit: '%', default: 12, help: 'How much of the shape colour is mixed into the page colour.' },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 12, step: 1, unit: 'px', default: 4 },
    { key: 'width', type: 'range', label: 'Largest width', min: 240, max: 560, step: 20, unit: 'px', default: 360 },
    {
      key: 'shimmer', type: 'toggle', label: 'Shimmer', default: true,
      help: 'A soft light moves across the shapes. It stops for people who ask for reduced motion.',
    },
  ],

  render(s, t) {
    const line = (w) => `<span class="skeleton__line skeleton__line--w${w}"></span>`;
    const lines = (n) => lineWidths(n).map(line);
    let body;
    if (isList(s)) {
      body = Array.from({ length: s.items }, () => [
        '    <div class="skeleton__row">',
        '      <span class="skeleton__avatar"></span>',
        `      <span class="skeleton__lines">${line(70)}${line(45)}</span>`,
        '    </div>',
      ].join('\n'));
    } else if (isCard(s)) {
      body = [
        s.image && '    <span class="skeleton__image"></span>',
        '    <span class="skeleton__heading"></span>',
        ...lines(s.lines).map((l) => `    ${l}`),
      ].filter(Boolean);
    } else {
      body = lines(s.lines).map((l) => `    ${l}`);
    }
    const html = [
      `<div class="skeleton skeleton--${s.layout}" aria-busy="true">`,
      `  <span class="skeleton__status" role="status">${escapeHtml(s.label || 'Loading content')}</span>`,
      '  <div class="skeleton__shapes" aria-hidden="true">',
      ...body,
      '  </div>',
      '</div>',
    ].join('\n');

    const base = baseOf(s, t);
    const shapes = '.skeleton__line,\n.skeleton__heading,\n.skeleton__image,\n.skeleton__avatar';
    const widths = [...new Set(isList(s) ? [70, 45] : lineWidths(s.lines))];
    const css = sheet(
      rule('.skeleton', ['width: 100%;', `max-width: ${s.width}px;`]),
      rule('.skeleton__status', visuallyHidden),
      rule('.skeleton__shapes', ['display: grid;', `gap: ${isList(s) ? 16 : 10}px;`, isCard(s) && `padding: 16px;`, isCard(s) && `border: 1px solid ${base};`, isCard(s) && `border-radius: ${s.radius + 4}px;`]),
      rule(shapes, [
        'display: block;', `background-color: ${base};`, `border-radius: ${s.radius}px;`,
        s.shimmer && `background-image: linear-gradient(90deg, transparent 0%, ${shineOf(s, t)} 50%, transparent 100%);`,
        s.shimmer && 'background-size: 200% 100%;',
        s.shimmer && 'background-repeat: no-repeat;',
        s.shimmer && 'animation: skeleton-shimmer 1.6s linear infinite;',
      ]),
      rule('.skeleton__line', ['height: 12px;']),
      widths.map((w) => rule(`.skeleton__line--w${w}`, [`width: ${w}%;`])),
      isCard(s) && rule('.skeleton__heading', ['height: 18px;', 'width: 55%;', 'margin-bottom: 4px;']),
      isCard(s) && s.image && rule('.skeleton__image', ['height: 120px;', 'margin-bottom: 6px;']),
      isList(s) && [
        rule('.skeleton__row', ['display: flex;', 'align-items: center;', 'gap: 12px;']),
        rule('.skeleton__avatar', ['flex: none;', 'width: 40px;', 'height: 40px;', s.avatar === 'circle' ? 'border-radius: 50%;' : `border-radius: ${s.radius}px;`]),
        rule('.skeleton__lines', ['flex: 1;', 'display: grid;', 'gap: 8px;']),
      ],
      s.shimmer && [
        rule('@keyframes skeleton-shimmer', ['from { background-position: 150% 0; }', 'to { background-position: -50% 0; }']),
        rule('@media (prefers-reduced-motion: reduce)', [`${shapes.replace(/\n/g, ' ')} { animation: none; background-image: none; }`]),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const base = baseOf(s, t);
    const content = {
      text: `${s.lines} ${s.lines === 1 ? 'line' : 'lines'} of text: 12px tall bars, with the last line 60% wide`,
      card: `${s.image ? 'a 120px tall picture, then ' : ''}an 18px heading bar 55% wide, then ${s.lines} ${s.lines === 1 ? 'line' : 'lines'} of 12px text bars, inside a box with a 1px ${base} border, 16px padding and a ${s.radius + 4}px corner radius`,
      list: `${s.items} rows, each with a 40px ${s.avatar === 'circle' ? 'circle' : 'square'} for the picture and two 12px text bars (70% and 45% wide) beside it, 16px apart`,
    }[s.layout];
    return [
      `Add a skeleton loader (also called a skeleton screen): grey placeholder shapes in the layout of ${LAYOUT_WORDS[s.layout]}, shown while the real content loads. Show ${content}.`,
      `Make it up to ${s.width}px wide. Fill each shape with ${base} (${s.strength}% of ${s.colour} mixed into the page colour ${t.background}) with a ${s.radius}px corner radius.`,
      s.shimmer ? `Add a shimmer: a soft ${shineOf(s, t)} light that moves from right to left across each shape every 1.6 seconds, as a moving linear gradient. For prefers-reduced-motion, turn the shimmer off.` : 'Do not animate the shapes.',
      `Set aria-busy="true" on the container while the content loads, and hide the shapes from screen readers with aria-hidden="true". Add the visually hidden words "${s.label || 'Loading content'}" in an element with role="status", so screen readers know that the content is loading.`,
      'When the content arrives, replace the skeleton with it, at the same size, so the page does not jump, and set aria-busy="false".',
    ].join(' ');
  },

  checks() {
    // The shapes are decoration, and the status words are hidden, so there is no text to measure.
    return [];
  },
};

