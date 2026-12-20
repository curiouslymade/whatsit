import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import {
  animationRules, backdropControls, backdropWords, closeButton, closeRules, closeWords, focusRing, lines,
  previewRules, triggerRules, triggerWords, withOpacity,
} from './overlay-style.js';

const HEIGHTS = {
  auto: { css: 'auto', words: 'as tall as its content' },
  half: { css: '50%', words: 'half the height of the screen' },
  full: { css: 'calc(100% - 24px)', words: 'the full height of the screen, less 24px at the top' },
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const actions = (s) => s.contentType === 'actions';
// Without a Close button, a click on the backdrop must close the sheet, or a phone user is stuck.
const backdropCloses = (s) => !s.showClose || s.backdropClose;

export default {
  id: 'bottom-sheet',
  name: 'Bottom sheet',
  // The gallery tile, the hover card and the Theme window show a simple example: no Close button.
  thumb: { showClose: false },
  group: 'Overlays',
  aliases: ['action sheet', 'bottom drawer', 'sheet', 'bottom panel'],
  phrases: [
    'panel that slides up from the bottom',
    'phone menu that pops up from the bottom',
    'share options at the bottom of the screen',
    'box you can drag up and down',
    'list of choices that slides up',
    'half screen panel on mobile',
    'card that comes up from the bottom',
    'bottom pop up with a grab handle',
  ],
  summary: 'A panel that slides up from the bottom of a phone screen, with a list of actions or extra content.',
  use: 'Use a bottom sheet on a phone for a short list of actions, for example "Share", or for extra detail, because the bottom of the screen is easy to reach with a thumb. On a large screen, a dropdown menu or a modal dialog is often better.',
  lookalikes: [
    { name: 'Drawer', note: 'A drawer slides in from the side of the screen. A bottom sheet slides up from the bottom.' },
    { name: 'Dropdown menu', note: 'A dropdown menu opens a short list of actions just below its button. A bottom sheet comes up from the bottom of the screen.' },
    { name: 'Modal dialog', note: 'A modal dialog opens in the middle of the screen. A bottom sheet is fixed to the bottom edge.' },
  ],
  behaviour: 'bottom-sheet',
  controls: [
    { key: 'title', type: 'text', label: 'Title', default: 'Share this page' },
    {
      key: 'contentType', type: 'choice', section: 'Content', label: 'Content', default: 'actions',
      options: [{ value: 'actions', label: 'A list of actions' }, { value: 'text', label: 'Text' }],
    },
    { key: 'items', type: 'textarea', label: 'Items (one on each line)', default: 'Copy link\nSend by email\nSend in a message\nPrint' },
    { key: 'triggerLabel', type: 'text', label: 'Button that opens it', default: 'Share' },
    { key: 'showHandle', type: 'toggle', section: 'Content', label: 'Grab handle', default: true, help: 'A short bar at the top. People can drag it down to close the sheet.' },
    { key: 'showClose', type: 'toggle', section: 'Content', label: 'Close button (cross)', default: true },
    {
      key: 'height', type: 'choice', label: 'Height', default: 'auto',
      options: [{ value: 'auto', label: 'Fit the content' }, { value: 'half', label: 'Half' }, { value: 'full', label: 'Full' }],
    },
    { key: 'radius', type: 'range', label: 'Corner radius (top)', min: 0, max: 32, step: 1, unit: 'px', default: 16 },
    { key: 'background', type: 'colour', label: 'Sheet colour', from: 'surface' },
    ...backdropControls(undefined, 40),
    { key: 'backdropClose', type: 'toggle', label: 'A click on the backdrop closes it', default: true, showIf: (s) => s.showClose, help: 'The backdrop is the dim layer above the sheet. With this on, a click there closes the sheet.' },
    { key: 'animate', type: 'toggle', label: 'Slide up', default: true },
  ],

  render(s, t) {
    const items = lines(s.items);
    const content = actions(s)
      ? [
        '<ul class="bottom-sheet__list">',
        ...items.map((i) => `  <li><button class="bottom-sheet__action" type="button">${escapeHtml(i)}</button></li>`),
        '</ul>',
      ]
      : ['<div class="bottom-sheet__body">', ...items.map((i) => `  <p>${escapeHtml(i)}</p>`), '</div>'];
    const html = dedent(`
      <div class="bottom-sheet">
        <button class="bottom-sheet__trigger" type="button" aria-haspopup="dialog">${escapeHtml(s.triggerLabel || 'Open')}</button>
        <dialog class="bottom-sheet__panel" aria-labelledby="bottom-sheet-title"${backdropCloses(s) ? ' data-backdrop-close' : ''}>
          ${when(s.showHandle, '<div class="bottom-sheet__handle" aria-hidden="true"></div>')}
          <div class="bottom-sheet__head">
            <h2 class="bottom-sheet__title" id="bottom-sheet-title">${escapeHtml(s.title || 'Options')}</h2>
            ${when(s.showClose, closeButton('bottom-sheet__close'))}
          </div>
          ${when(items.length, content.join('\n          '))}
        </dialog>
      </div>
    `);

    const backdrop = withOpacity(s.backdropColour, s.backdropOpacity);
    const css = sheet(
      triggerRules('.bottom-sheet__trigger', t),
      rule('.bottom-sheet__panel', [
        'position: fixed;', 'inset: auto 0 0 0;', 'box-sizing: border-box;', 'width: 100%;', 'max-width: 640px;',
        `height: ${HEIGHTS[s.height].css};`, 'max-height: calc(100% - 24px);', 'margin: 0 auto;', 'padding: 0 0 16px;', 'border: 0;',
        `border-radius: ${s.radius}px ${s.radius}px 0 0;`, 'overflow-y: auto;',
        `background: ${s.background};`, `color: ${t.text};`, `font-family: ${fontStack(t)};`, 'box-shadow: 0 -8px 32px rgb(0 0 0 / 0.2);',
      ]),
      rule('.bottom-sheet__panel::backdrop', [`background: ${backdrop};`]),
      s.animate && animationRules('.bottom-sheet__panel', 'bottom-sheet', 'transform: translateY(100%);', { ms: 250 }),
      s.showHandle && [
        // The handle is taller than the bar it draws, so it is easy to drag.
        rule('.bottom-sheet__handle', ['padding: 12px 0 4px;', 'touch-action: none;', 'cursor: grab;']),
        rule('.bottom-sheet__handle::before', [
          "content: '';", 'display: block;', 'width: 36px;', 'height: 4px;', 'margin: 0 auto;', 'border-radius: 2px;', `background: ${t.border};`,
        ]),
      ],
      rule('.bottom-sheet__head', [
        'display: flex;', 'align-items: center;', 'justify-content: space-between;', 'gap: 16px;', 'min-height: 40px;',
        `padding: ${s.showHandle ? 4 : 16}px ${s.showClose ? 12 : 24}px 8px 24px;`,
      ]),
      rule('.bottom-sheet__title', ['margin: 0;', 'font-size: 18px;', 'font-weight: 600;', 'line-height: 1.3;']),
      s.showClose && closeRules('.bottom-sheet__close', t.muted, s.background, t),
      items.length && actions(s) && [
        rule('.bottom-sheet__list', ['margin: 0;', 'padding: 0 8px;', 'list-style: none;']),
        rule('.bottom-sheet__action', [
          'display: flex;', 'align-items: center;', 'box-sizing: border-box;', 'width: 100%;', 'min-height: 48px;', 'padding: 0 16px;',
          'border: 0;', `border-radius: ${t.radius}px;`, 'background: transparent;', `color: ${t.text};`,
          'font: inherit;', 'font-size: 16px;', 'text-align: left;', 'cursor: pointer;',
        ]),
        rule('.bottom-sheet__action:hover', [`background: ${mixHex(t.text, s.background, 0.06)};`]),
        rule('.bottom-sheet__action:focus-visible', focusRing(t, -2)),
      ],
      items.length && !actions(s) && [
        rule('.bottom-sheet__body', ['padding: 0 24px;']),
        rule('.bottom-sheet__body p', ['margin: 0 0 12px;', `color: ${t.muted};`, 'font-size: 16px;', 'line-height: 1.5;']),
      ],
    );

    // In the preview, the button sits at the top of the box, so the open sheet does not hide it.
    const previewCss = previewRules(t, { root: '.bottom-sheet', panel: '.bottom-sheet__panel', height: 400, backdrop },
      rule('.bottom-sheet', ['align-items: start;']));
    return { html, css, previewCss };
  },

  prompt(s, t) {
    const items = lines(s.items);
    const list = items.map((i) => `"${i}"`).join(', ');
    return [
      'Add a bottom sheet (also called an action sheet): a panel that slides up from the bottom of the screen, over the page.',
      triggerWords(s.triggerLabel || 'Open', t),
      'Build the sheet with the native <dialog> element and open it with showModal(), so the rest of the page is inert and the keyboard focus stays in the sheet.',
      `Fix it to the bottom of the screen (position: fixed, bottom: 0), full width up to 640px and centred, ${HEIGHTS[s.height].words}, never taller than the screen less 24px. If the content is taller, the sheet scrolls.`,
      `Give it a ${s.background} background, ${t.text} text, ${fontWords(t)}, ${s.radius}px corners at the top only, square corners at the bottom, 16px padding at the bottom and a soft shadow above it.`,
      s.showHandle ? `At the top, a grab handle: a 36px by 4px ${t.border} bar with round ends, centred, in a 20px tall area. People can drag it down to close the sheet: if they drag it more than 80px, the sheet closes. Hide the handle from screen readers with aria-hidden="true", because the other ways to close the sheet also work.` : '',
      `Then a header with the heading "${s.title || 'Options'}" (an <h2>, 18px semibold) on the left${s.showClose ? `, and ${closeWords(t.muted)} on the right` : ''}.`,
      items.length && actions(s) ? `Below it, a list (<ul>) of action buttons: ${list}. Each one is a full-width <button>, 48px tall, with 16px side padding, ${t.radius}px corners, 16px ${t.text} text aligned left and a light tint on hover. A click on an action does the action and closes the sheet.` : '',
      items.length && !actions(s) ? `Below it, the text in paragraphs with 24px side padding (16px, ${t.muted}, line height 1.5): ${list}.` : '',
      `Style the ::backdrop: ${backdropWords(s)}.`,
      backdropCloses(s) ? 'A click on the backdrop closes the sheet.' : 'A click on the backdrop does nothing.',
      'The Escape key closes it.',
      s.animate ? 'It slides up from the bottom edge in 250ms, and the backdrop fades in. For prefers-reduced-motion, fade it in with no movement.' : 'It opens with no animation.',
      'Accessibility: give the <dialog> aria-labelledby the heading. When it opens, the focus moves to the first button inside. When it closes, the focus goes back to the button that opened it.',
      `Focus state: a 2px ${t.focus} focus ring on each button.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const items = lines(s.items).length;
    return [
      contrastWarning('The title', t.text, s.background),
      items && !actions(s) && contrastWarning('The text', t.muted, s.background),
      s.showHandle && contrastWarning('The grab handle', t.border, s.background, 3),
      s.showClose && contrastWarning('The Close button', t.muted, s.background, 3),
    ];
  },
};
