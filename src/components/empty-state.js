import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, icon, iconOptions, iconSvg, iconWords } from './icons.js';
import './alert.js'; // adds the Feedback icons, for example fbBell

// Icons for things that a page can have none of. Only new keys are added, so the file can load
// again (for example after a change in the development server).
const NEW_ICONS = {
  fbInbox: { label: 'Inbox', material: 'inbox', paths: '<path d="M3 13h5l1.5 3h5l1.5-3h5"/><path d="M5.5 5h13L21 13v6H3v-6l2.5-8Z"/>' },
  fbFolder: { label: 'Folder', material: 'folder', paths: '<path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6Z"/>' },
  fbChat: { label: 'Speech bubble', material: 'chat_bubble', paths: '<path d="M4 5h16v11H9l-5 4V5Z"/>' },
  fbCart: { label: 'Basket', material: 'shopping_cart', paths: '<path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>' },
  fbFile: { label: 'Document', material: 'description', paths: '<path d="M6 3h8l4 4v14H6V3Z"/><path d="M14 3v4h4"/><path d="M9 12h6"/><path d="M9 16h6"/>' },
  fbImage: { label: 'Picture', material: 'image', paths: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9.5" r="1.5"/><path d="m21 16-5-5-9 9"/>' },
};
defineIcons(Object.fromEntries(Object.entries(NEW_ICONS).filter(([key]) => !icon(key))));

const EMPTY_ICONS = ['fbInbox', 'fbFolder', 'fbChat', 'fbCart', 'fbFile', 'fbImage', 'fbBell', 'search', 'heart', 'calendar'];

const SIZES = {
  small: { icon: 24, circle: 48, picture: [96, 72], title: 18, text: 15, gap: 8, words: 'small' },
  medium: { icon: 32, circle: 64, picture: [120, 90], title: 22, text: 16, gap: 12, words: 'medium' },
  large: { icon: 40, circle: 80, picture: [160, 120], title: 26, text: 17, gap: 16, words: 'large' },
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasVisual = (s) => s.visual !== 'none';
const hasIcon = (s) => s.visual === 'icon';
const hasCircle = (s) => hasIcon(s) && s.circle;
const hasPicture = (s) => s.visual === 'picture';
const hasPrimary = (s) => Boolean(s.primary);
const hasCorners = (s) => hasPrimary(s) || hasPicture(s) || s.boxed;

// The light tint behind the icon and in the picture.
const tintOf = (s, t) => mixHex(s.visualColour, t.background, 0.12);

export default {
  id: 'empty-state',
  name: 'Empty state',
  // The gallery tile, the hover card and the Theme window show a simple example: no second action.
  thumb: { secondary: '', size: 'small' },
  group: 'Feedback',
  aliases: ['blank state', 'zero state', 'no results', 'empty page', 'first-use state'],
  phrases: [
    'page with nothing in it yet',
    'message when a list is empty',
    'nothing to show here message',
    'no items yet with an add button',
    'what you see before you add anything',
    'picture and text when there are no results',
    'empty inbox message',
    'blank screen with a helpful next step',
  ],
  summary: 'What a page or a list shows when it has nothing in it yet, with a short reason and a next step.',
  use: 'Use an empty state in place of an empty list or table, for example "No messages yet". Say why it is empty and what to do next. For a search with no results, suggest a different search.',
  lookalikes: [
    { name: 'Skeleton loader', note: 'A skeleton loader shows that content is loading. An empty state shows that there is no content.' },
    { name: 'Alert', note: 'An alert gives a message about something that happened. An empty state fills the place of missing content.' },
    { name: 'Card', note: 'A card holds content about one thing. An empty state shows in the place of the cards when there are none.' },
  ],
  controls: [
    { key: 'title', type: 'text', label: 'Title', default: 'No messages yet' },
    { key: 'text', type: 'text', label: 'Text', default: 'When someone sends you a message, you can read it here.', help: 'Leave this empty for no text.' },
    { key: 'primary', type: 'text', label: 'Main button', default: 'Write a message', help: 'Leave this empty for no button.' },
    { key: 'secondary', type: 'text', label: 'Second link', default: 'How messages work', help: 'Leave this empty for no link.' },
    {
      key: 'visual', type: 'choice', section: 'Content', label: 'Picture', default: 'icon',
      options: [{ value: 'icon', label: 'Icon' }, { value: 'picture', label: 'Placeholder picture' }, { value: 'none', label: 'None' }],
      help: 'The placeholder picture shows where your own drawing or photo goes.',
    },
    { key: 'icon', type: 'choice', section: 'Content', label: 'Icon', default: 'fbInbox', options: iconOptions(EMPTY_ICONS), showIf: hasIcon, ...ICON_HELP },
    { key: 'circle', type: 'toggle', section: 'Style', label: 'Circle behind the icon', default: true, showIf: hasIcon },
    {
      key: 'align', type: 'choice', label: 'Alignment', default: 'centre',
      options: [{ value: 'centre', label: 'Centre' }, { value: 'start', label: 'Left' }],
    },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'visualColour', type: 'colour', label: 'Picture colour', from: 'link', showIf: hasVisual },
    { key: 'buttonColour', type: 'colour', label: 'Button colour', from: 'accent', showIf: hasPrimary },
    { key: 'buttonText', type: 'colour', label: 'Button text colour', from: 'onAccent', showIf: hasPrimary },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: hasCorners },
    { key: 'boxed', type: 'toggle', section: 'Style', label: 'Dashed box around it', default: false },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const [pw, ph] = size.picture;
    const visual = {
      icon: hasCircle(s)
        ? `<span class="empty-state__icon">${iconSvg(s.icon, size.icon)}</span>`
        : iconSvg(s.icon, size.icon, 'empty-state__icon'),
      picture: [
        `<svg class="empty-state__picture" aria-hidden="true" width="${pw}" height="${ph}" viewBox="0 0 120 90">`,
        '  <rect class="empty-state__sky" width="120" height="90"/>',
        '  <circle class="empty-state__sun" cx="86" cy="28" r="10"/>',
        '  <path class="empty-state__hills" d="M0 90V70l34-30 28 26 16-12 42 32v4Z"/>',
        '</svg>',
      ].join('\n'),
      none: '',
    }[s.visual];
    const html = dedent(`
      <div class="empty-state">
        ${when(hasVisual(s), visual.replace(/\n/g, '\n        '))}
        <h2 class="empty-state__title">${escapeHtml(s.title || 'Nothing here yet')}</h2>
        ${when(s.text, `<p class="empty-state__text">${escapeHtml(s.text)}</p>`)}
        ${when(s.primary || s.secondary, '<div class="empty-state__actions">')}
        ${when(s.primary, `  <button class="empty-state__button" type="button">${escapeHtml(s.primary)}</button>`)}
        ${when(s.secondary, `  <a class="empty-state__link" href="#help-messages">${escapeHtml(s.secondary)}</a>`)}
        ${when(s.primary || s.secondary, '</div>')}
      </div>
    `);

    const centre = s.align === 'centre';
    const css = sheet(
      rule('.empty-state', [
        'box-sizing: border-box;', 'display: flex;', 'flex-direction: column;', `align-items: ${centre ? 'center' : 'flex-start'};`,
        `gap: ${size.gap}px;`, 'width: 100%;', 'max-width: 420px;', centre && 'text-align: center;',
        s.boxed && 'padding: 32px 24px;', s.boxed && `border: 2px dashed ${t.border};`, s.boxed && `border-radius: ${s.radius}px;`,
        `font-family: ${fontStack(t)};`, `color: ${t.text};`,
      ]),
      hasIcon(s) && rule('.empty-state__icon', [
        'flex: none;', `color: ${s.visualColour};`, 'margin-bottom: 4px;',
        hasCircle(s) && 'display: inline-flex;', hasCircle(s) && 'align-items: center;', hasCircle(s) && 'justify-content: center;',
        hasCircle(s) && `width: ${size.circle}px;`, hasCircle(s) && `height: ${size.circle}px;`,
        hasCircle(s) && 'border-radius: 50%;', hasCircle(s) && `background: ${tintOf(s, t)};`,
      ]),
      hasPicture(s) && [
        rule('.empty-state__picture', ['flex: none;', `border-radius: ${s.radius}px;`, 'margin-bottom: 4px;']),
        rule('.empty-state__sky', [`fill: ${tintOf(s, t)};`]),
        rule('.empty-state__sun', [`fill: ${mixHex(s.visualColour, t.background, 0.4)};`]),
        rule('.empty-state__hills', [`fill: ${mixHex(s.visualColour, t.background, 0.65)};`]),
      ],
      rule('.empty-state__title', ['margin: 0;', `font-size: ${size.title}px;`, 'font-weight: 700;', 'line-height: 1.25;']),
      s.text && rule('.empty-state__text', ['margin: 0;', 'max-width: 36ch;', `font-size: ${size.text}px;`, 'line-height: 1.5;', `color: ${t.muted};`]),
      (s.primary || s.secondary) && rule('.empty-state__actions', [
        'display: flex;', 'flex-wrap: wrap;', 'align-items: center;', centre && 'justify-content: center;', 'gap: 8px 20px;', 'margin-top: 8px;',
      ]),
      s.primary && [
        rule('.empty-state__button', [
          'min-height: 44px;', 'padding: 0 20px;', 'border: 0;', `border-radius: ${s.radius}px;`,
          `background: ${s.buttonColour};`, `color: ${s.buttonText};`, 'font: inherit;', 'font-size: 16px;', 'font-weight: 600;', 'cursor: pointer;',
        ]),
        rule('.empty-state__button:hover', [`background: ${mixHex(s.buttonColour, '#000000', 0.85)};`]),
      ],
      s.secondary && [
        rule('.empty-state__link', [`color: ${t.link};`, 'font-size: 16px;', 'font-weight: 600;', 'text-decoration: underline;', 'text-underline-offset: 3px;']),
        rule('.empty-state__link:hover', ['text-decoration-thickness: 2px;']),
      ],
      rule('.empty-state__button:focus-visible,\n.empty-state__link:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const [pw, ph] = size.picture;
    return [
      `Add an empty state (also called a blank state or zero state): what a list shows when it has nothing in it yet. ${s.align === 'centre' ? 'Centre everything' : 'Align everything to the left'}, up to 420px wide, in ${fontWords(t)}.`,
      {
        icon: hasCircle(s)
          ? `At the top, show a ${size.icon}px ${iconWords(s.icon)} in ${s.visualColour}, in the middle of a ${size.circle}px circle filled with ${tintOf(s, t)}.`
          : `At the top, show a ${size.icon}px ${iconWords(s.icon)} in ${s.visualColour}.`,
        picture: `At the top, show a ${pw}px by ${ph}px placeholder picture with a ${s.radius}px corner radius: a simple drawing of hills and a sun in tints of ${s.visualColour}. Replace it with your own drawing later.`,
        none: '',
      }[s.visual],
      hasVisual(s) ? 'Hide the picture from screen readers with aria-hidden="true", because it is decoration.' : '',
      `Then a heading "${s.title || 'Nothing here yet'}" in ${size.title}px bold ${t.text}. Use the next heading level of the page (for example <h2>).`,
      s.text ? `Below it, the text "${s.text}" in ${size.text}px ${t.muted}, up to 36 characters wide.` : '',
      s.primary ? `Then a primary button "${s.primary}": a <button>, 44px tall, ${s.buttonColour} background, ${s.buttonText} text, 16px semibold, ${s.radius}px corner radius, about 15% darker on hover.` : '',
      s.secondary ? `${s.primary ? 'Next to it' : 'Then'}, a link "${s.secondary}" in ${t.link}, underlined, to a help page.` : '',
      s.boxed ? `Put it all in a box with a 2px dashed ${t.border} border, a ${s.radius}px corner radius and 32px by 24px padding.` : '',
      `Focus state: a 2px ${t.focus} focus ring on the button and the link.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The title', t.text, t.background),
      s.text ? contrastWarning('The text', t.muted, t.background) : null,
      hasIcon(s) ? contrastWarning('The icon', s.visualColour, hasCircle(s) ? tintOf(s, t) : t.background, 3) : null,
      s.primary ? contrastWarning('The button text', s.buttonText, s.buttonColour) : null,
      s.secondary ? contrastWarning('The link', t.link, t.background) : null,
    ];
  },
};
