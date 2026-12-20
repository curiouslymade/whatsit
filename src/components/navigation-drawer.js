import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, iconOptions, iconSvg, iconWords } from './icons.js';
import {
  MENU_ICONS, animationRules, closeButton, closeRules, closeWords, focusRing, lines, previewRules, withOpacity,
} from './overlay-style.js';

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const left = (s) => s.side === 'left';
const hasSite = (s) => s.showSiteName && s.siteName.trim() !== '';
const hasHead = (s) => hasSite(s) || s.showClose;
// The links. A menu with no links would be empty, so it then shows one link.
const linksOf = (s) => {
  const list = lines(s.links);
  return list.length ? list : ['Home'];
};
const hasCurrent = (s) => s.current >= 1 && s.current <= linksOf(s).length;

// The corners on the inner edge are round. The corners on the edge of the screen are square.
const corners = (s) => (left(s) ? `0 ${s.radius}px ${s.radius}px 0` : `${s.radius}px 0 0 ${s.radius}px`);
// The tint behind the link of the page that is open.
const currentTint = (s) => mixHex(s.currentColour, s.background, 0.12);
// The address of each link: "Home" goes to the home page, the others to a page of their own.
const hrefOf = (label) => {
  const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return slug === 'home' || !slug ? '/' : `/${slug}`;
};

