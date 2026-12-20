import { dedent, escapeHtml, listOf, rule, sheet, splitOptions, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, defineIcons, iconOptions, iconSvg, iconWords } from './icons.js';

// Icons for views and modes, the usual job of a segmented control.
defineIcons({
  selList: { label: 'List', material: 'list', paths: '<path d="M9 6h11"/><path d="M9 12h11"/><path d="M9 18h11"/><path d="M4 6h.01"/><path d="M4 12h.01"/><path d="M4 18h.01"/>' },
  selGrid: { label: 'Grid', material: 'grid_view', paths: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>' },
  selMap: { label: 'Map', material: 'map', paths: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14"/><path d="M15 6v14"/>' },
  selChart: { label: 'Chart', material: 'bar_chart', paths: '<path d="M4 20h16"/><path d="M7 16v-5"/><path d="M12 16V7"/><path d="M17 16v-8"/>' },
  selSun: { label: 'Sun', material: 'light_mode', paths: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m4.9 19.1 1.4-1.4"/><path d="m17.7 6.3 1.4-1.4"/>' },
  selMoon: { label: 'Moon', material: 'dark_mode', paths: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>' },
  selMonitor: { label: 'Screen', material: 'desktop_windows', paths: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8"/><path d="M12 16v4"/>' },
});

const SEGMENT_ICONS = ['selList', 'selGrid', 'selMap', 'selChart', 'calendar', 'selSun', 'selMoon', 'selMonitor', 'star', 'user'];
const DEFAULT_ICONS = ['selList', 'selGrid', 'selMap', 'selChart', 'calendar'];
const ORDINALS = ['First', 'Second', 'Third', 'Fourth', 'Fifth'];

const SIZES = {
  small: { height: 32, padX: 12, font: 14, icon: 16, words: 'small (32px tall)' },
  medium: { height: 40, padX: 16, font: 15, icon: 18, words: 'medium (40px tall)' },
  large: { height: 48, padX: 20, font: 16, icon: 20, words: 'large (48px tall)' },
};

const STYLE_WORDS = {
  filled: 'a joined bar of segments with a border around them and lines between them. The chosen segment is filled with colour',
  outlined: 'a joined bar of segments with a border around them and lines between them. The chosen segment has a light tint and a tick',
  sliding: 'a tinted track with no borders. A coloured indicator slides behind the chosen segment',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const items = (s) => {
  const list = splitOptions(s.options).slice(0, 5);
  return list.length ? list : ['Option'];
};
const hasIcons = (s) => s.iconMode !== 'none';
const iconOnly = (s) => s.iconMode === 'only';
const hasBorder = (s) => s.style !== 'sliding';
const filledText = (s) => s.style !== 'outlined'; // the chosen segment is filled with colour
const sliding = (s) => s.style === 'sliding';
const outlined = (s) => s.style === 'outlined';
const chosenIndex = (s) => Math.min(Number(s.selected), items(s).length) - 1;

// The background of the segments, and the tint of a chosen outlined segment.
const base = (s, t) => (sliding(s) ? mixHex(t.text, t.surface, 0.08) : t.surface);
const tint = (s, t) => mixHex(s.colour, t.surface, 0.14);

// One icon choice for each segment. It shows only when that segment exists.
const iconControls = DEFAULT_ICONS.map((icon, i) => ({
  key: `icon${i + 1}`, type: 'choice', section: 'Content', label: `Icon for the ${ORDINALS[i].toLowerCase()} option`, default: icon,
  options: iconOptions(SEGMENT_ICONS), showIf: (s) => hasIcons(s) && items(s).length > i, ...ICON_HELP,
}));

export default {
  id: 'segmented-control',
  name: 'Segmented control',
  // The gallery tile, the hover card and the Theme window show a simple example: words only.
  thumb: { showLegend: false, iconMode: 'none' },
  group: 'Selection',
  aliases: ['segmented button', 'button toggle group', 'view switcher', 'segmented picker'],
  phrases: ['joined buttons where one is selected', 'list or grid view buttons', 'tabs that look like buttons', 'pill with options inside', 'switch between views', 'choose one of a few buttons in a row', 'day week month buttons', 'highlighted option in a button bar'],
  summary: 'A row of 2 to 5 joined buttons where one is chosen at a time, for example "List", "Grid" and "Map".',
  use: 'Use it to switch between a few views or modes of the same content. For a choice in a form, or for longer option names, use radio buttons.',
  lookalikes: [
    { name: 'Tabs', note: 'Tabs show a different panel of content for each tab. A segmented control changes how the same content looks, or sets one value.' },
    { name: 'Radio buttons', note: 'Radio buttons do the same job as a list of round buttons. A segmented control shows them as one joined bar.' },
    { name: 'Button group', note: 'A button group is a row of joined buttons that each do an action. In a segmented control, one stays chosen.' },
    { name: 'Toggle switch', note: 'A switch is only on or off. A segmented control chooses one of two or more named options.' },
  ],
  controls: [
    { key: 'legend', type: 'text', label: 'Label (legend)', default: 'View', help: 'Screen readers read it with the options, also when it is hidden.' },
    { key: 'showLegend', type: 'toggle', section: 'Content', label: 'Show the label', default: false },
    {
      key: 'options', type: 'textarea', label: 'Options (2 to 5, one on each line)', default: 'List\nGrid\nMap',
      help: 'Keep each one to one or two short words. Only the first five are used.',
    },
    {
      key: 'selected', type: 'choice', section: 'Content', label: 'Chosen at the start', default: '1',
      help: 'If there are fewer options than this, the last option is chosen.',
      options: ORDINALS.map((label, i) => ({ value: String(i + 1), label })),
    },
    {
      key: 'iconMode', type: 'choice', section: 'Content', label: 'Icons', default: 'none',
      help: 'With icons only, the words are hidden from view, but screen readers still read them.',
      options: [{ value: 'none', label: 'None' }, { value: 'before', label: 'Before the words' }, { value: 'only', label: 'Icons only' }],
    },
    ...iconControls,
    {
      key: 'style', type: 'choice', label: 'Style', default: 'filled',
      options: [{ value: 'filled', label: 'Filled' }, { value: 'outlined', label: 'Outlined' }, { value: 'sliding', label: 'Sliding indicator' }],
    },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'fullWidth', type: 'toggle', section: 'Style', label: 'Full width', default: false },
    { key: 'colour', type: 'colour', label: 'Colour of the chosen option', from: 'accent' },
    { key: 'textColour', type: 'colour', label: 'Text colour of the chosen option', from: 'onAccent', showIf: filledText },
    { key: 'borderColour', type: 'colour', label: 'Border colour', from: 'border', showIf: hasBorder },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius' },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const list = items(s);
    const n = list.length;
    const chosen = chosenIndex(s);
    const tick = outlined(s) ? iconSvg('check', size.icon, 'segmented-control__tick') : '';

    const segments = list.flatMap((text, i) => {
      const id = `segmented-control-${i + 1}`;
      const icon = hasIcons(s) ? iconSvg(s[`icon${i + 1}`], size.icon, 'segmented-control__icon') : '';
      return [
        `<input class="segmented-control__input" type="radio" id="${id}" name="segmented-control" value="${escapeHtml(text)}"${i === chosen ? ' checked' : ''}>`,
        `<label class="segmented-control__segment" for="${id}">${tick}${icon}<span class="segmented-control__text">${escapeHtml(text)}</span></label>`,
      ];
    });
    const html = dedent(`
      <fieldset class="segmented-control">
        <legend class="segmented-control__legend">${escapeHtml(s.legend || 'Choose a view')}</legend>
        <div class="segmented-control__track">
          ${segments.join(`\n${' '.repeat(10)}`)}
          ${when(sliding(s), '<span class="segmented-control__indicator" aria-hidden="true"></span>')}
        </div>
      </fieldset>
    `);

    // Words that are hidden from view, but that screen readers still read.
    const hidden = ['position: absolute;', 'width: 1px;', 'height: 1px;', 'padding: 0;', 'margin: -1px;', 'overflow: hidden;', 'clip: rect(0 0 0 0);', 'white-space: nowrap;', 'border: 0;'];
    const inner = sliding(s) ? Math.max(0, s.radius - 4) : Math.max(0, s.radius - 1);
    const css = sheet(
      rule('.segmented-control', ['margin: 0;', 'padding: 0;', 'border: 0;', 'min-width: 0;', 'max-width: 100%;', `font-family: ${fontStack(t)};`, `color: ${t.text};`]),
      rule('.segmented-control__legend', s.showLegend ? ['padding: 0;', 'margin-bottom: 8px;', 'font-size: 15px;', 'font-weight: 600;'] : hidden),
      rule('.segmented-control__track', [
        'position: relative;', `display: ${s.fullWidth ? 'grid' : 'inline-grid'};`, `grid-template-columns: repeat(${n}, 1fr);`,
        'max-width: 100%;', `border-radius: ${s.radius}px;`, `background: ${base(s, t)};`,
        hasBorder(s) ? `border: 1px solid ${s.borderColour};` : 'padding: 4px;',
      ]),
      // The real radio buttons are hidden from view. The labels show the choice, and the arrow keys still work.
      rule('.segmented-control__input', ['position: absolute;', 'width: 1px;', 'height: 1px;', 'margin: 0;', 'opacity: 0;', 'pointer-events: none;']),
      rule('.segmented-control__segment', [
        'position: relative;', 'z-index: 1;', 'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'gap: 6px;',
        `min-height: ${size.height - (hasBorder(s) ? 2 : 8)}px;`, `min-width: ${size.height - (hasBorder(s) ? 2 : 8)}px;`,
        `padding: 0 ${iconOnly(s) ? 0 : size.padX}px;`, 'box-sizing: border-box;',
        `font-size: ${size.font}px;`, 'font-weight: 500;', 'white-space: nowrap;', 'cursor: pointer;', 'user-select: none;',
        sliding(s) && `border-radius: ${inner}px;`, sliding(s) && 'transition: color 200ms ease-out;',
      ]),
      hasBorder(s) && [
        rule('.segmented-control__segment:not(:first-of-type)', [`border-left: 1px solid ${s.borderColour};`]),
        rule('.segmented-control__segment:first-of-type', [`border-radius: ${inner}px 0 0 ${inner}px;`]),
        rule('.segmented-control__segment:last-of-type', [`border-radius: 0 ${inner}px ${inner}px 0;`]),
        rule('.segmented-control__segment:only-of-type', [`border-radius: ${inner}px;`]),
      ],
      rule('.segmented-control__input:not(:checked) + .segmented-control__segment:hover', [`background: ${mixHex(t.text, base(s, t), 0.06)};`]),
      rule('.segmented-control__input:checked + .segmented-control__segment', {
        filled: [`background: ${s.colour};`, `color: ${s.textColour};`, 'font-weight: 600;'],
        outlined: [`background: ${tint(s, t)};`, 'font-weight: 600;'],
        sliding: [`color: ${s.textColour};`, 'font-weight: 600;'],
      }[s.style]),
      rule('.segmented-control__input:focus-visible + .segmented-control__segment', ['z-index: 2;', `outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      hasIcons(s) && rule('.segmented-control__icon', ['flex: none;']),
      iconOnly(s) && rule('.segmented-control__text', hidden),
      outlined(s) && [
        rule('.segmented-control__tick', ['flex: none;', 'display: none;']),
        rule('.segmented-control__input:checked + .segmented-control__segment .segmented-control__tick', ['display: block;']),
      ],
      sliding(s) && [
        rule('.segmented-control__indicator', [
          'position: absolute;', 'top: 4px;', 'bottom: 4px;', 'left: 4px;', `width: calc((100% - 8px) / ${n});`,
          `border-radius: ${inner}px;`, `background: ${s.colour};`, 'box-shadow: 0 1px 3px rgb(0 0 0 / 0.2);',
          'transition: transform 200ms ease-out;',
        ]),
        // Move the indicator under the chosen segment. Each segment is one equal column wide.
        list.map((_, i) => i > 0 && rule(`.segmented-control__input:nth-of-type(${i + 1}):checked ~ .segmented-control__indicator`, [`transform: translateX(${i * 100}%);`])),
        rule('@media (prefers-reduced-motion: reduce)', ['.segmented-control__indicator, .segmented-control__segment { transition: none; }']),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const list = items(s);
    const chosen = chosenIndex(s);
    const icons = hasIcons(s) ? list.map((o, i) => `a ${iconWords(s[`icon${i + 1}`])} for "${o}"`) : [];
    return [
      `Add a segmented control (also called a segmented button or a view switcher) named "${s.legend || 'Choose a view'}", with the options ${listOf(list.map((o) => `"${o}"`))}. "${list[chosen]}" is chosen at the start.`,
      `Build it as a <fieldset> with a <legend>${s.showLegend ? ' shown above the bar in 15px semibold text' : ' that is hidden from view but read by screen readers (a visually hidden class)'}. Inside, put one native <input type="radio"> for each option, all with the same name, and a <label for> after each one that shows the segment. Hide the radio buttons from view, but keep them in the page, so the arrow keys move the choice and screen readers read "radio button, 1 of ${list.length}".`,
      `Show it as ${STYLE_WORDS[s.style]}. Lay out the segments as a grid of ${list.length} equal columns${s.fullWidth ? ' that fills the full width of its container' : ''}.`,
      `Size: ${size.words}, ${size.font}px medium-weight text in ${fontWords(t)}, colour ${t.text}${iconOnly(s) ? '' : `, ${size.padX}px padding on each side of the words`}, corner radius ${s.radius}px on the outside.`,
      {
        filled: `Background ${t.surface}, a 1px ${s.borderColour} border around the bar and between the segments. The chosen segment: background ${s.colour}, semibold text in ${s.textColour}.`,
        outlined: `Background ${t.surface}, a 1px ${s.borderColour} border around the bar and between the segments. The chosen segment: a ${tint(s, t)} tint (${s.colour} at 14%), semibold text, and a ${size.icon}px tick icon (Material Symbols: check) before the words, so the choice does not depend only on colour.`,
        sliding: `Track: background ${base(s, t)} with 4px padding. The chosen segment has semibold ${s.textColour} text on a ${s.colour} indicator with a ${Math.max(0, s.radius - 4)}px corner radius and a small shadow. The indicator slides to the chosen segment in 200ms (use CSS: input:nth-of-type(n):checked ~ indicator, with translateX). Stop the animation for prefers-reduced-motion.`,
      }[s.style],
      hasIcons(s)
        ? iconOnly(s)
          ? `Show only icons, ${size.icon}px, in square segments: ${listOf(icons)}. Hide the words from view with a visually hidden class, so screen readers still read them. Hide the icons from screen readers with aria-hidden="true".`
          : `Put an icon (${size.icon}px) before the words of each segment, 6px from them: ${listOf(icons)}. Hide the icons from screen readers with aria-hidden="true".`
        : '',
      `Hover state: a light tint on the segments that are not chosen. Focus state: a 2px ${t.focus} focus ring, 2px outside the segment of the radio button that has focus.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The words of the options', t.text, base(s, t)),
      filledText(s)
        ? contrastWarning('The words of the chosen option', s.textColour, s.colour)
        : contrastWarning('The words of the chosen option', t.text, tint(s, t)),
      hasBorder(s) ? contrastWarning('The border', s.borderColour, t.background, 3) : null,
      s.showLegend ? contrastWarning('The label', t.text, t.background) : null,
    ];
  },
};
