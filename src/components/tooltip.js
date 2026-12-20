import { dedent, escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, icon, iconOptions, iconSvg, iconWords } from './icons.js';
import './alert.js'; // adds the Feedback icons, for example fbInfo and fbHelp

// More icons that an icon button with a tooltip often shows. Only new keys are added, so the file
// can load again (for example after a change in the development server).
const NEW_ICONS = {
  fbEdit: { label: 'Pencil', material: 'edit', paths: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>' },
  fbCopy: { label: 'Copy', material: 'content_copy', paths: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>' },
  fbShare: { label: 'Share', material: 'share', paths: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4"/><path d="m8.2 13.2 7.6 4.4"/>' },
};
defineIcons(Object.fromEntries(Object.entries(NEW_ICONS).filter(([key]) => !icon(key))));

const TIP_ICONS = ['fbInfo', 'fbHelp', 'fbEdit', 'fbCopy', 'fbShare', 'trash', 'download', 'heart', 'star', 'plus'];

const SIDES = { top: 'above', right: 'to the right of', bottom: 'below', left: 'to the left of' };
const DELAYS = { 0: 'at once', 300: 'after 300ms', 700: 'after 700ms' };

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const iconTrigger = (s) => s.trigger === 'icon';
const gapOf = (s) => (s.arrow ? 10 : 6);

// Where the tooltip sits, and where its arrow points.
function placement(side, gap) {
  return {
    top: { tip: [`bottom: calc(100% + ${gap}px);`, 'left: 50%;', 'transform: translateX(-50%);'], arrow: ['top: 100%;', 'left: 50%;', 'margin-left: -6px;'], edge: 'top' },
    bottom: { tip: [`top: calc(100% + ${gap}px);`, 'left: 50%;', 'transform: translateX(-50%);'], arrow: ['bottom: 100%;', 'left: 50%;', 'margin-left: -6px;'], edge: 'bottom' },
    right: { tip: [`left: calc(100% + ${gap}px);`, 'top: 50%;', 'transform: translateY(-50%);'], arrow: ['right: 100%;', 'top: 50%;', 'margin-top: -6px;'], edge: 'right' },
    left: { tip: [`right: calc(100% + ${gap}px);`, 'top: 50%;', 'transform: translateY(-50%);'], arrow: ['left: 100%;', 'top: 50%;', 'margin-top: -6px;'], edge: 'left' },
  }[side];
}

export default {
  id: 'tooltip',
  name: 'Tooltip',
  // The gallery tile, the hover card and the Theme window show the simple example: the open tooltip.
  thumb: { trigger: 'icon' },
  group: 'Feedback',
  aliases: ['hint', 'info tip', 'hover text', 'tool tip'],
  phrases: [
    'text that appears when you hover',
    'little label on mouse over',
    'small black box with a hint',
    'what an icon means when you point',
    'hover popup with a short description',
    'help text above a button',
    'tiny pop up on hover',
    'explanation when you hold the mouse over',
    'help bubble',
  ],
  summary: 'A small label that appears when you point at or tab to a control, and says what it is or does.',
  use: 'Use a tooltip for a short extra hint about a control, such as the name of an icon button. Do not put information that people must have, or links and buttons, in a tooltip: it is hard to reach on a phone. For more content, use a popover.',
  lookalikes: [
    { name: 'Popover', note: 'A popover opens on a click and can hold links, buttons and longer content. A tooltip is a short label on hover and focus.' },
    { name: 'Toast', note: 'A toast is a message about an action that just happened, at the edge of the screen.' },
    { name: 'Badge', note: 'A badge is a small label that always shows, for example a count of new messages.' },
  ],
  behaviour: 'tooltip',
  controls: [
    {
      key: 'trigger', type: 'choice', section: 'Content', label: 'Shown on', default: 'icon',
      help: 'The thing that opens the tooltip when people point at it or move the keyboard focus to it.',
      options: [{ value: 'icon', label: 'Icon button' }, { value: 'text', label: 'Underlined words' }],
    },
    { key: 'icon', type: 'choice', section: 'Content', label: 'Icon', default: 'fbInfo', options: iconOptions(TIP_ICONS), showIf: iconTrigger, ...ICON_HELP },
    {
      key: 'triggerText', type: 'text', label: 'Button name', default: 'More information',
      help: 'For an icon button, screen readers read this name. For underlined words, these are the words.',
    },
    { key: 'text', type: 'text', label: 'Tooltip text', default: 'We use your email address only to send your receipt.' },
    {
      key: 'position', type: 'choice', label: 'Position', default: 'top',
      options: [{ value: 'top', label: 'Top' }, { value: 'right', label: 'Right' }, { value: 'bottom', label: 'Bottom' }, { value: 'left', label: 'Left' }],
    },
    { key: 'arrow', type: 'toggle', section: 'Style', label: 'Arrow', default: true },
    { key: 'background', type: 'colour', label: 'Background colour', from: 'text' },
    { key: 'textColour', type: 'colour', label: 'Text colour', from: 'surface' },
    { key: 'triggerColour', type: 'colour', label: 'Button colour', from: 'link' },
    { key: 'maxWidth', type: 'range', label: 'Largest width', min: 120, max: 320, step: 10, unit: 'px', default: 240 },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 12, step: 1, unit: 'px', default: 6 },
    {
      key: 'delay', type: 'choice', section: 'Behaviour', label: 'Wait before it opens on hover', default: '300',
      help: 'A short wait stops tooltips opening when the pointer only passes over. Keyboard focus opens it at once.',
      options: [{ value: '0', label: 'None' }, { value: '300', label: '300 ms' }, { value: '700', label: '700 ms' }],
    },
  ],

  render(s, t) {
    const words = escapeHtml(s.triggerText || 'More information');
    const trigger = iconTrigger(s)
      ? `<button class="tooltip__trigger tooltip__trigger--icon" type="button" aria-label="${words}" aria-describedby="tooltip-text">${iconSvg(s.icon, 20)}</button>`
      : `<button class="tooltip__trigger tooltip__trigger--text" type="button" aria-describedby="tooltip-text">${words}</button>`;
    const html = dedent(`
      <span class="tooltip" data-delay="${s.delay}">
        ${trigger}
        <span class="tooltip__tip" id="tooltip-text" role="tooltip" hidden>${escapeHtml(s.text || 'Tooltip')}</span>
      </span>
    `);

    const place = placement(s.position, gapOf(s));
    const css = sheet(
      rule('.tooltip', ['position: relative;', 'display: inline-flex;', `font-family: ${fontStack(t)};`]),
      rule('.tooltip__trigger', ['margin: 0;', 'padding: 0;', 'border: 0;', 'background: transparent;', `color: ${s.triggerColour};`, 'font: inherit;', 'cursor: help;']),
      iconTrigger(s)
        ? [
          rule('.tooltip__trigger--icon', ['display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'width: 36px;', 'height: 36px;', 'border-radius: 50%;']),
          rule('.tooltip__trigger--icon:hover', [`background: ${mixHex(s.triggerColour, t.background, 0.12)};`]),
        ]
        : rule('.tooltip__trigger--text', ['font-size: 16px;', 'text-decoration: underline dotted;', 'text-decoration-thickness: 2px;', 'text-underline-offset: 4px;']),
      rule('.tooltip__trigger:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      rule('.tooltip__tip', [
        'position: absolute;', 'z-index: 10;', ...place.tip,
        'box-sizing: border-box;', 'width: max-content;', `max-width: ${s.maxWidth}px;`, 'padding: 6px 10px;',
        `border-radius: ${s.radius}px;`, `background: ${s.background};`, `color: ${s.textColour};`,
        'font-size: 14px;', 'line-height: 1.4;', 'text-align: left;', 'box-shadow: 0 2px 8px rgb(0 0 0 / 0.2);',
      ]),
      rule('.tooltip__tip[hidden]', ['display: none;']),
      s.arrow && rule('.tooltip__tip::after', [
        'content: "";', 'position: absolute;', ...place.arrow,
        'border: 6px solid transparent;', `border-${place.edge}-color: ${s.background};`,
      ]),
    );

    // The preview shows the tooltip open while the pointer and the focus are away from the example.
    // Then the behaviour takes over. Left and right tooltips get room at the side.
    const side = { left: 'end', right: 'start' }[s.position] ?? 'center';
    const previewCss = [
      `.stage { box-sizing: border-box; width: 100%; min-height: 140px; padding: 8px; justify-items: ${side}; }`,
      '.stage:not(:hover):not(:focus-within) .tooltip__tip[hidden] { display: block; }',
    ].join('\n');
    return { html, css, previewCss };
  },

  prompt(s, t) {
    const words = s.triggerText || 'More information';
    return [
      iconTrigger(s)
        ? `Add a tooltip to a round 36px icon button that shows a 20px ${iconWords(s.icon)} in ${s.triggerColour}. Give the button aria-label="${words}", and hide the icon from screen readers.`
        : `Add a tooltip to the words "${words}". Make the words a <button type="button"> that looks like text, in ${s.triggerColour}, with a 2px dotted underline 4px below the text and a help cursor.`,
      `The tooltip says "${s.text || 'Tooltip'}". Use an element with role="tooltip" and an id, and connect it to the button with aria-describedby, so screen readers read it after the name of the button.`,
      `Show it ${SIDES[s.position]} the button, ${gapOf(s)}px away${s.arrow ? ', with a small 6px triangle arrow that points to the button' : ''}. Style: ${s.background} background, ${s.textColour} text, 14px text in ${fontWords(t)}, 6px by 10px padding, a ${s.radius}px corner radius, up to ${s.maxWidth}px wide, and a soft shadow.`,
      `Open it on hover ${DELAYS[s.delay]}, and at once when the button gets keyboard focus. Close it when the pointer leaves and the focus moves away. It stays open while the pointer is over the tooltip itself, so people can move to it to read it (allow about 150ms to move across the gap).`,
      'Close it when the person presses Escape, without moving the focus.',
      `Focus state: a 2px ${t.focus} focus ring on the button. Do not put links or buttons inside the tooltip, and do not hide information there that people must have.`,
    ].join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The tooltip text', s.textColour, s.background),
      iconTrigger(s)
        ? contrastWarning('The icon button', s.triggerColour, t.background, 3)
        : contrastWarning('The underlined words', s.triggerColour, t.background),
    ];
  },
};
