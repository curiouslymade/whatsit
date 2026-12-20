import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const showsValue = (s) => s.display !== 'none';
const bubble = (s) => s.display === 'bubble';
const hasUnit = (s) => showsValue(s) || s.ticks;

// The numbers of the slider. The value stays between the minimum and the maximum, on a step.
function numbers(s) {
  const min = s.minValue;
  const max = s.maxValue;
  const step = Number(s.step);
  const inside = Math.min(max, Math.max(min, s.value));
  const value = Math.min(max, min + Math.round((inside - min) / step) * step);
  const ratio = Math.round(((value - min) / (max - min)) * 1000) / 1000;
  return { min, max, step, value, ratio };
}

// A number with its unit, for example "60%".
const withUnit = (s, n) => `${n}${hasUnit(s) ? s.unit : ''}`;

export default {
  id: 'slider',
  name: 'Slider',
  // The gallery tile, the hover card and the Theme window show a simple example: no labels at the ends.
  thumb: { ticks: false },
  group: 'Inputs',
  aliases: ['range slider', 'range input', 'slider control', 'track bar'],
  phrases: ['bar with a handle you drag', 'drag a dot along a line', 'volume control bar', 'slide to pick a number', 'price range bar', 'knob that moves left and right', 'line with a circle you move', 'drag to make more or less'],
  summary: 'A handle that you drag along a line to choose a number between a minimum and a maximum.',
  use: 'Use a slider when an approximate value is good enough, for example a volume or a price limit. Use a number input when people must type an exact number.',
  lookalikes: [
    { name: 'Number input', note: 'A number input takes an exact number that you type. A slider is quicker, but less exact.' },
    { name: 'Progress bar', note: 'A progress bar only shows how much of a task is done. You cannot drag it.' },
    { name: 'Toggle switch', note: 'A toggle switch has only two positions: on and off.' },
  ],
  behaviour: 'slider',
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Volume' },
    { key: 'minValue', type: 'range', section: 'Content', label: 'Minimum', min: 0, max: 50, step: 10, unit: '', default: 0, help: 'The value at the left end of the slider.' },
    { key: 'maxValue', type: 'range', section: 'Content', label: 'Maximum', min: 60, max: 200, step: 10, unit: '', default: 100, help: 'The value at the right end of the slider.' },
    {
      key: 'step', type: 'choice', section: 'Content', label: 'Step', default: '1',
      help: 'How much the value changes each time the handle moves, or for each press of an arrow key.',
      options: [{ value: '1', label: '1' }, { value: '5', label: '5' }, { value: '10', label: '10' }],
    },
    { key: 'value', type: 'range', section: 'Content', label: 'Starting value', min: 0, max: 200, step: 1, unit: '', default: 60, help: 'Where the handle starts. It stays between the minimum and the maximum.' },
    {
      key: 'display', type: 'choice', section: 'Content', label: 'Show the value', default: 'beside',
      options: [{ value: 'none', label: 'No' }, { value: 'beside', label: 'Beside' }, { value: 'bubble', label: 'In a bubble' }],
    },
    { key: 'ticks', type: 'toggle', section: 'Content', label: 'Minimum and maximum labels', default: true },
    { key: 'unit', type: 'text', label: 'Unit after the number', default: '%', showIf: hasUnit, help: 'For example %, or a space and a word, such as " kg".' },
    { key: 'trackColour', type: 'colour', label: 'Filled track colour', from: 'link' },
    { key: 'emptyColour', type: 'colour', label: 'Empty track colour', from: 'border' },
    { key: 'thumbColour', type: 'colour', label: 'Handle colour', from: 'link' },
    {
      key: 'thumbStyle', type: 'choice', label: 'Handle style', default: 'filled',
      options: [{ value: 'filled', label: 'Filled' }, { value: 'ring', label: 'Ring' }],
    },
    { key: 'thumbSize', type: 'range', label: 'Handle size', min: 12, max: 32, step: 2, unit: 'px', default: 20 },
    { key: 'trackHeight', type: 'range', label: 'Track height', min: 2, max: 12, step: 1, unit: 'px', default: 6 },
    { key: 'disabled', type: 'toggle', label: 'Disabled', default: false },
  ],

  render(s, t) {
    const id = 'slider';
    const n = numbers(s);
    const size = s.thumbSize;
    const half = size / 2;
    const track = s.trackHeight;
    const text = withUnit(s, n.value);
    const attrs = [
      hasUnit(s) && s.unit ? ` aria-valuetext="${escapeHtml(text)}"` : '',
      s.disabled ? ' disabled' : '',
    ].join('');
    const html = dedent(`
      <div class="slider">
        <label class="slider__label" for="${id}">${escapeHtml(s.label || 'Value')}</label>
        <div class="slider__row">
          <div class="slider__track">
            <input class="slider__input" id="${id}" name="${id}" type="range" min="${n.min}" max="${n.max}" step="${n.step}" value="${n.value}"${attrs}>
            ${when(bubble(s), `<output class="slider__output slider__output--bubble" for="${id}" aria-hidden="true">${escapeHtml(text)}</output>`)}
            ${when(s.ticks, `<div class="slider__ticks" aria-hidden="true"><span>${escapeHtml(withUnit(s, n.min))}</span><span>${escapeHtml(withUnit(s, n.max))}</span></div>`)}
          </div>
          ${when(s.display === 'beside', `<output class="slider__output" for="${id}" aria-hidden="true">${escapeHtml(text)}</output>`)}
        </div>
      </div>
    `);

    // --ratio is how far along the value is, from 0 to 1. The script changes it as the handle moves.
    // The filled part of the track ends at the middle of the handle.
    const fill = `calc(${half}px + (100% - ${size}px) * var(--ratio))`;
    const thumb = [
      'box-sizing: border-box;', `width: ${size}px;`, `height: ${size}px;`, 'border-radius: 50%;',
      s.thumbStyle === 'ring' ? `border: 3px solid ${s.thumbColour};` : 'border: 0;',
      `background: ${s.thumbStyle === 'ring' ? t.surface : s.thumbColour};`,
      'box-shadow: 0 1px 3px rgb(0 0 0 / 0.25);',
    ];
    const css = sheet(
      rule('.slider', [`--ratio: ${n.ratio};`, 'display: grid;', 'gap: 8px;', 'width: 100%;', 'max-width: 360px;', `font-family: ${fontStack(t)};`, `color: ${t.text};`]),
      rule('.slider__label', ['font-size: 15px;', 'font-weight: 600;']),
      rule('.slider__row', ['display: flex;', 'align-items: center;', 'gap: 12px;']),
      rule('.slider__track', ['position: relative;', 'flex: 1;', 'min-width: 0;', bubble(s) && 'padding-top: 32px;']),
      rule('.slider__input', [
        '-webkit-appearance: none;', 'appearance: none;', 'display: block;', 'width: 100%;', `height: ${Math.max(size, 24)}px;`,
        'margin: 0;', 'background: transparent;', 'cursor: pointer;',
      ]),
      rule('.slider__input::-webkit-slider-runnable-track', [
        `height: ${track}px;`, `border-radius: ${track / 2}px;`,
        `background: linear-gradient(to right, ${s.trackColour} 0 ${fill}, ${s.emptyColour} ${fill} 100%);`,
      ]),
      rule('.slider__input::-webkit-slider-thumb', ['-webkit-appearance: none;', 'appearance: none;', `margin-top: ${(track - size) / 2}px;`, ...thumb]),
      rule('.slider__input::-moz-range-track', [`height: ${track}px;`, `border-radius: ${track / 2}px;`, `background: ${s.emptyColour};`]),
      rule('.slider__input::-moz-range-progress', [`height: ${track}px;`, `border-radius: ${track / 2}px;`, `background: ${s.trackColour};`]),
      rule('.slider__input::-moz-range-thumb', thumb),
      rule('.slider__input:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;', 'border-radius: 4px;']),
      s.disabled && rule('.slider__input:disabled', ['opacity: 0.5;', 'cursor: not-allowed;']),
      s.display === 'beside' && rule('.slider__output', ['min-width: 4ch;', 'text-align: right;', 'font-size: 15px;', 'font-weight: 600;', 'font-variant-numeric: tabular-nums;']),
      bubble(s) && rule('.slider__output--bubble', [
        'position: absolute;', 'top: 0;', `left: ${fill};`, 'transform: translateX(-50%);',
        'padding: 2px 8px;', 'border-radius: 4px;', `background: ${s.thumbColour};`, `color: ${t.background};`,
        'font-size: 13px;', 'font-weight: 600;', 'line-height: 1.5;', 'white-space: nowrap;', 'font-variant-numeric: tabular-nums;',
      ]),
      s.ticks && rule('.slider__ticks', ['display: flex;', 'justify-content: space-between;', 'margin-top: 4px;', 'font-size: 13px;', `color: ${t.muted};`]),
    );
    return { html, css };
  },

  prompt(s, t) {
    const n = numbers(s);
    const unit = hasUnit(s) && s.unit ? `Show the unit "${s.unit}" after each number.` : '';
    return [
      `Add a slider (a range input) labelled "${s.label || 'Value'}", from ${n.min} to ${n.max} in steps of ${n.step}, starting at ${n.value}.`,
      'Use a native <input type="range"> with a visible <label for> above it in 15px semibold, so it works with the arrow keys, Page Up, Page Down, Home and End, and on touch screens.',
      `Remove the browser look with appearance: none, and style it for both WebKit (::-webkit-slider-runnable-track and ::-webkit-slider-thumb) and Firefox (::-moz-range-track, ::-moz-range-progress and ::-moz-range-thumb).`,
      `Track: ${s.trackHeight}px tall with fully rounded ends. The part before the handle is ${s.trackColour}, and the rest is ${s.emptyColour}. In WebKit, draw this with a linear gradient that a small script updates on each input event, through a --ratio custom property.`,
      s.thumbStyle === 'ring'
        ? `Handle (thumb): a ${s.thumbSize}px circle with a 3px ${s.thumbColour} border, filled with ${t.surface}, and a small shadow.`
        : `Handle (thumb): a ${s.thumbSize}px ${s.thumbColour} circle with a small shadow.`,
      {
        none: 'Do not show the value as text.',
        beside: `Show the value in 15px semibold text beside the slider, on the right, in an <output> element.`,
        bubble: `Show the value in a small bubble above the handle: an <output> element with a ${s.thumbColour} background, ${t.background} 13px semibold text and a 4px corner radius, that moves with the handle.`,
      }[s.display],
      s.ticks ? `Below the track, show the minimum (${withUnit(s, n.min)}) at the left and the maximum (${withUnit(s, n.max)}) at the right, in 13px ${t.muted} text.` : '',
      unit,
      showsValue(s) ? 'Hide the shown value from screen readers with aria-hidden="true", because the slider itself already tells them the value.' : '',
      hasUnit(s) && s.unit ? `Set aria-valuetext to the value with its unit, for example "${withUnit(s, n.value)}", and update it as the value changes.` : '',
      s.disabled ? 'Show it in the disabled state: the disabled attribute, 50% opacity and a not-allowed cursor.' : '',
      `Use ${fontWords(t)}. Focus state: a 2px ${t.focus} focus ring, 2px outside the slider.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The label', t.text, t.background),
      contrastWarning('The filled part of the track', s.trackColour, t.background, 3),
      contrastWarning('The empty part of the track', s.emptyColour, t.background, 3),
      contrastWarning('The handle', s.thumbColour, t.background, 3),
      bubble(s) ? contrastWarning('The value in the bubble', t.background, s.thumbColour) : null,
    ];
  },
};
