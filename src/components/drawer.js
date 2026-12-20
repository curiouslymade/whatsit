import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import {
  animationRules, backdropControls, backdropWords, closeButton, closeRules, closeWords, lines,
  previewRules, triggerRules, triggerWords, withOpacity,
} from './overlay-style.js';

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const modal = (s) => s.modal;
// Without a Close button, a click on the backdrop must close a modal drawer, or a phone user is stuck.
const backdropCloses = (s) => s.modal && (!s.showClose || s.backdropClose);
const left = (s) => s.side === 'left';

// The corners on the inner edge are round. The corners on the edge of the screen are square.
const corners = (s) => (left(s) ? `0 ${s.radius}px ${s.radius}px 0` : `${s.radius}px 0 0 ${s.radius}px`);

export default {
  id: 'drawer',
  name: 'Drawer',
  // The gallery tile, the hover card and the Theme window show a simple example: two short items.
  thumb: { items: 'Sam replied to you\nYour export is ready' },
  group: 'Overlays',
  aliases: ['side sheet', 'off-canvas panel', 'side panel', 'slide-over', 'flyout panel'],
  phrases: [
    'panel that slides in from the side',
    'side panel over the page',
    'panel that slides out from the right edge',
    'details panel that opens from the side',
    'filters panel that slides in',
    'tall box that comes in from the edge',
    'shopping basket that slides out',
    'settings sliding in from the right',
  ],
  summary: 'A panel that slides in from the side of the screen, over the page, and slides out again.',
  use: 'Use a drawer for extra content or settings that people need for a short time, for example filters, a basket or notifications. For the main links of a site, use a navigation drawer.',
  lookalikes: [
    { name: 'Navigation drawer', note: 'A navigation drawer is a drawer that holds the main links of the site, and opens from a menu button.' },
    { name: 'Bottom sheet', note: 'A bottom sheet slides up from the bottom of a phone screen, not in from the side.' },
    { name: 'Modal dialog', note: 'A modal dialog opens in the middle of the screen, and is usually smaller.' },
  ],
  behaviour: 'drawer',
  controls: [
    { key: 'title', type: 'text', label: 'Title', default: 'Notifications' },
    {
      key: 'items', type: 'textarea', label: 'Content (one item on each line)',
      default: 'Sam replied to your comment\nYour export is ready to download\nNew sign-in on a Windows computer\nYour plan renews next week',
    },
    { key: 'triggerLabel', type: 'text', label: 'Button that opens it', default: 'Show notifications' },
    { key: 'showClose', type: 'toggle', section: 'Content', label: 'Close button (cross)', default: true },
    {
      key: 'side', type: 'choice', label: 'Side', default: 'right',
      options: [{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }],
    },
    { key: 'width', type: 'range', label: 'Width', min: 240, max: 480, step: 20, unit: 'px', default: 320 },
    { key: 'radius', type: 'range', label: 'Corner radius (inner edge)', min: 0, max: 32, step: 1, unit: 'px', default: 0 },
    { key: 'background', type: 'colour', label: 'Panel colour', from: 'surface' },
    {
      key: 'modal', type: 'toggle', label: 'Block the page while it is open (modal)', default: true,
      help: 'A modal drawer dims the page and keeps the focus inside. Without it, people can still use the page.',
    },
    ...backdropControls(modal, 40),
    { key: 'backdropClose', type: 'toggle', label: 'A click on the backdrop closes it', default: true, showIf: (s) => s.modal && s.showClose, help: 'The backdrop is the dim layer beside the drawer. With this on, a click there closes the drawer.' },
    { key: 'animate', type: 'toggle', label: 'Slide in', default: true },
  ],

  render(s, t) {
    const items = lines(s.items);
    const attrs = [
      modal(s) && ' data-modal',
      backdropCloses(s) && ' data-backdrop-close',
    ].filter(Boolean).join('');
    const html = dedent(`
      <div class="drawer">
        <button class="drawer__trigger" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="drawer-panel">${escapeHtml(s.triggerLabel || 'Open drawer')}</button>
        <dialog class="drawer__panel" id="drawer-panel" aria-labelledby="drawer-title"${attrs}>
          <div class="drawer__head">
            <h2 class="drawer__title" id="drawer-title">${escapeHtml(s.title || 'Drawer')}</h2>
            ${when(s.showClose, closeButton('drawer__close'))}
          </div>
          ${when(items.length, '<ul class="drawer__list">')}
          ${when(items.length, items.map((i) => `  <li class="drawer__item">${escapeHtml(i)}</li>`).join('\n          '))}
          ${when(items.length, '</ul>')}
        </dialog>
      </div>
    `);

    const backdrop = modal(s) ? withOpacity(s.backdropColour, s.backdropOpacity) : null;
    const css = sheet(
      triggerRules('.drawer__trigger', t),
      rule('.drawer__panel', [
        'position: fixed;', `inset: ${left(s) ? '0 auto 0 0' : '0 0 0 auto'};`,
        'box-sizing: border-box;', `width: min(${s.width}px, 100% - 48px);`, 'height: 100%;', 'max-width: none;', 'max-height: none;',
        'margin: 0;', 'padding: 0;', 'border: 0;', `border-radius: ${corners(s)};`, 'overflow-y: auto;',
        `background: ${s.background};`, `color: ${t.text};`, `font-family: ${fontStack(t)};`, 'box-shadow: 0 0 32px rgb(0 0 0 / 0.2);',
      ]),
      modal(s) && rule('.drawer__panel::backdrop', [`background: ${backdrop};`]),
      s.animate && animationRules('.drawer__panel', 'drawer', `transform: translateX(${left(s) ? '-100%' : '100%'});`, { backdrop: modal(s), ms: 250 }),
      rule('.drawer__head', [
        'display: flex;', 'align-items: center;', 'justify-content: space-between;', 'gap: 16px;', 'box-sizing: border-box;', 'min-height: 64px;',
        `padding: 12px ${s.showClose ? 12 : 24}px 12px 24px;`, `border-bottom: 1px solid ${t.border};`,
      ]),
      rule('.drawer__title', ['margin: 0;', 'font-size: 18px;', 'font-weight: 600;', 'line-height: 1.3;']),
      s.showClose && closeRules('.drawer__close', t.muted, s.background, t),
      items.length && [
        rule('.drawer__list', ['margin: 0;', 'padding: 0;', 'list-style: none;']),
        rule('.drawer__item', ['padding: 16px 24px;', `border-bottom: 1px solid ${mixHex(t.border, s.background, 0.35)};`, 'font-size: 15px;', 'line-height: 1.4;']),
      ],
    );

    // In the preview, the button sits on the other side of the box, so the open drawer does not hide it.
    const previewCss = previewRules(t, { root: '.drawer', panel: '.drawer__panel', height: 360, backdrop },
      rule('.drawer', [`justify-items: ${left(s) ? 'end' : 'start'};`]));
    return { html, css, previewCss };
  },

  prompt(s, t) {
    const items = lines(s.items);
    const side = left(s) ? 'left' : 'right';
    return [
      `Add a drawer (also called a side sheet or an off-canvas panel): a panel that slides in from the ${side} edge of the screen, over the page.`,
      triggerWords(s.triggerLabel || 'Open drawer', t),
      'Give that button aria-expanded ("false" when closed, "true" when open) and aria-controls the panel.',
      modal(s)
        ? 'Build the panel with the native <dialog> element, and open it with showModal(), so the rest of the page is inert and the keyboard focus stays in the drawer.'
        : 'Build the panel with the native <dialog> element, and open it with show(): it is not modal, so people can still use the page while it is open. The same button closes it again.',
      `Make it full height, fixed to the ${side} edge (position: fixed), ${s.width}px wide but never wider than the screen minus 48px, with a ${s.background} background, ${t.text} text, ${fontWords(t)} and a soft shadow.${s.radius ? ` Round the two corners on the inner edge with a ${s.radius}px radius. Keep the corners on the edge of the screen square.` : ''} If the content is taller than the screen, the drawer scrolls.`,
      `At the top, a header 64px tall with a 1px ${t.border} line below it, and the heading "${s.title || 'Drawer'}" (an <h2>, 18px semibold) on the left${s.showClose ? `, and ${closeWords(t.muted)} on the right` : ''}.`,
      items.length ? `Below the header, a list (<ul>) of ${items.length} items, each with 16px by 24px padding, 15px text and a thin line below: ${items.map((i) => `"${i}"`).join(', ')}.` : '',
      modal(s) ? `Style the ::backdrop: ${backdropWords(s)}.` : '',
      backdropCloses(s) ? 'A click on the backdrop closes the drawer.' : '',
      modal(s) && !backdropCloses(s) ? 'A click on the backdrop does nothing.' : '',
      `The Escape key closes it${s.showClose ? ', as the Close button does' : ''}.`,
      s.animate ? `It slides in from the ${side} in 250ms${modal(s) ? ', and the backdrop fades in' : ''}. For prefers-reduced-motion, fade it in with no movement.` : 'It opens with no animation.',
      `Accessibility: give the panel aria-labelledby the heading. When it opens, the focus moves to the first button or link inside. When it closes, the focus goes back to the button that opened it, and aria-expanded changes to "false".`,
      `Focus state: a 2px ${t.focus} focus ring on each button.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The title', t.text, s.background),
      s.showClose && contrastWarning('The Close button', t.muted, s.background, 3),
    ];
  },
};
