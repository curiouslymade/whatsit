import { escapeHtml, rule, sheet, splitOptions } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { initials } from './avatar.js';

const NAMES = 'Ada Lovelace\nAlan Turing\nGrace Hopper\nKatherine Johnson\nTim Berners-Lee\nMargaret Hamilton\nLinus Torvalds';

const SHAPES = {
  circle: { radius: () => '50%', words: 'a circle' },
  rounded: { radius: (size) => `${Math.round(size / 5)}px`, words: 'a square with rounded corners' },
  square: { radius: () => '0', words: 'a square' },
};

// The people in the group. An empty list falls back to the example names.
const people = (s) => {
  const list = splitOptions(s.names);
  return list.length ? list : splitOptions(NAMES);
};
// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const shownCount = (s) => Math.min(s.visible, people(s).length);
const hidesSome = (s) => people(s).length > s.visible;
const hasMore = (s) => hidesSome(s) && s.counter;
const overlaps = (s) => s.overlap > 0;
const hasRing = (s) => s.ringWidth > 0;

// The colours of each avatar. "Mixed" gives the avatars three colours in turn, so they are easy to tell apart.
function palette(s, t) {
  const one = { bg: s.background, fg: s.foreground };
  if (s.colours === 'one') return [one];
  return [one, { bg: mixHex(s.background, t.surface, 0.2), fg: t.text }, { bg: t.muted, fg: t.surface }];
}

const moreColours = (t) => ({ bg: mixHex(t.text, t.background, 0.12), fg: t.text });