export default {
  id: 'navigation-drawer',
  name: 'Navigation drawer',
  // The gallery tile, the hover card and the Theme window show a simple example: no site name.
  thumb: { showSiteName: false },
  group: 'Overlays',
  aliases: ['hamburger menu', 'mobile menu', 'off-canvas menu', 'side menu', 'menu drawer'],
  phrases: [
    'three lines menu button',
    'menu that slides out from the left',
    'three bars icon that opens links',
    'phone menu with all the pages',
    'side menu that opens from the edge',
    'collapsed menu on small screens',
    'button in the corner that opens the menu',
    'list of site links that slides in',
  ],
  summary: 'A menu button (often three lines, the "hamburger") that opens a panel with the main links of the site.',
  use: 'Use a navigation drawer on small screens, where the links of a navigation bar do not fit. On a large screen, show the links in a navigation bar or a sidebar, so people can see them without a click.',
  lookalikes: [
    { name: 'Navigation bar', note: 'A navigation bar shows the main links all the time, across the top of the page.' },
    { name: 'Sidebar navigation', note: 'Sidebar navigation stays open at the side of the page. A navigation drawer opens over the page and closes again.' },
    { name: 'Drawer', note: 'A drawer is the same kind of panel, but it holds other content, for example filters or a basket.' },
    { name: 'Dropdown menu', note: 'A dropdown menu is a short list that opens just below its button.' },
  ],
  behaviour: 'navigation-drawer',
  controls: [
    { key: 'menuIcon', type: 'choice', section: 'Content', label: 'Menu icon', default: 'ovMenu', options: iconOptions(MENU_ICONS), ...ICON_HELP },
    { key: 'menuWord', type: 'toggle', section: 'Content', label: 'Show the word "Menu"', default: false, help: 'A word next to the icon helps people who do not know what the icon means.' },
    { key: 'links', type: 'textarea', label: 'Links (one on each line)', default: 'Home\nProducts\nPricing\nAbout us\nContact' },
    { key: 'current', type: 'range', section: 'Content', label: 'Current page (link number, 0 for none)', min: 0, max: 8, step: 1, unit: '', default: 1, help: 'The link to the page that people are on. It looks different, and screen readers say that it is the current page.' },
    { key: 'showSiteName', type: 'toggle', section: 'Content', label: 'Site name at the top', default: true },
    { key: 'siteName', type: 'text', label: 'Site name', default: 'Northwind', showIf: (s) => s.showSiteName },
    { key: 'showClose', type: 'toggle', section: 'Content', label: 'Close button (cross)', default: true },
    {
      key: 'side', type: 'choice', label: 'Side', default: 'left',
      options: [{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }],
    },
    { key: 'width', type: 'range', label: 'Width', min: 240, max: 400, step: 20, unit: 'px', default: 300 },
    { key: 'radius', type: 'range', label: 'Corner radius (inner edge)', min: 0, max: 32, step: 1, unit: 'px', default: 0 },
    { key: 'background', type: 'colour', label: 'Panel colour', from: 'surface' },
    { key: 'linkColour', type: 'colour', label: 'Link colour', from: 'text' },
    { key: 'currentColour', type: 'colour', label: 'Current page colour', from: 'link', showIf: hasCurrent },
    { key: 'backdropOpacity', type: 'range', label: 'Backdrop opacity', min: 0, max: 90, step: 5, unit: '%', default: 40, help: 'The backdrop is the dim layer over the page. A higher number makes the page behind it darker.' },
    { key: 'animate', type: 'toggle', label: 'Slide in', default: true },
  ],

  render(s, t) {
    const links = linksOf(s);
    const site = hasSite(s);
    const toggleName = s.menuWord ? '<span class="navigation-drawer__word">Menu</span>' : '';
    const items = links.map((label, i) => `      <li><a class="navigation-drawer__link" href="${escapeHtml(hrefOf(label))}"${i + 1 === s.current ? ' aria-current="page"' : ''}>${escapeHtml(label)}</a></li>`);
    const html = dedent(`
      <div class="navigation-drawer">
        <button class="navigation-drawer__toggle" type="button" aria-expanded="false" aria-controls="navigation-drawer-panel"${s.menuWord ? '' : ' aria-label="Menu"'}>${iconSvg(s.menuIcon, 24)}${toggleName}</button>
        <dialog class="navigation-drawer__panel" id="navigation-drawer-panel" aria-label="Site menu">
          ${when(hasHead(s), '<div class="navigation-drawer__head">')}
          ${when(site, `  <p class="navigation-drawer__site">${escapeHtml(s.siteName.trim())}</p>`)}
          ${when(s.showClose, `  ${closeButton('navigation-drawer__close', 'button', 'Close menu')}`)}
          ${when(hasHead(s), '</div>')}
          <nav class="navigation-drawer__nav" aria-label="Main">
            <ul class="navigation-drawer__list">
        ${items.join('\n        ')}
            </ul>
          </nav>
        </dialog>
      </div>
    `);

    const backdrop = withOpacity('#000000', s.backdropOpacity);
    const css = sheet(
      rule('.navigation-drawer__toggle', [
        'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'gap: 8px;', 'box-sizing: border-box;',
        'min-width: 44px;', 'height: 44px;', `padding: 0 ${s.menuWord ? 14 : 0}px 0 ${s.menuWord ? 10 : 0}px;`,
        `border: 1px solid ${t.border};`, `border-radius: ${t.radius}px;`, `background: ${t.surface};`, `color: ${t.text};`,
        `font-family: ${fontStack(t)};`, 'font-size: 15px;', 'font-weight: 600;', 'cursor: pointer;',
      ]),
      rule('.navigation-drawer__toggle:hover', [`background: ${mixHex(t.text, t.surface, 0.06)};`]),
      rule('.navigation-drawer__toggle:focus-visible', focusRing(t)),
      rule('.navigation-drawer__panel', [
        'position: fixed;', `inset: ${left(s) ? '0 auto 0 0' : '0 0 0 auto'};`,
        'box-sizing: border-box;', `width: min(${s.width}px, 100% - 48px);`, 'height: 100%;', 'max-width: none;', 'max-height: none;',
        'margin: 0;', 'padding: 8px 12px 24px;', 'border: 0;', `border-radius: ${corners(s)};`, 'overflow-y: auto;',
        `background: ${s.background};`, `color: ${t.text};`, `font-family: ${fontStack(t)};`, 'box-shadow: 0 0 32px rgb(0 0 0 / 0.2);',
      ]),
      rule('.navigation-drawer__panel::backdrop', [`background: ${backdrop};`]),
      s.animate && animationRules('.navigation-drawer__panel', 'navigation-drawer', `transform: translateX(${left(s) ? '-100%' : '100%'});`, { ms: 250 }),
      hasHead(s) && rule('.navigation-drawer__head', [
        'display: flex;', 'align-items: center;', 'gap: 12px;', 'min-height: 48px;', 'margin-bottom: 8px;', 'padding-left: 12px;',
        `justify-content: ${site ? 'space-between' : 'flex-end'};`,
      ]),
      site && rule('.navigation-drawer__site', ['margin: 0;', 'font-size: 18px;', 'font-weight: 700;']),
      s.showClose && closeRules('.navigation-drawer__close', t.muted, s.background, t),
      rule('.navigation-drawer__list', ['display: grid;', 'gap: 4px;', 'margin: 0;', 'padding: 0;', 'list-style: none;']),
      rule('.navigation-drawer__link', [
        'display: flex;', 'align-items: center;', 'min-height: 48px;', 'padding: 0 12px;', `border-radius: ${t.radius}px;`,
        `color: ${s.linkColour};`, 'font-size: 16px;', 'font-weight: 500;', 'text-decoration: none;',
      ]),
      rule('.navigation-drawer__link:hover', [`background: ${mixHex(s.linkColour, s.background, 0.06)};`]),
      hasCurrent(s) && rule('.navigation-drawer__link[aria-current="page"]', [`background: ${currentTint(s)};`, `color: ${s.currentColour};`, 'font-weight: 700;']),
      rule('.navigation-drawer__link:focus-visible', focusRing(t, -2)),
    );

    // In the preview, the menu button sits in the top corner of the box, on the side the drawer opens from.
    const previewCss = previewRules(t, { root: '.navigation-drawer', panel: '.navigation-drawer__panel', height: 380, backdrop },
      rule('.navigation-drawer', ['align-items: start;', `justify-items: ${left(s) ? 'start' : 'end'};`]));
    return { html, css, previewCss };
  },

  prompt(s, t) {
    const links = linksOf(s);
    const side = left(s) ? 'left' : 'right';
    const current = hasCurrent(s) ? links[s.current - 1] : '';
    return [
      `Add a navigation drawer (a "hamburger" menu): a menu button that opens a panel from the ${side} edge of the screen with the main links of the site.`,
      `The menu button is a 44px tall <button> with a 24px ${iconWords(s.menuIcon)}${s.menuWord ? ' and the word "Menu" after it (15px semibold)' : ', and aria-label="Menu" because it shows no words'}. Give it a ${t.surface} background, ${t.text} icon, a 1px ${t.border} border and ${t.radius}px corners. Hide the icon from screen readers.`,
      'Give the button aria-expanded ("false" when closed, "true" when open) and aria-controls the panel.',
      `Build the panel with the native <dialog> element with aria-label="Site menu", and open it with showModal(), so the page behind is inert and the keyboard focus stays in the menu. Style the ::backdrop: #000000 at ${s.backdropOpacity}% opacity. A click on the backdrop and the Escape key close it.`,
      `Make the panel full height, fixed to the ${side} edge, ${s.width}px wide but never wider than the screen minus 48px, with a ${s.background} background, ${fontWords(t)}, 12px side padding and a soft shadow.${s.radius ? ` Round the two corners on the inner edge with a ${s.radius}px radius.` : ''} If the links are taller than the screen, the panel scrolls.`,
      hasSite(s) ? `At the top, the site name "${s.siteName.trim()}" (18px bold)${s.showClose ? ` on the left, and ${closeWords(t.muted)} on the right, with aria-label="Close menu"` : ''}.` : '',
      !hasSite(s) && s.showClose ? `At the top right, ${closeWords(t.muted)}, with aria-label="Close menu".` : '',
      `Then a <nav aria-label="Main"> with a list (<ul>) of links: ${links.map((l) => `"${l}"`).join(', ')}. Each link is a full-width block, 48px tall, with 12px side padding, ${t.radius}px corners, 16px medium ${s.linkColour} text, no underline and a light tint on hover.`,
      current ? `Mark the link of the open page, "${current}", with aria-current="page": a ${currentTint(s)} background, ${s.currentColour} bold text.` : '',
      s.animate ? `The panel slides in from the ${side} in 250ms, and the backdrop fades in. For prefers-reduced-motion, fade it in with no movement.` : 'It opens with no animation.',
      'When it opens, the focus moves to the first button or link in the panel. A click on a link closes the menu. When it closes, the focus goes back to the menu button, and aria-expanded changes to "false".',
      `Focus state: a 2px ${t.focus} focus ring on the button and on each link.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The links', s.linkColour, s.background),
      hasCurrent(s) && contrastWarning('The current page link', s.currentColour, currentTint(s)),
      hasSite(s) && contrastWarning('The site name', t.text, s.background),
      s.showClose && contrastWarning('The Close button', t.muted, s.background, 3),
    ];
  },
};
