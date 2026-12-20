import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, iconOptions, iconSvg, iconWords } from './icons.js';
import {
  ALERT_ICONS, actionRules, animationRules, backdropControls, backdropWords, previewRules, triggerRules, triggerWords, withOpacity,
} from './overlay-style.js';

const WIDTHS = {
  small: { px: 360, words: 'small (360px wide)' },
  medium: { px: 440, words: 'medium (440px wide)' },
};

const ANIMATIONS = {
  scale: { move: 'opacity: 0; transform: scale(0.95);', words: 'When it opens, it fades in and grows from 95% to full size in 200ms, and the backdrop fades in.' },
  fade: { move: null, words: 'When it opens, it and its backdrop fade in over 200ms.' },
  none: { words: 'It opens with no animation.' },
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasIcon = (s) => s.icon !== 'none';
const hasText = (s) => s.text.trim() !== '';
const centred = (s) => s.align === 'centre';
const danger = (s) => s.tone === 'danger';

// The tint of the circle behind the icon.
const iconTint = (s) => mixHex(s.iconColour, s.background, 0.12);

export default {
  id: 'alert-dialog',
  name: 'Alert dialog',
  // The gallery tile, the hover card and the Theme window show a simple example: no message text.
  thumb: { text: '' },
  group: 'Overlays',
  aliases: ['confirmation dialog', 'confirm dialog', '"Are you sure?" dialog', 'destructive dialog'],
  phrases: [
    'are you sure box',
    'pop up asking you to confirm',
    'delete warning popup',
    'box with cancel and ok buttons',
    'do you really want to do this message',
    'warning before you lose your work',
    'popup that makes you choose yes or no',
    'confirm before deleting',
  ],
  summary: 'A modal dialog that stops you and asks you to confirm something important, such as "Delete this file?".',
  use: 'Use an alert dialog before an action that is hard to undo, for example to delete something. Do not use one for small things: if people can undo the action, show a toast with an Undo button instead.',
  lookalikes: [
    { name: 'Modal dialog', note: 'A modal dialog can hold any short task. An alert dialog only asks you to confirm or cancel an important action.' },
    { name: 'Alert', note: 'An alert is a message inside the page. It does not block the page and asks for no answer.' },
    { name: 'Toast', note: 'A toast is a short message that shows for a few seconds in a corner, and then goes away by itself.' },
  ],
  behaviour: 'alert-dialog',
  controls: [
    { key: 'title', type: 'text', label: 'Question', default: 'Delete this file?' },
    { key: 'text', type: 'textarea', label: 'Message', default: 'The file Report.pdf will be deleted for everyone. You cannot undo this.' },
    { key: 'confirmLabel', type: 'text', label: 'Confirm button', default: 'Delete', help: 'Say what happens, for example "Delete". Do not write "Yes" or "OK".' },
    { key: 'cancelLabel', type: 'text', label: 'Cancel button', default: 'Cancel' },
    {
      key: 'tone', type: 'choice', section: 'Content', label: 'Type of action', default: 'danger',
      help: 'A destructive action deletes or removes something. Its button uses the error colour.',
      options: [{ value: 'danger', label: 'Destructive' }, { value: 'neutral', label: 'Neutral' }],
    },
    { key: 'icon', type: 'choice', section: 'Content', label: 'Icon', default: 'ovWarning', options: iconOptions(ALERT_ICONS, true), ...ICON_HELP },
    {
      key: 'align', type: 'choice', label: 'Layout', default: 'start',
      options: [{ value: 'start', label: 'Left' }, { value: 'centre', label: 'Centred' }],
    },
    {
      key: 'width', type: 'choice', label: 'Width', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }],
    },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 32, step: 1, unit: 'px', from: 'radius' },
    { key: 'background', type: 'colour', label: 'Dialog colour', from: 'surface' },
    { key: 'iconColour', type: 'colour', label: 'Icon colour', from: (s) => (danger(s) ? 'error' : 'link'), showIf: hasIcon },
    { key: 'confirmColour', type: 'colour', label: 'Confirm button colour', from: (s) => (danger(s) ? 'error' : 'accent') },
    // The page background is light in day mode and dark in night mode, so it is easy to read on
    // the error colour in both.
    { key: 'confirmTextColour', type: 'colour', label: 'Confirm button text colour', from: (s) => (danger(s) ? 'background' : 'onAccent') },
    ...backdropControls(undefined, 60),
    {
      key: 'animation', type: 'choice', label: 'Animation', default: 'scale',
      help: 'People who ask their device for less motion see only a fade.',
      options: [{ value: 'scale', label: 'Grow' }, { value: 'fade', label: 'Fade' }, { value: 'none', label: 'None' }],
    },
  ],

  render(s, t) {
    const text = hasText(s);
    const confirm = escapeHtml(s.confirmLabel || 'Confirm');
    const html = dedent(`
      <div class="alert-dialog">
        <button class="alert-dialog__trigger" type="button" aria-haspopup="dialog">${confirm}</button>
        <dialog class="alert-dialog__window" role="alertdialog" aria-labelledby="alert-dialog-title"${text ? ' aria-describedby="alert-dialog-text"' : ''}>
          <form class="alert-dialog__form" method="dialog">
            ${when(hasIcon(s), `<span class="alert-dialog__icon">${iconSvg(s.icon, 24)}</span>`)}
            <h2 class="alert-dialog__title" id="alert-dialog-title">${escapeHtml(s.title || 'Are you sure?')}</h2>
            ${when(text, `<p class="alert-dialog__text" id="alert-dialog-text">${escapeHtml(s.text.trim())}</p>`)}
            <div class="alert-dialog__actions">
              <button class="alert-dialog__button alert-dialog__button--secondary alert-dialog__cancel" type="submit" value="cancel">${escapeHtml(s.cancelLabel || 'Cancel')}</button>
              <button class="alert-dialog__button alert-dialog__button--primary" type="submit" value="confirm">${confirm}</button>
            </div>
          </form>
        </dialog>
      </div>
    `);

    const backdrop = withOpacity(s.backdropColour, s.backdropOpacity);
    const icon = hasIcon(s);
    // With the icon on the left, the icon has its own column and the words line up beside it.
    const side = icon && !centred(s);
    const css = sheet(
      triggerRules('.alert-dialog__trigger', t),
      rule('.alert-dialog__window', [
        'box-sizing: border-box;', `width: min(${WIDTHS[s.width].px}px, 100% - 32px);`, 'max-height: calc(100% - 32px);', 'overflow: auto;',
        'padding: 24px;', 'border: 0;', `border-radius: ${s.radius}px;`, `background: ${s.background};`, `color: ${t.text};`,
        `font-family: ${fontStack(t)};`, 'box-shadow: 0 24px 48px rgb(0 0 0 / 0.25);',
      ]),
      rule('.alert-dialog__window::backdrop', [`background: ${backdrop};`]),
      s.animation !== 'none' && animationRules('.alert-dialog__window', 'alert-dialog', ANIMATIONS[s.animation].move),
      rule('.alert-dialog__form', [
        'display: grid;', 'margin: 0;', 'column-gap: 16px;',
        side && 'grid-template-columns: auto minmax(0, 1fr);',
        centred(s) && 'justify-items: center;', centred(s) && 'text-align: center;',
      ]),
      icon && rule('.alert-dialog__icon', [
        'display: grid;', 'place-items: center;', 'width: 44px;', 'height: 44px;', 'border-radius: 50%;',
        `background: ${iconTint(s)};`, `color: ${s.iconColour};`,
        side ? `grid-row: span ${text ? 2 : 1};` : 'margin-bottom: 16px;',
      ]),
      rule('.alert-dialog__title', ['margin: 0;', 'font-size: 20px;', 'font-weight: 600;', 'line-height: 1.3;', side && 'align-self: center;']),
      text && rule('.alert-dialog__text', ['margin: 8px 0 0;', `color: ${t.muted};`, 'font-size: 16px;', 'line-height: 1.5;']),
      rule('.alert-dialog__actions', [
        'display: flex;', 'flex-wrap: wrap;', 'gap: 12px;', 'margin-top: 24px;', side && 'grid-column: 1 / -1;',
        `justify-content: ${centred(s) ? 'center' : 'flex-end'};`,
      ]),
      actionRules('.alert-dialog__button', t, { fill: s.confirmColour, ink: s.confirmTextColour, background: s.background }),
    );

    const previewCss = previewRules(t, { root: '.alert-dialog', panel: '.alert-dialog__window', height: 360, backdrop },
      rule('.alert-dialog__window', ['inset: 0;', 'margin: auto;', 'height: fit-content;']));
    return { html, css, previewCss };
  },

  prompt(s, t) {
    const confirm = s.confirmLabel || 'Confirm';
    const icon = hasIcon(s);
    return [
      `Add an alert dialog (a confirmation dialog) that asks "${s.title || 'Are you sure?'}" before a ${danger(s) ? 'destructive ' : ''}action.`,
      triggerWords(confirm, t),
      'Build it with the native <dialog> element with role="alertdialog", and open it with showModal(). The browser then blocks the rest of the page and keeps the keyboard focus inside the dialog.',
      icon ? `Show a 24px ${iconWords(s.icon)} in ${s.iconColour}, in a 44px circle filled with ${iconTint(s)}${centred(s) ? ', centred above the question' : ', to the left of the question and the message'}. Hide it from screen readers with aria-hidden="true".` : '',
      `The question is an <h2> (20px semibold, ${t.text}).`,
      hasText(s) ? `Below it, the message "${s.text.trim()}" (16px, ${t.muted}, line height 1.5).` : '',
      centred(s) ? 'Centre all the content.' : '',
      `At the bottom${centred(s) ? ', centred' : ' right'}, 24px below the content and 12px apart: a "${s.cancelLabel || 'Cancel'}" button (transparent, with a 1px ${t.border} border and ${t.text} text) and a "${confirm}" button (${s.confirmColour} background, ${s.confirmTextColour} text)${danger(s) ? ', in the error colour because the action is destructive' : ''}. Make both 40px tall with ${t.radius}px corners and 15px semibold text. Put them in a <form method="dialog">, with value="cancel" and value="confirm", and act only when the returnValue is "confirm".`,
      `Dialog box: ${WIDTHS[s.width].words}, but never wider than the screen minus 32px; 24px padding; ${s.radius}px corner radius; a ${s.background} background; a large soft drop shadow; ${fontWords(t)}.`,
      `Style the ::backdrop pseudo-element: ${backdropWords(s)}. A click on the backdrop does not close the dialog, because the question is important. The Escape key closes it, as Cancel does.`,
      ANIMATIONS[s.animation].words,
      s.animation === 'scale' ? 'For prefers-reduced-motion, use only the fade, with no change in size.' : '',
      `Accessibility: give the dialog aria-labelledby the question${hasText(s) ? ' and aria-describedby the message, so screen readers read both when it opens' : ''}. When it opens, put the focus on the "${s.cancelLabel || 'Cancel'}" button, the safe choice, so a quick press of Enter does not ${danger(s) ? 'destroy anything' : 'confirm by mistake'}. When it closes, the focus goes back to the button that opened it.`,
      `Focus state: a 2px ${t.focus} focus ring on each button.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The question', t.text, s.background),
      hasText(s) && contrastWarning('The message', t.muted, s.background),
      contrastWarning('The text on the confirm button', s.confirmTextColour, s.confirmColour),
      contrastWarning('The text on the Cancel button', t.text, s.background),
      contrastWarning('The border of the Cancel button', t.border, s.background, 3),
      hasIcon(s) && contrastWarning('The icon', s.iconColour, iconTint(s), 3),
    ];
  },
};
