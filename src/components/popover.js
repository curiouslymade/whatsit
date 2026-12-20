import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { closeButton, closeRules, focusRing, triggerRules, triggerWords } from './overlay-style.js';

// Where the popover opens, next to its button. "arrow" is the edge of the popover with the arrow.
const POSITIONS = {
  bottom: { place: (g) => [`top: calc(100% + ${g}px);`, 'left: 50%;', 'transform: translateX(-50%);'], arrow: ['top: -7px;', 'left: calc(50% - 6px);', 'border-right: 0;', 'border-bottom: 0;'], words: 'below the button, centred' },
  top: { place: (g) => [`bottom: calc(100% + ${g}px);`, 'left: 50%;', 'transform: translateX(-50%);'], arrow: ['bottom: -7px;', 'left: calc(50% - 6px);', 'border-top: 0;', 'border-left: 0;'], words: 'above the button, centred' },
  right: { place: (g) => [`left: calc(100% + ${g}px);`, 'top: 50%;', 'transform: translateY(-50%);'], arrow: ['left: -7px;', 'top: calc(50% - 6px);', 'border-top: 0;', 'border-right: 0;'], words: 'to the right of the button, centred on it' },
  left: { place: (g) => [`right: calc(100% + ${g}px);`, 'top: 50%;', 'transform: translateY(-50%);'], arrow: ['right: -7px;', 'top: calc(50% - 6px);', 'border-bottom: 0;', 'border-left: 0;'], words: 'to the left of the button, centred on it' },
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasTitle = (s) => s.title.trim() !== '';
const hasAction = (s) => s.actionLabel.trim() !== '';
// A popover with no words at all would be empty, so it then shows one word.
const textOf = (s) => s.text.trim() || (!hasTitle(s) && !hasAction(s) ? 'Popover' : '');
const gap = (s) => (s.arrow ? 12 : 8);

export default {
  id: 'popover',
  name: 'Popover',
  // The gallery tile, the hover card and the Theme window show a simple example: the text only.
  thumb: { title: '', actionLabel: '', showClose: false },
  group: 'Overlays',
  aliases: ['pop-up', 'toggletip', 'flyout', 'callout', 'info box'],
  phrases: [
    'small box that opens when you click',
    'little pop up next to a button',
    'speech bubble with links in it',
    'box with an arrow pointing to a button',
    'click for more info box',
    'mini window beside an icon',
    'pop out panel with options',
    'bubble that stays open until you click away',
  ],
  summary: 'A small box that opens next to a button when you click it, and can hold text, links and buttons.',
  use: 'Use a popover for a little extra content or a few quick controls next to the thing they are about, for example share options or a short help text. It does not block the page. For a task that must be done before people go on, use a modal dialog.',
  lookalikes: [
    { name: 'Tooltip', note: 'A tooltip shows a short label when you point at or focus something, and holds no buttons or links. A popover opens on a click and can hold controls.' },
    { name: 'Dropdown menu', note: 'A dropdown menu is a list of actions or links. A popover can hold any small content.' },
    { name: 'Modal dialog', note: 'A modal dialog blocks the page until you close it. A popover does not.' },
  ],
  behaviour: 'popover',
  controls: [
    { key: 'triggerLabel', type: 'text', label: 'Button label', default: 'Share' },
    { key: 'title', type: 'text', label: 'Title', default: 'Share this page', help: 'Leave this empty for no title.' },
    { key: 'text', type: 'textarea', label: 'Text', default: 'Anyone with the link can see this page.' },
    { key: 'actionLabel', type: 'text', label: 'Button in the popover', default: 'Copy link', help: 'Leave this empty for no button.' },
    { key: 'showClose', type: 'toggle', section: 'Content', label: 'Close button (cross)', default: true },
    {
      key: 'position', type: 'choice', label: 'Position', default: 'bottom',
      options: [{ value: 'top', label: 'Above' }, { value: 'right', label: 'Right' }, { value: 'bottom', label: 'Below' }, { value: 'left', label: 'Left' }],
    },
    { key: 'arrow', type: 'toggle', section: 'Style', label: 'Arrow', default: true },
    { key: 'width', type: 'range', label: 'Width', min: 200, max: 360, step: 20, unit: 'px', default: 280 },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius' },
    { key: 'background', type: 'colour', label: 'Popover colour', from: 'surface' },
    { key: 'borderColour', type: 'colour', label: 'Border colour', from: 'border' },
    { key: 'shadow', type: 'toggle', section: 'Style', label: 'Drop shadow', default: true },
  ],

  render(s, t) {
    const title = hasTitle(s);
    const text = textOf(s);
    const head = title || s.showClose;
    const name = title ? ' aria-labelledby="popover-title"' : ` aria-label="${escapeHtml(s.triggerLabel || 'More')}"`;
    const html = dedent(`
      <div class="popover">
        <button class="popover__trigger" type="button" aria-expanded="false" aria-controls="popover-panel">${escapeHtml(s.triggerLabel || 'More')}</button>
        <div class="popover__panel" id="popover-panel" role="dialog"${name} tabindex="-1" hidden>
          ${when(head, '<div class="popover__head">')}
          ${when(title, `  <h2 class="popover__title" id="popover-title">${escapeHtml(s.title.trim())}</h2>`)}
          ${when(s.showClose, `  ${closeButton('popover__close')}`)}
          ${when(head, '</div>')}
          ${when(text, `<p class="popover__text">${escapeHtml(text)}</p>`)}
          ${when(hasAction(s), `<button class="popover__action" type="button">${escapeHtml(s.actionLabel.trim())}</button>`)}
        </div>
      </div>
    `);

    const position = POSITIONS[s.position];
    const css = sheet(
      rule('.popover', ['position: relative;', 'display: inline-block;']),
      triggerRules('.popover__trigger', t),
      rule('.popover__panel', [
        'position: absolute;', 'z-index: 10;', ...position.place(gap(s)),
        'box-sizing: border-box;', `width: ${s.width}px;`, 'max-width: calc(100vw - 32px);', 'padding: 16px;',
        `border: 1px solid ${s.borderColour};`, `border-radius: ${s.radius}px;`, `background: ${s.background};`, `color: ${t.text};`,
        `font-family: ${fontStack(t)};`, 'text-align: left;',
        s.shadow && 'box-shadow: 0 8px 24px rgb(0 0 0 / 0.15);',
      ]),
      rule('.popover__panel:focus-visible', focusRing(t)),
      s.arrow && rule('.popover__panel::before', [
        "content: '';", 'position: absolute;', 'box-sizing: border-box;', 'width: 12px;', 'height: 12px;',
        `border: 1px solid ${s.borderColour};`, `background: ${s.background};`, 'transform: rotate(45deg);', ...position.arrow,
      ]),
      head && rule('.popover__head', ['display: flex;', 'align-items: flex-start;', 'justify-content: space-between;', 'gap: 8px;']),
      title && rule('.popover__title', ['margin: 0;', 'font-size: 16px;', 'font-weight: 600;', 'line-height: 1.4;', s.showClose && 'padding-top: 4px;']),
      s.showClose && closeRules('.popover__close', t.muted, s.background, t, ['width: 32px;', 'height: 32px;', 'margin: -6px -8px 0 auto;']),
      text && rule('.popover__text', [`margin: ${head ? 4 : 0}px 0 0;`, `color: ${t.muted};`, 'font-size: 14px;', 'line-height: 1.5;']),
      hasAction(s) && [
        rule('.popover__action', [
          'min-height: 36px;', 'margin-top: 12px;', 'padding: 0 14px;', 'border: 0;', `border-radius: ${t.radius}px;`,
          `background: ${t.accent};`, `color: ${t.onAccent};`, 'font: inherit;', 'font-size: 14px;', 'font-weight: 600;', 'cursor: pointer;',
        ]),
        rule('.popover__action:hover', [`background: ${mixHex(t.accent, '#000000', 0.85)};`]),
        rule('.popover__action:focus-visible', focusRing(t)),
      ],
    );

    // The preview keeps the popover inside its box: the button sits on the far side of the box from
    // the popover, and the popover is never wider than the box. The small drawings are inert and have
    // no behaviour, so they show the popover open with CSS.
    const ends = { top: ['end', 'center'], bottom: ['start', 'center'], left: ['center', 'end'], right: ['center', 'start'] }[s.position];
    const previewCss = sheet(
      rule('.stage', ['container-type: inline-size;', 'min-height: 280px;', `align-items: ${ends[0]};`, `justify-items: ${ends[1]};`]),
      rule(':host([inert]) .stage', ['min-height: 100%;']),
      rule('.popover__panel', ['max-width: calc(100cqw - 24px);']),
      rule(':host([inert]) .popover__panel', ['display: block;']),
    );
    return { html, css, previewCss };
  },

  prompt(s, t) {
    const title = hasTitle(s);
    const text = textOf(s);
    const label = s.triggerLabel || 'More';
    return [
      `Add a popover: a small box that opens ${POSITIONS[s.position].words}, when someone clicks the button. It does not block the page.`,
      triggerWords(label, t),
      'Give the button aria-expanded ("false" when closed, "true" when open) and aria-controls the popover.',
      `Wrap the button and the popover in an element with position: relative, and place the popover with position: absolute, ${gap(s)}px from the button.`,
      `The popover is a <div> with role="dialog", ${title ? 'aria-labelledby its title' : `aria-label="${label}"`}, tabindex="-1" and the hidden attribute while it is closed.`,
      `Make it ${s.width}px wide (never wider than the screen minus 32px), with 16px padding, a 1px ${s.borderColour} border, ${s.radius}px corners, a ${s.background} background and ${fontWords(t)}${s.shadow ? ', and a soft drop shadow' : ''}.`,
      s.arrow ? `Draw a small arrow on the edge next to the button that points at it: a 12px square with the same background and border, turned 45 degrees, with the two inner borders removed.` : '',
      title ? `Inside, the title "${s.title.trim()}" (16px semibold, ${t.text}).` : '',
      s.showClose ? `In the top right corner, a 32px square Close button (a 20px ${t.muted} cross icon, Material Symbols: close, with aria-label="Close").` : '',
      text ? `The text "${text}" (14px, ${t.muted}, line height 1.5).` : '',
      hasAction(s) ? `Below it, a button "${s.actionLabel.trim()}" (36px tall, ${t.accent} background, ${t.onAccent} text, 14px semibold, ${t.radius}px corners). It does its action and closes the popover.` : '',
      `When it opens, move the focus to the first button in the popover${s.showClose || hasAction(s) ? '' : ' (or to the popover itself)'}. The Escape key${s.showClose ? ', the Close button' : ''} and the button that opened it close it, and then the focus goes back to that button. A click anywhere outside the popover also closes it.`,
      `Focus state: a 2px ${t.focus} focus ring on each button.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      hasTitle(s) && contrastWarning('The title', t.text, s.background),
      textOf(s) && contrastWarning('The text', t.muted, s.background),
      contrastWarning('The border of the popover', s.borderColour, t.background, 3),
      s.showClose && contrastWarning('The Close button', t.muted, s.background, 3),
    ];
  },
};
