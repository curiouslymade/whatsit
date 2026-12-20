import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, iconOptions, iconSvg, iconWords } from './icons.js';

// Generic icons for the icon links. They are not the logos of companies.
defineIcons({
  navBRss: { label: 'RSS feed', material: 'rss_feed', paths: '<path d="M5 5a14 14 0 0 1 14 14"/><path d="M5 11a8 8 0 0 1 8 8"/><circle cx="6" cy="18" r="1"/>' },
  navBChat: { label: 'Chat', material: 'chat_bubble', paths: '<path d="M4 5h16v11H9l-5 4V5Z"/>' },
  navBVideo: { label: 'Video', material: 'smart_display', paths: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3Z"/>' },
  navBCamera: { label: 'Camera', material: 'photo_camera', paths: '<path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>' },
});
const SOCIAL_ICONS = ['mail', 'navBRss', 'phone', 'globe', 'navBChat', 'navBVideo', 'navBCamera', 'pin', 'link', 'calendar'];
// The name that a screen reader reads for each icon link.
const SOCIAL_NAMES = {
  mail: 'Email us', navBRss: 'RSS feed', phone: 'Call us', globe: 'Our website', navBChat: 'Chat with us',
  navBVideo: 'Our videos', navBCamera: 'Our photos', pin: 'Find us', link: 'Useful links', calendar: 'Events',
};

const LAYOUTS = {
  columns: 'columns of links side by side, each with a heading, and a bottom row with the copyright line on the left and the icon links on the right',
  centred: 'columns of links with headings, centred on the page, and the copyright line and the icon links centred below them',
  row: 'one row: the copyright line, then all the links in a line with no headings, then the icon links',
};

const ICON_KEYS = ['icon1', 'icon2', 'icon3'];
const FALLBACK_COLUMN = { heading: 'Links', links: ['Contact', 'Privacy'] };

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasHeadings = (s) => s.layout !== 'row';
const hasBorder = (s) => s.topBorder;
const iconShown = (n) => (s) => s.socialCount >= n;

// The columns: a blank line separates two columns. The first line of each column is its heading.
function columnsOf(s) {
  const blocks = String(s.columns ?? '').split(/\n\s*\n/)
    .map((b) => b.split('\n').map((l) => l.trim()).filter(Boolean))
    .filter((b) => b.length)
    .slice(0, 4)
    .map(([heading, ...links]) => ({ heading, links: links.slice(0, 8) }));
  return blocks.length ? blocks : [FALLBACK_COLUMN];
}
const iconsOf = (s) => ICON_KEYS.slice(0, s.socialCount).map((k) => s[k]);
const copyrightOf = (s) => String(s.copyright ?? '').trim();

export default {
  id: 'footer',
  name: 'Footer',
  // The gallery tile, the hover card and the Theme window show a simple example: no icon links.
  thumb: { socialCount: 0 },
  group: 'Navigation',
  aliases: ['site footer', 'page footer', 'footer navigation', 'fat footer'],
  phrases: [
    'bottom of the page with links',
    'copyright line at the bottom',
    'contact details at the bottom of the site',
    'links to privacy and terms',
    'dark area at the end of every page',
    'social media icons at the bottom',
    'small print at the very bottom',
    'columns of links at the end',
  ],
  summary: 'The area at the bottom of every page, with links to other pages, contact details and the copyright line.',
  use: 'Use a footer on every page of a site, for links that people look for at the end, such as Contact, Privacy and Accessibility. Put the main links in the navigation bar too.',
  lookalikes: [
    { name: 'Navigation bar', note: 'A navigation bar is at the top of the page and holds the main links. A footer is at the bottom and holds the other links.' },
    { name: 'Banner', note: 'A banner is a strip with one message, for example about cookies. A footer is the end of each page.' },
    { name: 'Bottom navigation', note: 'Bottom navigation is a row of 3 to 5 buttons fixed to the bottom of a phone screen. A footer scrolls with the page.' },
  ],
  controls: [
    {
      key: 'columns', type: 'textarea', label: 'Columns of links', default: 'Product\nFeatures\nPrices\nUpdates\n\nHelp\nContact us\nQuestions\nGuides\n\nAbout\nOur story\nJobs\nPrivacy',
      help: 'Leave an empty line between columns. The first line of each column is its heading. Up to 4 columns.',
    },
    { key: 'copyright', type: 'text', label: 'Copyright line', default: '© 2026 Example Ltd' },
    {
      key: 'layout', type: 'choice', label: 'Layout', default: 'columns',
      options: [{ value: 'columns', label: 'Columns' }, { value: 'centred', label: 'Centred' }, { value: 'row', label: 'One row' }],
      help: 'One row shows the links without the headings.',
    },
    { key: 'socialCount', type: 'range', section: 'Content', label: 'Icon links', min: 0, max: 3, step: 1, unit: '', default: 2, help: 'Small icons that link to places such as email or social media. Pick 0 for none.' },
    { key: 'icon1', type: 'choice', section: 'Content', label: 'First icon', default: 'mail', options: iconOptions(SOCIAL_ICONS), showIf: iconShown(1), ...ICON_HELP },
    { key: 'icon2', type: 'choice', section: 'Content', label: 'Second icon', default: 'navBRss', options: iconOptions(SOCIAL_ICONS), showIf: iconShown(2), ...ICON_HELP },
    { key: 'icon3', type: 'choice', section: 'Content', label: 'Third icon', default: 'phone', options: iconOptions(SOCIAL_ICONS), showIf: iconShown(3), ...ICON_HELP },
    { key: 'background', type: 'colour', label: 'Background colour', from: 'surface' },
    { key: 'headingColour', type: 'colour', label: 'Heading colour', from: 'text', showIf: hasHeadings },
    { key: 'linkColour', type: 'colour', label: 'Link and icon colour', from: 'muted' },
    {
      key: 'underline', type: 'choice', label: 'Underline links', default: 'hover',
      options: [{ value: 'hover', label: 'On hover' }, { value: 'always', label: 'Always' }],
    },
    { key: 'topBorder', type: 'toggle', section: 'Style', label: 'Line along the top', default: true },
    { key: 'borderColour', type: 'colour', label: 'Line colour', from: 'border', showIf: hasBorder },
  ],

  render(s, t) {
    const columns = columnsOf(s);
    const icons = iconsOf(s);
    const copyright = copyrightOf(s);
    const linkHtml = (text) => `<a class="footer__link" href="#">${escapeHtml(text)}</a>`;
    const copyHtml = copyright && `<p class="footer__copyright">${escapeHtml(copyright)}</p>`;
    const socialHtml = icons.length && [
      '<ul class="footer__social" role="list">',
      ...icons.map((k) => `  <li><a class="footer__social-link" href="#" aria-label="${SOCIAL_NAMES[k]}">${iconSvg(k, 20)}</a></li>`),
      '</ul>',
    ];
    const pad = (lines, n) => lines.map((l) => ' '.repeat(n) + l);

    let body;
    if (hasHeadings(s)) {
      const cols = columns.map((c, i) => [
        '      <div class="footer__column">',
        `        <h2 class="footer__heading" id="footer-heading-${i + 1}">${escapeHtml(c.heading)}</h2>`,
        `        <ul class="footer__list" role="list" aria-labelledby="footer-heading-${i + 1}">`,
        ...c.links.map((l) => `          <li>${linkHtml(l)}</li>`),
        '        </ul>',
        '      </div>',
      ].join('\n'));
      const bottom = (copyHtml || socialHtml) && [
        '  <div class="footer__bottom">',
        copyHtml && `    ${copyHtml}`,
        ...(socialHtml ? pad(socialHtml, 4) : []),
        '  </div>',
      ].filter(Boolean);
      body = [
        '  <nav class="footer__nav" aria-label="Footer">',
        '    <div class="footer__columns">',
        ...cols,
        '    </div>',
        '  </nav>',
        ...(bottom || []),
      ];
    } else {
      const links = columns.flatMap((c) => c.links);
      body = [
        copyHtml && `  ${copyHtml}`,
        '  <nav class="footer__nav" aria-label="Footer">',
        '    <ul class="footer__list" role="list">',
        ...links.map((l) => `      <li>${linkHtml(l)}</li>`),
        '    </ul>',
        '  </nav>',
        ...(socialHtml ? pad(socialHtml, 2) : []),
      ].filter(Boolean);
    }
    const html = [`<footer class="footer footer--${s.layout}">`, ...body, '</footer>'].join('\n');

    const centred = s.layout === 'centred';
    const always = s.underline === 'always';
    const css = sheet(
      rule('.footer', [
        'box-sizing: border-box;', 'width: 100%;', 'padding: 24px;',
        hasBorder(s) && `border-top: 1px solid ${s.borderColour};`,
        `background: ${s.background};`, `color: ${s.linkColour};`,
        `font-family: ${fontStack(t)};`, 'font-size: 14px;', 'line-height: 1.5;',
        centred && 'text-align: center;',
        !hasHeadings(s) && 'display: flex;', !hasHeadings(s) && 'flex-wrap: wrap;', !hasHeadings(s) && 'align-items: center;',
        !hasHeadings(s) && 'justify-content: space-between;', !hasHeadings(s) && 'gap: 12px 24px;',
      ]),
      hasHeadings(s) && [
        rule('.footer__columns', [
          'display: grid;', 'gap: 24px;',
          centred ? 'grid-template-columns: repeat(auto-fit, minmax(96px, 160px));' : 'grid-template-columns: repeat(auto-fit, minmax(96px, 1fr));',
          centred && 'justify-content: center;',
        ]),
        rule('.footer__heading', ['margin: 0 0 8px;', `color: ${s.headingColour};`, 'font-size: 14px;', 'font-weight: 700;']),
      ],
      rule('.footer__list', hasHeadings(s)
        ? ['display: grid;', 'gap: 6px;', 'margin: 0;', 'padding: 0;', 'list-style: none;']
        : ['display: flex;', 'flex-wrap: wrap;', 'gap: 4px 16px;', 'margin: 0;', 'padding: 0;', 'list-style: none;']),
      rule('.footer__link', [`color: ${s.linkColour};`, always ? 'text-decoration: underline;' : 'text-decoration: none;', 'text-underline-offset: 3px;']),
      // On hover, a link that is always underlined changes colour, or gets a thicker line when there are no headings.
      rule('.footer__link:hover', [!always ? 'text-decoration: underline;' : hasHeadings(s) ? `color: ${s.headingColour};` : 'text-decoration-thickness: 2px;']),
      rule('.footer__link:focus-visible,\n.footer__social-link:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      hasHeadings(s) && (copyHtml || icons.length) && rule('.footer__bottom', [
        'display: flex;', 'flex-wrap: wrap;', 'align-items: center;', `justify-content: ${centred ? 'center' : 'space-between'};`,
        centred && 'flex-direction: column;', 'gap: 12px;', 'margin-top: 24px;', 'padding-top: 16px;',
        `border-top: 1px solid ${mixHex(s.linkColour, s.background, 0.25)};`,
      ]),
      copyHtml && rule('.footer__copyright', ['margin: 0;']),
      icons.length && [
        rule('.footer__social', ['display: flex;', 'gap: 4px;', 'margin: 0;', 'padding: 0;', 'list-style: none;']),
        rule('.footer__social-link', [
          'display: inline-grid;', 'place-items: center;', 'width: 40px;', 'height: 40px;', 'border-radius: 50%;', `color: ${s.linkColour};`,
        ]),
        rule('.footer__social-link:hover', [`background: ${mixHex(s.linkColour, s.background, 0.12)};`]),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const columns = columnsOf(s);
    const icons = iconsOf(s);
    const copyright = copyrightOf(s);
    const always = s.underline === 'always';
    return [
      'Add a site footer (a <footer> element at the bottom of every page).',
      `Layout: ${LAYOUTS[s.layout]}.`,
      hasHeadings(s)
        ? `Columns: ${columns.map((c) => `"${c.heading}" with the links ${c.links.map((l) => `"${l}"`).join(', ') || '(none)'}`).join('; ')}. Put the columns in a <nav aria-label="Footer">. Each column is an <h2> heading in 14px bold ${s.headingColour}, and a list of links (<ul role="list">) labelled by that heading with aria-labelledby, 6px apart. Use a CSS grid that puts the columns side by side on wide screens and wraps them on small screens.`
        : `Links: ${columns.flatMap((c) => c.links).map((l) => `"${l}"`).join(', ')}. Put them in one list (<ul role="list">) in a <nav aria-label="Footer">, in a row that wraps, 16px apart.`,
      copyright ? `Copyright line: "${copyright}", in a <p>.` : 'There is no copyright line.',
      icons.length
        ? `Icon links: ${icons.map((k) => `${iconWords(k)}, with aria-label="${SOCIAL_NAMES[k]}"`).join('; ')}. Each is a 40px round link with a 20px icon in ${s.linkColour}, and a light tint of ${s.linkColour} behind it on hover. Hide the icons from screen readers with aria-hidden="true".`
        : '',
      hasHeadings(s) && (copyright || icons.length) ? `Separate the bottom row from the columns with 24px of space and a 1px ${mixHex(s.linkColour, s.background, 0.25)} line.` : '',
      `Style: ${s.background} background, 24px padding, 14px ${fontWords(t)}. Links and the copyright line are ${s.linkColour}, ${always ? 'always underlined' : 'with an underline only on hover'}${always ? (hasHeadings(s) ? `, and change to ${s.headingColour} on hover` : ', with a 2px underline on hover') : ''}.${hasBorder(s) ? ` A 1px ${s.borderColour} line runs along the top of the footer.` : ''}`,
      'Use href values that go to the real pages of the site.',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside each link.`,
    ].filter(Boolean).join(' ');
  },

  checks(s) {
    return [
      hasHeadings(s) ? contrastWarning('The column headings', s.headingColour, s.background) : null,
      contrastWarning('The links', s.linkColour, s.background),
      iconsOf(s).length ? contrastWarning('The icon links on hover', s.linkColour, mixHex(s.linkColour, s.background, 0.12), 3) : null,
    ];
  },
};
