import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { iconSvg, iconWords } from './icons.js';
import { TONE_OPTIONS, TONE_WORDS, messageIcon, messageIconControl, toneColour, toneTint } from './alert.js';

const SIZES = {
  compact: { pad: 8, font: 15, words: '8px padding above and below, and 15px text' },
  comfortable: { pad: 14, font: 16, words: '14px padding above and below, and 16px text' },
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasIcon = (s) => s.icon !== 'none';
const ownColours = (s) => s.variant === 'custom';
// The tone sets the colours, and the icon when the icon is "Tone icon".
const toneMatters = (s) => !ownColours(s) || s.icon === 'auto';

function colours(s, t) {
  const tone = toneColour(s.tone, t);
  if (ownColours(s)) return { tone, bg: s.background, ink: s.textColour, icon: s.textColour };
  if (s.variant === 'solid') return { tone, bg: tone, ink: t.surface, icon: t.surface };
  return { tone, bg: toneTint(tone, t), ink: t.text, icon: tone };
}

export default {
  id: 'banner',
  name: 'Banner',
  // The gallery tile, the hover card and the Theme window show a simple example: no close button.
  thumb: { dismissible: false },
  group: 'Feedback',
  aliases: ['site-wide banner', 'announcement bar', 'notification bar', 'system banner', 'global alert'],
  phrases: [
    'strip across the top of the website',
    'bar at the top with a message',
    'full width message above the header',
    'cookie or maintenance notice at the top',
    'coloured stripe at the top of every page',
    'news bar across the whole site',
    'warning bar at the top of the screen',
    'top bar you can close',
  ],
  summary: 'A message in a strip across the full width of the top of a page, about the whole site or service.',
  use: 'Use a banner for news that matters on every page, for example planned work on the service or a change to opening hours. Show only one banner at a time. For a message about one part of a page, use an alert.',
  lookalikes: [
    { name: 'Alert', note: 'An alert is a box inside the page, about one part of it. A banner goes across the top of the whole page.' },
    { name: 'Toast', note: 'A toast floats over the page for a few seconds after an action. A banner stays at the top until someone closes it.' },
    { name: 'Navigation bar', note: 'A navigation bar holds the main links of a site. A banner gives a message.' },
  ],
  behaviour: 'banner',
  controls: [
    { key: 'text', type: 'text', label: 'Message', default: 'We are updating our service on Sunday from 8am to 10am.' },
    { key: 'link', type: 'text', label: 'Link text', default: 'Find out more', help: 'Leave this empty for no link.' },
    messageIconControl(),
    { key: 'tone', type: 'choice', section: 'Content', label: 'Tone', default: 'warning', options: TONE_OPTIONS, showIf: toneMatters, help: 'The kind of news: information, success, warning or error. It sets the colours and the tone icon.' },
    {
      key: 'variant', type: 'choice', label: 'Colours', default: 'soft',
      options: [{ value: 'soft', label: 'Soft' }, { value: 'solid', label: 'Solid' }, { value: 'custom', label: 'My colours' }],
    },
    { key: 'background', type: 'colour', label: 'Background colour', from: 'accent', showIf: ownColours },
    { key: 'textColour', type: 'colour', label: 'Text colour', from: 'onAccent', showIf: ownColours },
    {
      key: 'align', type: 'choice', label: 'Alignment', default: 'centre',
      options: [{ value: 'start', label: 'Left' }, { value: 'centre', label: 'Centre' }],
    },
    {
      key: 'size', type: 'choice', label: 'Height', default: 'comfortable',
      options: [{ value: 'compact', label: 'Compact' }, { value: 'comfortable', label: 'Comfortable' }],
    },
    { key: 'dismissible', type: 'toggle', label: 'Close button', default: true },
    {
      key: 'sticky', type: 'toggle', label: 'Stays at the top when you scroll', default: false,
      help: 'A sticky banner covers part of the page. Use it only for urgent news.',
    },
  ],

  render(s, t) {
    const c = colours(s, t);
    const size = SIZES[s.size];
    const html = dedent(`
      <section class="banner" aria-label="Announcement">
        <div class="banner__inner">
          <div class="banner__message">
            ${when(hasIcon(s), iconSvg(messageIcon(s), 20, 'banner__icon'))}
            <p class="banner__text">${escapeHtml(s.text || 'Message')}${s.link ? ` <a class="banner__link" href="#service-update">${escapeHtml(s.link)}</a>` : ''}</p>
          </div>
          ${when(s.dismissible, `<button class="banner__close" type="button" aria-label="Dismiss announcement">${iconSvg('fbClose', 20)}</button>`)}
        </div>
      </section>
    `);

    const centre = s.align === 'centre';
    const css = sheet(
      rule('.banner', [
        'box-sizing: border-box;', 'width: 100%;', `padding: ${size.pad}px 16px;`,
        `background: ${c.bg};`, `color: ${c.ink};`,
        s.variant === 'soft' && `border-bottom: 1px solid ${c.tone};`,
        `font-family: ${fontStack(t)};`, `font-size: ${size.font}px;`, 'line-height: 1.5;',
        s.sticky && 'position: sticky;', s.sticky && 'top: 0;', s.sticky && 'z-index: 100;',
      ]),
      rule('.banner[hidden]', ['display: none;']),
      rule('.banner__inner', ['display: flex;', 'align-items: center;', 'gap: 12px;', 'max-width: 1100px;', 'margin: 0 auto;']),
      rule('.banner__message', [
        'flex: 1;', 'display: flex;', 'align-items: center;', 'gap: 12px;',
        centre && 'justify-content: center;', centre && 'text-align: center;',
      ]),
      hasIcon(s) && rule('.banner__icon', ['flex: none;', `color: ${c.icon};`]),
      rule('.banner__text', ['margin: 0;']),
      s.link && [
        rule('.banner__link', [`color: ${c.ink};`, 'font-weight: 700;', 'text-decoration: underline;', 'text-underline-offset: 3px;', 'white-space: nowrap;']),
        rule('.banner__link:hover', ['text-decoration-thickness: 2px;']),
      ],
      s.dismissible && [
        rule('.banner__close', [
          'flex: none;', 'display: inline-flex;', 'align-items: center;', 'justify-content: center;',
          'width: 36px;', 'height: 36px;', 'padding: 0;', 'border: 0;', 'border-radius: 50%;',
          'background: transparent;', `color: ${c.ink};`, 'cursor: pointer;',
        ]),
        rule('.banner__close:hover', [`background: ${mixHex(c.ink, c.bg, 0.12)};`]),
      ],
      // With a close button, an empty space of the same width on the left keeps the message in the centre.
      centre && s.dismissible && rule('.banner__inner::before', ['content: "";', 'flex: none;', 'width: 36px;']),
      rule('.banner__link:focus-visible,\n.banner__close:focus-visible', [`outline: 2px solid ${s.variant === 'soft' ? t.focus : c.ink};`, 'outline-offset: 2px;']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const c = colours(s, t);
    const size = SIZES[s.size];
    return [
      `Add a banner (also called a site-wide announcement bar) across the full width of the top of the page, above the header. It says "${s.text || 'Message'}"${s.link ? `, followed by a bold underlined link "${s.link}" to a page with the details` : ''}.`,
      'Use a <section> element with aria-label="Announcement", so screen reader users can find it in the list of page regions. It is part of the page when it loads, so it does not need a live region.',
      {
        soft: `Give it a ${c.bg} background (a light tint of the ${TONE_WORDS[s.tone]} colour ${c.tone}), a 1px ${c.tone} line along the bottom, and ${c.ink} text.`,
        solid: `Give it a ${c.bg} background (the ${TONE_WORDS[s.tone]} colour) and ${c.ink} text.`,
        custom: `Give it a ${c.bg} background and ${c.ink} text.`,
      }[s.variant],
      `Use ${size.words} in ${fontWords(t)}. Keep the content in a row up to 1100px wide, ${s.align === 'centre' ? 'in the centre' : 'aligned to the left'}.`,
      hasIcon(s) ? `Put a 20px ${iconWords(messageIcon(s))} in ${c.icon} before the text, hidden from screen readers with aria-hidden="true".` : '',
      s.dismissible ? `Add a round 36px close button with a cross icon in ${c.ink} at the right end, with aria-label="Dismiss announcement". When it is pressed, hide the banner, and remember the choice (for example in localStorage), so the banner does not come back on the next page.` : '',
      s.sticky ? 'Make it sticky (position: sticky; top: 0), so it stays at the top of the screen when the page scrolls.' : 'It scrolls away with the page.',
      `Focus state: a 2px ${s.variant === 'soft' ? t.focus : c.ink} focus ring on the link and the close button.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const c = colours(s, t);
    return [
      contrastWarning('The message', c.ink, c.bg),
      hasIcon(s) ? contrastWarning('The icon', c.icon, c.bg, 3) : null,
    ];
  },
};
