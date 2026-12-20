import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { iconSvg } from './icons.js';

const SHADOWS = {
  none: { css: '', words: '' },
  small: { css: '0 1px 3px rgb(0 0 0 / 0.12), 0 1px 2px rgb(0 0 0 / 0.08)', words: 'a small, soft drop shadow (0 1px 3px at 12% black)' },
  large: { css: '0 10px 24px rgb(0 0 0 / 0.14), 0 2px 6px rgb(0 0 0 / 0.08)', words: 'a large, soft drop shadow (0 10px 24px at 14% black), so the card seems to float' },
};

// The link of the example. It points at this page, so a click in the preview stays here.
const HREF = '#card';

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasPicture = (s) => s.picture;
const pictureLeft = (s) => s.picture && s.picturePosition === 'left';
const hasAction = (s) => !s.clickable && s.action !== 'none'; // a card that is one big link has no other action
const hasEyebrow = (s) => Boolean(s.eyebrow);

// The colours of the placeholder picture: a sky, a sun and two hills, mixed from the theme.
function pictureColours(t) {
  return {
    sky: mixHex(t.accent, t.surface, 0.16),
    sun: mixHex(t.accent, t.surface, 0.45),
    far: mixHex(t.accent, t.surface, 0.6),
    near: mixHex(t.accent, t.text, 0.8),
  };
}

