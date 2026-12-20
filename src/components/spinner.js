import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { visuallyHidden } from './alert.js';

// The time of one turn (ring) or one cycle (dots and bars), in milliseconds.
const SPEEDS = { slow: 1400, normal: 900, fast: 600 };

const STYLE_WORDS = {
  ring: 'a ring that turns',
  dots: 'three dots that fade in and out one after the other',
  bars: 'three upright bars that grow and shrink one after the other',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const ring = (s) => s.style === 'ring';
const hasTrack = (s) => ring(s) && s.track;

const trackOf = (s, t) => mixHex(s.colour, t.background, 0.2);

export default {
  id: 'spinner',
  name: 'Spinner',
  // The gallery tile, the hover card and the Theme window show a simple example: no visible label.
  thumb: { showLabel: false },
  group: 'Feedback',
  aliases: ['loading spinner', 'loading indicator', 'activity indicator', 'throbber', 'circular progress'],
  phrases: [
    'spinning circle while loading',
    'spinning wheel',
    'circle that goes round and round',
    'loading circle',
    'wait icon that turns',
    'rotating dots while something loads',
    'little wheel on a button after you click',
    'buffering circle',
  ],
  summary: 'A small moving shape that shows that something is loading.',
  use: 'Use a spinner for a short wait when you do not know how long it takes, for example while a list loads. For a long task, use a progress bar, so people can see how much is done.',
  lookalikes: [
    { name: 'Progress bar', note: 'A progress bar shows how much of the task is done. A spinner only shows that something is happening.' },
    { name: 'Skeleton loader', note: 'A skeleton loader shows grey shapes in the place of the content that is loading. It shows the layout before the content arrives.' },
  ],
  controls: [
    { key: 'label', type: 'text', label: 'Words for screen readers', default: 'Loading', help: 'Screen readers read these words. Show them on the screen too, if you like.' },
    { key: 'showLabel', type: 'toggle', section: 'Content', label: 'Show the words', default: false },
    {
      key: 'labelPosition', type: 'choice', section: 'Content', label: 'Words position', default: 'beside', showIf: (s) => s.showLabel,
      options: [{ value: 'beside', label: 'Beside' }, { value: 'below', label: 'Below' }],
    },
    {
      key: 'style', type: 'choice', label: 'Style', default: 'ring',
      options: [{ value: 'ring', label: 'Ring' }, { value: 'dots', label: 'Dots' }, { value: 'bars', label: 'Bars' }],
    },
    { key: 'size', type: 'range', label: 'Size', min: 16, max: 64, step: 4, unit: 'px', default: 32 },
    { key: 'thickness', type: 'range', label: 'Line thickness', min: 2, max: 8, step: 1, unit: 'px', default: 4, showIf: ring },
    { key: 'colour', type: 'colour', label: 'Colour', from: 'link' },
    { key: 'track', type: 'toggle', section: 'Style', label: 'Faint full circle behind', default: true, showIf: ring },
    {
      key: 'speed', type: 'choice', section: 'Behaviour', label: 'Speed', default: 'normal',
      help: 'For people who ask for reduced motion, the spinner moves three times more slowly.',
      options: [{ value: 'slow', label: 'Slow' }, { value: 'normal', label: 'Normal' }, { value: 'fast', label: 'Fast' }],
    },
  ],

  render(s, t) {
    const label = escapeHtml(s.label || 'Loading');
    const shape = {
      ring: '<span class="spinner__ring" aria-hidden="true"></span>',
      dots: '<span class="spinner__dots" aria-hidden="true"><span></span><span></span><span></span></span>',
      bars: '<span class="spinner__bars" aria-hidden="true"><span></span><span></span><span></span></span>',
    }[s.style];
    const html = dedent(`
      <div class="spinner" role="status">
        ${shape}
        <span class="${s.showLabel ? 'spinner__label' : 'spinner__hidden'}">${label}</span>
      </div>
    `);

    const ms = SPEEDS[s.speed];
    const below = s.showLabel && s.labelPosition === 'below';
    const dot = Math.max(4, Math.round(s.size / 4));
    const bar = Math.max(3, Math.round(s.size / 6));
    const css = sheet(
      rule('.spinner', [
        `display: inline-flex;`, below && 'flex-direction: column;', 'align-items: center;', `gap: ${below ? 8 : 12}px;`,
        `font-family: ${fontStack(t)};`, `color: ${t.text};`,
      ]),
      ring(s) && [
        rule('.spinner__ring', [
          'box-sizing: border-box;', `width: ${s.size}px;`, `height: ${s.size}px;`, 'border-radius: 50%;',
          `border: ${s.thickness}px solid ${hasTrack(s) ? trackOf(s, t) : s.colour};`,
          hasTrack(s) ? `border-top-color: ${s.colour};` : 'border-right-color: transparent;',
          `animation: spinner-turn ${ms}ms linear infinite;`,
        ]),
        rule('@keyframes spinner-turn', ['to { transform: rotate(360deg); }']),
      ],
      s.style === 'dots' && [
        rule('.spinner__dots', ['display: inline-flex;', 'align-items: center;', `gap: ${Math.round(dot / 2)}px;`, `height: ${s.size}px;`]),
        rule('.spinner__dots span', [`width: ${dot}px;`, `height: ${dot}px;`, 'border-radius: 50%;', `background: ${s.colour};`, `animation: spinner-fade ${ms}ms ease-in-out infinite;`]),
        rule('@keyframes spinner-fade', ['0%, 80%, 100% { opacity: 0.25; }', '40% { opacity: 1; }']),
      ],
      s.style === 'bars' && [
        rule('.spinner__bars', ['display: inline-flex;', 'align-items: center;', `gap: ${Math.round(bar / 1.5)}px;`, `height: ${s.size}px;`]),
        rule('.spinner__bars span', [`width: ${bar}px;`, `height: ${s.size}px;`, `border-radius: ${Math.round(bar / 2)}px;`, `background: ${s.colour};`, `animation: spinner-grow ${ms}ms ease-in-out infinite;`]),
        rule('@keyframes spinner-grow', ['0%, 80%, 100% { transform: scaleY(0.4); }', '40% { transform: scaleY(1); }']),
      ],
      s.style !== 'ring' && [
        rule(`.spinner__${s.style} span:nth-child(2)`, [`animation-delay: ${Math.round(ms / 6)}ms;`]),
        rule(`.spinner__${s.style} span:nth-child(3)`, [`animation-delay: ${Math.round(ms / 3)}ms;`]),
      ],
      s.showLabel
        ? rule('.spinner__label', ['font-size: 15px;'])
        : rule('.spinner__hidden', visuallyHidden),
      // Reduced motion: slower, but still moving, so people can see that the page is still busy.
      rule('@media (prefers-reduced-motion: reduce)', [
        `.spinner__${s.style}${ring(s) ? '' : ' span'} { animation-duration: ${ms * 3}ms; }`,
        ...(ring(s) ? [] : [
          `.spinner__${s.style} span:nth-child(2) { animation-delay: ${Math.round(ms / 2)}ms; }`,
          `.spinner__${s.style} span:nth-child(3) { animation-delay: ${ms}ms; }`,
        ]),
      ]),
    );
    return { html, css };
  },

  prompt(s, t) {
    const ms = SPEEDS[s.speed];
    return [
      `Add a spinner (a loading indicator): ${STYLE_WORDS[s.style]}, ${s.size}px tall, in ${s.colour}.`,
      ring(s) ? `Draw the ring with a ${s.thickness}px border and a 50% corner radius. ${hasTrack(s) ? `Make the full circle ${trackOf(s, t)} (a faint tint of the colour), and only the top quarter ${s.colour}.` : 'Leave one quarter of the ring transparent.'} It turns once every ${ms}ms.` : `One cycle takes ${ms}ms.`,
      `Put it in a container with role="status", and hide the moving shape from screen readers with aria-hidden="true".`,
      s.showLabel
        ? `Show the words "${s.label || 'Loading'}" ${s.labelPosition === 'below' ? 'below' : 'to the right of'} the spinner in 15px text, ${t.text}, in ${fontWords(t)}. Screen readers read them from the status container.`
        : `Inside the container, add the words "${s.label || 'Loading'}" in a visually hidden span (hidden on screen, but read by screen readers).`,
      `For prefers-reduced-motion, make the animation three times slower (${ms * 3}ms). Do not stop it completely, because a still spinner looks like the page is stuck.`,
      'Remove the spinner, or replace it with the content, when the loading is done.',
    ].join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The spinner', s.colour, t.background, 3),
      s.showLabel ? contrastWarning('The words', t.text, t.background) : null,
    ];
  },
};
