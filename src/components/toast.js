import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { iconSvg, iconWords } from './icons.js';
import { TONE_OPTIONS, TONE_WORDS, messageIcon, messageIconControl, readableOn, toneColour } from './alert.js';

const DURATIONS = {
  5000: '5 seconds',
  8000: '8 seconds',
  12000: '12 seconds',
  0: 'until it is closed',
};

const ACROSS = { left: 'left', centre: 'centre', right: 'right' };

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasIcon = (s) => s.icon !== 'none';
const stays = (s) => s.duration === '0';
const hasClose = (s) => stays(s) || s.close; // a toast that stays must have a close button
const top = (s) => s.vertical === 'top';

// The colour of the icon: the tone colour, made lighter or darker until it is easy to see.
const iconColour = (s, t) => readableOn(toneColour(s.tone, t), s.background, s.textColour, 3);

export default {
  id: 'toast',
  name: 'Toast',
  // The gallery tile, the hover card and the Theme window show a simple example: no action button.
  thumb: { action: '' },
  group: 'Feedback',
  aliases: ['snackbar', 'notification', 'pop-up message', 'flash message'],
  phrases: [
    'small message that pops up and goes away',
    'notification in the corner',
    'message at the bottom that disappears',
    'saved message that fades away',
    'little popup after you click save',
    'temporary message with an undo button',
    'message that slides in for a few seconds',
    'pop up confirmation that vanishes',
  ],
  summary: 'A short message that appears at the edge of the screen for a few seconds, then goes away by itself.',
  use: 'Use a toast to confirm that something worked, for example "Message sent". Do not put important information or the only way to do an action in a toast, because it goes away by itself, and some people do not see it in time. For an error that someone must fix, use an alert or an error summary.',
  lookalikes: [
    { name: 'Alert', note: 'An alert stays in the page, next to the content it is about. A toast floats over the page and goes away.' },
    { name: 'Banner', note: 'A banner goes across the top of the page and stays until someone closes it.' },
    { name: 'Tooltip', note: 'A tooltip is a small label next to one control, on hover or focus. A toast is about an action that just happened.' },
  ],
  behaviour: 'toast',
  controls: [
    { key: 'text', type: 'text', label: 'Message', default: 'Message sent' },
    { key: 'action', type: 'text', label: 'Action button', default: 'Undo', help: 'Leave this empty for no action button. The toast goes away, so make the same action possible somewhere else on the page.' },
    messageIconControl(),
    { key: 'tone', type: 'choice', section: 'Content', label: 'Tone', default: 'success', options: TONE_OPTIONS, showIf: hasIcon, help: 'The kind of news: information, success, warning or error. It sets the colour of the icon.' },
    {
      key: 'vertical', type: 'choice', label: 'Position', default: 'bottom',
      options: [{ value: 'top', label: 'Top' }, { value: 'bottom', label: 'Bottom' }],
    },
    {
      key: 'across', type: 'choice', label: 'Side', default: 'centre',
      options: [{ value: 'left', label: 'Left' }, { value: 'centre', label: 'Centre' }, { value: 'right', label: 'Right' }],
    },
    { key: 'background', type: 'colour', label: 'Background colour', from: 'text' },
    { key: 'textColour', type: 'colour', label: 'Text colour', from: 'surface' },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius' },
    { key: 'width', type: 'range', label: 'Largest width', min: 280, max: 560, step: 20, unit: 'px', default: 400 },
    {
      key: 'duration', type: 'choice', section: 'Behaviour', label: 'Goes away after', default: '8000',
      help: 'Give people time to read it. The timer stops while the pointer or the focus is on the toast.',
      options: [{ value: '5000', label: '5 s' }, { value: '8000', label: '8 s' }, { value: '12000', label: '12 s' }, { value: '0', label: 'Stays' }],
    },
    { key: 'close', type: 'toggle', label: 'Close button', default: true, showIf: (s) => !stays(s) },
  ],

  render(s, t) {
    const html = dedent(`
      <button class="toast-trigger" type="button">Show toast</button>
      <div class="toast-region" aria-live="polite">
        <div class="toast" data-duration="${s.duration}">
          ${when(hasIcon(s), iconSvg(messageIcon(s), 20, 'toast__icon'))}
          <p class="toast__text">${escapeHtml(s.text || 'Message')}</p>
          ${when(s.action, `<button class="toast__action" type="button">${escapeHtml(s.action)}</button>`)}
          ${when(hasClose(s), `<button class="toast__close" type="button" aria-label="Close">${iconSvg('fbClose', 18)}</button>`)}
        </div>
      </div>
    `);

    const across = {
      left: ['left: 0;'],
      centre: ['left: 50%;', 'transform: translateX(-50%);'],
      right: ['right: 0;'],
    }[s.across];
    const css = sheet(
      rule('.toast-trigger', [
        'min-height: 40px;', 'padding: 0 16px;', `border: 1px solid ${t.link};`, `border-radius: ${s.radius}px;`,
        `background: ${t.surface};`, `color: ${t.link};`, `font-family: ${fontStack(t)};`, 'font-size: 15px;', 'font-weight: 600;', 'cursor: pointer;',
      ]),
      rule('.toast-region', [
        'position: fixed;', 'z-index: 1000;', `${s.vertical}: 0;`, ...across,
        'display: flex;', `flex-direction: ${top(s) ? 'column' : 'column-reverse'};`, 'gap: 8px;',
        'box-sizing: border-box;', 'width: 100%;', `max-width: ${s.width + 32}px;`, 'padding: 16px;', 'pointer-events: none;',
      ]),
      rule('.toast', [
        'display: flex;', 'align-items: center;', 'gap: 12px;', 'min-height: 48px;',
        `padding: 6px ${hasClose(s) ? 6 : 16}px 6px 16px;`,
        `background: ${s.background};`, `color: ${s.textColour};`, `border-radius: ${s.radius}px;`,
        'box-shadow: 0 6px 20px rgb(0 0 0 / 0.25);', `font-family: ${fontStack(t)};`, 'font-size: 15px;', 'line-height: 1.4;',
        'pointer-events: auto;', 'animation: toast-in 200ms ease-out;',
      ]),
      rule('.toast[hidden]', ['display: none;']),
      hasIcon(s) && rule('.toast__icon', ['flex: none;', `color: ${iconColour(s, t)};`]),
      rule('.toast__text', ['flex: 1;', 'margin: 0;', 'padding: 6px 0;']),
      s.action && [
        rule('.toast__action', [
          'flex: none;', 'min-height: 36px;', 'padding: 0 10px;', 'border: 0;', `border-radius: ${Math.min(s.radius, 12)}px;`,
          'background: transparent;', `color: ${s.textColour};`, 'font: inherit;', 'font-weight: 700;',
          'text-decoration: underline;', 'text-underline-offset: 3px;', 'cursor: pointer;',
        ]),
      ],
      hasClose(s) && rule('.toast__close', [
        'flex: none;', 'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'width: 36px;', 'height: 36px;',
        'padding: 0;', 'border: 0;', `border-radius: ${Math.min(s.radius, 18)}px;`, 'background: transparent;', `color: ${s.textColour};`, 'cursor: pointer;',
      ]),
      (s.action || hasClose(s)) && rule([s.action && '.toast__action:hover', hasClose(s) && '.toast__close:hover'].filter(Boolean).join(',\n'), [
        `background: color-mix(in srgb, ${s.textColour} 15%, transparent);`,
      ]),
      rule('.toast-trigger:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      (s.action || hasClose(s)) && rule([s.action && '.toast__action:focus-visible', hasClose(s) && '.toast__close:focus-visible'].filter(Boolean).join(',\n'), [
        `outline: 2px solid ${s.textColour};`, 'outline-offset: 0;',
      ]),
      rule('@keyframes toast-in', [`from { opacity: 0; transform: translateY(${top(s) ? -8 : 8}px); }`]),
      rule('@media (prefers-reduced-motion: reduce)', ['.toast { animation: none; }']),
    );

    // The preview keeps the toast inside its box, and puts the Show button on the other side.
    const previewCss = [
      `.stage { position: relative; box-sizing: border-box; width: 100%; min-height: 160px; align-items: ${top(s) ? 'end' : 'start'}; overflow: hidden; }`,
      '.toast-region { position: absolute; padding: 12px; }',
    ].join('\n');
    return { html, css, previewCss };
  },

  prompt(s, t) {
    const lasts = stays(s)
      ? 'It stays until the person closes it.'
      : `It goes away by itself after ${DURATIONS[s.duration]}. Stop the timer while the pointer is over the toast or the focus is in it, and start it again when they leave.`;
    return [
      `Add a toast (also called a snackbar): a short message "${s.text || 'Message'}" that appears at the ${s.vertical} ${ACROSS[s.across]} of the screen, over the page.`,
      `Put an empty container with aria-live="polite" in the page when it loads, fixed to the ${s.across === 'centre' ? `${s.vertical} centre of the screen` : `${s.vertical} ${s.across} corner`}, with 16px space from the edges. Put each toast into this container, so screen readers read it without moving the focus. More toasts stack with an 8px gap.`,
      `Make the toast up to ${s.width}px wide and at least 48px tall, with a ${s.background} background, ${s.textColour} text, 15px text in ${fontWords(t)}, a ${s.radius}px corner radius and a soft drop shadow.`,
      hasIcon(s) ? `Start it with a 20px ${iconWords(messageIcon(s))} in ${iconColour(s, t)} (the ${TONE_WORDS[s.tone]} colour). Hide the icon from screen readers with aria-hidden="true".` : '',
      s.action ? `Add a bold underlined text button "${s.action}" in ${s.textColour} at the end. The same action must also be possible somewhere else on the page, because the toast goes away.` : '',
      hasClose(s) ? `Add a 36px close button with a cross icon in ${s.textColour}, with aria-label="Close".` : '',
      lasts,
      'Add a "Show toast" button that shows the toast again. When the toast closes while the focus is in it, move the focus back to that button.',
      `Slide the toast in over 200ms, and turn the animation off for prefers-reduced-motion. Focus state: a 2px ${t.focus} focus ring on the page button, and a 2px ${s.textColour} ring on the buttons inside the toast.`,
      'Do not use a toast for important information or for errors that someone must fix.',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The message', s.textColour, s.background),
      contrastWarning('The Show toast button', t.link, t.surface),
    ];
  },
};