export default {
  id: 'card',
  name: 'Card',
  // The gallery tile, the hover card and the Theme window show a simple example: no eyebrow line and no action.
  thumb: { eyebrow: '', action: 'none' },
  group: 'Content',
  aliases: ['tile', 'content card', 'teaser', 'panel'],
  phrases: ['box with a picture and a title', 'grid of boxes for articles', 'product box with an image and button', 'blog post preview box', 'rectangle with photo, heading and text', 'box with rounded corners and a shadow', 'clickable box that links to a page', 'row of boxes on a home page'],
  summary: 'A box that groups a picture, a title, a short text and an action about one subject.',
  use: 'Use cards to show a set of similar items that people can scan and choose from, for example articles or products. Do not put a whole page in a card.',
  lookalikes: [
    { name: 'Hero section', note: 'A hero section is one large area at the top of a page. Cards are smaller and usually come in a group.' },
    { name: 'Figure', note: 'A figure is a picture with a caption. A card also has a title, text and usually a link.' },
    { name: 'Alert', note: 'An alert is a box with a message about something that happened. A card shows content.' },
  ],
  controls: [
    { key: 'eyebrow', type: 'text', label: 'Line above the title (eyebrow)', default: 'Guide', help: 'A short word above the title that names the type or the category. Leave it empty to remove it.' },
    { key: 'title', type: 'text', label: 'Title', default: 'Plan a weekend walk' },
    { key: 'text', type: 'textarea', label: 'Text', default: 'Five easy routes near the city, with maps and good places to eat.' },
    { key: 'picture', type: 'toggle', section: 'Content', label: 'Picture', default: true },
    {
      key: 'picturePosition', type: 'choice', section: 'Content', label: 'Picture position', default: 'top', showIf: hasPicture,
      options: [{ value: 'top', label: 'Top' }, { value: 'left', label: 'Left' }],
    },
    {
      key: 'clickable', type: 'toggle', section: 'Behaviour', label: 'Whole card is one link', default: false,
      help: 'The title link stretches over the whole card, so a click anywhere opens it. Screen readers hear only the title.',
    },
    {
      key: 'action', type: 'choice', section: 'Content', label: 'Action', default: 'link', showIf: (s) => !s.clickable,
      help: 'A link or a button at the bottom of the card. A link opens a page. A button does something on this page.',
      options: [{ value: 'link', label: 'Link' }, { value: 'button', label: 'Button' }, { value: 'none', label: 'None' }],
    },
    { key: 'actionLabel', type: 'text', label: 'Action text', default: 'Read the guide', showIf: hasAction },
    { key: 'padding', type: 'range', label: 'Space inside', min: 8, max: 40, step: 2, unit: 'px', default: 20 },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 32, step: 1, unit: 'px', from: 'radius' },
    { key: 'background', type: 'colour', label: 'Card colour', from: 'surface' },
    { key: 'eyebrowColour', type: 'colour', label: 'Eyebrow colour', from: 'muted', showIf: hasEyebrow },
    { key: 'border', type: 'toggle', section: 'Style', label: 'Border', default: true },
    { key: 'borderColour', type: 'colour', label: 'Border colour', from: 'border', showIf: (s) => s.border },
    {
      key: 'shadow', type: 'choice', label: 'Shadow', default: 'none',
      options: [{ value: 'none', label: 'None' }, { value: 'small', label: 'Small' }, { value: 'large', label: 'Large' }],
    },
  ],

  render(s, t) {
    const title = escapeHtml(s.title || 'Card title');
    const heading = s.clickable ? `<a class="card__link" href="${HREF}">${title}</a>` : title;
    const action = hasAction(s) && (s.action === 'link'
      ? `<a class="card__action" href="${HREF}">${escapeHtml(s.actionLabel || 'Read more')}${iconSvg('arrow', 18, 'card__arrow')}</a>`
      : `<button class="card__button" type="button">${escapeHtml(s.actionLabel || 'Read more')}</button>`);
    const html = dedent(`
      <article class="card${pictureLeft(s) ? ' card--horizontal' : ''}">
        ${when(hasPicture(s), '<div class="card__picture" aria-hidden="true"></div>')}
        <div class="card__body">
          ${when(hasEyebrow(s), `<p class="card__eyebrow">${escapeHtml(s.eyebrow)}</p>`)}
          <h3 class="card__title">${heading}</h3>
          ${when(s.text, `<p class="card__text">${escapeHtml(s.text)}</p>`)}
          ${when(action, `<div class="card__actions">${action}</div>`)}
        </div>
      </article>
    `);

    const pic = pictureColours(t);
    const shadow = SHADOWS[s.shadow].css;
    const css = sheet(
      rule('.card', [
        s.clickable && 'position: relative;',
        'display: flex;', `flex-direction: ${pictureLeft(s) ? 'row' : 'column'};`,
        'box-sizing: border-box;', 'width: 100%;', `max-width: ${pictureLeft(s) ? 480 : 340}px;`, 'overflow: hidden;',
        `background: ${s.background};`,
        s.border ? `border: 1px solid ${s.borderColour};` : 'border: 0;',
        `border-radius: ${s.radius}px;`,
        shadow && `box-shadow: ${shadow};`,
        `font-family: ${fontStack(t)};`, `color: ${t.text};`,
        s.clickable && 'transition: box-shadow 150ms ease-out, transform 150ms ease-out;',
      ]),
      hasPicture(s) && rule('.card__picture', [
        pictureLeft(s) ? 'flex: 0 0 38%;' : 'aspect-ratio: 16 / 9;',
        pictureLeft(s) && 'min-height: 150px;',
        `background: radial-gradient(circle at 74% 30%, ${pic.sun} 0 9%, transparent 9.5%), linear-gradient(160deg, transparent 0 60%, ${pic.near} 60.5%), linear-gradient(205deg, transparent 0 52%, ${pic.far} 52.5%), ${pic.sky};`,
      ]),
      rule('.card__body', ['display: grid;', 'align-content: start;', 'gap: 8px;', 'flex: 1;', 'min-width: 0;', `padding: ${s.padding}px;`]),
      hasEyebrow(s) && rule('.card__eyebrow', [
        'margin: 0;', 'font-size: 13px;', 'font-weight: 600;', 'letter-spacing: 0.06em;', 'text-transform: uppercase;', `color: ${s.eyebrowColour};`,
      ]),
      rule('.card__title', ['margin: 0;', 'font-size: 19px;', 'font-weight: 600;', 'line-height: 1.3;', `color: ${t.text};`]),
      s.text && rule('.card__text', ['margin: 0;', 'font-size: 15px;', 'line-height: 1.5;', `color: ${t.muted};`]),
      action && rule('.card__actions', ['margin-top: 8px;']),
      hasAction(s) && s.action === 'link' && [
        rule('.card__action', [
          'display: inline-flex;', 'align-items: center;', 'gap: 6px;', `color: ${t.link};`,
          'font-size: 15px;', 'font-weight: 600;', 'text-decoration: underline;', 'text-underline-offset: 3px;',
        ]),
        rule('.card__action:hover', ['text-decoration-thickness: 2px;']),
        rule('.card__arrow', ['flex: none;']),
      ],
      hasAction(s) && s.action === 'button' && [
        rule('.card__button', [
          'min-height: 40px;', 'padding: 0 16px;', 'border: 0;', `border-radius: ${t.radius}px;`,
          `background: ${t.accent};`, `color: ${t.onAccent};`, 'font: inherit;', 'font-size: 15px;', 'font-weight: 600;', 'cursor: pointer;',
        ]),
        rule('.card__button:hover', [`background: ${mixHex(t.accent, '#000000', 0.85)};`]),
      ],
      rule('.card :focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      s.clickable && [
        rule('.card__link', ['color: inherit;', 'text-decoration: none;']),
        // The link covers the whole card, so a click anywhere on the card opens it.
        rule('.card__link::after', ['content: "";', 'position: absolute;', 'inset: 0;', `border-radius: ${s.radius}px;`]),
        rule('.card:hover', [`box-shadow: ${SHADOWS.large.css};`, 'transform: translateY(-2px);']),
        rule('.card:hover .card__link', ['text-decoration: underline;', 'text-underline-offset: 3px;']),
        rule('.card__link:focus-visible', ['outline: none;']),
        rule('.card__link:focus-visible::after', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
        rule('@media (prefers-reduced-motion: reduce)', ['.card { transition: none; }', '.card:hover { transform: none; }']),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const pic = pictureColours(t);
    const label = s.actionLabel || 'Read more';
    return [
      `Add a card (also called a tile): a box that groups ${hasPicture(s) ? 'a picture, ' : ''}a title${s.text ? ', a short text' : ''}${hasAction(s) ? ' and an action' : ''} about one subject.`,
      'Use an <article> element for the card and an <h3> for the title (choose the heading level that fits the page).',
      hasPicture(s)
        ? `Put a picture ${pictureLeft(s) ? 'on the left, 38% of the card width, at least 150px tall, with the text to its right' : 'at the top, full width, in a 16:9 shape'}. For now draw a placeholder with CSS gradients: a ${pic.sky} sky, a ${pic.sun} sun and hills in ${pic.far} and ${pic.near}, and hide it from screen readers with aria-hidden="true". Later replace it with an <img> that has a short alt text, or alt="" if the picture only decorates.`
        : 'The card has no picture.',
      hasEyebrow(s) ? `Above the title, put a short eyebrow line "${s.eyebrow}": 13px semibold capital letters with 0.06em letter spacing, in ${s.eyebrowColour}.` : '',
      `The title is "${s.title || 'Card title'}", 19px semibold, in ${t.text}.`,
      s.text ? `Below it, the text "${s.text}", 15px, in ${t.muted}, with a line height of 1.5.` : '',
      hasAction(s) && s.action === 'link' ? `At the bottom, a link "${label}" in ${t.link}, 15px semibold and underlined, with an arrow icon (Material Symbols: arrow_forward) after it that is hidden from screen readers. Make the underline thicker on hover.` : '',
      hasAction(s) && s.action === 'button' ? `At the bottom, a <button type="button"> "${label}": 40px tall, ${t.accent} background, ${t.onAccent} text, ${t.radius}px corner radius, about 15% darker on hover.` : '',
      `Card style: ${s.background} background, ${s.padding}px padding around the text, ${s.radius}px corner radius${s.border ? `, a 1px ${s.borderColour} border` : ', no border'}${s.shadow !== 'none' ? `, ${SHADOWS[s.shadow].words}` : ''}. Use ${fontWords(t)}. Keep the picture inside the rounded corners (overflow: hidden). The card is at most ${pictureLeft(s) ? 480 : 340}px wide.`,
      s.clickable
        ? `Make the whole card one link, the accessible way: put an <a> on the title only, give the card position: relative, and stretch the link over the card with a ::after pseudo-element (position: absolute; inset: 0). Do not wrap the whole card in the link, because then a screen reader reads all the text as the link name. On hover, give the card ${SHADOWS.large.words}, move it up 2px in 150ms, and underline the title. Stop the movement for prefers-reduced-motion. Focus state: hide the outline of the link, and draw a 2px ${t.focus} focus ring around the whole card on the ::after, 2px outside it.`
        : `Focus state: a 2px ${t.focus} focus ring, 2px outside each link or button in the card.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The title', t.text, s.background),
      s.text ? contrastWarning('The text', t.muted, s.background) : null,
      hasEyebrow(s) ? contrastWarning('The eyebrow line', s.eyebrowColour, s.background) : null,
      hasAction(s) && s.action === 'link' ? contrastWarning('The link', t.link, s.background) : null,
    ];
  },
};
