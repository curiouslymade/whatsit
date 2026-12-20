import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { iconSvg } from './icons.js';

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const words = (s) => s.stateDisplay === 'words';
const tick = (s) => s.stateDisplay === 'icon';

// The sizes of the parts. The track is always wider than it is tall, so the thumb can move.
function measure(s) {
  const height = s.trackHeight;
  const width = Math.max(s.trackWidth, height + 12);
  const thumb = height - 4;
  return { width, height, thumb, travel: width - height, icon: Math.max(8, Math.round(thumb * 0.7)) };
}

export default {
  id: 'toggle-switch',
  name: 'Toggle switch',
  // The gallery tile, the hover card and the Theme window show a simple example: no description.
  thumb: { description: '' },
  group: 'Selection',
  aliases: ['switch', 'on/off switch', 'toggle'],
  phrases: ['sliding on off button', 'pill with a circle that slides', 'switch that turns green when on', 'slider to turn a setting on', 'iphone style switch', 'on off slider in settings', 'little knob that moves left and right', 'dark mode switch'],
  summary: 'A small sliding switch that turns one setting on or off at once, like a light switch.',
  use: 'Use a switch for a setting that changes at once, with no Save button, such as "Dark mode". In a form that people send with a button, use a checkbox.',
  lookalikes: [
    { name: 'Checkbox', note: 'A checkbox is often part of a form, and the choice takes effect when you send the form. A switch takes effect at once.' },
    { name: 'Toggle button', note: 'A toggle button is a button that stays pressed in or not, for example "Bold" in a text editor. A switch looks like a slider.' },
    { name: 'Segmented control', note: 'A segmented control chooses one of two or more named options. A switch is only on or off.' },
  ],
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Email notifications', help: 'Name the setting, not the action. "Dark mode" is clear. "Turn on dark mode" is not.' },
    { key: 'description', type: 'text', label: 'Description', default: 'Get an email when someone replies to you.' },
    {
      key: 'labelSide', type: 'choice', section: 'Content', label: 'Label position', default: 'before',
      options: [{ value: 'before', label: 'Before the switch' }, { value: 'after', label: 'After the switch' }],
    },
    { key: 'on', type: 'toggle', section: 'Content', label: 'On at the start', default: true },
    {
      key: 'stateDisplay', type: 'choice', section: 'Content', label: 'Also show the state with', default: 'none',
      help: 'Words or a tick help people who cannot see colours well.',
      options: [{ value: 'none', label: 'Nothing' }, { value: 'words', label: 'On and Off words' }, { value: 'icon', label: 'A tick in the thumb' }],
    },
    { key: 'trackWidth', type: 'range', label: 'Track width', min: 32, max: 72, step: 2, unit: 'px', default: 44, help: 'The track is the long shape that the thumb slides along. It is always at least 12px wider than it is tall.' },
    { key: 'trackHeight', type: 'range', label: 'Track height', min: 16, max: 40, step: 2, unit: 'px', default: 24, help: 'The height of the track. The thumb gets bigger or smaller with it.' },
    { key: 'onColour', type: 'colour', label: 'Colour when on', from: 'accent' },
    { key: 'offColour', type: 'colour', label: 'Colour when off', from: 'border' },
    { key: 'thumbColour', type: 'colour', label: 'Thumb colour', from: 'onAccent', help: 'The thumb is the round knob that slides from side to side when the switch turns on or off.' },
    { key: 'thumbShadow', type: 'toggle', section: 'Style', label: 'Thumb shadow', default: true },
    { key: 'disabled', type: 'toggle', label: 'Disabled', default: false, help: 'A disabled switch is faded and people cannot change it.' },
  ],

  render(s, t) {
    const m = measure(s);
    const html = dedent(`
      <div class="toggle-switch${s.disabled ? ' toggle-switch--disabled' : ''}">
        <label class="toggle-switch__label" for="toggle-switch">${escapeHtml(s.label || 'Setting')}</label>
        <span class="toggle-switch__control">
          <input class="toggle-switch__input" type="checkbox" role="switch" id="toggle-switch"${s.description ? ' aria-describedby="toggle-switch-desc"' : ''}${s.on ? ' checked' : ''}${s.disabled ? ' disabled' : ''}>
          <span class="toggle-switch__track" aria-hidden="true"><span class="toggle-switch__thumb">${tick(s) ? iconSvg('check', m.icon, 'toggle-switch__icon') : ''}</span></span>
          ${when(words(s), '<span class="toggle-switch__words" aria-hidden="true"><span class="toggle-switch__on">On</span><span class="toggle-switch__off">Off</span></span>')}
        </span>
        ${when(s.description, `<p class="toggle-switch__desc" id="toggle-switch-desc">${escapeHtml(s.description)}</p>`)}
      </div>
    `);

    const before = s.labelSide === 'before';
    const areas = before
      ? ['"label control"', s.description && '"desc control"']
      : ['"control label"', s.description && '"control desc"'];
    const css = sheet(
      rule('.toggle-switch', [
        'display: grid;', `grid-template-columns: ${before ? '1fr auto' : 'auto 1fr'};`,
        `grid-template-areas: ${areas.filter(Boolean).join(' ')};`,
        'align-items: center;', 'column-gap: 16px;', 'row-gap: 2px;', 'width: 100%;', 'max-width: 400px;',
        `font-family: ${fontStack(t)};`, `color: ${t.text};`,
      ]),
      rule('.toggle-switch__label', ['grid-area: label;', 'font-size: 16px;', 'font-weight: 600;', 'cursor: pointer;']),
      s.description && rule('.toggle-switch__desc', ['grid-area: desc;', 'margin: 0;', 'font-size: 14px;', `color: ${t.muted};`]),
      rule('.toggle-switch__control', ['grid-area: control;', 'position: relative;', 'display: inline-flex;', 'align-items: center;', 'gap: 8px;']),
      // The real checkbox lies over the switch, unseen, so a click or a tap on the switch changes it.
      rule('.toggle-switch__input', ['position: absolute;', 'inset: 0;', 'z-index: 1;', 'width: 100%;', 'height: 100%;', 'margin: 0;', 'opacity: 0;', 'cursor: pointer;']),
      rule('.toggle-switch__track', [
        'position: relative;', 'display: block;', 'flex: none;', `width: ${m.width}px;`, `height: ${m.height}px;`,
        `border-radius: ${m.height / 2}px;`, `background: ${s.offColour};`, 'transition: background-color 150ms ease-out;',
      ]),
      rule('.toggle-switch__thumb', [
        'position: absolute;', 'top: 2px;', 'left: 2px;', 'display: grid;', 'place-items: center;',
        `width: ${m.thumb}px;`, `height: ${m.thumb}px;`, 'border-radius: 50%;', `background: ${s.thumbColour};`,
        s.thumbShadow && 'box-shadow: 0 1px 3px rgb(0 0 0 / 0.3);', 'transition: transform 150ms ease-out;',
      ]),
      rule('.toggle-switch__input:checked + .toggle-switch__track', [`background: ${s.onColour};`]),
      rule('.toggle-switch__input:checked + .toggle-switch__track .toggle-switch__thumb', [`transform: translateX(${m.travel}px);`]),
      rule('.toggle-switch__input:hover:not(:disabled) + .toggle-switch__track', [`box-shadow: 0 0 0 4px ${mixHex(s.onColour, t.background, 0.15)};`]),
      rule('.toggle-switch__input:focus-visible + .toggle-switch__track', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      tick(s) && [
        rule('.toggle-switch__icon', [`color: ${s.onColour};`, 'opacity: 0;', 'transition: opacity 150ms ease-out;']),
        rule('.toggle-switch__input:checked + .toggle-switch__track .toggle-switch__icon', ['opacity: 1;']),
      ],
      words(s) && [
        rule('.toggle-switch__words', ['min-width: 2em;', 'font-size: 14px;', 'font-weight: 600;']),
        rule('.toggle-switch__input:checked ~ .toggle-switch__words .toggle-switch__off,\n.toggle-switch__input:not(:checked) ~ .toggle-switch__words .toggle-switch__on', ['display: none;']),
      ],
      s.disabled && [
        rule('.toggle-switch--disabled', ['opacity: 0.5;']),
        rule('.toggle-switch--disabled .toggle-switch__input,\n.toggle-switch--disabled .toggle-switch__label', ['cursor: not-allowed;']),
      ],
      rule('@media (prefers-reduced-motion: reduce)', ['.toggle-switch__track, .toggle-switch__thumb, .toggle-switch__icon { transition: none; }']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const m = measure(s);
    return [
      `Add a toggle switch (an on/off switch) labelled "${s.label || 'Setting'}". It is ${s.on ? 'on' : 'off'} at the start.`,
      `Build it from a native <input type="checkbox"> with role="switch" and a visible <label for>, so screen readers read "${s.label || 'Setting'}, switch, ${s.on ? 'on' : 'off'}" and the Space key turns it on and off. Hide the checkbox with opacity: 0 and lay it over the switch, so a click or a tap on the switch changes it.`,
      s.labelSide === 'before'
        ? 'Put the label on the left and the switch at the right end of the row.'
        : 'Put the switch first, with the label 16px after it.',
      'Label: 16px semibold.',
      s.description ? `Put the description "${s.description}" in 14px ${t.muted} below the label, and connect it to the input with aria-describedby.` : '',
      `Draw the track as a ${m.width}px by ${m.height}px pill: ${s.offColour} when off and ${s.onColour} when on. Draw the thumb as a ${m.thumb}px ${s.thumbColour} circle, 2px inside the track${s.thumbShadow ? ', with a small drop shadow' : ''}. It slides ${m.travel}px to the right when the switch turns on. Animate the thumb and the colour in 150ms, and stop the animation for prefers-reduced-motion. Hide the track and thumb from screen readers.`,
      tick(s) ? `When on, show a ${m.icon}px ${s.onColour} tick icon (Material Symbols: check) inside the thumb, so the state does not depend only on colour.` : '',
      words(s) ? 'Show the word "On" or "Off" in 14px semibold text just after the switch, so the state does not depend only on colour. Hide the word from screen readers, because they already read the state.' : '',
      `Hover state: a 4px ${mixHex(s.onColour, t.background, 0.15)} ring around the track.`,
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the track.`,
      s.disabled ? 'Show it in the disabled state: add the disabled attribute to the input, and show the whole row at 50% opacity with a not-allowed cursor.' : '',
      `Use ${fontWords(t)} in ${t.text}. The change takes effect at once, with no Save button.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The label', t.text, t.background),
      s.description ? contrastWarning('The description', t.muted, t.background) : null,
      contrastWarning('The track when off', s.offColour, t.background, 3),
      contrastWarning('The thumb on the track when off', s.thumbColour, s.offColour, 3),
      contrastWarning('The thumb on the track when on', s.thumbColour, s.onColour, 3),
      tick(s) ? contrastWarning('The tick in the thumb', s.onColour, s.thumbColour, 3) : null,
    ];
  },
};