export default {
  id: 'avatar-group',
  name: 'Avatar group',
  // The gallery tile, the hover card and the Theme window show a short group: three avatars and the counter.
  thumb: { visible: 3 },
  group: 'Content',
  aliases: ['avatar stack', 'stacked avatars', 'facepile', 'people list'],
  phrases: ['overlapping circles of faces', 'row of profile pictures that overlap', 'little faces with plus three', 'pictures of who is on a project', 'circles of initials in a row', 'team members shown as small photos', 'stack of round photos with a number', 'people who liked this as faces'],
  summary: 'A row of small, overlapping avatars that shows who is in a group, with a "+3" counter for the others.',
  use: 'Use an avatar group to show who takes part in something, for example the people on a project, when there is no space for every name. Give people a way to see the full list.',
  lookalikes: [
    { name: 'Avatar', note: 'An avatar shows one person. An avatar group shows several, overlapped to save space.' },
    { name: 'Badge', note: 'A badge is a small count on something. The "+3" counter of an avatar group counts the people who are not shown.' },
  ],
  controls: [
    { key: 'names', type: 'textarea', label: 'Names (one on each line)', default: NAMES },
    { key: 'groupLabel', type: 'text', label: 'Name of the group', default: 'Project team', help: 'Screen readers read this name before the list of people.' },
    { key: 'visible', type: 'range', label: 'Avatars shown', min: 2, max: 8, step: 1, unit: '', default: 4, help: 'How many avatars show before the others are counted as "+N".' },
    { key: 'counter', type: 'toggle', section: 'Content', label: 'Show "+N" for the others', default: true, showIf: hidesSome, help: 'A circle at the end of the row that says how many people are not shown, for example "+3".' },
    { key: 'size', type: 'range', label: 'Size', min: 24, max: 64, step: 4, unit: 'px', default: 40 },
    { key: 'overlap', type: 'range', label: 'Overlap', min: 0, max: 24, step: 2, unit: 'px', default: 10, help: 'How far each avatar covers its neighbour. Set it to 0 to put them side by side.' },
    {
      key: 'stack', type: 'choice', label: 'On top', default: 'first', showIf: overlaps,
      help: 'Which end of the row shows in front where the avatars overlap.',
      options: [{ value: 'first', label: 'First avatar' }, { value: 'last', label: 'Last avatar' }],
    },
    {
      key: 'shape', type: 'choice', label: 'Shape', default: 'circle',
      options: [{ value: 'circle', label: 'Circle' }, { value: 'rounded', label: 'Rounded square' }, { value: 'square', label: 'Square' }],
    },
    {
      key: 'colours', type: 'choice', label: 'Avatar colours', default: 'mixed',
      help: 'Three in turn gives the avatars three different colours, so it is easier to tell them apart.',
      options: [{ value: 'mixed', label: 'Three in turn' }, { value: 'one', label: 'One colour' }],
    },
    { key: 'background', type: 'colour', label: 'Avatar colour', from: 'accent' },
    { key: 'foreground', type: 'colour', label: 'Initials colour', from: 'onAccent' },
    { key: 'ringWidth', type: 'range', label: 'Cut-out ring width', min: 0, max: 4, step: 1, unit: 'px', default: 2, help: 'A ring in the page colour separates each avatar from the one below it.' },
    { key: 'ringColour', type: 'colour', label: 'Cut-out ring colour', from: 'background', showIf: hasRing },
  ],

  render(s, t) {
    const list = people(s);
    const count = shownCount(s);
    const extra = list.length - count;
    const colours = palette(s, t);
    const items = list.slice(0, count).map((n, i) => {
      const variant = colours.length > 1 ? ` avatar-group__avatar--${(i % colours.length) + 1}` : '';
      return `  <li class="avatar-group__item"><span class="avatar-group__avatar${variant}" role="img" aria-label="${escapeHtml(n)}">${escapeHtml(initials(n))}</span></li>`;
    });
    if (hasMore(s)) {
      items.push(`  <li class="avatar-group__item"><span class="avatar-group__avatar avatar-group__more" role="img" aria-label="and ${extra} more">+${extra}</span></li>`);
    }
    const html = `<ul class="avatar-group" aria-label="${escapeHtml(s.groupLabel || 'Group')}">\n${items.join('\n')}\n</ul>`;

    const total = items.length;
    const more = moreColours(t);
    const css = sheet(
      rule('.avatar-group', ['display: flex;', 'align-items: center;', 'margin: 0;', 'padding: 0;', 'list-style: none;']),
      rule('.avatar-group__item', ['position: relative;', 'display: flex;']),
      overlaps(s) && rule('.avatar-group__item + .avatar-group__item', [`margin-left: -${s.overlap}px;`]),
      // Each avatar sits over the next one, or under it.
      overlaps(s) && Array.from({ length: total }, (_, i) => rule(`.avatar-group__item:nth-child(${i + 1})`, [`z-index: ${s.stack === 'first' ? total - i : i + 1};`])),
      rule('.avatar-group__avatar', [
        'box-sizing: border-box;', 'display: flex;', 'align-items: center;', 'justify-content: center;',
        `width: ${s.size}px;`, `height: ${s.size}px;`, `border-radius: ${SHAPES[s.shape].radius(s.size)};`,
        `background: ${s.background};`, `color: ${s.foreground};`,
        hasRing(s) && `box-shadow: 0 0 0 ${s.ringWidth}px ${s.ringColour};`,
        `font-family: ${fontStack(t)};`, `font-size: ${Math.round(s.size * 0.38)}px;`, 'font-weight: 600;', 'line-height: 1;',
      ]),
      colours.length > 1 && colours.slice(1).map((c, i) => rule(`.avatar-group__avatar--${i + 2}`, [`background: ${c.bg};`, `color: ${c.fg};`])),
      hasMore(s) && rule('.avatar-group__more', [`background: ${more.bg};`, `color: ${more.fg};`]),
      '/* The avatars cannot take focus. They need no :focus-visible style. When the counter opens the full list make it a button with a focus ring. */',
    );
    return { html, css };
  },

  prompt(s, t) {
    const list = people(s);
    const count = shownCount(s);
    const extra = list.length - count;
    const colours = palette(s, t);
    const more = moreColours(t);
    return [
      `Add an avatar group (also called an avatar stack or a facepile) that shows the people in "${s.groupLabel || 'Group'}".`,
      `Use a <ul> with aria-label="${s.groupLabel || 'Group'}", and one <li> for each person. Show the first ${count} of these people: ${list.slice(0, count).map((n) => `"${n}"`).join(', ')}.`,
      `Each avatar is ${SHAPES[s.shape].words} of ${s.size}px by ${s.size}px with the person's initials (the first letter of the first and the last name) in ${Math.round(s.size * 0.38)}px semibold text in ${fontWords(t)}. Give each avatar role="img" and aria-label with the full name, so a screen reader reads the names, not the initials.`,
      colours.length > 1
        ? `Give the avatars three colours in turn, so they are easy to tell apart: ${colours.map((c) => `${c.bg} with ${c.fg} initials`).join(', then ')}.`
        : `Every avatar is ${s.background} with ${s.foreground} initials.`,
      hasMore(s) ? `After them, add a counter avatar "+${extra}" with a ${more.bg} background and ${more.fg} text, with role="img" and aria-label="and ${extra} more". If people can open the full list, make the counter a button with a visible focus ring.` : '',
      hidesSome(s) && !s.counter ? `Do not show the other ${extra} people or a counter.` : '',
      overlaps(s) ? `Overlap the avatars by ${s.overlap}px (a negative left margin on each item after the first), with the ${s.stack === 'first' ? 'first avatar on top and each next one below it' : 'last avatar on top'} (z-index).` : 'Put the avatars side by side, with no overlap.',
      hasRing(s) ? `Give each avatar a ${s.ringWidth}px ring in ${s.ringColour} (box-shadow), the page background colour, so each one looks cut out from the one below.` : '',
      'The avatars do not take focus.',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const more = moreColours(t);
    return [
      ...palette(s, t).map((c, i) => contrastWarning(`The initials on avatar colour ${i + 1}`, c.fg, c.bg)),
      hasMore(s) ? contrastWarning('The counter', more.fg, more.bg) : null,
    ];
  },
};
