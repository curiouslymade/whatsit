import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import {
  actionRules, animationRules, backdropControls, backdropWords, closeButton, closeRules, closeWords,
  previewRules, triggerRules, triggerWords, withOpacity,
} from './overlay-style.js';

const WIDTHS = {
  small: { px: 360, words: 'small (360px wide)' },
  medium: { px: 480, words: 'medium (480px wide)' },
  large: { px: 640, words: 'large (640px wide)' },
};

const ANIMATIONS = {
  scale: { move: 'opacity: 0; transform: scale(0.95);', words: 'When it opens, it fades in and grows from 95% to full size in 200ms, and the backdrop fades in.' },
  fade: { move: null, words: 'When it opens, it and its backdrop fade in over 200ms.' },
  none: { words: 'It opens with no animation.' },
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasText = (s) => s.text.trim() !== '';
const hasSecondary = (s) => s.secondaryLabel.trim() !== '';

export default {
  id: 'modal-dialog',
  name: 'Modal dialog',
  // The gallery tile, the hover card and the Theme window show a simple example: a title and buttons.
  thumb: { text: '', showClose: false },
  group: 'Overlays',
  aliases: ['modal', 'modal window', 'dialog box', 'pop-up window', 'overlay'],
  phrases: [
    'popup box in the middle of the screen',
    'window over the page that greys it out',
    'box on a dark background',
    'popup you have to close first',
    'form that opens on top of the page',
    'box with a cross in the corner',
    'screen goes dark and a box appears',
    'popup window with text and buttons',
  ],
  summary: 'A window that opens over the page and blocks the page until you close it.',
  use: 'Use a modal dialog for a short task that must be done or cancelled before people go on, for example a short form. Do not use one for a message that can wait: a toast or an alert is less of an interruption.',
  lookalikes: [
    { name: 'Alert dialog', note: 'An alert dialog is a modal dialog that asks you to confirm something important, for example "Delete this file?".' },
    { name: 'Popover', note: 'A popover opens next to its button and does not block the page. A modal dialog blocks the page until you close it.' },
    { name: 'Drawer', note: 'A drawer is a panel that slides in from the side of the screen, often with more content.' },
  ],
  behaviour: 'modal-dialog',
  controls: [
    { key: 'title', type: 'text', label: 'Title', default: 'Invite a teammate' },
    { key: 'text', type: 'textarea', label: 'Text', default: 'We will send them an email with a link to join this project.' },
    { key: 'primaryLabel', type: 'text', label: 'Main button', default: 'Send invite' },
    { key: 'secondaryLabel', type: 'text', label: 'Second button', default: 'Cancel', help: 'Leave this empty for one button only.' },
    { key: 'triggerLabel', type: 'text', label: 'Button that opens it', default: 'Invite a teammate' },
    { key: 'showClose', type: 'toggle', section: 'Content', label: 'Close button (cross)', default: true },
    {
      key: 'width', type: 'choice', label: 'Width', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'padding', type: 'range', label: 'Space inside', min: 16, max: 40, step: 4, unit: 'px', default: 24 },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 32, step: 1, unit: 'px', from: 'radius' },
    { key: 'background', type: 'colour', label: 'Dialog colour', from: 'surface' },
    { key: 'buttonColour', type: 'colour', label: 'Main button colour', from: 'accent' },
    { key: 'buttonTextColour', type: 'colour', label: 'Main button text colour', from: 'onAccent' },
    ...backdropControls(),
    {
      key: 'animation', type: 'choice', label: 'Animation', default: 'scale',
      help: 'People who ask their device for less motion see only a fade.',
      options: [{ value: 'scale', label: 'Grow' }, { value: 'fade', label: 'Fade' }, { value: 'none', label: 'None' }],
    },
    { key: 'backdropClose', type: 'toggle', label: 'A click on the backdrop closes it', default: true, help: 'The backdrop is the dim layer outside the dialog. With this on, a click there closes the dialog.' },
  ],

  render(s, t) {
    const text = hasText(s);
    const attrs = [
      text && ' aria-describedby="modal-dialog-text"',
      s.backdropClose && ' data-backdrop-close',
    ].filter(Boolean).join('');
    const html = dedent(`
      <div class="modal-dialog">
        <button class="modal-dialog__trigger" type="button" aria-haspopup="dialog">${escapeHtml(s.triggerLabel || 'Open dialog')}</button>
        <dialog class="modal-dialog__window" aria-labelledby="modal-dialog-title"${attrs}>
          <form class="modal-dialog__form" method="dialog">
            <div class="modal-dialog__head">
              <h2 class="modal-dialog__title" id="modal-dialog-title">${escapeHtml(s.title || 'Dialog')}</h2>
              ${when(s.showClose, closeButton('modal-dialog__close', 'submit'))}
            </div>
            ${when(text, `<p class="modal-dialog__text" id="modal-dialog-text">${escapeHtml(s.text.trim())}</p>`)}
            <div class="modal-dialog__actions">
              ${when(hasSecondary(s), `<button class="modal-dialog__button modal-dialog__button--secondary" type="submit" value="cancel">${escapeHtml(s.secondaryLabel.trim())}</button>`)}
              <button class="modal-dialog__button modal-dialog__button--primary" type="submit" value="confirm">${escapeHtml(s.primaryLabel || 'OK')}</button>
            </div>
          </form>
        </dialog>
      </div>
    `);

    const backdrop = withOpacity(s.backdropColour, s.backdropOpacity);
    const animation = ANIMATIONS[s.animation];
    const css = sheet(
      triggerRules('.modal-dialog__trigger', t),
      rule('.modal-dialog__window', [
        'box-sizing: border-box;', `width: min(${WIDTHS[s.width].px}px, 100% - 32px);`, 'max-height: calc(100% - 32px);', 'overflow: auto;',
        `padding: ${s.padding}px;`, 'border: 0;', `border-radius: ${s.radius}px;`, `background: ${s.background};`, `color: ${t.text};`,
        `font-family: ${fontStack(t)};`, 'box-shadow: 0 24px 48px rgb(0 0 0 / 0.25);',
      ]),
      rule('.modal-dialog__window::backdrop', [`background: ${backdrop};`]),
      s.animation !== 'none' && animationRules('.modal-dialog__window', 'modal-dialog', animation.move),
      rule('.modal-dialog__form', ['margin: 0;']),
      rule('.modal-dialog__head', ['display: flex;', 'align-items: flex-start;', 'justify-content: space-between;', 'gap: 16px;']),
      rule('.modal-dialog__title', ['margin: 0;', s.showClose && 'padding-top: 6px;', 'font-size: 20px;', 'font-weight: 600;', 'line-height: 1.3;']),
      s.showClose && closeRules('.modal-dialog__close', t.muted, s.background, t, ['margin: -4px -8px 0 0;']),
      text && rule('.modal-dialog__text', ['margin: 12px 0 0;', `color: ${t.muted};`, 'font-size: 16px;', 'line-height: 1.5;']),
      rule('.modal-dialog__actions', ['display: flex;', 'flex-wrap: wrap;', 'justify-content: flex-end;', 'gap: 12px;', 'margin-top: 24px;']),
      actionRules('.modal-dialog__button', t, { fill: s.buttonColour, ink: s.buttonTextColour, background: s.background }),
    );

    const previewCss = previewRules(t, { root: '.modal-dialog', panel: '.modal-dialog__window', height: 360, backdrop },
      rule('.modal-dialog__window', ['inset: 0;', 'margin: auto;', 'height: fit-content;']));
    return { html, css, previewCss };
  },

  prompt(s, t) {
    const width = WIDTHS[s.width];
    const primary = s.primaryLabel || 'OK';
    return [
      'Add a modal dialog (also called a modal or a modal window): a window that opens over the page and blocks the page until it closes.',
      triggerWords(s.triggerLabel || 'Open dialog', t),
      'Build the window with the native <dialog> element, and open it with showModal(). The browser then makes the rest of the page inert, keeps the keyboard focus inside the dialog, and closes it with the Escape key.',
      `Inside, put a heading "${s.title || 'Dialog'}" (an <h2>, 20px semibold, ${t.text})${hasText(s) ? `, the text "${s.text.trim()}" below it (16px, ${t.muted}, line height 1.5)` : ''}, and a row of buttons at the bottom right, 12px apart and 24px below the content.`,
      hasSecondary(s)
        ? `The buttons are a secondary button "${s.secondaryLabel.trim()}" (transparent, with a 1px ${t.border} border and ${t.text} text) and a primary button "${primary}" (${s.buttonColour} background, ${s.buttonTextColour} text).`
        : `The only button is a primary button "${primary}" (${s.buttonColour} background, ${s.buttonTextColour} text).`,
      `Make the buttons 40px tall, with 16px side padding, ${t.radius}px corners and 15px semibold text. Put them in a <form method="dialog">, so that each button closes the dialog and sets its returnValue (value="cancel" and value="confirm").`,
      s.showClose ? `In the top right corner, put ${closeWords(t.muted)}. It closes the dialog.` : '',
      `Dialog box: ${width.words}, but never wider than the screen minus 32px; ${s.padding}px padding; ${s.radius}px corner radius; a ${s.background} background; no border; a large soft drop shadow; ${fontWords(t)}. If the content is taller than the screen, the dialog scrolls.`,
      `Style the ::backdrop pseudo-element: ${backdropWords(s)}.`,
      s.backdropClose ? 'A click on the backdrop (outside the dialog box) closes the dialog.' : 'A click on the backdrop does nothing. Only the buttons and the Escape key close the dialog.',
      ANIMATIONS[s.animation].words,
      s.animation === 'scale' ? 'For prefers-reduced-motion, use only the fade, with no change in size.' : '',
      `Accessibility: give the <dialog> aria-labelledby the heading${hasText(s) ? ' and aria-describedby the text' : ''}. When it opens, the focus moves to the first button in the dialog. When it closes, the focus goes back to the button that opened it. Give the opening button aria-haspopup="dialog".`,
      `Focus state: a 2px ${t.focus} focus ring on each button.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The title', t.text, s.background),
      hasText(s) && contrastWarning('The text', t.muted, s.background),
      contrastWarning('The text on the main button', s.buttonTextColour, s.buttonColour),
      hasSecondary(s) && contrastWarning('The text on the second button', t.text, s.background),
      hasSecondary(s) && contrastWarning('The border of the second button', t.border, s.background, 3),
      s.showClose && contrastWarning('The Close button', t.muted, s.background, 3),
    ];
  },
};
