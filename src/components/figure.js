import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';

const RATIOS = { '16/9': '16 / 9', '4/3': '4 / 3', '3/2': '3 / 2', '1/1': '1 / 1' };

// A placeholder picture: hills under a sun, drawn in tints of one colour. It fills its box at any
// aspect ratio, because the drawing is cut to fit (preserveAspectRatio "slice").
// The hero section uses it too, so the two pictures look the same.
export function sceneSvg(block, alt) {
  const name = alt ? ` role="img" aria-label="${escapeHtml(alt)}"` : ' aria-hidden="true"';
  return [
    `<svg class="${block}__picture" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice"${name}>`,
    `<rect class="${block}__sky" width="160" height="120"/>`,
    `<circle class="${block}__sun" cx="112" cy="44" r="14"/>`,
    `<path class="${block}__hill-back" d="M0 82c28-20 52-26 80-12s52 8 80-10v60H0Z"/>`,
    `<path class="${block}__hill-front" d="M0 96c34-14 62-12 92 0s50 6 68-2v26H0Z"/>`,
    '</svg>',
  ].join('');
}

// The colours of the placeholder picture, from one colour and the surface colour of the theme.
export function sceneCss(block, colour, t) {
  return [
    rule(`.${block}__sky`, [`fill: ${mixHex(colour, t.surface, 0.12)};`]),
    rule(`.${block}__sun`, [`fill: ${mixHex(colour, t.surface, 0.45)};`]),
    rule(`.${block}__hill-back`, [`fill: ${mixHex(colour, t.surface, 0.3)};`]),
    rule(`.${block}__hill-front`, [`fill: ${mixHex(colour, t.surface, 0.6)};`]),
  ];
}

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const isCard = (s) => s.frame === 'card';
const hasBorder = (s) => s.frame !== 'none';
const hasCaption = (s) => Boolean(s.caption.trim() || s.credit.trim());

