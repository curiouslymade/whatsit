import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, iconSvg, iconWords } from './icons.js';

// The icons of the menu items. Each one is drawn on a 24 by 24 grid.
defineIcons({
  navBEdit: { label: 'Pencil', material: 'edit', paths: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>' },
  navBCopy: { label: 'Copy', material: 'content_copy', paths: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>' },
  navBShare: { label: 'Share', material: 'share', paths: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4"/><path d="m8.6 13.5 6.8 4"/>' },
  navBFolder: { label: 'Folder', material: 'folder', paths: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>' },
  navBArchive: { label: 'Archive box', material: 'archive', paths: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9"/><path d="M10 13h4"/>' },
  navBPrint: { label: 'Printer', material: 'print', paths: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7Z"/>' },
  navBSettings: { label: 'Gear', material: 'settings', paths: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>' },
  navBMore: { label: 'Three dots', material: 'more_vert', fill: true, paths: '<circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/>' },
});

// The ten item icons. An item gets the icon of the first word of its name.
const ITEM_ICONS = [
  ['navBEdit', ['edit', 'rename', 'change']],
  ['navBCopy', ['copy', 'duplicate']],
  ['navBShare', ['share']],
  ['download', ['download', 'export']],
  ['navBFolder', ['move', 'open']],
  ['navBArchive', ['archive']],
  ['navBPrint', ['print']],
  ['navBSettings', ['settings', 'preferences']],
  ['link', ['link']],
  ['trash', ['delete', 'remove']],
];
const iconFor = (name) => {
  const word = name.toLowerCase().split(/[^a-z]+/).find(Boolean) ?? '';
  return ITEM_ICONS.find(([, words]) => words.includes(word))?.[0] ?? '';
};

const SHADOWS = {
  none: { css: '', words: 'no shadow' },
  small: { css: '0 2px 8px rgb(0 0 0 / 0.15)', words: 'a small shadow' },
  large: { css: '0 8px 24px rgb(0 0 0 / 0.2)', words: 'a large, soft shadow' },
};

const SEPARATOR = '---';
const FALLBACK_ITEMS = ['Edit', 'Delete'];

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const filled = (s) => s.buttonVariant === 'filled';
const iconOnly = (s) => s.trigger === 'icon';

// The lines of the menu: item names and separators. A separator is never first, last or doubled.
function linesOf(s) {
  const raw = String(s.items ?? '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 12);
  const out = [];
  for (const line of raw) {
    const sep = /^-{3,}$/.test(line);
    if (sep && (!out.length || out.at(-1) === SEPARATOR)) continue;
    out.push(sep ? SEPARATOR : line);
  }
  while (out.at(-1) === SEPARATOR) out.pop();
  return out.length ? out : FALLBACK_ITEMS;
}
// The destructive item is the last line, when the setting is on.
const dangerIndex = (s, lines) => (s.destructive ? lines.length - 1 : -1);

export default {
  id: 'dropdown-menu',
  name: 'Dropdown menu',
  // The gallery tile, the hover card and the Theme window show a simple example: an open menu with no icons.
  thumb: { itemIcons: false, items: 'Edit\nDuplicate\n---\nDelete' },
  group: 'Navigation',
  aliases: ['menu button', 'action menu', 'overflow menu', 'kebab menu', 'context menu', 'more menu'],
  phrases: [
    'three dots that open a list',
    'button that opens a small list',
    'list of actions under a button',
    'more options menu',
    'edit and delete options list',
    'small menu that pops down',
    'menu that appears when you click',
    'arrow button with a list of actions',
  ],
  summary: 'A button that opens a short list of actions, such as "Edit" or "Delete".',
  use: 'Use a dropdown menu to group actions that do not fit on the screen, or that people use less often. To choose a value in a form, use a select.',
  lookalikes: [
    { name: 'Select', note: 'A select lets you choose a value for a form, for example a country. A dropdown menu does an action.' },
    { name: 'Split button', note: 'A split button has a main action and a small arrow beside it that opens the other actions.' },
    { name: 'Popover', note: 'A popover can hold any content, for example a short form. A dropdown menu holds only a list of actions.' },
    { name: 'Navigation bar', note: 'A navigation bar holds links to the pages of a site. Its links can open a list of more links, but those are links, not actions.' },
  ],
  behaviour: 'dropdown-menu',
  controls: [
    { key: 'label', type: 'text', label: 'Button label', default: 'Options', help: 'With "Three dots only", the label is hidden, but screen readers still read it.' },
    {
      key: 'items', type: 'textarea', label: 'Menu items (one on each line)', default: 'Edit\nDuplicate\nShare\nArchive\n---\nDelete',
      help: 'Write three hyphens on their own line to add a line between groups of items.',
    },
    {
      key: 'trigger', type: 'choice', section: 'Content', label: 'Button shows', default: 'label',
      options: [{ value: 'label', label: 'Label and arrow' }, { value: 'icon', label: 'Three dots only' }],
    },
    {
      key: 'itemIcons', type: 'toggle', section: 'Content', label: 'Icons before items', default: true,
      help: 'Items that start with words such as Edit, Share, Download or Delete get a matching icon. Need another icon? Find one in Google’s icon library.',
      helpLink: ICON_HELP.helpLink,
    },
    { key: 'destructive', type: 'toggle', section: 'Content', label: 'Last item is destructive', default: true, help: 'Shows the last item in the error colour, as a warning. Use it for an action that is hard to undo, for example Delete.' },
    {
      key: 'align', type: 'choice', label: 'Menu lines up with', default: 'left',
      help: 'Pick Right edge when the button is near the right side of the page, so the menu stays on the screen.',
      options: [{ value: 'left', label: 'Left edge' }, { value: 'right', label: 'Right edge' }],
    },
    { key: 'width', type: 'range', label: 'Menu width', min: 160, max: 320, step: 8, unit: 'px', default: 200 },
    {
      key: 'buttonVariant', type: 'choice', label: 'Button style', default: 'outlined',
      options: [{ value: 'filled', label: 'Filled' }, { value: 'outlined', label: 'Outlined' }],
    },
    { key: 'buttonColour', type: 'colour', label: 'Button colour', from: (s) => (s.buttonVariant === 'filled' ? 'accent' : 'link') },
    { key: 'buttonTextColour', type: 'colour', label: 'Button label colour', from: 'onAccent', showIf: filled },
    { key: 'menuColour', type: 'colour', label: 'Menu colour', from: 'surface' },
    { key: 'itemColour', type: 'colour', label: 'Item text colour', from: 'text' },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 16, step: 1, unit: 'px', from: 'radius' },
    {
      key: 'shadow', type: 'choice', label: 'Menu shadow', default: 'small',
      options: [{ value: 'none', label: 'None' }, { value: 'small', label: 'Small' }, { value: 'large', label: 'Large' }],
    },
  ],

  render(s, t) {
    const label = escapeHtml(s.label || 'Options');
    const lines = linesOf(s);
    const danger = dangerIndex(s, lines);
    const open = false; // A real menu is closed when the page loads. The preview opens it (see previewCss).
    const anyIcon = s.itemIcons && lines.some((l) => l !== SEPARATOR && iconFor(l));

    const items = lines.map((line, i) => {
      if (line === SEPARATOR) return '    <li class="dropdown-menu__separator" role="separator"></li>';
      const key = anyIcon ? iconFor(line) : '';
      const mark = anyIcon ? (key ? iconSvg(key, 18, 'dropdown-menu__icon') : '<span class="dropdown-menu__icon" aria-hidden="true"></span>') : '';
      const cls = i === danger ? 'dropdown-menu__item dropdown-menu__item--danger' : 'dropdown-menu__item';
      return `    <li role="none"><button class="${cls}" type="button" role="menuitem" tabindex="-1">${mark}<span>${escapeHtml(line)}</span></button></li>`;
    });
    const inner = iconOnly(s) ? iconSvg('navBMore', 20) : `<span>${label}</span>${iconSvg('chevronDown', 18, 'dropdown-menu__arrow')}`;
    const html = [
      '<div class="dropdown-menu">',
      `  <button class="dropdown-menu__button" id="dropdown-menu-button" type="button" aria-haspopup="menu" aria-expanded="${open}" aria-controls="dropdown-menu-list"${iconOnly(s) ? ` aria-label="${label}"` : ''}>${inner}</button>`,
      `  <ul class="dropdown-menu__list" id="dropdown-menu-list" role="menu" aria-labelledby="dropdown-menu-button"${open ? '' : ' hidden'}>`,
      ...items,
      '  </ul>',
      '</div>',
    ].join('\n');

    const shadow = SHADOWS[s.shadow].css;
    const hover = mixHex(s.itemColour, s.menuColour, 0.08);
    const css = sheet(
      rule('.dropdown-menu', ['position: relative;', 'display: inline-block;', `font-family: ${fontStack(t)};`]),
      rule('.dropdown-menu__button', [
        'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'gap: 6px;', 'box-sizing: border-box;',
        'min-height: 40px;', iconOnly(s) ? 'width: 40px;' : 'padding: 0 12px 0 16px;',
        filled(s) ? 'border: 0;' : `border: 1px solid ${s.buttonColour};`, `border-radius: ${s.radius}px;`,
        `background: ${filled(s) ? s.buttonColour : 'transparent'};`, `color: ${filled(s) ? s.buttonTextColour : s.buttonColour};`,
        'font: inherit;', 'font-size: 15px;', 'font-weight: 600;', 'cursor: pointer;',
      ]),
      rule('.dropdown-menu__button:hover', [`background: ${filled(s) ? mixHex(s.buttonColour, '#000000', 0.85) : mixHex(s.buttonColour, t.background, 0.1)};`]),
      !iconOnly(s) && rule('.dropdown-menu__arrow', ['transition: transform 150ms ease-out;']),
      !iconOnly(s) && rule('.dropdown-menu__button[aria-expanded="true"] .dropdown-menu__arrow', ['transform: rotate(180deg);']),
      rule('.dropdown-menu__list', [
        'position: absolute;', 'top: calc(100% + 4px);', `${s.align}: 0;`, 'z-index: 10;',
        'box-sizing: border-box;', `width: ${s.width}px;`, 'max-width: calc(100vw - 32px);', 'margin: 0;', 'padding: 4px;', 'list-style: none;',
        `border: 1px solid ${mixHex(t.border, s.menuColour, 0.5)};`, `border-radius: ${s.radius}px;`, `background: ${s.menuColour};`,
        shadow && `box-shadow: ${shadow};`,
      ]),
      rule('.dropdown-menu__list[hidden]', ['display: none;']),
      rule('.dropdown-menu__item', [
        'display: flex;', 'align-items: center;', 'gap: 10px;', 'box-sizing: border-box;', 'width: 100%;', 'min-height: 36px;', 'padding: 0 12px;',
        'border: 0;', `border-radius: ${Math.max(0, s.radius - 4)}px;`, 'background: transparent;', `color: ${s.itemColour};`,
        'font: inherit;', 'font-size: 15px;', 'text-align: left;', 'cursor: pointer;',
      ]),
      rule('.dropdown-menu__item:hover,\n.dropdown-menu__item:focus', [`background: ${hover};`]),
      rule('.dropdown-menu__button:focus-visible,\n.dropdown-menu__item:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      danger >= 0 && rule('.dropdown-menu__item--danger', [`color: ${t.error};`]),
      anyIcon && rule('.dropdown-menu__icon', ['flex: none;', 'width: 18px;', 'height: 18px;']),
      lines.includes(SEPARATOR) && rule('.dropdown-menu__separator', ['height: 1px;', 'margin: 4px 0;', `background: ${mixHex(t.border, s.menuColour, 0.5)};`]),
      rule('@media (prefers-reduced-motion: reduce)', ['.dropdown-menu__arrow { transition: none; }']),
    );
    // In the preview, the menu opens down from the top of the box, on the side it lines up with, so it stays inside.
    // On this page only, the menu shows open, so you can see it. The small pictures run no script,
    // so CSS shows the list there. The preview opens it with the behaviour.
    const previewCss = `:host([inert]) .dropdown-menu__list { display: block; } .stage { align-items: start; justify-items: ${s.align === 'left' ? 'start' : 'end'}; padding: 12px 16px; box-sizing: border-box; }`;
    return { html, css, previewCss };
  },

  prompt(s, t) {
    const lines = linesOf(s);
    const danger = dangerIndex(s, lines);
    const anyIcon = s.itemIcons && lines.some((l) => l !== SEPARATOR && iconFor(l));
    const named = lines.map((l) => {
      if (l === SEPARATOR) return 'a separator line';
      const key = anyIcon ? iconFor(l) : '';
      return `"${l}"${key ? ` (with an 18px ${iconWords(key)})` : ''}`;
    });
    const label = s.label || 'Options';
    return [
      'Add a dropdown menu (also called a menu button or an action menu): a button that opens a list of actions.',
      iconOnly(s)
        ? `The button is a 40px square that shows only a three-dot icon (Material Symbols: more_vert), with aria-label="${label}".`
        : `The button shows "${label}" and an 18px chevron icon (Material Symbols: expand_more) that turns upside down when the menu is open. Hide the chevron from screen readers.`,
      filled(s)
        ? `Button style: ${s.buttonColour} background, ${s.buttonTextColour} 15px semibold ${fontWords(t)}, 40px tall, ${s.radius}px corner radius. Darken it by about 15% on hover.`
        : `Button style: transparent background with a 1px ${s.buttonColour} border, ${s.buttonColour} 15px semibold ${fontWords(t)}, 40px tall, ${s.radius}px corner radius. Add a light tint of ${s.buttonColour} on hover.`,
      `Menu items, in order: ${named.join(', ')}.`,
      anyIcon ? 'Put the icons before the item names, and leave the same space before an item that has no icon, so the names line up. Hide the icons from screen readers.' : '',
      danger >= 0 ? `"${lines[danger]}" is a destructive action: show it in the error colour, ${t.error}.` : '',
      `The menu opens 4px below the button and lines up with its ${s.align} edge. It is ${s.width}px wide, with a ${s.menuColour} background, a 1px ${mixHex(t.border, s.menuColour, 0.5)} border, corner radius ${s.radius}px, 4px padding and ${SHADOWS[s.shadow].words}. Items are 36px tall, with 15px ${s.itemColour} text, and a ${mixHex(s.itemColour, s.menuColour, 0.08)} background on hover and on focus.`,
      'The menu is closed when the page loads.',
      'Follow the ARIA Authoring Practices menu button pattern. Use a <button> with aria-haspopup="menu", aria-controls and aria-expanded ("true" when open). Use a <ul role="menu"> labelled by the button, with <li role="none"> around each <button role="menuitem" tabindex="-1">, and role="separator" for separators.',
      'Keyboard: Enter, Space or Down Arrow on the button opens the menu and moves focus to the first item. Up Arrow opens it on the last item. In the menu, Up and Down Arrow move between items and wrap at the ends, Home and End go to the first and last item, and a letter key goes to the next item that starts with it. Escape closes the menu and returns focus to the button. Tab closes it.',
      'Choosing an item closes the menu and returns focus to the button. A click outside the menu closes it.',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the button and each item.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const lines = linesOf(s);
    return [
      filled(s)
        ? contrastWarning('The button label', s.buttonTextColour, s.buttonColour)
        : contrastWarning('The button label', s.buttonColour, t.background),
      contrastWarning('The menu items', s.itemColour, s.menuColour),
      contrastWarning('The menu items on hover', s.itemColour, mixHex(s.itemColour, s.menuColour, 0.08)),
      dangerIndex(s, lines) >= 0 ? contrastWarning('The destructive item', t.error, s.menuColour) : null,
    ];
  },
};
