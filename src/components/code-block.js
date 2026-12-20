import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';

const CODE = [
  '// Say hello to each person',
  "const names = ['Ada', 'Grace', 'Alan'];",
  'for (const name of names) {',
  "  console.log('Hello, ' + name);",
  '}',
].join('\n');

// A line is a comment when it starts with one of these marks, after its indent.
const COMMENT = /^(\/\/|\/\*|#|<!--|--)/;
const MONO = 'ui-monospace, "Cascadia Code", "Menlo", "Consolas", monospace';
const LINE_HEIGHT = 1.6;

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasTitle = (s) => Boolean(s.title.trim());
const scrolls = (s) => s.wrap === 'scroll';

function linesOf(text) {
  const lines = String(text || '').replace(/\r/g, '').split('\n').slice(0, 30);
  while (lines.length > 1 && !lines.at(-1).trim()) lines.pop();
  return lines;
}

// One line of code, escaped. A comment line gets its own span, so it can have its own colour.
function lineHtml(line, s) {
  const indent = line.match(/^\s*/)[0];
  const rest = line.slice(indent.length);
  const inner = s.colourComments && COMMENT.test(rest)
    ? `${escapeHtml(indent)}<span class="code-block__comment">${escapeHtml(rest)}</span>`
    : escapeHtml(line);
  return `<span class="code-block__line">${inner}</span>`;
}

export default {
  id: 'code-block',
  name: 'Code block',
  // The gallery tile, the hover card and the Theme window show a simple example: no title bar or Copy button.
  thumb: { title: '', copyButton: false, code: "const name = 'Ada';\nconsole.log(name);" },
  group: 'Content',
  aliases: ['code snippet', 'code sample', 'preformatted text', 'code listing'],
  phrases: ['grey box with computer code', 'dark box with coloured code', 'code you can copy', 'box with a copy button for commands', 'programming text in a monospace font', 'typewriter text in a box', 'terminal commands on a web page', 'lines of code with numbers'],
  summary: 'A box that shows computer code exactly as it is written, in a fixed-width font.',
  use: 'Use a code block for code or commands that people read or copy. For a short piece of code inside a sentence, use inline code.',
  lookalikes: [
    { name: 'Keyboard key', note: 'A keyboard key shows a key to press, such as Ctrl. A code block shows code to read or copy.' },
    { name: 'Blockquote', note: 'A blockquote shows words that someone said or wrote. A code block shows code.' },
  ],
  behaviour: 'code-block',
  controls: [
    { key: 'title', type: 'text', label: 'Title', default: 'hello.js', help: 'For example a file name. Leave it empty to remove the title bar.' },
    { key: 'code', type: 'textarea', label: 'Code', default: CODE },
    { key: 'lineNumbers', type: 'toggle', section: 'Content', label: 'Line numbers', default: true, help: 'Numbers at the left of each line, so people can refer to a line. They are not copied with the code.' },
    { key: 'copyButton', type: 'toggle', section: 'Content', label: 'Copy button', default: true },
    {
      key: 'colourComments', type: 'toggle', section: 'Style', label: 'Colour the comments', default: true,
      help: 'A line that starts with //, #, /*, <!-- or -- gets the comment colour.',
    },
    {
      key: 'wrap', type: 'choice', section: 'Behaviour', label: 'Long lines', default: 'scroll',
      help: 'Scroll keeps each line whole and adds a sideways scroll bar. Wrap breaks a long line onto the next line.',
      options: [{ value: 'scroll', label: 'Scroll sideways' }, { value: 'wrap', label: 'Wrap' }],
    },
    { key: 'fontSize', type: 'range', label: 'Text size', min: 12, max: 18, step: 1, unit: 'px', default: 14 },
    { key: 'background', type: 'colour', label: 'Background colour', from: 'surface' },
    { key: 'textColour', type: 'colour', label: 'Code colour', from: 'text' },
    { key: 'numberColour', type: 'colour', label: 'Line number colour', from: 'muted', showIf: (s) => s.lineNumbers },
    { key: 'commentColour', type: 'colour', label: 'Comment colour', from: 'muted', showIf: (s) => s.colourComments },
    { key: 'borderColour', type: 'colour', label: 'Border colour', from: 'border' },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius' },
  ],

  render(s, t) {
    const title = s.title.trim();
    const lines = linesOf(s.code || CODE).map((l) => lineHtml(l, s));
    const name = hasTitle(s) ? `Code: ${escapeHtml(title)}` : 'Code';
    // A <pre> that scrolls must take keyboard focus, so people can scroll it with the arrow keys.
    const preAttrs = scrolls(s) ? ` tabindex="0" role="region" aria-label="${name}"` : '';
    const copy = '<button class="code-block__copy" type="button">Copy</button>';
    const parts = [
      '<div class="code-block">',
      hasTitle(s) && `  <div class="code-block__bar"><span class="code-block__title">${escapeHtml(title)}</span>${s.copyButton ? copy : ''}</div>`,
      !hasTitle(s) && s.copyButton && `  ${copy}`,
      `  <pre class="code-block__pre"${preAttrs}><code class="code-block__code">${lines.join('')}</code></pre>`,
      s.copyButton && '  <span class="code-block__status" aria-live="polite"></span>',
      '</div>',
    ];
    const html = parts.filter(Boolean).join('\n');

    const bar = mixHex(s.textColour, s.background, 0.06);
    const pad = 16;
    const css = sheet(
      rule('.code-block', [
        'position: relative;', 'width: 100%;', 'max-width: 560px;', 'box-sizing: border-box;',
        `border: 1px solid ${s.borderColour};`, `border-radius: ${s.radius}px;`, `background: ${s.background};`, 'overflow: hidden;',
      ]),
      hasTitle(s) && [
        rule('.code-block__bar', [
          'display: flex;', 'align-items: center;', 'justify-content: space-between;', 'gap: 8px;',
          `min-height: 40px;`, `padding: 0 8px 0 ${pad}px;`, `background: ${bar};`, `border-bottom: 1px solid ${s.borderColour};`,
        ]),
        rule('.code-block__title', [`color: ${s.textColour};`, `font-family: ${MONO};`, 'font-size: 13px;', 'font-weight: 600;']),
      ],
      rule('.code-block__pre', [
        'margin: 0;', `padding: ${pad}px;`,
        !hasTitle(s) && s.copyButton && 'padding-top: 48px;',
        `color: ${s.textColour};`, `font-family: ${MONO};`, `font-size: ${s.fontSize}px;`, `line-height: ${LINE_HEIGHT};`, 'tab-size: 2;',
        scrolls(s) ? 'white-space: pre;' : 'white-space: pre-wrap;',
        scrolls(s) ? 'overflow-x: auto;' : 'overflow-wrap: anywhere;',
      ]),
      rule('.code-block__pre:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: -2px;']),
      rule('.code-block__code', ['font: inherit;', s.lineNumbers && 'counter-reset: line;']),
      // Each line is a block, so a long line wraps under itself and not under its number.
      rule('.code-block__line', [
        'display: block;', `min-height: ${LINE_HEIGHT}em;`,
        s.lineNumbers && 'position: relative;', s.lineNumbers && 'padding-left: calc(3ch + 16px);', s.lineNumbers && 'counter-increment: line;',
      ]),
      s.lineNumbers && rule('.code-block__line::before', [
        'content: counter(line);', 'position: absolute;', 'left: 0;', 'width: 3ch;', 'text-align: right;',
        `color: ${s.numberColour};`, 'user-select: none;',
      ]),
      s.colourComments && rule('.code-block__comment', [`color: ${s.commentColour};`, 'font-style: italic;']),
      s.copyButton && [
        rule('.code-block__copy', [
          !hasTitle(s) && 'position: absolute;', !hasTitle(s) && 'top: 8px;', !hasTitle(s) && 'right: 8px;',
          'min-height: 32px;', 'padding: 0 12px;', `border: 1px solid ${s.borderColour};`, `border-radius: ${Math.min(s.radius, 8)}px;`,
          `background: ${s.background};`, `color: ${s.textColour};`, 'font: inherit;', 'font-size: 13px;', 'font-weight: 600;', 'cursor: pointer;',
        ]),
        rule('.code-block__copy:hover', [`background: ${mixHex(s.textColour, s.background, 0.1)};`]),
        rule('.code-block__copy:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
        rule('.code-block__status', [
          'position: absolute;', 'width: 1px;', 'height: 1px;', 'overflow: hidden;', 'clip-path: inset(50%);', 'white-space: nowrap;',
        ]),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const title = s.title.trim();
    const code = linesOf(s.code || CODE).join('\n');
    return [
      'Add a code block (a code snippet): a box that shows code exactly as it is written, in a fixed-width font.',
      'Put the code in a <pre> element with a <code> element inside it, and escape the < and & characters.',
      hasTitle(s)
        ? `Above the code, add a title bar with the text "${title}" in 13px semibold monospace, on a ${mixHex(s.textColour, s.background, 0.06)} background with a 1px ${s.borderColour} line below it.`
        : 'Do not add a title bar.',
      `Code: ${s.fontSize}px monospace text (ui-monospace, Cascadia Code, Menlo, Consolas) in ${s.textColour}, with a ${LINE_HEIGHT} line height and 16px padding, on a ${s.background} background. The box has a 1px ${s.borderColour} border and a ${s.radius}px corner radius.`,
      scrolls(s)
        ? 'Keep long lines on one line, and let the block scroll sideways (white-space: pre, overflow-x: auto). Give the <pre> tabindex="0", role="region" and an aria-label, so keyboard users can scroll it with the arrow keys.'
        : 'Wrap long lines inside the block (white-space: pre-wrap), so it never scrolls sideways.',
      s.lineNumbers ? `Show line numbers in ${s.numberColour} to the left of each line. Make them with a CSS counter and ::before, so they are not copied with the code and screen readers do not read them. Put each line in its own block-level <span>, so a wrapped line stays to the right of its number.` : 'Do not show line numbers.',
      s.colourComments ? `Show comment lines (lines that start with //, #, /*, <!-- or --) in ${s.commentColour} italic text. Do not add other syntax colours.` : 'Do not colour the code.',
      s.copyButton
        ? `Add a "Copy" <button type="button"> ${hasTitle(s) ? 'at the right end of the title bar' : 'in the top-right corner of the block'}, 32px tall, with a 1px ${s.borderColour} border. When it is pressed, copy the code with navigator.clipboard.writeText(), change its text to "Copied" for 2 seconds, and put "Code copied" in a visually hidden aria-live="polite" region, so screen readers announce it. If copying fails, announce "Copy failed. Select the code and copy it."`
        : '',
      `Focus state: a 2px ${t.focus} focus ring on each focusable part.`,
      `The code is:\n\`\`\`\n${code}\n\`\`\``,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The code', s.textColour, s.background),
      s.lineNumbers ? contrastWarning('The line numbers', s.numberColour, s.background) : null,
      s.colourComments ? contrastWarning('The comments', s.commentColour, s.background) : null,
      hasTitle(s) ? contrastWarning('The title', s.textColour, mixHex(s.textColour, s.background, 0.06)) : null,
    ];
  },
};
