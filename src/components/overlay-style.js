// Shared parts for the overlay components: modal dialog, alert dialog, drawer, bottom sheet, popover,
// lightbox and navigation drawer.
import { rule, sheet } from '../lib/text.js';
import { mixHex } from '../lib/colour.js';
import { fontStack } from '../gallery/theme.js';
import { defineIcons, iconSvg } from './icons.js';

defineIcons({
  // The Close button of each overlay.
  ovClose: { label: 'Cross', material: 'close', paths: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>' },

  // Alert dialog: icons that say why the dialog asks.
  ovWarning: { label: 'Warning', material: 'warning', paths: '<path d="M12 3.5 2.5 20h19L12 3.5Z"/><path d="M12 10v4"/><path d="M12 17h.01"/>' },
  ovError: { label: 'Error', material: 'error', paths: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5"/><path d="M12 16.5h.01"/>' },
  ovInfo: { label: 'Information', material: 'info', paths: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><path d="M12 7.5h.01"/>' },
  ovHelp: { label: 'Question', material: 'help', paths: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4v.6"/><path d="M12 17h.01"/>' },
  ovLogout: { label: 'Sign out', material: 'logout', paths: '<path d="M10 4H5v16h5"/><path d="m15 8 4 4-4 4"/><path d="M19 12H9"/>' },
  ovBlock: { label: 'Block', material: 'block', paths: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>' },
  ovCancel: { label: 'Cross in a circle', material: 'cancel', paths: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6"/><path d="m15 9-6 6"/>' },
  ovReset: { label: 'Reset', material: 'restart_alt', paths: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4v4h4"/>' },

  // Lightbox: the Next arrow. The Previous arrow is the same icon, turned to face left.
  ovChevronDouble: { label: 'Double chevron', material: 'keyboard_double_arrow_right', paths: '<path d="m6 6 6 6-6 6"/><path d="m13 6 6 6-6 6"/>' },
  ovChevronCircle: { label: 'Chevron in a circle', material: 'expand_circle_right', paths: '<circle cx="12" cy="12" r="9"/><path d="m10.5 8 4 4-4 4"/>' },
  ovArrowCircle: { label: 'Arrow in a circle', material: 'arrow_circle_right', paths: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/><path d="m12.5 8.5 3.5 3.5-3.5 3.5"/>' },
  ovArrowTail: { label: 'Long arrow', material: 'arrow_right_alt', paths: '<path d="M3 12h17"/><path d="m16 8 4 4-4 4"/>' },
  ovChevronTall: { label: 'Tall chevron', material: 'arrow_forward_ios', paths: '<path d="m8 3 9 9-9 9"/>' },
  ovPlayCircle: { label: 'Triangle in a circle', material: 'play_circle', paths: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5L10 8.5Z"/>' },
  ovDoubleArrow: { label: 'Solid double arrow', material: 'double_arrow', fill: true, paths: '<path d="M4 5h4l6 7-6 7H4l6-7-6-7Z"/><path d="M11 5h4l6 7-6 7h-4l6-7-6-7Z"/>' },

  // Navigation drawer: the menu button.
  ovMenu: { label: 'Three lines', material: 'menu', paths: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>' },
  ovMenuOpen: { label: 'Lines and arrow', material: 'menu_open', paths: '<path d="M4 6h11"/><path d="M4 12h8"/><path d="M4 18h11"/><path d="m20 9-3 3 3 3"/>' },
  ovMenuNotes: { label: 'Short last line', material: 'notes', paths: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h10"/>' },
  ovMenuTwo: { label: 'Two lines', material: 'short_text', paths: '<path d="M4 9h16"/><path d="M4 15h10"/>' },
  ovDotsV: { label: 'Three dots, upright', material: 'more_vert', fill: true, paths: '<circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/>' },
  ovDotsH: { label: 'Three dots, flat', material: 'more_horiz', fill: true, paths: '<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>' },
  ovApps: {
    label: 'Nine dots', material: 'apps', fill: true,
    paths: [5, 12, 19].flatMap((y) => [5, 12, 19].map((x) => `<circle cx="${x}" cy="${y}" r="1.9"/>`)).join(''),
  },
  ovGrid: { label: 'Four squares', material: 'grid_view', paths: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>' },
  ovList: { label: 'List', material: 'list', paths: '<path d="M9 6h11"/><path d="M9 12h11"/><path d="M9 18h11"/><path d="M4.5 6h.01"/><path d="M4.5 12h.01"/><path d="M4.5 18h.01"/>' },
  ovSidebar: { label: 'Side panel', material: 'side_navigation', paths: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>' },
});

// The ten icons of each set.
export const ALERT_ICONS = ['ovWarning', 'ovError', 'ovInfo', 'ovHelp', 'trash', 'ovLogout', 'ovBlock', 'ovCancel', 'lock', 'ovReset'];
export const ARROW_ICONS = ['chevron', 'arrow', 'caretSide', 'ovChevronDouble', 'ovChevronCircle', 'ovArrowCircle', 'ovArrowTail', 'ovChevronTall', 'ovPlayCircle', 'ovDoubleArrow'];
export const MENU_ICONS = ['ovMenu', 'ovMenuOpen', 'ovMenuNotes', 'ovMenuTwo', 'ovDotsV', 'ovDotsH', 'ovApps', 'ovGrid', 'ovList', 'ovSidebar'];

// A hex colour with an opacity, as an 8-digit hex colour. For example #000000 at 50% is #00000080.
export function withOpacity(hex, percent) {
  return `${hex}${Math.round((percent / 100) * 255).toString(16).padStart(2, '0')}`;
}

// The colour and the opacity of the backdrop: the dim layer between the overlay and the page.
// A backdrop is usually black. Its opacity decides how much of the page shows through.
export function backdropControls(showIf, opacity = 50) {
  return [
    { key: 'backdropColour', type: 'colour', label: 'Backdrop colour', default: '#000000', showIf, help: 'The backdrop is a dim layer over the page. It shows that the rest of the page cannot be used.' },
    { key: 'backdropOpacity', type: 'range', label: 'Backdrop opacity', min: 0, max: 90, step: 5, unit: '%', default: opacity, showIf, help: 'How strongly the backdrop covers the page. At 0% the backdrop is clear. A higher number hides more of the page.' },
  ];
}

export function backdropWords(s) {
  return `${s.backdropColour} at ${s.backdropOpacity}% opacity`;
}

// The focus ring of each control.
export const focusRing = (t, offset = 2) => [`outline: 2px solid ${t.focus};`, `outline-offset: ${offset}px;`];

// A Close button with a cross icon. Its name comes from aria-label, because it shows no words.
export function closeButton(className, type = 'button', label = 'Close') {
  return `<button class="${className}" type="${type}"${type === 'submit' ? ' value="close"' : ''} aria-label="${label}">${iconSvg('ovClose', 20)}</button>`;
}

export function closeRules(selector, colour, background, t, extra = []) {
  return [
    rule(selector, [
      'flex: none;', 'display: inline-grid;', 'place-items: center;', 'width: 40px;', 'height: 40px;', 'padding: 0;',
      'border: 0;', `border-radius: ${Math.min(t.radius, 20)}px;`, 'background: transparent;', `color: ${colour};`, 'cursor: pointer;', ...extra,
    ]),
    rule(`${selector}:hover`, [`background: ${mixHex(colour, background, 0.12)};`]),
    rule(`${selector}:focus-visible`, focusRing(t, 0)),
  ];
}

export const closeWords = (colour) => `a 40px square Close button (a 20px ${colour} cross icon, Material Symbols: close, with aria-label="Close" and a light tint on hover)`;

// The button on the page that opens the overlay. It uses the accent colour of the theme.
export function triggerRules(selector, t) {
  return [
    rule(selector, [
      'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'gap: 8px;', 'min-height: 40px;', 'padding: 0 16px;',
      'border: 0;', `border-radius: ${t.radius}px;`, `background: ${t.accent};`, `color: ${t.onAccent};`,
      `font-family: ${fontStack(t)};`, 'font-size: 15px;', 'font-weight: 600;', 'cursor: pointer;',
    ]),
    rule(`${selector}:hover`, [`background: ${mixHex(t.accent, '#000000', 0.85)};`]),
    rule(`${selector}:focus-visible`, focusRing(t)),
  ];
}

export const triggerWords = (label, t) => `A button labelled "${label}" opens it (a ${t.accent} button with ${t.onAccent} text, 40px tall, ${t.radius}px corners).`;

// The buttons at the bottom of a dialog: a main (primary) button and a second (secondary) button.
export function actionRules(base, t, { fill, ink, background }) {
  return [
    rule(base, [
      'box-sizing: border-box;', 'min-height: 40px;', 'padding: 0 16px;', `border-radius: ${t.radius}px;`,
      'font: inherit;', 'font-size: 15px;', 'font-weight: 600;', 'cursor: pointer;',
    ]),
    rule(`${base}--primary`, ['border: 0;', `background: ${fill};`, `color: ${ink};`]),
    rule(`${base}--primary:hover`, [`background: ${mixHex(fill, '#000000', 0.85)};`]),
    rule(`${base}--secondary`, [`border: 1px solid ${t.border};`, 'background: transparent;', `color: ${t.text};`]),
    rule(`${base}--secondary:hover`, [`background: ${mixHex(t.text, background, 0.06)};`]),
    rule(`${base}:focus-visible`, focusRing(t)),
  ];
}

// The opening animation. "move" is where the movement starts, for example 'transform: scale(0.95);'.
// Without "move", the overlay only fades in. People who ask for less motion get only the fade.
export function animationRules(selector, name, move, { backdrop = true, ms = 200 } = {}) {
  return [
    rule(`${selector}[open]`, [`animation: ${name}-${move ? 'in' : 'fade'} ${ms}ms ease-out;`]),
    backdrop && rule(`${selector}[open]::backdrop`, [`animation: ${name}-fade ${ms}ms ease-out;`]),
    move && rule(`@keyframes ${name}-in`, [`from { ${move} }`]),
    rule(`@keyframes ${name}-fade`, ['from { opacity: 0; }']),
    move && rule('@media (prefers-reduced-motion: reduce)', [`${selector}[open] { animation-name: ${name}-fade; }`]),
  ];
}

// The preview keeps an overlay inside the box of the example.
// The box stands for the page: it gets a thin frame, and the overlay is placed in it with
// position: absolute. The backdrop is drawn on the box, because a dialog that show() opens has no
// ::backdrop. The small drawings (the gallery tile and the hover card) are inert and have no
// behaviour, so they show the overlay open with CSS, as the live preview does at the start.
export function previewRules(t, { root, panel, height = 340, display = 'block', backdrop = null }, ...extra) {
  return sheet(
    rule('.stage', ['align-items: stretch;', 'justify-items: stretch;']),
    rule(root, [
      'position: relative;', 'box-sizing: border-box;', 'width: 100%;', `min-height: ${height}px;`, 'display: grid;', 'place-items: center;',
      'padding: 16px;', 'overflow: hidden;', `border: 1px solid ${mixHex(t.border, t.background, 0.5)};`, `border-radius: ${t.radius}px;`,
    ]),
    rule(`:host([inert]) ${root}`, ['min-height: 0;']),
    rule(panel, ['position: absolute;', 'z-index: 2;']),
    rule(`:host([inert]) ${panel}`, [`display: ${display};`, 'overflow: hidden;']),
    backdrop && rule(`${root}:has(${panel}[open])::before,\n:host([inert]) ${root}::before`, [
      "content: '';", 'position: absolute;', 'inset: 0;', 'z-index: 1;', `background: ${backdrop};`,
    ]),
    extra,
  );
}

// Text from a textarea: one item on each line. Commas stay in the item.
export function lines(text, max = 8) {
  return String(text ?? '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, max);
}