export default {
  id: 'figure',
  name: 'Figure',
  // The gallery tile, the hover card and the Theme window show a simple example: a short caption and no credit.
  thumb: { caption: 'The hills after the rain.', credit: '' },
  group: 'Content',
  aliases: ['image with caption', 'captioned image', 'picture', 'illustration'],
  phrases: ['photo with text underneath', 'picture with a small caption', 'chart with a description below', 'image with a credit line', 'diagram with a label under it', 'photo and who took it', 'small grey text under a picture', 'thumbnail picture'],
  summary: 'A picture, a chart or a diagram, with a caption that explains it.',
  use: 'Use a figure when a picture needs a caption or a credit. A picture with no caption can be a plain image.',
  lookalikes: [
    { name: 'Card', note: 'A card is a box that links to more content. A figure is a picture with a caption.' },
    { name: 'Lightbox', note: 'A lightbox opens a picture large, over the page. A figure stays in the page.' },
    { name: 'Hero section', note: 'A hero section is the big first part of a page, with a heading and buttons. It can hold a picture.' },
  ],
  controls: [
    { key: 'caption', type: 'text', label: 'Caption', default: 'The view from the top of the hill, after the rain.', help: 'A line of text above or below the picture that explains it. Screen readers read it with the picture.' },
    { key: 'credit', type: 'text', label: 'Credit', default: 'Photo: A. Walker', help: 'Who made the picture. Leave it empty to remove it.' },
    {
      key: 'alt', type: 'text', label: 'Alt text', default: 'Green hills under a round sun',
      help: 'Describe the picture for people who cannot see it. Leave it empty if the picture is only decoration.',
    },
    {
      key: 'ratio', type: 'choice', label: 'Aspect ratio', default: '16/9',
      help: 'The shape of the picture, as width to height. 16:9 is wide, like a television screen.',
      options: [{ value: '16/9', label: '16:9' }, { value: '4/3', label: '4:3' }, { value: '3/2', label: '3:2' }, { value: '1/1', label: 'Square' }],
    },
    { key: 'pictureColour', type: 'colour', label: 'Picture colour', from: 'accent', help: 'The placeholder picture uses tints of this colour.' },
    {
      key: 'captionPosition', type: 'choice', label: 'Caption position', default: 'below', showIf: hasCaption,
      options: [{ value: 'below', label: 'Below' }, { value: 'above', label: 'Above' }],
    },
    {
      key: 'captionAlign', type: 'choice', label: 'Caption alignment', default: 'start', showIf: hasCaption,
      options: [{ value: 'start', label: 'Left' }, { value: 'center', label: 'Centre' }],
    },
    {
      key: 'captionSize', type: 'choice', label: 'Caption size', default: 'small', showIf: hasCaption,
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }],
    },
    { key: 'captionColour', type: 'colour', label: 'Caption colour', from: 'muted', showIf: hasCaption },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius' },
    {
      key: 'frame', type: 'choice', label: 'Frame', default: 'none',
      options: [{ value: 'none', label: 'None' }, { value: 'line', label: 'Line around the picture' }, { value: 'card', label: 'Card' }],
    },
    { key: 'borderColour', type: 'colour', label: 'Border colour', from: 'border', showIf: hasBorder },
    { key: 'cardColour', type: 'colour', label: 'Card colour', from: 'surface', showIf: isCard },
  ],

  render(s, t) {
    const caption = s.caption.trim();
    const credit = s.credit.trim();
    const figcaption = hasCaption(s) && [
      '  <figcaption class="figure__caption">',
      caption && `    ${escapeHtml(caption)}`,
      credit && `    <small class="figure__credit">${escapeHtml(credit)}</small>`,
      '  </figcaption>',
    ].filter(Boolean).join('\n');
    const picture = `  ${sceneSvg('figure', s.alt.trim())}`;
    const html = [
      '<figure class="figure">',
      ...(s.captionPosition === 'above' && hasCaption(s) ? [figcaption, picture] : [picture, figcaption]),
      '</figure>',
    ].filter(Boolean).join('\n');

    const size = s.captionSize === 'medium' ? 16 : 14;
    const css = sheet(
      rule('.figure', [
        'display: grid;', 'gap: 10px;', 'width: 100%;', 'max-width: 560px;', 'box-sizing: border-box;', 'margin: 0;', `font-family: ${fontStack(t)};`,
        isCard(s) && 'padding: 12px;', isCard(s) && `background: ${s.cardColour};`,
        isCard(s) && `border: 1px solid ${s.borderColour};`, isCard(s) && `border-radius: ${s.radius + 4}px;`,
      ]),
      rule('.figure__picture', [
        'display: block;', 'width: 100%;', 'height: auto;', `aspect-ratio: ${RATIOS[s.ratio]};`, `border-radius: ${s.radius}px;`,
        s.frame === 'line' && 'box-sizing: border-box;', s.frame === 'line' && `border: 1px solid ${s.borderColour};`,
      ]),
      sceneCss('figure', s.pictureColour, t),
      hasCaption(s) && [
        rule('.figure__caption', [
          'display: grid;', 'gap: 2px;', `color: ${s.captionColour};`, `font-size: ${size}px;`, 'line-height: 1.5;',
          `text-align: ${s.captionAlign === 'center' ? 'center' : 'left'};`,
          isCard(s) && 'padding: 0 4px;',
        ]),
        credit && rule('.figure__credit', [`font-size: ${size - 2}px;`, 'font-style: italic;']),
      ],
      rule('.figure a:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const caption = s.caption.trim();
    const credit = s.credit.trim();
    const alt = s.alt.trim();
    const size = s.captionSize === 'medium' ? 16 : 14;
    return [
      'Add a figure: a picture with a caption, built with the <figure> and <figcaption> elements.',
      `For now, use a placeholder picture: an inline SVG of hills under a round sun, drawn in tints of ${s.pictureColour} (12% for the sky, 45% for the sun, 30% and 60% for the hills, mixed with ${t.surface}). Later, replace it with an <img>.`,
      `Show the picture at the full width of the figure, with a ${s.ratio.replace('/', ':')} aspect ratio (aspect-ratio and object-fit: cover), and a ${s.radius}px corner radius.`,
      alt
        ? `Alt text: "${alt}". On the SVG, set role="img" and aria-label to the alt text. On an <img>, use the alt attribute.`
        : 'The picture is only decoration: give the SVG aria-hidden="true", or give an <img> an empty alt="".',
      hasCaption(s)
        ? `Put the <figcaption> ${s.captionPosition === 'above' ? 'above' : 'below'} the picture, 10px from it, ${s.captionAlign === 'center' ? 'centred' : 'aligned left'}, in ${size}px ${s.captionColour} text in ${fontWords(t)}, with a 1.5 line height.${caption ? ` Caption: "${caption}"${/[.!?]$/.test(caption) ? '' : '.'}` : ''}${credit ? ` Put the credit "${credit}" on its own line in a <small> element, in ${size - 2}px italic text.` : ''}`
        : 'Do not add a caption.',
      {
        none: 'Do not add a frame.',
        line: `Draw a 1px ${s.borderColour} border around the picture.`,
        card: `Put the figure in a card: a ${s.cardColour} background, 12px padding, a 1px ${s.borderColour} border and a ${s.radius + 4}px corner radius.`,
      }[s.frame],
      `If the credit has a link, give it a 2px ${t.focus} focus ring.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const bg = isCard(s) ? s.cardColour : t.background;
    return [hasCaption(s) ? contrastWarning('The caption', s.captionColour, bg) : null];
  },
};
