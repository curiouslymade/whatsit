import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrast, contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, icon, iconOptions, iconSvg, iconWords } from './icons.js';

// ---------- Shared parts of the Feedback components ----------
// The other Feedback files (toast, banner, tooltip, empty state and others) import these.

// The icons of the Feedback components. Only the keys that do not exist yet are added, so the file
// can load again (for example after a change in the development server).
const NEW_ICONS = {
  fbInfo: { label: 'Information', material: 'info', paths: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>' },
  fbSuccess: { label: 'Tick in a circle', material: 'check_circle', paths: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>' },
  fbWarning: { label: 'Warning triangle', material: 'warning', paths: '<path d="M12 3.5 2.5 20h19L12 3.5Z"/><path d="M12 10v4"/><path d="M12 17h.01"/>' },
  fbError: { label: 'Error', material: 'report', paths: '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8l5-5Z"/><path d="M12 8v5"/><path d="M12 16h.01"/>' },
  fbBell: { label: 'Bell', material: 'notifications', paths: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9Z"/><path d="M10 20a2 2 0 0 0 4 0"/>' },
  fbIdea: { label: 'Light bulb', material: 'lightbulb', paths: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/>' },
  fbHelp: { label: 'Question mark', material: 'help', paths: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7"/><path d="M12 17h.01"/>' },
  fbShield: { label: 'Shield', material: 'verified_user', paths: '<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>' },
  fbClock: { label: 'Clock', material: 'schedule', paths: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' },
  fbMegaphone: { label: 'Megaphone', material: 'campaign', paths: '<path d="M4 9h4l9-5v16l-9-5H4V9Z"/><path d="M8 15v5"/>' },
  fbClose: { label: 'Cross', material: 'close', paths: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>' },
};
defineIcons(Object.fromEntries(Object.entries(NEW_ICONS).filter(([key]) => !icon(key))));

// The ten icons for a message: the four tone icons first, then other common ones.
export const FEEDBACK_ICONS = ['fbInfo', 'fbSuccess', 'fbWarning', 'fbError', 'fbBell', 'fbIdea', 'fbHelp', 'fbShield', 'fbClock', 'fbMegaphone'];

// The tone of a message: what kind of news it is.
export const TONE_OPTIONS = [
  { value: 'info', label: 'Information' },
  { value: 'success', label: 'Success' },
  { value: 'warning', label: 'Warning' },
  { value: 'error', label: 'Error' },
];
export const TONE_ICON = { info: 'fbInfo', success: 'fbSuccess', warning: 'fbWarning', error: 'fbError' };
export const TONE_WORDS = { info: 'information', success: 'success', warning: 'warning', error: 'error' };

// The colour of each tone, from the theme. The theme has no warning colour, so warning is amber:
// darker on a light surface and lighter on a dark surface, just enough to pass 4.5:1 on it.
const AMBER = '#e89a1c';
export function warningColour(surface) {
  const dark = contrast('#ffffff', surface) > contrast('#000000', surface);
  const towards = dark ? '#ffffff' : '#000000';
  for (let k = 0; k <= 1; k += 0.02) {
    const colour = mixHex(towards, AMBER, k);
    if (contrast(colour, surface) >= 4.5) return colour;
  }
  return towards;
}

export function toneColour(tone, t) {
  return {
    info: t.link,
    success: t.success,
    warning: warningColour(t.surface),
    error: t.error,
  }[tone];
}

// A light tint of a tone colour, for a soft background.
export const toneTint = (colour, t) => mixHex(colour, t.surface, 0.12);

// The icon choice of a message: the tone icon, no icon, or one of ten icons.
export function messageIconControl(extra = {}) {
  return {
    key: 'icon', type: 'choice', section: 'Content', label: 'Icon', default: 'auto',
    options: [{ value: 'auto', label: 'Tone icon' }, { value: 'none', label: 'None' }, ...iconOptions(FEEDBACK_ICONS)],
    ...ICON_HELP,
    ...extra,
  };
}

// The icon that a message shows: the tone icon for "auto".
export const messageIcon = (s) => (s.icon === 'auto' ? TONE_ICON[s.tone] : s.icon);

// A colour that keeps the hue of "colour" but is easy to see on "bg". It mixes in "toward" (a
// colour with good contrast on bg) until the contrast is "minimum" or more.
export function readableOn(colour, bg, toward, minimum = 3) {
  for (let i = 10; i >= 0; i -= 1) {
    const mixed = mixHex(colour, toward, i / 10);
    if ((contrast(mixed, bg) ?? 0) >= minimum) return mixed;
  }
  return toward;
}

// Text that only screen readers read.
export const visuallyHidden = [
  'position: absolute;', 'width: 1px;', 'height: 1px;', 'margin: -1px;', 'padding: 0;',
  'overflow: hidden;', 'clip: rect(0 0 0 0);', 'white-space: nowrap;', 'border: 0;',
];

// ---------- The alert ----------

const SIZES = {
  compact: { pad: 12, font: 15, icon: 20, words: '12px padding and 15px text' },
  comfortable: { pad: 16, font: 16, icon: 24, words: '16px padding and 16px text' },
};

const VARIANT_WORDS = {
  soft: 'a soft style: a light tint of the tone colour behind the message',
  outlined: 'an outlined style: a 1px border in the tone colour around the message',
  bar: 'a left bar style: a thick bar in the tone colour along the left edge',
  solid: 'a solid style: the tone colour behind the message',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasIcon = (s) => s.icon !== 'none';
const solid = (s) => s.variant === 'solid';
const roleOf = (s) => (!s.live ? '' : s.tone === 'error' ? 'alert' : 'status');

// The colours of the box.
function colours(s, t) {
  const tone = toneColour(s.tone, t);
  const bg = { soft: toneTint(tone, t), outlined: t.surface, bar: t.surface, solid: tone }[s.variant];
  const ink = solid(s) ? t.surface : t.text;
  return { tone, bg, ink, icon: solid(s) ? ink : tone };
}

export default {
  id: 'alert',
  name: 'Alert',
  // The gallery tile, the hover card and the Theme window show a simple example: no link and no close button.
  thumb: { action: '', dismissible: false },
  group: 'Feedback',
  aliases: ['callout', 'inline notification', 'inline message', 'notice', 'message box'],
  phrases: [
    'coloured box with a warning in the page',
    'yellow warning box',
    'green success message in the page',
    'red error box above the content',
    'box with an icon and important text',
    'message that stays on the page',
    'info box with a coloured edge',
    'highlighted note in the middle of text',
  ],
  summary: 'A coloured box in the page that gives an important message, such as a warning or a confirmation.',
  use: 'Use an alert for a message about this page or the action that someone just did. It stays in the page until the person closes it or leaves. Keep it short, and do not show many alerts at the same time.',
  lookalikes: [
    { name: 'Toast', note: 'A toast floats at the edge of the screen and goes away by itself. An alert stays in the page.' },
    { name: 'Banner', note: 'A banner goes across the full width at the top of a page, about the whole site or service. An alert is about one part of the page.' },
    { name: 'Alert dialog', note: 'An alert dialog stops you and asks you to answer before you continue. An alert only tells you something.' },
    { name: 'Error summary', note: 'An error summary lists each mistake in a form, with a link to each field. An alert gives one message.' },
  ],
  behaviour: 'alert',
  controls: [
    { key: 'title', type: 'text', label: 'Title', default: 'Payments are slow today', help: 'Leave this empty for a message with no title.' },
    { key: 'text', type: 'text', label: 'Message', default: 'Card payments can take up to 2 hours to show in your account.' },
    { key: 'action', type: 'text', label: 'Link text', default: 'See service status', help: 'Leave this empty for no link.' },
    { key: 'tone', type: 'choice', section: 'Content', label: 'Tone', default: 'info', options: TONE_OPTIONS, help: 'The kind of news: information, success, warning or error. It sets the colours and the tone icon.' },
    messageIconControl(),
    {
      key: 'variant', type: 'choice', label: 'Style', default: 'soft',
      options: [{ value: 'soft', label: 'Soft' }, { value: 'outlined', label: 'Outlined' }, { value: 'bar', label: 'Left bar' }, { value: 'solid', label: 'Solid' }],
    },
    {
      key: 'size', type: 'choice', label: 'Spacing', default: 'comfortable',
      options: [{ value: 'compact', label: 'Compact' }, { value: 'comfortable', label: 'Comfortable' }],
    },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius' },
    { key: 'dismissible', type: 'toggle', label: 'Close button', default: true },
    {
      key: 'live', type: 'toggle', label: 'Appears after an action', default: true,
      help: 'On: screen readers read it when it appears. Off: it is part of the page from the start.',
    },
  ],

  render(s, t) {
    const c = colours(s, t);
    const size = SIZES[s.size];
    const role = roleOf(s);
    const html = dedent(`
      <div class="alert alert--${s.tone}"${role ? ` role="${role}"` : ''}>
        ${when(hasIcon(s), iconSvg(messageIcon(s), size.icon, 'alert__icon'))}
        <div class="alert__body">
          ${when(s.title, `<p class="alert__title">${escapeHtml(s.title)}</p>`)}
          <p class="alert__text">${escapeHtml(s.text || 'Message')}</p>
          ${when(s.action, `<a class="alert__action" href="#service-status">${escapeHtml(s.action)}</a>`)}
        </div>
        ${when(s.dismissible, `<button class="alert__close" type="button" aria-label="Dismiss message">${iconSvg('fbClose', 20)}</button>`)}
      </div>
    `);

    const css = sheet(
      rule('.alert', [
        'box-sizing: border-box;', 'display: flex;', 'align-items: flex-start;', 'gap: 12px;',
        'width: 100%;', 'max-width: 560px;', `padding: ${size.pad}px;`,
        s.variant === 'bar' && `padding-left: ${size.pad + 4}px;`,
        `background: ${c.bg};`, `color: ${c.ink};`,
        s.variant === 'outlined' ? `border: 1px solid ${c.tone};` : 'border: 0;',
        s.variant === 'bar' && `border-left: 4px solid ${c.tone};`,
        `border-radius: ${s.radius}px;`,
        `font-family: ${fontStack(t)};`, `font-size: ${size.font}px;`, 'line-height: 1.5;',
      ]),
      rule('.alert[hidden]', ['display: none;']),
      hasIcon(s) && rule('.alert__icon', ['flex: none;', `color: ${c.icon};`, `margin-top: ${size.icon === 24 ? 0 : 2}px;`]),
      rule('.alert__body', ['flex: 1;', 'min-width: 0;']),
      s.title && rule('.alert__title', ['margin: 0 0 4px;', 'font-weight: 700;']),
      rule('.alert__text', ['margin: 0;']),
      s.action && [
        rule('.alert__action', ['display: inline-block;', 'margin-top: 8px;', `color: ${c.ink};`, 'font-weight: 600;', 'text-decoration: underline;', 'text-underline-offset: 3px;']),
        rule('.alert__action:hover', ['text-decoration-thickness: 2px;']),
      ],
      s.dismissible && [
        rule('.alert__close', [
          'flex: none;', 'display: inline-flex;', 'align-items: center;', 'justify-content: center;',
          'width: 32px;', 'height: 32px;', 'margin: -4px -4px 0 0;', 'padding: 0;', 'border: 0;',
          `border-radius: ${Math.min(s.radius, 16)}px;`, 'background: transparent;', `color: ${c.ink};`, 'cursor: pointer;',
        ]),
        rule('.alert__close:hover', [`background: ${mixHex(c.ink, c.bg, 0.12)};`]),
      ],
      rule('.alert__action:focus-visible,\n.alert__close:focus-visible', [`outline: 2px solid ${solid(s) ? c.ink : t.focus};`, 'outline-offset: 2px;']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const c = colours(s, t);
    const size = SIZES[s.size];
    const role = roleOf(s);
    return [
      `Add an alert (also called a callout or an inline notification): ${s.tone === 'info' || s.tone === 'error' ? 'an' : 'a'} ${TONE_WORDS[s.tone]} message box inside the page.`,
      s.title ? `It has the bold title "${s.title}", then the message "${s.text || 'Message'}".` : `It has the message "${s.text || 'Message'}" and no title.`,
      s.action ? `Below the message, add an underlined link "${s.action}" in ${c.ink}, to a page with more detail.` : '',
      `Use ${VARIANT_WORDS[s.variant]}.`,
      {
        soft: `Background ${c.bg} (a light tint of ${c.tone}), text ${c.ink}.`,
        outlined: `Background ${c.bg}, a 1px ${c.tone} border, text ${c.ink}.`,
        bar: `Background ${c.bg}, a 4px ${c.tone} bar on the left edge, text ${c.ink}.`,
        solid: `Background ${c.tone}, text ${c.ink}.`,
      }[s.variant],
      `Corner radius ${s.radius}px, ${size.words} in ${fontWords(t)}, full width up to 560px.`,
      hasIcon(s) ? `Put a ${size.icon}px ${iconWords(messageIcon(s))} in ${c.icon} at the start, and hide it from screen readers with aria-hidden="true". Do not use the colour or the icon as the only sign of the tone: the words must say it too.` : '',
      s.dismissible ? `Add a 32px close button with a cross icon in ${c.ink} at the top right. Give it aria-label="Dismiss message". When it is pressed, hide the alert and move focus to a sensible place, for example the next heading.` : '',
      role === 'alert'
        ? 'It appears after an action and reports an error, so give it role="alert". Screen readers read it at once, and stop what they were reading. Put it in the page only when the error happens.'
        : role === 'status'
          ? 'It appears after an action, so give it role="status" (a polite live region). Screen readers read it when they finish what they are reading. The element with the role must be in the page before the message is put into it. Use role="alert" only for an error that appears after an action, because it interrupts.'
          : 'It is part of the page from the start, so do not give it a live region role: screen readers read it with the rest of the page.',
      `Focus state: a 2px ${solid(s) ? c.ink : t.focus} focus ring on the link and the close button.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const c = colours(s, t);
    return [
      contrastWarning('The message', c.ink, c.bg),
      hasIcon(s) ? contrastWarning('The icon', c.icon, c.bg, 3) : null,
      s.variant === 'outlined' || s.variant === 'bar' ? contrastWarning('The coloured edge', c.tone, t.background, 3) : null,
    ];
  },
};
