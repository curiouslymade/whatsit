import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { sceneCss, sceneSvg } from './figure.js';

const HEADINGS = { medium: 28, large: 36, huge: 48 };
const PADDING = { small: 32, medium: 56, large: 80 };

const LAYOUTS = {
  centre: 'one column, with everything centred',
  left: 'one column, with everything aligned left',
  split: 'two columns: the text on the left and the picture on the right',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasPrimary = (s) => Boolean(s.primary.trim());
const hasSecondary = (s) => Boolean(s.secondary.trim());
const hasTint = (s) => s.background !== 'plain';
const isSplit = (s) => s.layout === 'split' && s.picture;
const hasCorners = (s) => hasTint(s) || hasPrimary(s) || hasSecondary(s) || s.picture;

// The colours behind the hero: one colour, or the two ends of the gradient.
function fills(s, t) {
  if (s.background === 'tinted') return [mixHex(s.tintColour, t.surface, 0.06)];
  if (s.background === 'gradient') return [mixHex(s.tintColour, t.surface, 0.08), mixHex(t.link, t.surface, 0.03)];
  return [t.background];
}

export default {
  id: 'hero-section',
  name: 'Hero section',
  // The gallery tile, the hover card and the Theme window show a simple example: a heading, the text and one button.
  thumb: { eyebrow: '', intro: '', secondary: '', picture: false, headingSize: 'medium', padding: 'small' },
  group: 'Content',
  aliases: ['hero', 'hero banner', 'jumbotron', 'masthead', 'above the fold', 'header section'],
  phrases: ['big banner at the top', 'big heading at top of home page', 'first thing you see on a website', 'big picture with text and a button', 'main welcome area of a page', 'top section with sign up button', 'full width intro with a background image', 'landing page header with headline'],
  summary: 'The big first part of a page, with a main heading, a short introduction and one or two buttons.',
  use: 'Use a hero section at the top of a home page or a landing page, to say what the page is about and what to do next. Use only one on a page.',
  lookalikes: [
    { name: 'Banner', note: 'A banner is a thin strip with a short message, such as a cookie notice. A hero section is the large introduction to a page.' },
    { name: 'Navigation bar', note: 'A navigation bar holds the links to the main parts of the site. It usually sits above the hero section.' },
    { name: 'Card', note: 'A card is a small box for one item in a list. A hero section fills the width of the page.' },
  ],
  controls: [
    { key: 'eyebrow', type: 'text', label: 'Small line above the heading', default: 'New for 2027', help: 'Also called an eyebrow or a kicker. Leave it empty to remove it.' },
    { key: 'heading', type: 'text', label: 'Heading', default: 'Learn the names of web page parts' },
    { key: 'intro', type: 'text', label: 'Introduction', default: 'Find the right word for each part of a page, change it to fit your design, then copy the code.' },
    { key: 'primary', type: 'text', label: 'Main button', default: 'Get started', help: 'Leave it empty for no main button.' },
    { key: 'secondary', type: 'text', label: 'Second button', default: 'See examples', help: 'Leave it empty for one button only.' },
    { key: 'picture', type: 'toggle', section: 'Content', label: 'Picture', default: true },
    {
      key: 'layout', type: 'choice', label: 'Layout', default: 'centre',
      options: [{ value: 'centre', label: 'Centred' }, { value: 'left', label: 'Aligned left' }, { value: 'split', label: 'Text left, picture right' }],
    },
    {
      key: 'background', type: 'choice', label: 'Background', default: 'tinted',
      options: [{ value: 'plain', label: 'Plain' }, { value: 'tinted', label: 'Tinted' }, { value: 'gradient', label: 'Gradient' }],
    },
    { key: 'tintColour', type: 'colour', label: 'Background tint', from: 'accent', showIf: hasTint },
    {
      key: 'headingSize', type: 'choice', label: 'Heading size', default: 'large',
      options: [{ value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }, { value: 'huge', label: 'Very large' }],
    },
    {
      key: 'padding', type: 'choice', label: 'Space around', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'headingColour', type: 'colour', label: 'Heading colour', from: 'text' },
    { key: 'buttonColour', type: 'colour', label: 'Main button colour', from: 'accent', showIf: hasPrimary },
    { key: 'buttonTextColour', type: 'colour', label: 'Main button text colour', from: 'onAccent', showIf: hasPrimary },
    {
      key: 'secondaryStyle', type: 'choice', label: 'Second button style', default: 'outlined', showIf: hasSecondary,
      help: 'Outlined puts a border round the button. Text shows only the words, so the main button stands out more.',
      options: [{ value: 'outlined', label: 'Outlined' }, { value: 'text', label: 'Text' }],
    },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: hasCorners },
  ],

  render(s, t) {
    const eyebrow = s.eyebrow.trim();
    const intro = s.intro.trim();
    const buttons = [
      hasPrimary(s) && `<a class="hero__button hero__button--primary" href="#">${escapeHtml(s.primary.trim())}</a>`,
      hasSecondary(s) && `<a class="hero__button hero__button--${s.secondaryStyle}" href="#">${escapeHtml(s.secondary.trim())}</a>`,
    ].filter(Boolean);
    const html = [
      `<section class="hero hero--${s.layout}" aria-labelledby="hero-heading">`,
      '  <div class="hero__inner">',
      '    <div class="hero__text">',
      eyebrow && `      <p class="hero__eyebrow">${escapeHtml(eyebrow)}</p>`,
      `      <h1 class="hero__heading" id="hero-heading">${escapeHtml(s.heading.trim() || 'Heading')}</h1>`,
      intro && `      <p class="hero__intro">${escapeHtml(intro)}</p>`,
      buttons.length && `      <div class="hero__buttons">${buttons.join('')}</div>`,
      '    </div>',
      s.picture && `    ${sceneSvg('hero', '')}`,
      '  </div>',
      '</section>',
    ].filter(Boolean).join('\n');

    const [from, to] = fills(s, t);
    const centred = s.layout === 'centre';
    const pad = PADDING[s.padding];
    const size = HEADINGS[s.headingSize];
    const css = sheet(
      rule('.hero', [
        'width: 100%;', 'box-sizing: border-box;', `padding: ${pad}px ${Math.round(pad * 0.6)}px;`,
        `font-family: ${fontStack(t)};`, `color: ${t.muted};`, hasTint(s) && `border-radius: ${s.radius}px;`,
        to ? `background: linear-gradient(135deg, ${from}, ${to});` : hasTint(s) && `background: ${from};`,
        isSplit(s) && 'container-type: inline-size;',
      ]),
      rule('.hero__inner', ['display: grid;', 'gap: 32px;', 'align-items: center;', 'max-width: 1080px;', 'margin: 0 auto;']),
      rule('.hero__text', ['display: grid;', 'gap: 16px;', 'max-width: 640px;', centred && 'justify-items: center;', centred && 'text-align: center;', centred && 'margin: 0 auto;']),
      eyebrow && rule('.hero__eyebrow', ['margin: 0;', `color: ${t.link};`, 'font-size: 14px;', 'font-weight: 700;', 'letter-spacing: 0.08em;', 'text-transform: uppercase;']),
      rule('.hero__heading', ['margin: 0;', `color: ${s.headingColour};`, `font-size: clamp(${Math.round(size * 0.75)}px, 6vw, ${size}px);`, 'font-weight: 700;', 'line-height: 1.15;', 'text-wrap: balance;']),
      intro && rule('.hero__intro', ['margin: 0;', 'font-size: 18px;', 'line-height: 1.5;', 'max-width: 56ch;']),
      buttons.length && [
        rule('.hero__buttons', ['display: flex;', 'flex-wrap: wrap;', 'gap: 12px;', 'margin-top: 8px;', centred && 'justify-content: center;']),
        rule('.hero__button', [
          'display: inline-flex;', 'align-items: center;', 'min-height: 48px;', 'padding: 0 24px;', 'box-sizing: border-box;',
          `border-radius: ${s.radius}px;`, 'font-size: 16px;', 'font-weight: 600;', 'text-decoration: none;',
        ]),
        hasPrimary(s) && rule('.hero__button--primary', [`background: ${s.buttonColour};`, `color: ${s.buttonTextColour};`]),
        hasPrimary(s) && rule('.hero__button--primary:hover', [`background: ${mixHex(s.buttonColour, '#000000', 0.85)};`]),
        hasSecondary(s) && s.secondaryStyle === 'outlined' && rule('.hero__button--outlined', [`border: 1px solid ${t.link};`, `color: ${t.link};`]),
        hasSecondary(s) && s.secondaryStyle === 'outlined' && rule('.hero__button--outlined:hover', [`background: ${mixHex(t.link, t.surface, 0.1)};`]),
        hasSecondary(s) && s.secondaryStyle === 'text' && rule('.hero__button--text', [`color: ${t.link};`, 'padding: 0 8px;']),
        hasSecondary(s) && s.secondaryStyle === 'text' && rule('.hero__button--text:hover', ['text-decoration: underline;', 'text-underline-offset: 4px;']),
      ],
      rule('.hero__button:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      s.picture && [
        rule('.hero__picture', ['display: block;', 'width: 100%;', centred && 'max-width: 560px;', centred && 'margin: 0 auto;', 'height: auto;', 'aspect-ratio: 4 / 3;', `border-radius: ${s.radius}px;`]),
        sceneCss('hero', hasTint(s) ? s.tintColour : t.accent, t),
      ],
      // Two columns only when the hero is wide enough for them.
      isSplit(s) && rule('@container (min-width: 600px)', ['.hero__inner { grid-template-columns: 1fr 1fr; }']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const eyebrow = s.eyebrow.trim();
    const intro = s.intro.trim();
    const [from, to] = fills(s, t);
    const size = HEADINGS[s.headingSize];
    const pad = PADDING[s.padding];
    const layout = s.layout === 'split' && !s.picture ? 'left' : s.layout;
    return [
      'Add a hero section (also called a hero banner): the big first part of a page, with the main heading, a short introduction and the main actions.',
      `Use a <section> with aria-labelledby pointing to its heading. Lay it out in ${LAYOUTS[layout]}${isSplit(s) ? '. Use a container query, so the two columns become one column (the text above the picture) when the hero is narrower than 600px' : ''}. Put the content in an inner box up to 1080px wide, centred in the section.`,
      eyebrow ? `Above the heading, put a short line (an eyebrow) "${eyebrow}" in 14px bold capital letters with 0.08em letter spacing, in ${t.link}.` : '',
      `Heading: "${s.heading.trim() || 'Heading'}" in an <h1>, ${size}px bold (at least ${Math.round(size * 0.75)}px on small screens, with clamp()), in ${s.headingColour}, with a 1.15 line height and balanced line breaks.`,
      intro ? `Introduction: "${intro}" in 18px ${t.muted} text with a 1.5 line height, at most 56 characters wide.` : '',
      hasPrimary(s) ? `Main button: a link styled as a button, "${s.primary.trim()}", 48px tall with 24px side padding, a ${s.buttonColour} background, 16px semibold ${s.buttonTextColour} text and a ${s.radius}px corner radius. On hover, make it about 15% darker.` : '',
      hasSecondary(s)
        ? `${hasPrimary(s) ? 'Next to it, 12px away, a second' : 'A'} link styled as ${s.secondaryStyle === 'outlined' ? `an outlined button, "${s.secondary.trim()}", the same size, with a 1px ${t.link} border, ${t.link} text and a ${s.radius}px corner radius. On hover, tint its background.` : `a text button, "${s.secondary.trim()}", in ${t.link}, underlined on hover.`} Use <a> elements, because these actions go to other pages.`
        : '',
      s.picture ? `Add a placeholder picture: an inline SVG of hills under a sun, in tints of ${hasTint(s) ? s.tintColour : t.accent}, with a 4:3 aspect ratio and a ${s.radius}px corner radius. Hide it from screen readers with aria-hidden="true", because it is only decoration. Later, replace it with a real picture and alt text.` : '',
      {
        plain: 'Do not give it a background colour.',
        tinted: `Give it a ${from} background (a light tint of ${s.tintColour}) and a ${s.radius}px corner radius.`,
        gradient: `Give it a gradient background, at 135 degrees from ${from} to ${to}, and a ${s.radius}px corner radius.`,
      }[s.background],
      `Padding: ${pad}px at the top and bottom, ${Math.round(pad * 0.6)}px at the sides. Use ${fontWords(t)} for all the text.`,
      `Focus state: a 2px ${t.focus} focus ring, 2px outside each button.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const bgs = fills(s, t);
    return bgs.flatMap((bg) => [
      contrastWarning('The heading', s.headingColour, bg, 3),
      contrastWarning('The introduction', t.muted, bg),
      s.eyebrow.trim() ? contrastWarning('The small line above the heading', t.link, bg) : null,
      hasSecondary(s) ? contrastWarning('The second button', t.link, bg) : null,
    ]).concat(hasPrimary(s) ? [contrastWarning('The main button', s.buttonTextColour, s.buttonColour)] : []);
  },
};
