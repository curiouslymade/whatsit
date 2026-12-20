import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, iconOptions, iconSvg, iconWords } from './icons.js';

// Two more icons for the markers.
defineIcons({
  conBFlag: { label: 'Flag', material: 'flag', paths: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>' },
  conBClock: { label: 'Clock', material: 'schedule', paths: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' },
});

const MARKER_ICONS = ['check', 'star', 'conBFlag', 'conBClock', 'calendar', 'pin', 'heart', 'send', 'user', 'globe'];

const ITEMS = [
  'March 2026 | Idea | We wrote the first plan.',
  'July 2026 | First version | Ten people tried it and told us what to change.',
  'December 2026 | Launch | The site opened to everyone.',
  'March 2027 | Next steps | We add the features that people ask for most.',
].join('\n');

const SPACING = { compact: 16, medium: 28, roomy: 40 };
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const isDot = (s) => s.marker === 'dot';
const across = (s) => s.direction === 'horizontal';
const isVertical = (s) => !across(s);
// A horizontal timeline needs this much room for each event. With less room, it changes to a line
// on the left, so the words never get squeezed.
const PER_ITEM = 128;
const hasIcon = (s) => s.marker === 'icon';

// One item on each line: "Date | Title | Text". The text is optional.
function itemsOf(text) {
  let lines = String(text ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (!lines.length) lines = ITEMS.split('\n');
  return lines.slice(0, 8).map((line) => {
    const [date = '', title = '', ...rest] = line.split('|').map((p) => p.trim());
    return { date, title, text: rest.join(' | ') };
  });
}

// A machine-readable date for <time datetime>, such as 2026-03 or 2026-03-21, or '' when the
// date is not one that it can read.
function machineDate(text) {
  const words = text.toLowerCase().replace(/(\d)(st|nd|rd|th)\b/g, '$1').replace(/,/g, ' ').split(/\s+/).filter(Boolean);
  if (words.length === 1 && /^\d{4}(-\d{2}(-\d{2})?)?$/.test(words[0])) return words[0];
  const year = words.find((w) => /^\d{4}$/.test(w));
  const month = MONTHS.findIndex((m) => words.some((w) => w.length >= 3 && m.startsWith(w)));
  const day = words.find((w) => /^\d{1,2}$/.test(w));
  if (!year || month < 0) return '';
  const mm = String(month + 1).padStart(2, '0');
  return day ? `${year}-${mm}-${day.padStart(2, '0')}` : `${year}-${mm}`;
}

export default {
  id: 'timeline',
  name: 'Timeline',
  // The gallery tile, the hover card and the Theme window show a simple example: three items with no text.
  thumb: { items: 'March 2026 | Idea\nJuly 2026 | First version\nDecember 2026 | Launch', current: 3 },
  group: 'Content',
  aliases: ['activity feed', 'history', 'roadmap', 'chronology', 'event list'],
  phrases: ['dates down a line with dots', 'vertical line with events', 'list of what happened when', 'company history by year', 'dots joined by a line', 'order tracking updates with dates', 'events in date order', 'our story section with years'],
  summary: 'A list of events in date order, joined by a line.',
  use: 'Use a timeline to show what happened, or what will happen, and when. For the steps of a task that people do now, use a stepper.',
  lookalikes: [
    { name: 'Stepper', note: 'A stepper shows the steps of a task, such as a form, and where you are in it. A timeline shows events with dates.' },
    { name: 'Breadcrumb', note: 'A breadcrumb shows where a page is in a website. A timeline shows when things happened.' },
  ],
  controls: [
    {
      key: 'items', type: 'textarea', label: 'Events (one on each line, "Date | Title | Text")', default: ITEMS,
      help: 'Put a | between the date, the title and the text. The text is optional.',
    },
    { key: 'current', type: 'range', section: 'Content', label: 'Current event', min: 0, max: 8, step: 1, unit: '', default: 3, help: 'The number of the event that is happening now. 0 marks no event.' },
    {
      key: 'marker', type: 'choice', label: 'Marker', default: 'dot',
      options: [{ value: 'dot', label: 'Dot' }, { value: 'icon', label: 'Icon' }, { value: 'number', label: 'Number' }],
    },
    { key: 'markerIcon', type: 'choice', label: 'Marker icon', default: 'check', options: iconOptions(MARKER_ICONS), showIf: hasIcon, ...ICON_HELP },
    {
      key: 'lineStyle', type: 'choice', label: 'Line style', default: 'solid',
      options: [{ value: 'solid', label: 'Solid' }, { value: 'dashed', label: 'Dashed' }, { value: 'dotted', label: 'Dotted' }],
    },
    {
      key: 'direction', type: 'choice', label: 'Direction', default: 'vertical',
      help: 'Across puts the events in a row. Where there is not enough room for the row, it changes to a line on the left.',
      options: [{ value: 'vertical', label: 'Down' }, { value: 'horizontal', label: 'Across' }],
    },
    {
      key: 'layout', type: 'choice', label: 'Layout', default: 'left', showIf: isVertical,
      help: 'Alternating needs a wide space. In a narrow space, it changes to a line on the left.',
      options: [{ value: 'left', label: 'Line on the left' }, { value: 'alternate', label: 'Alternating' }],
    },
    {
      key: 'spacing', type: 'choice', label: 'Space between events', default: 'medium',
      options: [{ value: 'compact', label: 'Compact' }, { value: 'medium', label: 'Medium' }, { value: 'roomy', label: 'Roomy' }],
    },
    { key: 'markerColour', type: 'colour', label: 'Marker colour', from: 'link' },
    { key: 'lineColour', type: 'colour', label: 'Line colour', from: 'border' },
    { key: 'dateColour', type: 'colour', label: 'Date colour', from: 'muted' },
    { key: 'titleColour', type: 'colour', label: 'Title colour', from: 'text' },
    { key: 'textColour', type: 'colour', label: 'Text colour', from: 'muted' },
  ],

  render(s, t) {
    const items = itemsOf(s.items);
    const mark = (i) => {
      if (hasIcon(s)) return iconSvg(s.markerIcon, 16, 'timeline__icon');
      return s.marker === 'number' ? String(i + 1) : '';
    };
    const lis = items.map((item, i) => {
      const iso = machineDate(item.date);
      const date = iso
        ? `<time class="timeline__date" datetime="${iso}">${escapeHtml(item.date)}</time>`
        : `<span class="timeline__date">${escapeHtml(item.date)}</span>`;
      return [
        `  <li class="timeline__item"${s.current === i + 1 ? ' aria-current="step"' : ''}>`,
        `    <span class="timeline__marker" aria-hidden="true">${mark(i)}</span>`,
        item.date && `    ${date}`,
        `    <p class="timeline__title">${escapeHtml(item.title || 'Event')}</p>`,
        item.text && `    <p class="timeline__text">${escapeHtml(item.text)}</p>`,
        '  </li>',
      ].filter(Boolean).join('\n');
    });
    const html = `<ol class="timeline timeline--${across(s) ? 'horizontal' : s.layout}">\n${lis.join('\n')}\n</ol>`;

    // The marker sits in a column on the left. The line runs through the centre of that column.
    const size = isDot(s) ? 14 : 28;
    const col = 28;
    const centre = col / 2;
    const mid = isDot(s) ? 10 : 14; // the height of the centre of the marker: in line with the date
    const gap = SPACING[s.spacing];
    const line = `2px ${s.lineStyle} ${s.lineColour}`;
    const wide = items.length * PER_ITEM; // the width at which a horizontal timeline becomes a row
    const row = 14; // horizontal: the height of the line, through the centre of the markers
    const css = sheet(
      rule('.timeline', ['width: 100%;', 'max-width: 640px;', 'margin: 0;', 'padding: 0;', 'list-style: none;', `font-family: ${fontStack(t)};`, (across(s) || s.layout === 'alternate') && 'container-type: inline-size;', across(s) && 'display: flex;', across(s) && 'flex-wrap: wrap;', across(s) && 'max-width: none;']),
      across(s) && rule('.timeline__item', ['flex: 1 1 100%;', 'box-sizing: border-box;']),
      rule('.timeline__item', ['position: relative;', 'display: grid;', 'gap: 2px;', `padding: 0 0 ${gap}px ${col + 16}px;`]),
      rule('.timeline__item:last-child', ['padding-bottom: 0;']),
      // The line from this marker to the next one.
      rule('.timeline__item::before', ['content: "";', 'position: absolute;', `top: ${mid}px;`, 'bottom: 0;', `left: ${centre - 1}px;`, `border-left: ${line};`]),
      rule('.timeline__item:last-child::before', ['display: none;']),
      rule('.timeline__item + .timeline__item::after', ['content: "";', 'position: absolute;', 'top: 0;', `height: ${mid}px;`, `left: ${centre - 1}px;`, `border-left: ${line};`]),
      rule('.timeline__marker', [
        'position: absolute;', 'z-index: 1;', `top: ${mid - size / 2}px;`, `left: ${centre - size / 2}px;`,
        'display: grid;', 'place-items: center;', `width: ${size}px;`, `height: ${size}px;`, 'border-radius: 50%;',
        `background: ${s.markerColour};`, !isDot(s) && `color: ${t.surface};`,
        s.marker === 'number' && 'font-size: 13px;', s.marker === 'number' && 'font-weight: 700;',
      ]),
      rule('.timeline__item[aria-current="step"] .timeline__marker', [`box-shadow: 0 0 0 3px ${t.background}, 0 0 0 5px ${s.markerColour};`]),
      rule('.timeline__date', [`color: ${s.dateColour};`, 'font-size: 13px;', 'font-weight: 600;', 'line-height: 1.5;', 'letter-spacing: 0.02em;']),
      rule('.timeline__title', ['margin: 0;', `color: ${s.titleColour};`, 'font-size: 16px;', 'font-weight: 600;', 'line-height: 1.4;']),
      rule('.timeline__item[aria-current="step"] .timeline__title', ['font-weight: 700;']),
      rule('.timeline__text', ['margin: 0;', `color: ${s.textColour};`, 'font-size: 15px;', 'line-height: 1.5;']),
      rule('.timeline a:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      // On a wide space, the line goes down the middle and the events take turns on each side of it.
      // Horizontal: when there is room, the events sit in a row under one line from left to right.
      across(s) && rule(`@container (min-width: ${wide}px)`, [
        `.timeline__item { flex: 1 1 0; min-width: 0; align-content: start; padding: ${row + size / 2 + 14}px ${gap}px 0 0; }`,
        '.timeline__item:last-child { padding-right: 0; }',
        `.timeline__item::before { top: ${row - 1}px; bottom: auto; left: ${size / 2}px; right: 0; border-left: 0; border-top: ${line}; }`,
        '.timeline__item + .timeline__item::after { display: none; }',
        `.timeline__marker { top: ${row - size / 2}px; left: 0; }`,
      ]),
      isVertical(s) && s.layout === 'alternate' && rule('@container (min-width: 520px)', [
        `.timeline__item { width: 50%; box-sizing: border-box; padding: 0 0 ${gap}px ${centre + 16}px; margin-left: 50%; }`,
        `.timeline__item:nth-child(odd) { margin-left: 0; padding: 0 ${centre + 16}px ${gap}px 0; text-align: right; }`,
        '.timeline__item:last-child { padding-bottom: 0; }',
        '.timeline__item::before, .timeline__item + .timeline__item::after { left: -1px; }',
        '.timeline__item:nth-child(odd)::before, .timeline__item:nth-child(odd)::after { left: auto; right: -1px; }',
        `.timeline__marker { left: ${-size / 2}px; }`,
        `.timeline__item:nth-child(odd) .timeline__marker { left: auto; right: ${-size / 2}px; }`,
      ]),
    );
    return { html, css };
  },

  prompt(s, t) {
    const items = itemsOf(s.items);
    const current = items[s.current - 1];
    const gap = SPACING[s.spacing];
    return [
      `Add a timeline: a list of events in date order, joined by a ${across(s) ? 'horizontal' : 'vertical'} line.`,
      'Use an ordered list (<ol>), with one <li> for each event. In each item, put the date in a <time> element with a machine-readable datetime attribute (for example datetime="2026-03"), then the title and the text in <p> elements.',
      `The events are: ${items.map((it) => `${it.date ? `${it.date}: ` : ''}"${it.title || 'Event'}"${it.text ? ` (${it.text})` : ''}`).join('; ')}.`,
      {
        dot: `Mark each event with a 14px ${s.markerColour} dot.`,
        icon: `Mark each event with a 28px ${s.markerColour} circle, with a 16px ${iconWords(s.markerIcon)} in ${t.surface} inside it.`,
        number: `Mark each event with a 28px ${s.markerColour} circle, with its number in 13px bold ${t.surface} text inside it.`,
      }[s.marker],
      'Hide the markers from screen readers with aria-hidden="true", because the ordered list already gives the order.',
      `Join the markers with a 2px ${s.lineStyle} ${s.lineColour} line, which ends at the last marker.${across(s) ? '' : ` Put ${gap}px between the events.`}`,
      across(s)
        ? `Put the events in a row from left to right, each taking an equal share of the width, with ${gap}px between them. Put the markers on one horizontal line at the top of the events, with each marker at the left edge of its event and the date, title and text under it. Use a container query: when the timeline is narrower than ${items.length * PER_ITEM}px (${PER_ITEM}px for each event), stack the events with the line and the markers on the left instead, so the words never get squeezed.`
        : s.layout === 'alternate'
        ? 'When the timeline is 520px wide or more (use a container query), put the line in the middle, and put the events on alternate sides of it: the first on the left, aligned right, the second on the right, and so on. When it is narrower, put the line on the left, with the events to its right.'
        : 'Put the line and the markers on the left, with the events to their right, 16px from the markers.',
      current ? `Event ${s.current} ("${current.title || 'Event'}") is the current one: give its <li> aria-current="step", put a ring around its marker (a 3px ${t.background} gap, then a 2px ${s.markerColour} ring), and make its title bold.` : 'No event is marked as the current one.',
      `Use ${fontWords(t)}. Dates in 13px semibold ${s.dateColour}, titles in 16px semibold ${s.titleColour}, and the text in 15px ${s.textColour}.`,
      `If an event has a link, give it a 2px ${t.focus} focus ring.`,
    ].join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The markers', s.markerColour, t.background, 3),
      isDot(s) ? null : contrastWarning('The marker icons and numbers', t.surface, s.markerColour),
      contrastWarning('The dates', s.dateColour, t.background),
      contrastWarning('The titles', s.titleColour, t.background),
      contrastWarning('The text', s.textColour, t.background),
    ];
  },
};
