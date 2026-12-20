import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';

const SIZES = {
  small: { font: 17, mark: 44, words: '17px' },
  medium: { font: 20, mark: 56, words: '20px' },
  large: { font: 24, mark: 68, words: '24px' },
};

const STYLES = {
  bar: 'a bar on the left',
  marks: 'large quotation marks',
  centred: 'centred text with a large quotation mark above it',
  card: 'a card',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const isBar = (s) => s.style === 'bar';
const isCard = (s) => s.style === 'card';
const isCentred = (s) => s.style === 'centred';
const hasMark = (s) => !isBar(s); // the other styles show a large quotation mark
const hasCaption = (s) => Boolean(s.name || s.role);
const hasAvatar = (s) => hasCaption(s) && s.avatar;

// The colours of the placeholder picture: a background and the outline of a person.
function pictureColours(t) {
  return { back: mixHex(t.accent, t.surface, 0.22), person: mixHex(t.accent, t.surface, 0.65) };
}

export default {
  id: 'blockquote',
  name: 'Blockquote',
  // The gallery tile, the hover card and the Theme window show the simplest quotation: a bar, the words and a name.
  thumb: { style: 'bar', avatar: false, role: '' },
  group: 'Content',
  aliases: ['quotation', 'pull quote', 'testimonial', 'quote'],
  phrases: ['quote with a line on the left', 'customer review with their name', 'words someone said in big quote marks', 'indented quote from a book', 'what our clients say section', 'italic quote with the author below', 'speech marks around a sentence'],
  summary: 'A quotation from a person or a source, set apart from the text around it, with the name of who said it.',
  use: 'Use a blockquote for words that come from someone else, for example a customer review or a line from a book. Do not use it only to make text stand out.',
  lookalikes: [
    { name: 'Card', note: 'A card groups content about one subject, often with a link. A blockquote holds only a quotation and its source.' },
    { name: 'Alert', note: 'An alert gives a message about the page or a task. A blockquote shows the words of someone else.' },
    { name: 'Code block', note: 'A code block shows computer code in a fixed-width font. A blockquote shows words that a person said or wrote.' },
  ],
  controls: [
    { key: 'quote', type: 'textarea', label: 'Quotation', default: 'Good design is easy to use. The people who use it never notice it.' },
    { key: 'name', type: 'text', label: 'Name', default: 'Sam Rivera' },
    { key: 'role', type: 'text', label: 'Role or source', default: 'Product designer', help: 'For example a job title, a book or a website. Leave it empty to remove it.' },
    { key: 'avatar', type: 'toggle', section: 'Content', label: 'Picture of the person', default: false, showIf: hasCaption },
    {
      key: 'style', type: 'choice', label: 'Style', default: 'bar',
      options: [{ value: 'bar', label: 'Bar on the left' }, { value: 'marks', label: 'Large quotation marks' }, { value: 'centred', label: 'Centred' }, { value: 'card', label: 'Card' }],
    },
    {
      key: 'size', type: 'choice', label: 'Text size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'italic', type: 'toggle', section: 'Style', label: 'Italic text', default: false },
    { key: 'accentColour', type: 'colour', label: 'Bar and quotation mark colour', from: 'accent' },
    { key: 'barWidth', type: 'range', label: 'Bar width', min: 2, max: 8, step: 1, unit: 'px', default: 4, showIf: isBar },
    { key: 'quoteColour', type: 'colour', label: 'Quotation colour', from: 'text' },
    { key: 'roleColour', type: 'colour', label: 'Role colour', from: 'muted', showIf: (s) => Boolean(s.role) },
    { key: 'cardColour', type: 'colour', label: 'Card colour', from: 'surface', showIf: isCard },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 32, step: 1, unit: 'px', from: 'radius', showIf: isCard },
  ],

  render(s, t) {
    const pic = pictureColours(t);
    const avatar = `<svg class="blockquote__avatar" aria-hidden="true" viewBox="0 0 48 48" width="40" height="40"><rect width="48" height="48" fill="${pic.back}"/><circle cx="24" cy="19" r="8" fill="${pic.person}"/><path d="M8 48a16 16 0 0 1 32 0Z" fill="${pic.person}"/></svg>`;
    const who = [
      s.name && `<span class="blockquote__name">${escapeHtml(s.name)}</span>`,
      s.role && `<span class="blockquote__role">${escapeHtml(s.role)}</span>`,
    ].filter(Boolean).join('');
    const html = dedent(`
      <figure class="blockquote blockquote--${s.style}">
        ${when(hasMark(s), '<span class="blockquote__mark" aria-hidden="true">&#8220;</span>')}
        <blockquote class="blockquote__quote">
          <p>${escapeHtml(s.quote || 'Quotation')}</p>
        </blockquote>
        ${when(hasCaption(s), `<figcaption class="blockquote__caption">${hasAvatar(s) ? avatar : ''}<span class="blockquote__who">${who}</span></figcaption>`)}
      </figure>
    `);

    const size = SIZES[s.size];
    const css = sheet(
      rule('.blockquote', [
        'box-sizing: border-box;', 'width: 100%;', 'max-width: 560px;', 'margin: 0;',
        isBar(s) && `padding: 4px 0 4px 20px;`,
        isBar(s) && `border-left: ${s.barWidth}px solid ${s.accentColour};`,
        isCard(s) && 'padding: 24px;',
        isCard(s) && `border-radius: ${s.radius}px;`,
        isCard(s) && `background: ${s.cardColour};`,
        isCentred(s) && 'text-align: center;',
        `font-family: ${fontStack(t)};`, `color: ${s.quoteColour};`,
      ]),
      hasMark(s) && rule('.blockquote__mark', [
        'display: block;', `height: ${Math.round(size.mark * 0.5)}px;`,
        `color: ${s.accentColour};`, `font-size: ${size.mark}px;`, 'font-family: Georgia, serif;', 'line-height: 1;',
      ]),
      rule('.blockquote__quote', ['margin: 0;']),
      rule('.blockquote__quote p', [
        'margin: 0;', `font-size: ${size.font}px;`, 'line-height: 1.45;', 'font-weight: 500;',
        s.italic && 'font-style: italic;',
      ]),
      hasCaption(s) && [
        rule('.blockquote__caption', [
          'display: flex;', 'align-items: center;', 'gap: 12px;', 'margin-top: 16px;',
          isCentred(s) && 'justify-content: center;', 'font-size: 15px;',
        ]),
        rule('.blockquote__who', ['display: grid;', 'gap: 2px;', isCentred(s) && hasAvatar(s) && 'text-align: left;']),
        s.name && rule('.blockquote__name', ['font-weight: 600;']),
        s.role && rule('.blockquote__role', [`color: ${s.roleColour};`]),
        hasAvatar(s) && rule('.blockquote__avatar', ['flex: none;', 'border-radius: 50%;']),
      ],
      '/* A blockquote cannot take focus. It needs no :focus-visible style. */',
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const pic = pictureColours(t);
    const caption = [s.name && `the name "${s.name}" in semibold`, s.role && `the role or source "${s.role}" in ${s.roleColour} below it`].filter(Boolean).join(' and ');
    return [
      `Add a blockquote (also called a quotation or a testimonial) with ${STYLES[s.style]}.`,
      `Use a <figure> that holds a <blockquote> with the quotation in a <p>${hasCaption(s) ? ', and a <figcaption> after it that says who said it' : ''}. Do not put the caption inside the <blockquote>, because it is not part of the quotation.`,
      `The quotation is "${s.quote || 'Quotation'}": ${size.words} ${s.italic ? 'italic ' : ''}medium-weight text in ${fontWords(t)}, in ${s.quoteColour}, with a line height of 1.45.`,
      hasCaption(s) ? `In the caption, 16px below the quotation, put ${caption}, at 15px.` : '',
      hasAvatar(s) ? `Put a round 40px picture of the person before the name, 12px from it. For now draw a placeholder with an inline <svg>: a ${pic.back} background and the head and shoulders of a person in ${pic.person}. Hide it from screen readers, because the name is next to it.` : '',
      isBar(s) ? `Draw a ${s.barWidth}px ${s.accentColour} bar along the left side, with 20px of space between the bar and the text.` : '',
      hasMark(s) ? `Above the quotation, show a large opening quotation mark (“) in ${s.accentColour}, ${size.mark}px Georgia. Put it in a <span> with aria-hidden="true", so a screen reader does not read it.` : '',
      isCentred(s) ? 'Centre the quotation and the caption.' : '',
      isCard(s) ? `Put it all in a card with a ${s.cardColour} background, 24px padding and a ${s.radius}px corner radius.` : '',
      'A blockquote does not take focus.',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const bg = isCard(s) ? s.cardColour : t.background;
    return [
      contrastWarning('The quotation', s.quoteColour, bg),
      s.role ? contrastWarning('The role or source', s.roleColour, bg) : null,
    ];
  },
};
