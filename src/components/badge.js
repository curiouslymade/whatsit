import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrast, contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, iconOptions, iconSvg, iconWords } from './icons.js';

// Icons of things that often carry a badge. Drawn on a 24 by 24 grid.
defineIcons({
  conABell: { label: 'Bell', material: 'notifications', paths: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4l2-2Z"/><path d="M10 21h4"/>' },
  conAChat: { label: 'Chat', material: 'chat_bubble', paths: '<path d="M4 5h16v11H9l-5 4V5Z"/>' },
  conACart: { label: 'Basket', material: 'shopping_cart', paths: '<path d="M3 4h2l2.5 11h10L20 7H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>' },
  conAInbox: { label: 'Inbox', material: 'inbox', paths: '<path d="M4 13 6.5 5h11L20 13v6H4v-6Z"/><path d="M4 13h4.5l1 2h5l1-2H20"/>' },
  conAFolder: { label: 'Folder', material: 'folder', paths: '<path d="M3 6h6l2 2h10v11H3V6Z"/>' },
});

const BADGE_ICONS = ['conABell', 'mail', 'conAChat', 'conAInbox', 'conACart', 'user', 'heart', 'star', 'calendar', 'conAFolder'];

const SIZES = {
  small: { height: 16, font: 11, pad: 4, dot: 8, words: 'small' },
  medium: { height: 20, font: 12, pad: 6, dot: 10, words: 'medium' },
  large: { height: 24, font: 14, pad: 8, dot: 12, words: 'large' },
};

const SHAPES = {
  pill: { radius: () => 999, words: 'a pill shape (fully round ends)' },
  rounded: { radius: () => 4, words: 'slightly rounded corners (4px)' },
  square: { radius: () => 0, words: 'square corners' },
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const isNumber = (s) => s.kind === 'number';
const isDot = (s) => s.kind === 'dot';
const isWord = (s) => s.kind === 'word';
const onCorner = (s) => s.position === 'corner';

// The text on the badge: a number such as "99+" when the count is more than the maximum, or a word.
function shown(s) {
  if (isNumber(s)) return s.count > Number(s.max) ? `${s.max}+` : String(s.count);
  if (isWord(s)) return s.word || 'New';
  return '';
}

// What a screen reader hears after the name, for example ", 3 unread messages".
function spoken(s) {
  const words = s.srText || 'new items';
  if (isNumber(s)) return `${s.count} ${words}`;
  if (isDot(s)) return words;
  return '';
}

// The text colour on the badge: the page background or the text colour, whichever is easier to read.
function ink(s, t) {
  return contrast(t.background, s.colour) >= contrast(t.text, s.colour) ? t.background : t.text;
}

export default {
  id: 'badge',
  name: 'Badge',
  // The gallery tile, the hover card and the Theme window show the simplest badge: a small number on an icon.
  thumb: { kind: 'number', position: 'corner' },
  group: 'Content',
  aliases: ['notification badge', 'counter', 'count', 'indicator', 'notification dot'],
  phrases: ['red dot on an icon', 'small number on the bell icon', 'unread count in a circle', 'number of new messages', 'little bubble with a number', 'dot on the corner of a picture', 'number on top of the cart icon', 'new label next to a menu item'],
  summary: 'A small number, dot or word on or next to something, to show a count or a status, such as "3" new messages.',
  use: 'Use a badge to show that something new is waiting, or how many. Keep it short. For a label that names a category or a status, use a tag.',
  lookalikes: [
    { name: 'Tag', note: 'A tag is a label on its own, for example "Draft". A badge is attached to something else, for example a number on an inbox icon.' },
    { name: 'Statistic', note: 'A statistic is a large, important number with a label. A badge is a small count beside something.' },
  ],
  controls: [
    {
      key: 'kind', type: 'choice', section: 'Content', label: 'The badge shows', default: 'number',
      options: [{ value: 'number', label: 'A number' }, { value: 'dot', label: 'A dot' }, { value: 'word', label: 'A word' }],
    },
    { key: 'count', type: 'range', section: 'Content', label: 'Number', min: 1, max: 1000, step: 1, unit: '', default: 3, showIf: isNumber },
    {
      key: 'max', type: 'choice', section: 'Content', label: 'Largest number shown', default: '99', showIf: isNumber,
      help: 'A larger number shows as "99+", so the badge stays small.',
      options: [{ value: '9', label: '9+' }, { value: '99', label: '99+' }, { value: '999', label: '999+' }],
    },
    { key: 'word', type: 'text', label: 'Word', default: 'New', showIf: isWord },
    { key: 'name', type: 'text', label: 'Name of the thing it is on', default: 'Inbox', help: 'The label of the button that the badge sits on, for example Inbox. With an icon, only screen readers hear it.' },
    {
      key: 'srText', type: 'text', label: 'Words for screen readers', default: 'unread messages', showIf: (s) => !isWord(s),
      help: 'Screen readers do not see the badge, so say what it means. With a number they hear, for example, "3 unread messages".',
    },
    {
      key: 'position', type: 'choice', label: 'Position', default: 'corner',
      options: [{ value: 'corner', label: 'On the corner of an icon' }, { value: 'inline', label: 'After the text' }],
    },
    { key: 'icon', type: 'choice', section: 'Content', label: 'Icon', default: 'conABell', options: iconOptions(BADGE_ICONS), showIf: onCorner, ...ICON_HELP },
    {
      key: 'shape', type: 'choice', label: 'Shape', default: 'pill', showIf: (s) => !isDot(s),
      options: [{ value: 'pill', label: 'Pill' }, { value: 'rounded', label: 'Rounded' }, { value: 'square', label: 'Square' }],
    },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'colour', type: 'colour', label: 'Badge colour', from: 'error', help: 'The text colour on the badge changes to stay easy to read.' },
    { key: 'ring', type: 'toggle', section: 'Style', label: 'Ring in the page colour', default: true, showIf: onCorner, help: 'A thin ring cuts the badge out from the icon below it.' },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const name = escapeHtml(s.name || 'Inbox');
    const text = escapeHtml(shown(s));
    const sr = spoken(s);
    // A number or a dot is hidden from screen readers, and the hidden text says what it means.
    const badge = isWord(s)
      ? `<span class="badge">${text}</span>`
      : `<span class="badge${isDot(s) ? ' badge--dot' : ''}" aria-hidden="true">${text}</span><span class="badge__sr">, ${escapeHtml(sr)}</span>`;
    const html = onCorner(s)
      ? `<button class="badge-target badge-target--icon" type="button">${iconSvg(s.icon, 24, 'badge-target__icon')}<span class="badge__sr">${name}</span>${badge}</button>`
      : `<button class="badge-target" type="button">${name}${badge}</button>`;

    const radius = isDot(s) ? '50%' : `${SHAPES[s.shape].radius()}px`;
    const css = sheet(
      rule('.badge-target', [
        'position: relative;', 'display: inline-flex;', 'align-items: center;', 'justify-content: center;',
        onCorner(s) ? 'width: 44px;' : 'gap: 8px;', 'min-height: 44px;', onCorner(s) ? 'padding: 0;' : 'padding: 0 14px;',
        onCorner(s) ? 'border: 0;' : `border: 1px solid ${t.border};`, `border-radius: ${t.radius}px;`,
        'background: transparent;', `color: ${t.text};`,
        `font-family: ${fontStack(t)};`, 'font-size: 15px;', 'font-weight: 600;', 'cursor: pointer;',
      ]),
      rule('.badge-target:hover', [`background: ${mixHex(t.text, t.background, 0.08)};`]),
      rule('.badge-target:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      rule('.badge', [
        'box-sizing: border-box;', 'display: inline-flex;', 'align-items: center;', 'justify-content: center;',
        isDot(s) ? `width: ${size.dot}px;` : `min-width: ${size.height}px;`,
        `height: ${isDot(s) ? size.dot : size.height}px;`,
        !isDot(s) && `padding: 0 ${size.pad}px;`,
        `border-radius: ${radius};`,
        `background: ${s.colour};`,
        !isDot(s) && `color: ${ink(s, t)};`,
        !isDot(s) && `font-size: ${size.font}px;`, !isDot(s) && 'font-weight: 700;', !isDot(s) && 'line-height: 1;',
        isNumber(s) && 'font-variant-numeric: tabular-nums;',
        onCorner(s) && 'position: absolute;',
        onCorner(s) && `top: ${isDot(s) ? 9 : 6 - size.height / 4}px;`,
        onCorner(s) && `left: calc(50% + ${isDot(s) ? 4 : 2}px);`,
        onCorner(s) && s.ring && `box-shadow: 0 0 0 2px ${t.background};`,
      ]),
      // Hidden on the screen, but read by screen readers.
      rule('.badge__sr', [
        'position: absolute;', 'width: 1px;', 'height: 1px;', 'margin: -1px;', 'padding: 0;', 'overflow: hidden;',
        'clip-path: inset(50%);', 'white-space: nowrap;', 'border: 0;',
      ]),
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const name = s.name || 'Inbox';
    const what = {
      number: `the number ${shown(s)}${s.count > Number(s.max) ? ` (the real count is ${s.count}, but show "${s.max}+" for any number above ${s.max}, so the badge stays small)` : ''}`,
      dot: 'a small dot with no text, to show that something new is waiting',
      word: `the word "${shown(s)}"`,
    }[s.kind];
    return [
      `Add a badge (also called a notification badge or a counter) that shows ${what}.`,
      onCorner(s)
        ? `Put it on the top-right corner of a 24px ${iconWords(s.icon)}, in an icon button (<button type="button">, 44px by 44px, no border, transparent background, icon in ${t.text}, a light tint on hover). Give the button position: relative and the badge position: absolute. Put the name "${name}" in visually hidden text inside the button, so screen readers can name it.`
        : `Put it after the text "${name}", 8px from it, inside a <button type="button"> that is 44px tall with a 1px ${t.border} border, ${t.radius}px corner radius, 15px semibold text in ${fontWords(t)}, in ${t.text}, and a light tint on hover.`,
      isDot(s)
        ? `The dot is ${size.dot}px round, in ${s.colour}.`
        : `The badge is ${size.height}px tall and at least ${size.height}px wide, with ${size.pad}px padding at the sides, ${SHAPES[s.shape].words}, a ${s.colour} background and ${size.font}px bold text in ${ink(s, t)}.`,
      onCorner(s) && s.ring ? `Give it a 2px ring in the page background colour ${t.background} (box-shadow), so it looks cut out from the icon.` : '',
      isWord(s)
        ? `Screen readers read the word, so the button is announced as "${name} ${shown(s)}".`
        : `Hide the badge from screen readers with aria-hidden="true", and put visually hidden text after it: ", ${spoken(s)}". A screen reader then announces "${name}, ${spoken(s)}".${isNumber(s) ? ' Use the real count in this text, not the shortened one.' : ''} When the ${isNumber(s) ? 'count' : 'status'} changes while the page is open, also announce the change in a polite live region (aria-live="polite").`,
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the button.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      isDot(s) ? null : contrastWarning('The text on the badge', ink(s, t), s.colour),
      contrastWarning('The badge against the page', s.colour, t.background, 3),
      onCorner(s) ? contrastWarning('The icon', t.text, t.background, 3) : null,
    ];
  },
};
