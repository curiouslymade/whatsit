import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { iconSvg } from './icons.js';

// "marker" is the circle with a number or a tick. "dot" is the small dot of the Dots style.
const SIZES = {
  small: { marker: 24, dot: 12, number: 12, font: 14, words: 'small' },
  medium: { marker: 32, dot: 14, number: 14, font: 15, words: 'medium' },
  large: { marker: 40, dot: 16, number: 16, font: 16, words: 'large' },
};

const MARKERS = {
  numbers: 'a circle with the step number',
  ticks: 'a circle with the step number, and a tick in place of the number when the step is done',
  dots: 'a small dot with no number',
};

const MAX_STEPS = 8;
const FALLBACK_STEPS = ['Step 1', 'Step 2', 'Step 3'];

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasNumbers = (s) => s.markers !== 'dots';
const hasLine = (s) => s.connector !== 'none';
const hasDescriptions = (s) => s.showDescriptions;

const lines = (text) => String(text ?? '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, MAX_STEPS);
const stepsOf = (s) => {
  const list = lines(s.steps);
  return list.length ? list : FALLBACK_STEPS;
};
// The current step, from 0. A number larger than the number of steps makes the last step current.
const currentOf = (s, count) => Math.min(Math.max(1, s.current), count) - 1;
const markerSize = (s) => (hasNumbers(s) ? SIZES[s.size].marker : SIZES[s.size].dot);

export default {
  id: 'stepper',
  name: 'Stepper',
  // The gallery tile, the hover card and the Theme window show a simple example: no descriptions.
  thumb: { showDescriptions: false, orientation: 'horizontal' },
  group: 'Navigation',
  aliases: ['progress steps', 'step indicator', 'progress tracker', 'wizard steps', 'multi-step progress bar'],
  phrases: [
    'numbered steps across the top of a form',
    'step 2 of 4 circles',
    'progress through a checkout',
    'circles joined by a line',
    'ticks for finished steps',
    'shows which step you are on',
    'form split into several stages',
    'how far through a sign up',
  ],
  summary: 'Shows the steps of a long task, which steps are done, and the step you are on now.',
  use: 'Use a stepper at the top of a task with three to six steps, for example a checkout. For one long wait with no steps, use a progress bar.',
  lookalikes: [
    { name: 'Progress bar', note: 'A progress bar shows how much of one task is done, as a bar that fills. A stepper names each step.' },
    { name: 'Breadcrumb', note: 'A breadcrumb shows where a page is in the site. A stepper shows where you are in one task.' },
    { name: 'Timeline', note: 'A timeline lists events in date order. A stepper lists the steps of a task that you do now.' },
  ],
  controls: [
    {
      key: 'steps', type: 'textarea', label: 'Steps (one on each line)', default: 'Details\nAddress\nPayment\nCheck',
      help: 'Use short names, of one or two words. Up to 8 steps.',
    },
    { key: 'current', type: 'range', section: 'Content', label: 'Current step', min: 1, max: MAX_STEPS, step: 1, unit: '', default: 2, help: 'Shows the person which step they are on. 1 is the first step. The steps before it show as done.' },
    { key: 'showDescriptions', type: 'toggle', section: 'Content', label: 'Descriptions under the steps', default: false },
    {
      key: 'descriptions', type: 'textarea', label: 'Descriptions (one on each line)', default: 'Your name\nWhere to send it\nCard or bank\nCheck your answers',
      help: 'Line 1 goes with step 1, line 2 with step 2, and so on.', showIf: hasDescriptions,
    },
    {
      key: 'orientation', type: 'choice', label: 'Direction', default: 'horizontal',
      options: [{ value: 'horizontal', label: 'Across' }, { value: 'vertical', label: 'Down' }],
    },
    {
      key: 'markers', type: 'choice', label: 'Markers', default: 'ticks',
      help: 'The circle for each step. "Ticks when done" puts a tick on finished steps and a number on the others.',
      options: [{ value: 'numbers', label: 'Numbers' }, { value: 'ticks', label: 'Ticks when done' }, { value: 'dots', label: 'Dots' }],
    },
    {
      key: 'connector', type: 'choice', label: 'Line between steps', default: 'solid',
      help: 'The line that joins each step to the next. It shows the order of the steps.',
      options: [{ value: 'solid', label: 'Solid' }, { value: 'dashed', label: 'Dashed' }, { value: 'dotted', label: 'Dotted' }, { value: 'none', label: 'None' }],
    },
    { key: 'lineWidth', type: 'range', label: 'Line thickness', min: 1, max: 4, step: 1, unit: 'px', default: 2, showIf: hasLine },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    // Dots have no number inside, so they must stand out from the page on their own. The link colour does.
    { key: 'activeColour', type: 'colour', label: 'Done and current colour', from: (s) => (s.markers === 'dots' ? 'link' : 'accent'), help: 'The colour of the finished steps, the current step, and the lines after finished steps.' },
    { key: 'onActiveColour', type: 'colour', label: 'Number and tick colour', from: 'onAccent', showIf: hasNumbers, help: 'The colour of the number or tick inside the finished steps and the current step.' },
    { key: 'todoColour', type: 'colour', label: 'To-do colour', from: 'border', help: 'The colour of the steps that are not started, and of the lines between them.' },
    { key: 'labelColour', type: 'colour', label: 'Step name colour', from: 'text' },
    { key: 'descriptionColour', type: 'colour', label: 'Description colour', from: 'muted', showIf: hasDescriptions },
  ],

  render(s, t) {
    const size = SIZES[s.size];
    const steps = stepsOf(s);
    const descriptions = hasDescriptions(s) ? lines(s.descriptions) : [];
    const current = currentOf(s, steps.length);
    const vertical = s.orientation === 'vertical';
    const m = markerSize(s);

    const items = steps.map((name, i) => {
      const state = i < current ? 'done' : i === current ? 'current' : 'todo';
      let mark = '';
      if (hasNumbers(s)) mark = s.markers === 'ticks' && state === 'done' ? iconSvg('check', size.number + 2) : String(i + 1);
      const status = state === 'done' ? '<span class="stepper__status"> (done)</span>' : '';
      const description = descriptions[i] ? `\n      <span class="stepper__description">${escapeHtml(descriptions[i])}</span>` : '';
      return [
        `  <li class="stepper__step stepper__step--${state}"${state === 'current' ? ' aria-current="step"' : ''}>`,
        `    <span class="stepper__marker" aria-hidden="true">${mark}</span>`,
        `    <span class="stepper__text">`,
        `      <span class="stepper__label">${escapeHtml(name)}${status}</span>${description}`,
        '    </span>',
        '  </li>',
      ].join('\n');
    });
    // role="list" keeps the list for screen readers in Safari, which removes it when list-style is none.
    const html = `<ol class="stepper stepper--${s.orientation}" role="list" aria-label="Progress">\n${items.join('\n')}\n</ol>`;

    const gap = 6; // the space between a marker and the line
    const line = hasLine(s) && `${s.lineWidth}px ${s.connector} ${s.todoColour}`;
    const textTop = Math.max(0, Math.round((m - size.font * 1.4) / 2));
    // In a column, a dot moves down to line up with the middle of the first line of text.
    const dotTop = !hasNumbers(s) && vertical ? Math.max(0, Math.round((size.font * 1.4 - m) / 2)) : 0;
    const css = sheet(
      rule('.stepper', [
        `display: ${vertical ? 'grid' : 'flex'};`, 'width: 100%;', `max-width: ${vertical ? 360 : 560}px;`,
        'margin: 0;', 'padding: 0;', 'list-style: none;',
        `font-family: ${fontStack(t)};`, `font-size: ${size.font}px;`, 'line-height: 1.4;', `color: ${s.labelColour};`,
      ]),
      rule('.stepper__step', vertical
        ? ['position: relative;', 'display: grid;', `grid-template-columns: ${m}px 1fr;`, 'column-gap: 12px;', 'align-items: start;', 'padding-bottom: 24px;']
        : ['position: relative;', 'flex: 1 1 0;', 'min-width: 0;', 'display: grid;', 'justify-items: center;', 'align-content: start;', 'gap: 8px;', 'text-align: center;']),
      vertical && rule('.stepper__step:last-child', ['padding-bottom: 0;']),
      rule('.stepper__marker', [
        'position: relative;', 'z-index: 1;', 'box-sizing: border-box;', 'display: inline-grid;', 'place-items: center;',
        `width: ${m}px;`, `height: ${m}px;`, 'border-radius: 50%;', `border: 2px solid ${s.todoColour};`, `background: ${t.background};`,
        hasNumbers(s) && `color: ${s.labelColour};`, hasNumbers(s) && `font-size: ${size.number}px;`, hasNumbers(s) && 'font-weight: 600;',
        dotTop && `margin-top: ${dotTop}px;`,
      ]),
      rule('.stepper__step--done .stepper__marker,\n.stepper__step--current .stepper__marker', [
        `border-color: ${s.activeColour};`, `background: ${s.activeColour};`, hasNumbers(s) && `color: ${s.onActiveColour};`,
      ]),
      rule('.stepper__step--current .stepper__marker', [`box-shadow: 0 0 0 4px ${mixHex(s.activeColour, t.background, 0.25)};`]),
      rule('.stepper__text', ['display: grid;', 'gap: 2px;', 'min-width: 0;', vertical && hasNumbers(s) && `padding-top: ${textTop}px;`]),
      rule('.stepper__step--current .stepper__label', ['font-weight: 700;']),
      // Words for screen readers only.
      rule('.stepper__status', [
        'position: absolute;', 'width: 1px;', 'height: 1px;', 'overflow: hidden;', 'clip-path: inset(50%);', 'white-space: nowrap;',
      ]),
      hasDescriptions(s) && rule('.stepper__description', [`color: ${s.descriptionColour};`, `font-size: ${size.font - 2}px;`]),
      line && rule('.stepper__step:not(:last-child)::after', vertical
        ? ['content: "";', 'position: absolute;', `top: ${dotTop + m + gap}px;`, `bottom: ${gap}px;`, `left: ${(m - s.lineWidth) / 2}px;`, `border-left: ${line};`]
        : ['content: "";', 'position: absolute;', `top: ${(m - s.lineWidth) / 2}px;`, `left: calc(50% + ${m / 2 + gap}px);`, `right: calc(-50% + ${m / 2 + gap}px);`, `border-top: ${line};`]),
      line && rule('.stepper__step--done:not(:last-child)::after', [`border-color: ${s.activeColour};`]),
    );
    return { html, css };
  },

  prompt(s, t) {
    const size = SIZES[s.size];
    const steps = stepsOf(s);
    const descriptions = hasDescriptions(s) ? lines(s.descriptions) : [];
    const current = currentOf(s, steps.length);
    const m = markerSize(s);
    const vertical = s.orientation === 'vertical';
    const named = steps.map((n, i) => (descriptions[i] ? `"${n}" (description: "${descriptions[i]}")` : `"${n}"`));
    return [
      `Add a stepper (also called progress steps or a step indicator) for a task with ${steps.length} steps: ${named.join(', ')}.`,
      `The current step is step ${current + 1}, "${steps[current]}".${current ? ' The steps before it are done.' : ''}${current < steps.length - 1 ? ' The steps after it are not started.' : ''}`,
      'Build it as an ordered list (<ol>) with aria-label="Progress" and role="list", with one <li> for each step. The steps are not links.',
      vertical
        ? `Put the steps in a column, one below the other, with the marker on the left and the step name to its right, and 24px between steps.`
        : 'Put the steps in a row across the full width, each with the same width, with the marker centred above the step name.',
      `Each marker is ${MARKERS[s.markers]}, ${m}px across. A done step and the current step have a ${s.activeColour} fill${hasNumbers(s) ? ` with the ${s.markers === 'ticks' ? 'tick or number' : 'number'} in ${s.onActiveColour}` : ''}. The current step also has a 4px ${mixHex(s.activeColour, t.background, 0.25)} ring around its marker, and a bold name. A step that is not started has a 2px ${s.todoColour} outline${hasNumbers(s) ? ` and its number in ${s.labelColour}` : ''}, with no fill.`,
      hasLine(s)
        ? `Join each marker to the next with a ${s.lineWidth}px ${s.connector} line, ${gapWords(vertical)}. The line after a done step is ${s.activeColour}, the other lines are ${s.todoColour}.`
        : 'Do not draw lines between the steps.',
      `Step names: ${size.font}px ${fontWords(t)} in ${s.labelColour}.${hasDescriptions(s) ? ` Put each description below its step name, at ${size.font - 2}px in ${s.descriptionColour}.` : ''}`,
      `Accessibility: put aria-current="step" on the <li> of the current step. Add the words " (done)" after the name of each done step, in a visually hidden span, so screen readers say which steps are done. Hide the markers from screen readers with aria-hidden="true", because the ordered list gives the numbers.`,
    ].join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The step names', s.labelColour, t.background),
      hasNumbers(s) ? contrastWarning('The numbers and ticks on the done steps', s.onActiveColour, s.activeColour) : null,
      // A dot has no number inside, so its colour alone must stand out from the page.
      hasNumbers(s) ? null : contrastWarning('The dots of the done and current steps', s.activeColour, t.background, 3),
      contrastWarning('The outline of the steps that are not started', s.todoColour, t.background, 3),
      hasDescriptions(s) ? contrastWarning('The descriptions', s.descriptionColour, t.background) : null,
    ];
  },
};

function gapWords(vertical) {
  return vertical ? 'down from the bottom of one marker to the top of the next, with 6px of space at each end' : 'from the side of one marker to the side of the next, with 6px of space at each end';
}
