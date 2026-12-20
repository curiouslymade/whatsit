import { escapeHtml, listOf, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { GOOGLE_ICONS, defineIcons, iconOptions, iconSvg, iconWords } from './icons.js';

// The navigation icons. Tabs, Breadcrumb and Bottom navigation use them too, so they are defined once, here.
defineIcons({
  navAHome: { label: 'Home', material: 'home', paths: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>' },
  navABell: { label: 'Bell', material: 'notifications', paths: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4l2-2Z"/><path d="M10 21h4"/>' },
  navASettings: { label: 'Settings', material: 'tune', paths: '<path d="M4 6h10"/><path d="M18 6h2"/><circle cx="16" cy="6" r="2"/><path d="M4 12h2"/><path d="M10 12h10"/><circle cx="8" cy="12" r="2"/><path d="M4 18h10"/><path d="M18 18h2"/><circle cx="16" cy="18" r="2"/>' },
  navACart: { label: 'Basket', material: 'shopping_cart', paths: '<path d="M3 4h2l2.4 11h11l2-8H6.2"/><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/>' },
  navAChart: { label: 'Chart', material: 'bar_chart', paths: '<path d="M4 20h16"/><path d="M7 16v-5"/><path d="M12 16V6"/><path d="M17 16V9"/>' },
});

// The ten icons of a navigation item.
export const NAV_ICONS = ['navAHome', 'search', 'mail', 'navABell', 'calendar', 'user', 'navASettings', 'heart', 'navACart', 'navAChart'];

// Words that choose an icon for a link, for example "Settings" gets the settings icon.
const KEYWORDS = {
  navAHome: ['home', 'start', 'welcome', 'overview'],
  search: ['search', 'find', 'explore', 'discover', 'browse'],
  mail: ['inbox', 'mail', 'email', 'message', 'chat'],
  navABell: ['notification', 'alert', 'update', 'activity', 'news'],
  calendar: ['calendar', 'event', 'schedule', 'booking', 'diary', 'plan'],
  user: ['profile', 'account', 'team', 'people', 'member', 'user', 'contact'],
  navASettings: ['setting', 'preference', 'option', 'admin', 'tool'],
  heart: ['favourite', 'favorite', 'saved', 'like', 'wishlist'],
  navACart: ['basket', 'cart', 'shop', 'order', 'store', 'bag', 'checkout'],
  navAChart: ['report', 'dashboard', 'analytic', 'stat', 'chart', 'insight', 'result'],
};

// The icon whose words match the label, or the fallback icon.
export function navIconFor(label, fallback) {
  const words = String(label).toLowerCase().split(/[^a-z]+/).filter(Boolean);
  const match = (k) => words.some((w) => KEYWORDS[k].includes(w) || KEYWORDS[k].includes(w.replace(/s$/, '')));
  return NAV_ICONS.find(match) ?? fallback;
}

// The lines of the list: a line that starts with # is a section heading. A number in brackets at the
// end of a line, for example "Inbox (3)", is a count. The result is a list of sections, each with links.
function sectionsOf(s) {
  const lines = String(s.items ?? '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 16);
  const sections = [{ heading: '', links: [] }];
  for (const line of lines) {
    if (line.startsWith('#')) {
      sections.push({ heading: line.replace(/^#+\s*/, '') || 'Section', links: [] });
      continue;
    }
    const m = /^(.+?)\s*\((\d{1,4})\)$/.exec(line);
    sections.at(-1).links.push(m ? { label: m[1], count: m[2] } : { label: line, count: '' });
  }
  const used = sections.filter((x) => x.links.length);
  return used.length ? used : [{ heading: '', links: [{ label: 'Home', count: '' }] }];
}

// "a" or "an" before some words.
const withArticle = (words) => `${/^[aeiou]/i.test(words) ? 'an' : 'a'} ${words}`;

const allLinks = (s) => sectionsOf(s).flatMap((x) => x.links);

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasHeadings = (s) => sectionsOf(s).some((x) => x.heading);
const hasBadges = (s) => allLinks(s).some((l) => l.count);
const collapsible = (s) => s.collapsible && hasHeadings(s);
const filled = (s) => s.currentStyle === 'fill';

const CURRENT = {
  fill: 'a tinted background behind the link',
  bar: 'a 3px bar along its left edge',
  bold: 'no background',
};

// The background of the current link, for the drawing and the contrast check.
const currentFill = (s) => (s.currentStyle === 'fill' ? mixHex(s.currentColour, s.background, 0.12) : s.background);

export default {
  id: 'sidebar-navigation',
  name: 'Sidebar navigation',
  // The gallery tile, the hover card and the Theme window show a short list with no sections or counts.
  thumb: { items: 'Home\nInbox\nCalendar\nSettings' },
  group: 'Navigation',
  aliases: ['side navigation', 'side nav', 'sidebar menu', 'vertical navigation', 'navigation rail'],
  phrases: [
    'list of links down the left side',
    'menu on the side of the page',
    'vertical menu with icons',
    'links panel in an admin dashboard',
    'column of sections on the left',
    'side panel you can collapse',
    'links stacked one under another',
    'menu down the side of an app',
  ],
  summary: 'A vertical list of links at the side of the page, often with icons and section headings.',
  use: 'Use sidebar navigation in an app or a large site with many sections, where people move between them often. On a small site, a navigation bar at the top is simpler.',
  lookalikes: [
    { name: 'Navigation drawer', note: 'A navigation drawer is a sidebar that slides in over the page when you open it, usually on a phone.' },
    { name: 'Table of contents', note: 'A table of contents links to the headings of the current page. Sidebar navigation links to other pages.' },
    { name: 'Navigation bar', note: 'A navigation bar is a row of links across the top of the page.' },
  ],
  controls: [
    {
      key: 'items', type: 'textarea', label: 'Links (one on each line)', default: 'Home\nInbox (3)\nCalendar\nReports\n# Account\nProfile\nNotifications\nSettings',
      help: 'Start a line with # for a section heading. End a line with a number in brackets, as in "Inbox (3)", to show a count.',
    },
    { key: 'current', type: 'range', section: 'Content', label: 'Current page (link number)', min: 1, max: 16, step: 1, unit: '', default: 1, help: 'Marks the link to the page the person is on. 1 is the first link. Section headings do not count.' },
    { key: 'icons', type: 'toggle', section: 'Content', label: 'Icons', default: true },
    {
      key: 'otherIcon', type: 'choice', section: 'Content', label: 'Icon for other links', default: 'navAChart', options: iconOptions(NAV_ICONS), showIf: (s) => s.icons,
      help: 'Links such as Home or Settings get a matching icon. Other links get this one. Need another icon? Put a name from Google’s icon library in the prompt.',
      helpLink: { href: GOOGLE_ICONS, text: 'Google Fonts icons' },
    },
    { key: 'collapsible', type: 'toggle', label: 'Sections open and close', default: false, showIf: hasHeadings, help: 'Each section heading becomes a button that shows or hides the links under it.' },
    {
      key: 'currentStyle', type: 'choice', label: 'Current page style', default: 'fill',
      help: 'How the link to the page the person is on stands out from the other links.',
      options: [{ value: 'fill', label: 'Tinted' }, { value: 'bar', label: 'Side bar' }, { value: 'bold', label: 'Bold' }],
    },
    { key: 'width', type: 'range', label: 'Width', min: 200, max: 320, step: 8, unit: 'px', default: 256 },
    { key: 'background', type: 'colour', label: 'Background colour', from: 'surface' },
    { key: 'textColour', type: 'colour', label: 'Link colour', from: 'text' },
    { key: 'currentColour', type: 'colour', label: 'Current page colour', from: 'link' },
    { key: 'headingColour', type: 'colour', label: 'Section heading colour', from: 'muted', showIf: hasHeadings },
    { key: 'badgeColour', type: 'colour', label: 'Count colour', from: 'accent', showIf: hasBadges },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 20, step: 1, unit: 'px', from: 'radius', showIf: filled },
    { key: 'divider', type: 'toggle', section: 'Style', label: 'Line along the right edge', default: true },
  ],

  render(s, t) {
    const sections = sectionsOf(s);
    const current = Math.min(s.current, allLinks(s).length) - 1;
    let n = -1;
    const link = (l) => {
      n += 1;
      const icon = s.icons ? iconSvg(navIconFor(l.label, s.otherIcon), 20, 'sidebar-navigation__icon') : '';
      const badge = l.count ? `<span class="sidebar-navigation__badge">${escapeHtml(l.count)}</span>` : '';
      return `<li><a class="sidebar-navigation__link" href="#"${n === current ? ' aria-current="page"' : ''}>${icon}<span class="sidebar-navigation__label">${escapeHtml(l.label)}</span>${badge}</a></li>`;
    };
    const list = (links, attrs = '') => [`<ul class="sidebar-navigation__list"${attrs}>`, ...links.map((l) => `  ${link(l)}`), '</ul>'];
    const chevron = iconSvg('chevronDown', 16, 'sidebar-navigation__chevron');

    const blocks = sections.map((x, i) => {
      if (!x.heading) return ['<div class="sidebar-navigation__section">', ...list(x.links).map((l) => `  ${l}`), '</div>'];
      if (collapsible(s)) {
        return [
          '<details class="sidebar-navigation__section" open>',
          `  <summary class="sidebar-navigation__heading">${escapeHtml(x.heading)}${chevron}</summary>`,
          ...list(x.links).map((l) => `  ${l}`),
          '</details>',
        ];
      }
      const id = `sidebar-navigation-heading-${i + 1}`;
      return [
        '<div class="sidebar-navigation__section">',
        `  <h2 class="sidebar-navigation__heading" id="${id}">${escapeHtml(x.heading)}</h2>`,
        ...list(x.links, ` aria-labelledby="${id}"`).map((l) => `  ${l}`),
        '</div>',
      ];
    });
    const html = ['<nav class="sidebar-navigation" aria-label="Main">', ...blocks.flat().map((l) => `  ${l}`), '</nav>'].join('\n');

    const currentInk = s.currentColour;
    const css = sheet(
      rule('.sidebar-navigation', [
        'box-sizing: border-box;', 'width: 100%;', `max-width: ${s.width}px;`, 'padding: 12px;',
        `background: ${s.background};`, `color: ${s.textColour};`, `font-family: ${fontStack(t)};`,
        s.divider && `border-right: 1px solid ${t.border};`,
      ]),
      rule('.sidebar-navigation__section + .sidebar-navigation__section', ['margin-top: 16px;']),
      rule('.sidebar-navigation__list', ['display: grid;', 'gap: 2px;', 'margin: 0;', 'padding: 0;', 'list-style: none;']),
      hasHeadings(s) && rule('.sidebar-navigation__heading', [
        'margin: 0 0 4px;', 'padding: 0 12px;', 'font-size: 12px;', 'font-weight: 700;', 'line-height: 32px;',
        'letter-spacing: 0.06em;', 'text-transform: uppercase;', `color: ${s.headingColour};`,
        collapsible(s) && 'display: flex;', collapsible(s) && 'align-items: center;', collapsible(s) && 'justify-content: space-between;',
        collapsible(s) && 'border-radius: 4px;', collapsible(s) && 'list-style: none;', collapsible(s) && 'cursor: pointer;',
      ]),
      collapsible(s) && [
        rule('.sidebar-navigation__heading::-webkit-details-marker', ['display: none;']),
        rule('.sidebar-navigation__heading:hover', [`background: ${mixHex(s.textColour, s.background, 0.06)};`]),
        rule('.sidebar-navigation__heading:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
        rule('.sidebar-navigation__chevron', ['flex: none;', 'transition: transform 150ms ease-out;']),
        rule('.sidebar-navigation__section[open] .sidebar-navigation__chevron', ['transform: rotate(180deg);']),
        rule('@media (prefers-reduced-motion: reduce)', ['.sidebar-navigation__chevron { transition: none; }']),
      ],
      rule('.sidebar-navigation__link', [
        'display: flex;', 'align-items: center;', 'gap: 12px;', 'min-height: 40px;', 'padding: 0 12px;',
        `border-radius: ${filled(s) ? s.radius : 4}px;`, `color: ${s.textColour};`, 'text-decoration: none;',
        'font-size: 15px;', 'font-weight: 500;',
      ]),
      rule('.sidebar-navigation__link:hover:not([aria-current="page"])', [`background: ${mixHex(s.textColour, s.background, 0.06)};`]),
      rule('.sidebar-navigation__link:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      rule('.sidebar-navigation__link[aria-current="page"]', {
        fill: [`background: ${currentFill(s)};`, `color: ${currentInk};`, 'font-weight: 600;'],
        bar: [`box-shadow: inset 3px 0 0 ${currentInk};`, 'border-radius: 0;', `color: ${currentInk};`, 'font-weight: 600;'],
        bold: [`color: ${currentInk};`, 'font-weight: 700;'],
      }[s.currentStyle]),
      s.icons && rule('.sidebar-navigation__icon', ['flex: none;']),
      rule('.sidebar-navigation__label', ['flex: 1;', 'min-width: 0;']),
      hasBadges(s) && rule('.sidebar-navigation__badge', [
        'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'box-sizing: border-box;',
        'min-width: 22px;', 'height: 22px;', 'padding: 0 7px;', 'border-radius: 11px;',
        `background: ${s.badgeColour};`, `color: ${t.onAccent};`, 'font-size: 12px;', 'font-weight: 700;',
      ]),
    );
    return { html, css };
  },

  prompt(s, t) {
    const sections = sectionsOf(s);
    const links = allLinks(s);
    const current = links[Math.min(s.current, links.length) - 1];
    const words = (l) => `"${l.label}"${s.icons ? ` with ${withArticle(iconWords(navIconFor(l.label, s.otherIcon)))}` : ''}${l.count ? ` and a count of ${l.count}` : ''}`;
    const content = sections.map((x) => (x.heading
      ? `a section headed "${x.heading}" with the links ${listOf(x.links.map(words))}`
      : `the links ${listOf(x.links.map(words))}`));
    return [
      `Add sidebar navigation (a vertical side menu): a <nav aria-label="Main"> that is ${s.width}px wide, with ${listOf(content)}.`,
      'Put each group of links in a <ul> with each link as <a href> in an <li>. Use real links, so they work with a keyboard and open in a new tab.',
      hasHeadings(s)
        ? (collapsible(s)
          ? `Make each section open and close: use a <details open> element with the heading in its <summary>, so it works with a keyboard and a screen reader without JavaScript. Hide the default marker and put a 16px chevron down icon (Material Symbols: expand_more) at the right end of the heading, which turns upside down when the section opens. Animate it in 150ms, and stop the animation for prefers-reduced-motion.`
          : 'Make each section heading an <h2> (or the heading level that fits the page), and connect it to its list with aria-labelledby.')
        : '',
      hasHeadings(s) ? `Section headings: 12px bold capital letters with 0.06em letter spacing, in ${s.headingColour}.` : '',
      `Background ${s.background}, 12px padding${s.divider ? `, and a 1px ${t.border} line along the right edge` : ''}. Links: ${s.textColour}, 15px medium text in ${fontWords(t)}, 40px tall with 12px padding${s.icons ? ' and a 20px icon 12px before the words' : ''}${filled(s) ? `, corner radius ${s.radius}px` : ''}.`,
      s.icons ? 'Hide each icon from screen readers with aria-hidden="true".' : '',
      hasBadges(s) ? `Show each count at the right end of its link in a small 22px tall pill with a ${s.badgeColour} background and 12px bold ${t.onAccent} text. A screen reader reads it after the link name, for example "Inbox 3".` : '',
      `Mark the current page, "${current.label}", with aria-current="page", and show it in ${s.currentColour} ${s.currentStyle === 'bold' ? 'bold' : 'semibold'} text with ${CURRENT[s.currentStyle]}${s.currentStyle === 'fill' ? ` (${currentFill(s)})` : ''}.`,
      `Hover state: a light ${mixHex(s.textColour, s.background, 0.06)} background behind the link. Focus state: a 2px ${t.focus} focus ring, 2px outside the link.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The links', s.textColour, s.background),
      contrastWarning('The current page', s.currentColour, currentFill(s)),
      hasHeadings(s) ? contrastWarning('The section headings', s.headingColour, s.background) : null,
      hasBadges(s) ? contrastWarning('The numbers in the counts', t.onAccent, s.badgeColour) : null,
    ];
  },
};
