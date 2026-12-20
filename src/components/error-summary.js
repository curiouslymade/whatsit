import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { iconSvg } from './icons.js';
import './alert.js'; // adds the Feedback icons, for example fbError

const BORDER_WORDS = {
  full: 'a border on all four sides',
  left: 'a thick bar along the left edge',
  top: 'a thick bar along the top edge',
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const fullBorder = (s) => s.borderStyle === 'full';
const radiusOf = (s) => (fullBorder(s) ? s.radius : 0);

const bgOf = (s, t) => (s.background === 'tint' ? mixHex(s.borderColour, t.surface, 0.06) : t.surface);

// One error on each line: "Field label | message". The id of the field comes from the label.
function errorsOf(text) {
  return String(text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 10)
    .map((line, i) => {
      const [label, ...rest] = line.split('|');
      const message = rest.length ? rest.join('|').trim() : label.trim();
      const slug = (rest.length ? label : '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      return { id: slug || `field-${i + 1}`, message: message || label.trim() };
    });
}

export default {
  id: 'error-summary',
  name: 'Error summary',
  // The gallery tile, the hover card and the Theme window show a simple example: one error.
  thumb: { errors: 'Email address | Enter your email address' },
  group: 'Feedback',
  aliases: ['validation summary', 'form error summary', 'error list', 'problem summary'],
  phrases: [
    'list of mistakes above a form',
    'there is a problem box',
    'red box that lists form errors',
    'box with links to the wrong fields',
    'what you got wrong when you submit',
    'all the errors in one place',
    'form problems listed above the questions',
    'message that says fix these fields',
  ],
  summary: 'A box at the top of a form that lists each mistake, with a link to the field that has it.',
  use: 'Show an error summary at the top of the page after someone sends a form with mistakes. Also show each message next to its field. Move the focus to the summary, so screen reader users hear the list at once.',
  lookalikes: [
    { name: 'Alert', note: 'An alert gives one message. An error summary lists every mistake in a form, with links to the fields.' },
    { name: 'Text field', note: 'Each field shows its own error message too. The summary collects them in one place at the top.' },
    { name: 'Alert dialog', note: 'An alert dialog stops you and asks a question. An error summary sits in the page above the form.' },
  ],
  behaviour: 'error-summary',
  controls: [
    { key: 'title', type: 'text', label: 'Title', default: 'There is a problem' },
    {
      key: 'errors', type: 'textarea', label: 'Errors (one on each line)', default: 'Email address | Enter an email address, like name@example.com\nPassword | Enter a password',
      help: 'Write the field label, a | character, then the message. Each error then links to the field with that label.',
    },
    { key: 'icon', type: 'toggle', section: 'Content', label: 'Error icon before the title', default: false },
    {
      key: 'bullets', type: 'choice', section: 'Content', label: 'List marks', default: 'none',
      options: [{ value: 'none', label: 'None' }, { value: 'bullets', label: 'Bullets' }],
    },
    {
      key: 'borderStyle', type: 'choice', label: 'Border', default: 'full',
      options: [{ value: 'full', label: 'All sides' }, { value: 'left', label: 'Left bar' }, { value: 'top', label: 'Top bar' }],
    },
    { key: 'borderWidth', type: 'range', label: 'Border width', min: 2, max: 6, step: 1, unit: 'px', default: 4 },
    { key: 'borderColour', type: 'colour', label: 'Border colour', from: 'error' },
    { key: 'linkColour', type: 'colour', label: 'Link colour', from: 'error' },
    {
      key: 'background', type: 'choice', label: 'Background', default: 'plain',
      options: [{ value: 'plain', label: 'Plain' }, { value: 'tint', label: 'Light tint' }],
    },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: fullBorder },
  ],

  render(s, t) {
    const errors = errorsOf(s.errors);
    const items = errors.length
      ? errors.map((e) => `          <li><a class="error-summary__link" href="#${e.id}">${escapeHtml(e.message)}</a></li>`)
      : ['          <li><a class="error-summary__link" href="#field-1">Enter an answer</a></li>'];
    const html = dedent(`
      <div class="error-summary" role="alert" aria-labelledby="error-summary-title" tabindex="-1">
        <h2 class="error-summary__title" id="error-summary-title">${s.icon ? iconSvg('fbError', 24, 'error-summary__icon') : ''}${escapeHtml(s.title || 'There is a problem')}</h2>
        <ul class="error-summary__list">
${items.join('\n')}
        </ul>
      </div>
    `);

    const bar = `${s.borderWidth}px solid ${s.borderColour}`;
    const css = sheet(
      rule('.error-summary', [
        'box-sizing: border-box;', 'width: 100%;', 'max-width: 560px;', 'padding: 16px 20px;',
        `background: ${bgOf(s, t)};`, `color: ${t.text};`,
        fullBorder(s) ? `border: ${bar};` : 'border: 0;',
        s.borderStyle === 'left' && `border-left: ${bar};`,
        s.borderStyle === 'top' && `border-top: ${bar};`,
        `border-radius: ${radiusOf(s)}px;`,
        `font-family: ${fontStack(t)};`, 'font-size: 16px;', 'line-height: 1.5;',
      ]),
      // The page moves the focus here after a failed submit, so show where the focus is.
      rule('.error-summary:focus', [`outline: 3px solid ${t.focus};`, 'outline-offset: 2px;']),
      rule('.error-summary__title', [
        'margin: 0 0 8px;', 'font-size: 20px;', 'font-weight: 700;', 'line-height: 1.3;',
        s.icon && 'display: flex;', s.icon && 'align-items: center;', s.icon && 'gap: 8px;',
      ]),
      s.icon && rule('.error-summary__icon', ['flex: none;', `color: ${s.borderColour};`]),
      rule('.error-summary__list', ['display: grid;', 'gap: 6px;', 'margin: 0;', s.bullets === 'bullets' ? 'padding-left: 20px;' : 'padding: 0;', s.bullets === 'bullets' ? 'list-style: disc;' : 'list-style: none;']),
      s.bullets === 'bullets' && rule('.error-summary__list li::marker', [`color: ${s.linkColour};`]),
      rule('.error-summary__link', [`color: ${s.linkColour};`, 'font-weight: 700;', 'text-decoration: underline;', 'text-underline-offset: 3px;']),
      rule('.error-summary__link:hover', ['text-decoration-thickness: 3px;']),
      rule('.error-summary__link:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const errors = errorsOf(s.errors);
    const list = errors.length
      ? errors.map((e) => `"${e.message}" (links to #${e.id})`).join(', ')
      : '"Enter an answer" (links to #field-1)';
    return [
      `Add an error summary (also called a validation summary) at the top of the form, above the heading or just below it. It has the heading "${s.title || 'There is a problem'}" (an <h2>, 20px bold, ${t.text})${s.icon ? `, with a 24px error icon in ${s.borderColour} before it (Material Symbols: report), hidden from screen readers` : ''}, and a list (<ul>${s.bullets === 'bullets' ? ' with bullets' : ' with no bullets'}) of links, one for each error: ${list}.`,
      'Each link goes to the id of the field that has the error. A click on a link moves the focus into that field (and scrolls to its label), so people can fix it at once. Use the same words as the error message next to the field.',
      `Style: ${BORDER_WORDS[s.borderStyle]} (${s.borderWidth}px, ${s.borderColour}), ${bgOf(s, t)} background${fullBorder(s) ? `, ${s.radius}px corner radius` : ''}, 16px by 20px padding, up to 560px wide, 16px text in ${fontWords(t)}. The links are bold, underlined and ${s.linkColour}.`,
      `Give the box role="alert", aria-labelledby its heading and tabindex="-1". Show it only after a failed submit. Then move the focus to it with JavaScript, so screen readers read it at once and keyboard users can tab through the links. Show a 3px ${t.focus} outline when it has focus.`,
      'Also add "Error: " to the start of the page <title>, and mark each field with aria-invalid="true".',
      `Focus state of the links: a 2px ${t.focus} focus ring.`,
    ].join(' ');
  },

  checks(s, t) {
    const bg = bgOf(s, t);
    return [
      contrastWarning('The title', t.text, bg),
      contrastWarning('The links', s.linkColour, bg),
      contrastWarning('The border', s.borderColour, t.background, 3),
    ];
  },
};
