import { dedent, escapeHtml, rule, sheet, splitOptions, when } from '../lib/text.js';
import { contrastWarning, isHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';

const SHAPES = {
  square: 'square corners',
  rounded: 'rounded corners',
  circle: 'a circle',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const rounded = (s) => s.shape === 'rounded';

// The corner radius of a swatch, in CSS.
const swatchRadius = (s) => ({ square: '0', rounded: `${s.radius}px`, circle: '50%' }[s.shape]);

// The preset colours. Each line is a name and a hex code, for example "Red #dc2626".
// A line without a valid hex code is left out.
function presetList(s) {
  return splitOptions(s.presetColours)
    .map((line) => {
      const match = /^(.*?)\s*(#[0-9a-f]{6})$/i.exec(line);
      if (!match || !isHex(match[2])) return null;
      const hex = match[2].toLowerCase();
      return { name: match[1].trim() || hex, hex };
    })
    .filter(Boolean)
    .slice(0, 12);
}
const showsPresets = (s) => s.presets && presetList(s).length > 0;

export default {
  id: 'colour-picker',
  name: 'Colour picker',
  // The gallery tile, the hover card and the Theme window show a simple example: no row of presets.
  thumb: { presets: false },
  group: 'Inputs',
  aliases: ['color picker', 'colour input', 'colour swatch', 'colour selector'],
  phrases: ['small square to choose a colour', 'box that opens a colour wheel', 'pick a colour for the theme', 'colour swatch you click', 'choose any colour box', 'rainbow palette to pick from', 'eyedropper to choose a colour'],
  summary: 'A small square of colour that opens the colour window of the device, so you can choose a colour.',
  use: 'Use a colour picker when people choose any colour, for example for a theme. When only a few colours are allowed, show them as preset swatches.',
  lookalikes: [
    { name: 'Radio buttons', note: 'Preset swatches work like radio buttons: you choose one colour from a fixed set.' },
    { name: 'Text field', note: 'The hex field is a text field for the colour code, for example #2563eb.' },
  ],
  behaviour: 'colour-picker',
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Brand colour' },
    { key: 'value', type: 'colour', section: 'Content', label: 'Starting colour', from: 'accent' },
    { key: 'hexField', type: 'toggle', section: 'Content', label: 'Hex code field', default: true, help: 'A text field beside the swatch, where people can type or copy a colour code, for example #2563eb.' },
    { key: 'presets', type: 'toggle', section: 'Content', label: 'Preset swatches', default: true, help: 'A row of ready-made colours that people can choose with one click.' },
    { key: 'presetLabel', type: 'text', label: 'Preset heading', default: 'Or choose a preset', showIf: (s) => s.presets },
    {
      key: 'presetColours', type: 'textarea', label: 'Preset colours (one on each line)', default: 'Red #dc2626\nOrange #ea580c\nGreen #16a34a\nBlue #2563eb\nPurple #7c3aed',
      help: 'A name, then a hex code with 6 digits, for example: Red #dc2626.', showIf: (s) => s.presets,
    },
    {
      key: 'shape', type: 'choice', label: 'Swatch shape', default: 'rounded',
      options: [{ value: 'square', label: 'Square' }, { value: 'rounded', label: 'Rounded' }, { value: 'circle', label: 'Circle' }],
    },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: rounded },
    { key: 'size', type: 'range', label: 'Swatch size', min: 32, max: 64, step: 4, unit: 'px', default: 44 },
    { key: 'borderColour', type: 'colour', label: 'Border colour', from: 'border' },
    { key: 'disabled', type: 'toggle', label: 'Disabled', default: false },
  ],

  render(s, t) {
    const id = 'colour-picker';
    const label = escapeHtml(s.label || 'Colour');
    const presets = showsPresets(s) ? presetList(s) : [];
    const off = s.disabled ? ' disabled' : '';
    const radios = presets.map((p, i) => [
      `<label class="colour-picker__preset">`,
      `<input class="colour-picker__radio" type="radio" name="${id}-preset" value="${p.hex}"${p.hex === s.value ? ' checked' : ''}${off}>`,
      `<span class="colour-picker__chip colour-picker__chip--${i + 1}" aria-hidden="true"></span>`,
      `<span class="colour-picker__name">${escapeHtml(p.name)}</span>`,
      '</label>',
    ].join(''));
    const html = dedent(`
      <div class="colour-picker">
        <label class="colour-picker__label" for="${id}">${label}</label>
        <div class="colour-picker__row">
          <input class="colour-picker__swatch" id="${id}" name="${id}" type="color" value="${s.value}"${off}>
          ${when(s.hexField, `<input class="colour-picker__hex" type="text" value="${s.value}" aria-label="${label}, hex code" maxlength="7" spellcheck="false" autocomplete="off"${off}>`)}
        </div>
        ${when(presets.length, '<fieldset class="colour-picker__presets">')}
        ${when(presets.length, `  <legend class="colour-picker__legend">${escapeHtml(s.presetLabel || 'Presets')}</legend>`)}
        ${when(presets.length, `  ${radios.join('\n          ')}`)}
        ${when(presets.length, '</fieldset>')}
      </div>
    `);

    const size = s.size;
    const chip = Math.round(size * 0.7);
    const radius = swatchRadius(s);
    const css = sheet(
      rule('.colour-picker', ['display: grid;', 'gap: 8px;', 'width: 100%;', 'max-width: 360px;', `font-family: ${fontStack(t)};`, `color: ${t.text};`]),
      rule('.colour-picker__label', ['font-size: 15px;', 'font-weight: 600;']),
      rule('.colour-picker__row', ['display: flex;', 'align-items: center;', 'gap: 12px;']),
      rule('.colour-picker__swatch', [
        '-webkit-appearance: none;', 'appearance: none;', 'box-sizing: border-box;', 'flex: none;',
        `width: ${size}px;`, `height: ${size}px;`, 'padding: 0;',
        `border: 1px solid ${s.borderColour};`, `border-radius: ${radius};`,
        'background: transparent;', 'cursor: pointer;', 'overflow: hidden;',
      ]),
      rule('.colour-picker__swatch::-webkit-color-swatch-wrapper', ['padding: 0;']),
      rule('.colour-picker__swatch::-webkit-color-swatch', ['border: 0;', `border-radius: ${radius};`]),
      rule('.colour-picker__swatch::-moz-color-swatch', ['border: 0;', `border-radius: ${radius};`]),
      rule('.colour-picker__swatch:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      s.hexField && [
        rule('.colour-picker__hex', [
          'box-sizing: border-box;', 'width: 7.5em;', `min-height: ${size}px;`, 'padding: 0 12px;',
          `border: 1px solid ${s.borderColour};`, `border-radius: ${t.radius}px;`,
          `background: ${t.surface};`, `color: ${t.text};`,
          'font: inherit;', 'font-size: 16px;', 'font-variant-numeric: tabular-nums;', 'text-transform: lowercase;',
        ]),
        rule('.colour-picker__hex:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
        rule('.colour-picker__hex[aria-invalid="true"]', [`border-color: ${t.error};`]),
      ],
      s.disabled && rule('.colour-picker__swatch:disabled,\n.colour-picker__hex:disabled,\n.colour-picker__radio:disabled + .colour-picker__chip', ['opacity: 0.5;', 'cursor: not-allowed;']),
      presets.length && [
        rule('.colour-picker__presets', ['display: flex;', 'flex-wrap: wrap;', 'gap: 10px;', 'margin: 4px 0 0;', 'padding: 0;', 'border: 0;']),
        rule('.colour-picker__legend', ['margin-bottom: 8px;', 'padding: 0;', 'font-size: 14px;', `color: ${t.muted};`]),
        rule('.colour-picker__preset', ['position: relative;', 'display: inline-flex;', 'cursor: pointer;']),
        // The radio button is hidden, but stays in the page for the keyboard and screen readers.
        rule('.colour-picker__radio,\n.colour-picker__name', [
          'position: absolute;', 'width: 1px;', 'height: 1px;', 'margin: -1px;', 'padding: 0;',
          'overflow: hidden;', 'clip-path: inset(50%);', 'white-space: nowrap;', 'border: 0;',
        ]),
        rule('.colour-picker__chip', [
          'box-sizing: border-box;', `width: ${chip}px;`, `height: ${chip}px;`,
          `border: 1px solid ${s.borderColour};`, `border-radius: ${radius};`,
        ]),
        presets.map((p, i) => rule(`.colour-picker__chip--${i + 1}`, [`background: ${p.hex};`])),
        rule('.colour-picker__radio:checked + .colour-picker__chip', [`box-shadow: 0 0 0 2px ${t.background}, 0 0 0 4px ${t.text};`]),
        rule('.colour-picker__radio:focus-visible + .colour-picker__chip', [`outline: 2px solid ${t.focus};`, 'outline-offset: 6px;']),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const presets = showsPresets(s) ? presetList(s) : [];
    const radius = { square: 'square corners', rounded: `a ${s.radius}px corner radius`, circle: 'a fully round shape' }[s.shape];
    return [
      `Add a colour picker (a colour input) labelled "${s.label || 'Colour'}", starting at ${s.value}.`,
      `Use a native <input type="color"> with a visible <label for> above it in 15px semibold text, in ${fontWords(t)}, so it opens the colour window of the device.`,
      `Draw it as a ${s.size}px swatch with ${SHAPES[s.shape]}: remove the browser look with appearance: none, set the padding of ::-webkit-color-swatch-wrapper to 0, and give ::-webkit-color-swatch and ::-moz-color-swatch no border and ${radius}. Give the swatch a 1px ${s.borderColour} border.`,
      s.hexField ? `Beside the swatch, add a text field for the hex code, ${s.size}px tall, with a 1px ${s.borderColour} border, a ${t.radius}px corner radius, a ${t.surface} background and 16px ${t.text} text. Give it aria-label="${s.label || 'Colour'}, hex code". Keep the two in step with a small script: a change of the swatch writes the hex code, and a valid hex code (# and 6 digits) changes the swatch. Set aria-invalid="true" and a ${t.error} border while the code is not valid.` : '',
      presets.length
        ? `Below, add a row of ${presets.length} preset swatches: ${presets.map((p) => `${p.name} (${p.hex})`).join(', ')}. Build them as radio buttons in a <fieldset> with the <legend> "${s.presetLabel || 'Presets'}" in 14px ${t.muted} text. Hide each radio button visually (not with display: none), and draw a ${Math.round(s.size * 0.7)}px swatch with ${SHAPES[s.shape]} and a 1px ${s.borderColour} border. Keep the colour name as visually hidden text in each label, so screen readers read it. Show the chosen preset with a 2px ${t.text} ring outside a 2px gap, and keep the preset, the swatch and the hex field in step. The arrow keys move between the presets, as in any group of radio buttons.`
        : '',
      s.disabled ? 'Show it in the disabled state: the disabled attribute on each input, 50% opacity and a not-allowed cursor.' : '',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the swatch${s.hexField ? ' and the hex field' : ''}${presets.length ? ', and outside the ring of each preset' : ''}.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The label', t.text, t.background),
      contrastWarning('The border of the swatch', s.borderColour, t.background, 3),
      s.hexField ? contrastWarning('The hex code', t.text, t.surface) : null,
      showsPresets(s) ? contrastWarning('The preset heading', t.muted, t.background) : null,
    ];
  },
};
