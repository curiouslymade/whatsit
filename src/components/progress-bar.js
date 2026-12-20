import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';

const VALUE_WORDS = {
  inside: 'inside the filled part of the bar, at its end',
  beside: 'to the right of the bar',
  above: 'above the bar, at the right end of the label line',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const known = (s) => !s.indeterminate; // an indeterminate bar has no value
const valueShown = (s) => known(s) && s.showValue !== 'none';
const inside = (s) => known(s) && s.showValue === 'inside';
const heightOf = (s) => (inside(s) ? Math.max(s.height, 20) : s.height); // the number needs room inside
const radiusOf = (s) => Math.min(s.radius, heightOf(s) / 2);

// The empty part of the bar: a light tint of the bar colour on the page.
const trackOf = (s, t) => mixHex(s.barColour, t.background, 0.2);
const stripeOf = (s, t) => mixHex(s.barColour, t.surface, 0.75);

export default {
  id: 'progress-bar',
  name: 'Progress bar',
  // The gallery tile, the hover card and the Theme window show a simple example: no text below.
  thumb: { caption: '' },
  group: 'Feedback',
  aliases: ['progress indicator', 'loading bar', 'linear progress', 'progress meter'],
  phrases: [
    'bar that fills up as it loads',
    'line that grows from left to right',
    'upload percentage bar',
    'how far along a download is',
    'loading line at the top of the page',
    'coloured bar showing percent done',
    'bar that shows how much is left',
    'thin line that fills while you wait',
  ],
  summary: 'A bar that fills from left to right to show how much of a task is done.',
  use: 'Use a progress bar for a task that takes more than a few seconds, such as an upload. Show the value when you know it. When you do not know how long it takes, use an indeterminate bar or a spinner.',
  lookalikes: [
    { name: 'Spinner', note: 'A spinner shows that something is loading, but not how much is done.' },
    { name: 'Stepper', note: 'A stepper shows the steps of a form or a process by name, for example "Step 2 of 4".' },
    { name: 'Skeleton loader', note: 'A skeleton loader shows grey shapes in the place of content that is loading.' },
  ],
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Uploading files' },
    { key: 'caption', type: 'text', label: 'Text below', default: 'About 2 minutes left', help: 'Leave this empty for no text below the bar.' },
    { key: 'value', type: 'range', section: 'Content', label: 'Value', min: 0, max: 100, step: 1, unit: '%', default: 60, showIf: known, help: 'How much of the task is done. The bar fills to this point.' },
    {
      key: 'showValue', type: 'choice', section: 'Content', label: 'Show the percentage', default: 'beside', showIf: known,
      options: [{ value: 'none', label: 'No' }, { value: 'inside', label: 'Inside' }, { value: 'beside', label: 'Beside' }, { value: 'above', label: 'Above' }],
    },
    { key: 'height', type: 'range', label: 'Height', min: 4, max: 24, step: 1, unit: 'px', default: 8, help: 'With the percentage inside, the bar is at least 20px tall.' },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 12, step: 1, unit: 'px', default: 4 },
    { key: 'barColour', type: 'colour', label: 'Bar colour', from: 'link' },
    { key: 'numberColour', type: 'colour', label: 'Percentage colour', from: 'surface', showIf: inside },
    { key: 'striped', type: 'toggle', section: 'Style', label: 'Stripes', default: false },
    {
      key: 'indeterminate', type: 'toggle', label: 'Unknown length (indeterminate)', default: false,
      help: 'Use this when you do not know how long the task takes. A short bar moves along the track.',
    },
  ],

  render(s, t) {
    const pct = `${s.value}%`;
    const number = '<span class="progress__value" aria-hidden="true">';
    const values = known(s) ? ` aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.value}"` : '';
    const html = dedent(`
      <div class="progress">
        <div class="progress__head">
          <span class="progress__label" id="progress-label">${escapeHtml(s.label || 'Progress')}</span>
          ${when(valueShown(s) && s.showValue === 'above', `${number}${pct}</span>`)}
        </div>
        <div class="progress__row">
          <div class="progress__track" role="progressbar" aria-labelledby="progress-label"${values}>
            <div class="progress__fill">${inside(s) ? `${number}${pct}</span>` : ''}</div>
          </div>
          ${when(valueShown(s) && s.showValue === 'beside', `${number}${pct}</span>`)}
        </div>
        ${when(s.caption, `<p class="progress__caption">${escapeHtml(s.caption)}</p>`)}
      </div>
    `);

    const height = heightOf(s);
    const stripes = s.striped && [
      `background-image: linear-gradient(45deg, ${stripeOf(s, t)} 25%, transparent 25%, transparent 50%, ${stripeOf(s, t)} 50%, ${stripeOf(s, t)} 75%, transparent 75%, transparent);`,
      `background-size: ${Math.max(12, height * 2)}px ${Math.max(12, height * 2)}px;`,
    ];
    const css = sheet(
      rule('.progress', ['display: grid;', 'gap: 8px;', 'width: 100%;', 'max-width: 480px;', `font-family: ${fontStack(t)};`, `color: ${t.text};`]),
      rule('.progress__head', ['display: flex;', 'justify-content: space-between;', 'gap: 12px;', 'font-size: 15px;', 'font-weight: 600;']),
      rule('.progress__row', ['display: flex;', 'align-items: center;', 'gap: 12px;']),
      rule('.progress__track', [
        'flex: 1;', 'position: relative;', 'overflow: hidden;', `height: ${height}px;`,
        `border-radius: ${radiusOf(s)}px;`, `background: ${trackOf(s, t)};`,
      ]),
      rule('.progress__fill', [
        'box-sizing: border-box;', 'height: 100%;', `border-radius: ${radiusOf(s)}px;`, `background-color: ${s.barColour};`,
        ...(stripes || []),
        known(s) ? `width: ${s.value}%;` : 'width: 40%;',
        inside(s) && 'min-width: 3.5em;',
        inside(s) && 'display: flex;', inside(s) && 'align-items: center;', inside(s) && 'justify-content: flex-end;', inside(s) && 'padding: 0 8px;',
        known(s) && 'transition: width 200ms ease-out;',
        !known(s) && 'animation: progress-slide 1.5s ease-in-out infinite;',
      ]),
      valueShown(s) && rule('.progress__value', [
        'font-size: 14px;', 'font-weight: 600;', 'font-variant-numeric: tabular-nums;',
        inside(s) ? `color: ${s.numberColour};` : `color: ${t.text};`,
        inside(s) && 'line-height: 1;',
        s.showValue === 'beside' && 'min-width: 3em;', s.showValue === 'beside' && 'text-align: right;',
      ]),
      s.caption && rule('.progress__caption', ['margin: 0;', 'font-size: 14px;', `color: ${t.muted};`]),
      !known(s) && [
        rule('@keyframes progress-slide', ['from { transform: translateX(-100%); }', 'to { transform: translateX(250%); }']),
        rule('@keyframes progress-pulse', ['from { opacity: 0.4; }', 'to { opacity: 1; }']),
        // With reduced motion, the bar does not move along the track. It fades in and out slowly.
        rule('@media (prefers-reduced-motion: reduce)', ['.progress__fill { width: 100%; animation: progress-pulse 2s ease-in-out infinite alternate; }']),
      ],
      known(s) && rule('@media (prefers-reduced-motion: reduce)', ['.progress__fill { transition: none; }']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const height = heightOf(s);
    return [
      `Add a progress bar (also called a linear progress indicator) labelled "${s.label || 'Progress'}".`,
      known(s)
        ? `It shows ${s.value}% done. Use a <div> with role="progressbar", aria-valuemin="0", aria-valuemax="100" and aria-valuenow="${s.value}", and connect the visible label with aria-labelledby. Inside it, a fill <div> has a width of ${s.value}%. When the task moves on, update the width and aria-valuenow together.`
        : 'It is indeterminate: the length of the task is unknown. Use a <div> with role="progressbar" and aria-labelledby the visible label, and leave out aria-valuenow, so screen readers say that it is busy. A bar 40% wide slides along the track from left to right every 1.5 seconds. For prefers-reduced-motion, do not slide it: fill the track and fade it slowly between 40% and 100% opacity.',
      `The track is ${height}px tall, with a ${radiusOf(s)}px corner radius and a ${trackOf(s, t)} background (a light tint of the bar colour). The filled part is ${s.barColour}${s.striped ? `, with diagonal ${stripeOf(s, t)} stripes at 45 degrees` : ''}.`,
      valueShown(s) ? `Show the percentage as 14px semibold text ${VALUE_WORDS[s.showValue]}, in ${inside(s) ? s.numberColour : t.text}, with tabular numbers. Hide it from screen readers with aria-hidden="true", because aria-valuenow already gives the value.${inside(s) ? ' Give the filled part a minimum width of 3.5em, so the number always fits.' : ''}` : '',
      `Put the label above the bar in 15px semibold text, ${t.text}, in ${fontWords(t)}.`,
      s.caption ? `Below the bar, put the text "${s.caption}" in 14px ${t.muted}.` : '',
      known(s) ? 'Animate width changes over 200ms, and turn the animation off for prefers-reduced-motion.' : '',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The label', t.text, t.background),
      contrastWarning('The bar against the empty track', s.barColour, trackOf(s, t), 3),
      inside(s) ? contrastWarning('The percentage inside the bar', s.numberColour, s.barColour) : null,
      inside(s) && s.striped ? contrastWarning('The percentage on the stripes', s.numberColour, stripeOf(s, t)) : null,
      s.caption ? contrastWarning('The text below', t.muted, t.background) : null,
    ];
  },
};
