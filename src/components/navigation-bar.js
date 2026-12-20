import { escapeHtml, listOf, rule, sheet, splitOptions } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';

const ALIGN = {
  left: { css: 'flex-start', words: 'next to the site name' },
  centre: { css: 'center', words: 'in the centre' },
  right: { css: 'flex-end', words: 'at the right end' },
};

const CURRENT = {
  underline: 'a 2px underline, 6px below the words',
  pill: 'a tinted pill shape behind the words',
  bold: 'bold text',
};

// The links: 1 to 6 of them.
const linksOf = (s) => {
  const links = splitOptions(s.links).slice(0, 6);
  return links.length ? links : ['Home'];
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasCta = (s) => s.cta;
const pill = (s) => s.currentStyle === 'pill';
const hasBorder = (s) => s.edge === 'border';

// The background of the current link, for the drawing and the contrast check.
const currentFill = (s) => (pill(s) ? mixHex(s.currentColour, s.background, 0.12) : s.background);

export default {
  id: 'navigation-bar',
  name: 'Navigation bar',
  // The gallery tile, the hover card and the Theme window show three links and no button.
  thumb: { links: 'Home\nAbout\nContact', cta: false },
  group: 'Navigation',
  aliases: ['navbar', 'site header', 'header', 'top navigation', 'main menu', 'top bar'],
  phrases: [
    'row of links at the top of the site',
    'logo and links across the top',
    'menu bar at the top of every page',
    'strip with home about contact links',
    'hamburger menu on a phone',
    'links to each main part of the site',
    'bar with the site name and links',
    'bar that stays at the top',
  ],
  summary: 'The bar across the top of a site, with the site name and links to the main pages.',
  use: 'Use a navigation bar on every page of a site, so people can always get to the main pages. Keep it to six links or fewer. For many sections, use sidebar navigation.',
  lookalikes: [
    { name: 'Sidebar navigation', note: 'Sidebar navigation is a vertical list of links at the side of the page, for sites and apps with many sections.' },
    { name: 'Tabs', note: 'Tabs change the content in one part of the page. A navigation bar goes to other pages.' },
    { name: 'Navigation drawer', note: 'A navigation drawer is a menu that slides in from the side. On phones, a navigation bar often opens one from a menu button.' },
  ],
  controls: [
    { key: 'siteName', type: 'text', label: 'Site name', default: 'Riverside' },
    { key: 'links', type: 'textarea', label: 'Links (one on each line)', default: 'Home\nAbout\nServices\nBlog\nContact', help: 'Use 3 to 6 short links. The bar shows the first six.' },
    { key: 'current', type: 'range', section: 'Content', label: 'Current page (link number)', min: 1, max: 6, step: 1, unit: '', default: 1, help: 'Marks the link to the page the person is on, so they know where they are. 1 is the first link.' },
    { key: 'cta', type: 'toggle', section: 'Content', label: 'Call-to-action button', default: true, help: 'A button for the main thing you want people to do, for example sign up or buy.' },
    { key: 'ctaLabel', type: 'text', label: 'Button label', default: 'Get started', showIf: hasCta },
    {
      key: 'align', type: 'choice', label: 'Link position', default: 'right',
      options: [{ value: 'left', label: 'Left' }, { value: 'centre', label: 'Centre' }, { value: 'right', label: 'Right' }],
    },
    {
      key: 'currentStyle', type: 'choice', label: 'Current page style', default: 'underline',
      help: 'How the link to the page the person is on stands out from the other links.',
      options: [{ value: 'underline', label: 'Underline' }, { value: 'pill', label: 'Pill' }, { value: 'bold', label: 'Bold' }],
    },
    { key: 'height', type: 'range', label: 'Height', min: 48, max: 88, step: 4, unit: 'px', default: 64 },
    { key: 'background', type: 'colour', label: 'Background colour', from: 'surface' },
    { key: 'textColour', type: 'colour', label: 'Text colour', from: 'text' },
    { key: 'currentColour', type: 'colour', label: 'Current page colour', from: 'link' },
    { key: 'ctaColour', type: 'colour', label: 'Button colour', from: 'accent', showIf: hasCta },
    { key: 'radius', type: 'range', label: 'Button corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: hasCta },
    {
      key: 'edge', type: 'choice', label: 'Bottom edge', default: 'border',
      options: [{ value: 'border', label: 'Line' }, { value: 'shadow', label: 'Shadow' }, { value: 'none', label: 'None' }],
    },
    { key: 'borderColour', type: 'colour', label: 'Line colour', from: 'border', showIf: hasBorder },
    { key: 'sticky', type: 'toggle', label: 'Stays at the top when you scroll', default: false, help: 'The bar stays at the top of the screen while the page scrolls under it. Developers call this "sticky".' },
  ],

  render(s, t) {
    const links = linksOf(s);
    const current = Math.min(s.current, links.length) - 1;
    const items = links.map((l, i) => `        <li><a class="navigation-bar__link" href="#"${i === current ? ' aria-current="page"' : ''}>${escapeHtml(l)}</a></li>`);
    const html = [
      '<header class="navigation-bar">',
      '  <div class="navigation-bar__inner">',
      `    <a class="navigation-bar__logo" href="#">${escapeHtml(s.siteName || 'Site name')}</a>`,
      '    <nav class="navigation-bar__nav" aria-label="Main">',
      '      <ul class="navigation-bar__links">',
      ...items,
      '      </ul>',
      '    </nav>',
      hasCta(s) && `    <a class="navigation-bar__cta" href="#">${escapeHtml(s.ctaLabel || 'Get started')}</a>`,
      '  </div>',
      '</header>',
    ].filter(Boolean).join('\n');

    const css = sheet(
      rule('.navigation-bar', [
        'box-sizing: border-box;', 'width: 100%;', `background: ${s.background};`, `color: ${s.textColour};`, `font-family: ${fontStack(t)};`,
        hasBorder(s) && `border-bottom: 1px solid ${s.borderColour};`,
        s.edge === 'shadow' && 'box-shadow: 0 2px 8px rgb(0 0 0 / 0.12);',
        s.sticky && 'position: sticky;', s.sticky && 'top: 0;', s.sticky && 'z-index: 10;',
      ]),
      rule('.navigation-bar__inner', [
        'box-sizing: border-box;', 'display: flex;', 'flex-wrap: wrap;', 'align-items: center;', 'gap: 8px 24px;',
        `min-height: ${s.height}px;`, 'padding: 8px 24px;',
      ]),
      rule('.navigation-bar__logo', [`color: ${s.textColour};`, 'font-size: 20px;', 'font-weight: 700;', 'text-decoration: none;']),
      rule('.navigation-bar__nav', ['flex: 1 1 auto;']),
      rule('.navigation-bar__links', [
        'display: flex;', 'flex-wrap: wrap;', `justify-content: ${ALIGN[s.align].css};`, `gap: ${pill(s) ? 4 : 12}px;`,
        'margin: 0;', 'padding: 0;', 'list-style: none;',
      ]),
      rule('.navigation-bar__link', [
        'display: inline-flex;', 'align-items: center;', 'min-height: 40px;', `padding: 0 ${pill(s) ? 14 : 6}px;`,
        `border-radius: ${pill(s) ? 999 : 4}px;`, `color: ${s.textColour};`, 'font-size: 15px;', 'font-weight: 500;', 'text-decoration: none;',
      ]),
      rule('.navigation-bar__link:hover:not([aria-current="page"])', pill(s)
        ? [`background: ${mixHex(s.textColour, s.background, 0.06)};`]
        : ['text-decoration: underline;', 'text-underline-offset: 6px;']),
      rule('.navigation-bar__link[aria-current="page"]', {
        underline: [`color: ${s.currentColour};`, 'font-weight: 600;', 'text-decoration: underline;', 'text-decoration-thickness: 2px;', 'text-underline-offset: 6px;'],
        pill: [`background: ${currentFill(s)};`, `color: ${s.currentColour};`, 'font-weight: 600;'],
        bold: [`color: ${s.currentColour};`, 'font-weight: 700;'],
      }[s.currentStyle]),
      rule('.navigation-bar__logo:focus-visible,\n.navigation-bar__link:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      hasCta(s) && [
        rule('.navigation-bar__cta', [
          'display: inline-flex;', 'align-items: center;', 'min-height: 40px;', 'padding: 0 16px;', `border-radius: ${s.radius}px;`,
          `background: ${s.ctaColour};`, `color: ${t.onAccent};`, 'font-size: 15px;', 'font-weight: 600;', 'text-decoration: none;',
        ]),
        rule('.navigation-bar__cta:hover', [`background: ${mixHex(s.ctaColour, '#000000', 0.85)};`]),
        rule('.navigation-bar__cta:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const links = linksOf(s);
    const current = links[Math.min(s.current, links.length) - 1];
    return [
      `Add a navigation bar (a site header, also called a navbar) across the top of the page: a <header> with the site name "${s.siteName || 'Site name'}" as a link to the home page on the left, then a <nav aria-label="Main"> with a <ul> of links: ${listOf(links.map((l) => `"${l}"`))}.`,
      hasCta(s) ? `At the right end, add a call-to-action link styled as a button, "${s.ctaLabel || 'Get started'}": ${s.ctaColour} background, ${t.onAccent} 15px semibold text, 40px tall, 16px side padding, corner radius ${s.radius}px, about 15% darker on hover.` : '',
      `Put the links ${ALIGN[s.align].words} of the space for links.`,
      `The bar is at least ${s.height}px tall, with 24px side padding and a ${s.background} background. ${{ border: `Draw a 1px ${s.borderColour} line along the bottom.`, shadow: 'Give it a soft shadow along the bottom.', none: 'Do not draw a line or a shadow along the bottom.' }[s.edge]}`,
      `Site name: 20px bold ${s.textColour} text in ${fontWords(t)}. Links: 15px medium ${s.textColour} text, 40px tall for easy tapping.`,
      `Mark the link of the current page, "${current}", with aria-current="page", and show it in ${s.currentColour} with ${CURRENT[s.currentStyle]}${pill(s) ? ` (${currentFill(s)})` : ''}.`,
      pill(s) ? `Hover state: a light ${mixHex(s.textColour, s.background, 0.06)} pill behind the link.` : 'Hover state: underline the link.',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside each link${hasCta(s) ? ' and the button' : ''}.`,
      s.sticky ? 'Make the bar stay at the top of the screen when the page scrolls (position: sticky; top: 0).' : '',
      'On narrow screens, let the links wrap onto a second line, or put them in a navigation drawer that a Menu button opens.',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The site name and links', s.textColour, s.background),
      contrastWarning('The current page link', s.currentColour, currentFill(s)),
      hasCta(s) ? contrastWarning('The button label', t.onAccent, s.ctaColour) : null,
    ];
  },
};
