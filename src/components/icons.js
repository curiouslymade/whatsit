// The icons that components can show. Each icon is drawn on a 24 by 24 grid in the colour of the text.
// "material" is the name of the nearest icon in Google's Material Symbols library, so a prompt can
// name an icon that an AI tool or a developer can find at https://fonts.google.com/icons.

export const GOOGLE_ICONS = 'https://fonts.google.com/icons';

// The help text and the link under each icon choice.
export const ICON_HELP = {
  help: 'Need a different icon? Find one in Google’s icon library, then put its name in the prompt.',
  helpLink: { href: GOOGLE_ICONS, text: 'Google Fonts icons' },
};

const ICONS = {
  // Actions: for buttons.
  arrow: { label: 'Arrow', material: 'arrow_forward', paths: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>' },
  chevron: { label: 'Chevron', material: 'chevron_right', paths: '<path d="m9 6 6 6-6 6"/>' },
  plus: { label: 'Plus', material: 'add', paths: '<path d="M12 5v14"/><path d="M5 12h14"/>' },
  check: { label: 'Tick', material: 'check', paths: '<path d="M20 6 9 17l-5-5"/>' },
  download: { label: 'Download', material: 'download', paths: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>' },
  send: { label: 'Send', material: 'send', paths: '<path d="M21 3 3 10.5l7 2.5 2.5 7L21 3Z"/><path d="m10 13 4-4"/>' },
  search: { label: 'Search', material: 'search', paths: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>' },
  heart: { label: 'Heart', material: 'favorite', paths: '<path d="M12 20s-7-4.4-7-9.6A4 4 0 0 1 12 7.8a4 4 0 0 1 7 2.6C19 15.6 12 20 12 20Z"/>' },
  star: { label: 'Star', material: 'star', paths: '<path d="m12 3 2.8 5.8 6.2.8-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.8L12 3Z"/>' },
  trash: { label: 'Bin', material: 'delete', paths: '<path d="M4 7h16"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/><path d="M10 11v6"/><path d="M14 11v6"/>' },

  // Fields: shown at the start of a text field, a password field or a select.
  mail: { label: 'Email', material: 'mail', paths: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>' },
  phone: { label: 'Phone', material: 'call', paths: '<path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2Z"/>' },
  user: { label: 'Person', material: 'person', paths: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>' },
  lock: { label: 'Lock', material: 'lock', paths: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>' },
  globe: { label: 'Globe', material: 'language', paths: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/>' },
  link: { label: 'Link', material: 'link', paths: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>' },
  calendar: { label: 'Calendar', material: 'calendar_today', paths: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M8 3v4"/><path d="M16 3v4"/>' },
  pin: { label: 'Place', material: 'location_on', paths: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z"/><circle cx="12" cy="9" r="2.5"/>' },
  card: { label: 'Card', material: 'credit_card', paths: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/>' },

  // Indicators: they show if something is open or closed. "open" says how the icon changes when it opens.
  chevronDown: { label: 'Chevron', material: 'expand_more', open: 'flip', paths: '<path d="m6 9 6 6 6-6"/>' },
  chevronCircle: { label: 'Chevron in a circle', material: 'expand_circle_down', open: 'flip', paths: '<circle cx="12" cy="12" r="9"/><path d="m8 10.5 4 4 4-4"/>' },
  arrowDown: { label: 'Arrow', material: 'arrow_downward', open: 'flip', paths: '<path d="M12 5v14"/><path d="m5 12 7 7 7-7"/>' },
  caretDown: { label: 'Triangle', material: 'arrow_drop_down', open: 'flip', fill: true, paths: '<path d="M7 10h10l-5 5Z"/>' },
  doubleChevron: { label: 'Double chevron', material: 'keyboard_double_arrow_down', open: 'flip', paths: '<path d="m7 6 5 5 5-5"/><path d="m7 13 5 5 5-5"/>' },
  plusMinus: { label: 'Plus and minus', material: 'add, then remove', open: 'minus', paths: '<path d="M5 12h14"/><path class="icon-v" d="M12 5v14"/>' },
  plusCross: { label: 'Plus and cross', material: 'add, then close', open: 'turn45', paths: '<path d="M12 5v14"/><path d="M5 12h14"/>' },
  plusCircle: { label: 'Plus and minus in a circle', material: 'add_circle, then remove_circle', open: 'minus', paths: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/><path class="icon-v" d="M12 8v8"/>' },
  chevronSide: { label: 'Side chevron', material: 'chevron_right', open: 'turn90', paths: '<path d="m9 6 6 6-6 6"/>' },
  caretSide: { label: 'Side triangle', material: 'arrow_right', open: 'turn90', fill: true, paths: '<path d="M10 7v10l5-5Z"/>' },
  upDown: { label: 'Up and down', material: 'unfold_more', paths: '<path d="m7 9 5-5 5 5"/><path d="m7 15 5 5 5-5"/>' },

  // The Show and Hide button of a password field.
  eye: { label: 'Eye', material: 'visibility', paths: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>' },
  eyeOff: { label: 'Eye with a line', material: 'visibility_off', paths: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path d="m3 3 18 18"/>' },
};

// A component file can add its own icons. Each key must be new, so two files cannot change one icon.
// Use the same shape as above: { label, material, paths, fill?, open? }.
export function defineIcons(map) {
  for (const [key, value] of Object.entries(map)) {
    if (ICONS[key]) throw new Error(`The icon "${key}" exists already. Use it, or choose another key.`);
    ICONS[key] = value;
  }
}

// The ten icons of each set.
export const BUTTON_ICONS = ['arrow', 'chevron', 'plus', 'check', 'download', 'send', 'search', 'heart', 'star', 'trash'];
export const FIELD_ICONS = ['mail', 'phone', 'search', 'user', 'lock', 'globe', 'link', 'calendar', 'pin', 'card'];
export const INDICATOR_ICONS = ['chevronDown', 'chevronCircle', 'arrowDown', 'caretDown', 'doubleChevron', 'plusMinus', 'plusCross', 'plusCircle', 'chevronSide', 'caretSide'];
// A select shows that it opens a list. Only icons that point down, or up and down, make sense here.
export const SELECT_ICONS = ['chevronDown', 'caretDown', 'upDown', 'chevronCircle', 'doubleChevron', 'arrowDown'];

export function icon(key) {
  return ICONS[key];
}

// The SVG markup of an icon, hidden from screen readers.
export function iconSvg(key, size = 18, className = '') {
  const i = ICONS[key];
  if (!i) return '';
  const paint = i.fill ? 'fill="currentColor" stroke="none"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  return `<svg${className ? ` class="${className}"` : ''} aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" ${paint}>${i.paths}</svg>`;
}

// The options of an icon choice. "none" adds a first option with no icon.
export function iconOptions(keys, none = false) {
  return [
    ...(none ? [{ value: 'none', label: 'None' }] : []),
    ...keys.map((k) => ({ value: k, label: ICONS[k].label, svg: iconSvg(k, 20) })),
  ];
}

// Words for a prompt, for example: an arrow icon (Material Symbols: arrow_forward).
export function iconWords(key) {
  const i = ICONS[key];
  return i ? `${i.label.toLowerCase()} icon (Material Symbols: ${i.material})` : '';
}
