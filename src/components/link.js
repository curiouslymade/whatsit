import { escapeHtml, rule, sheet } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { defineIcons, icon, iconSvg } from './icons.js';

// The icon after a link that opens in a new tab. Only added when it does not exist yet, so the file
// can load again (for example after a change in the development server).
if (!icon('actExternal')) {
  defineIcons({
    actExternal: { label: 'Opens in a new tab', material: 'open_in_new', paths: '<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>' },
  });
}

const WEIGHTS = { 400: 'regular', 500: 'medium', 600: 'semibold', 700: 'bold' };

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const noLine = (s) => s.underline === 'none';
const tinted = (s) => noLine(s) && s.cue === 'tint';
const boldCue = (s) => noLine(s) && s.cue === 'bold';
const weightOf = (s) => (boldCue(s) ? '700' : s.weight);
const newTab = (s) => s.newTab;
const iconCue = (s) => s.newTab && s.newTabCue === 'icon';
const tintOf = (s, t) => mixHex(s.colour, t.background, 0.12);

export default {
  id: 'link',
  name: 'Link',
  // The gallery tile, the hover card and the Theme window show a simple example.
  thumb: { visited: false, newTab: false },
  group: 'Actions',
  aliases: ['hyperlink', 'text link', 'inline link', 'anchor'],
  phrases: ['blue underlined text', 'clickable words', 'text you click to go somewhere', 'underlined words in a sentence', 'click here text', 'words that open another page', 'web address in the text', 'read more text'],
  summary: 'Words that take you to another page, or to another place on the same page, when you click them.',
  use: 'Use a link to go somewhere. Write words that say where it goes, not "click here". If it does an action on this page, use a button.',
  lookalikes: [
    { name: 'Button', note: 'A button does an action, for example "Save". A link goes to another page or place, and changes the address.' },
    { name: 'Skip link', note: 'A skip link is a special link at the top of a page. It shows on keyboard focus and jumps to the main content.' },
  ],
  controls: [
    { key: 'before', type: 'text', label: 'Text before the link', default: 'Read our' },
    { key: 'label', type: 'text', label: 'Link text', default: 'delivery and returns policy', help: 'Say where the link goes. A screen reader can list the links of a page without the text around them.' },
    { key: 'after', type: 'text', label: 'Text after the link', default: 'before you order.' },
    {
      key: 'underline', type: 'choice', label: 'Underline', default: 'always',
      help: 'An underline shows that the words are a link, also to people who cannot see the colour.',
      options: [{ value: 'always', label: 'Always' }, { value: 'hover', label: 'On hover only' }, { value: 'none', label: 'None' }],
    },
    {
      key: 'cue', type: 'choice', label: 'Show the link with', default: 'tint', showIf: noLine,
      help: 'Without an underline, a link needs another sign that is not only its colour.',
      options: [{ value: 'tint', label: 'A tinted background' }, { value: 'bold', label: 'Bold text' }],
    },
    { key: 'thickness', type: 'range', label: 'Underline thickness', min: 1, max: 4, step: 1, unit: 'px', default: 1 },
    { key: 'offset', type: 'range', label: 'Space below the text', min: 1, max: 6, step: 1, unit: 'px', default: 3, help: 'The gap between the words and the underline.' },
    {
      key: 'weight', type: 'choice', label: 'Link weight', default: '400', showIf: (s) => !boldCue(s),
      options: [{ value: '400', label: 'Regular' }, { value: '500', label: 'Medium' }, { value: '600', label: 'Semibold' }, { value: '700', label: 'Bold' }],
    },
    { key: 'fontSize', type: 'range', label: 'Text size', min: 14, max: 22, step: 1, unit: 'px', default: 17 },
    { key: 'colour', type: 'colour', label: 'Link colour', from: 'link' },
    { key: 'textColour', type: 'colour', label: 'Text colour', from: 'text' },
    { key: 'visited', type: 'toggle', label: 'Other colour for visited links', default: false, help: 'A visited link is a link that the reader opened before. A different colour shows where they have been.' },
    { key: 'visitedColour', type: 'colour', label: 'Visited colour', from: 'muted', showIf: (s) => s.visited, help: 'Many sites use purple or a quieter colour for links that you opened before.' },
    { key: 'newTab', type: 'toggle', label: 'Opens in a new tab', default: false, help: 'Open a new tab only when people need to keep this page, for example in a form.' },
    {
      key: 'newTabCue', type: 'choice', section: 'Behaviour', label: 'Tell people with', default: 'icon', showIf: newTab,
      help: 'People must know before they click that the link opens a new tab.',
      options: [{ value: 'icon', label: 'An icon' }, { value: 'words', label: 'Words' }],
    },
  ],

  render(s, t) {
    const label = escapeHtml(s.label || 'Link text');
    const extra = newTab(s)
      ? iconCue(s)
        ? `${iconSvg('actExternal', Math.round(s.fontSize * 0.85), 'link__icon')}<span class="link__hidden"> (opens in a new tab)</span>`
        : ' (opens in a new tab)'
      : '';
    const attrs = newTab(s) ? ' target="_blank" rel="noopener noreferrer"' : '';
    const href = newTab(s) ? 'https://example.com/delivery' : '#delivery';
    const link = `<a class="link" href="${href}"${attrs}>${label}${extra}</a>`;
    const before = s.before ? `${escapeHtml(s.before)} ` : '';
    const after = s.after ? ` ${escapeHtml(s.after)}` : '';
    const html = `<p class="link-sentence">${before}${link}${after}</p>`;

    const line = [`text-decoration-thickness: ${s.thickness}px;`, `text-underline-offset: ${s.offset}px;`];
    const css = sheet(
      rule('.link-sentence', [
        'margin: 0;', 'max-width: 36em;', `font-family: ${fontStack(t)};`, `font-size: ${s.fontSize}px;`, 'line-height: 1.6;', `color: ${s.textColour};`,
      ]),
      rule('.link', [
        `color: ${s.colour};`,
        `font-weight: ${weightOf(s)};`,
        s.underline === 'always' ? 'text-decoration: underline;' : 'text-decoration: none;',
        ...line,
        tinted(s) && `background: ${tintOf(s, t)};`,
        tinted(s) && 'padding: 1px 4px;',
        tinted(s) && 'border-radius: 4px;',
        tinted(s) && 'box-decoration-break: clone;',
      ]),
      s.visited && rule('.link:visited', [`color: ${s.visitedColour};`]),
      rule('.link:hover', s.underline === 'always'
        ? [`text-decoration-thickness: ${s.thickness + 1}px;`]
        : ['text-decoration: underline;']),
      rule('.link:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;', 'border-radius: 2px;']),
      iconCue(s) && [
        rule('.link__icon', ['display: inline-block;', 'margin-left: 4px;', 'vertical-align: -0.1em;']),
        rule('.link__hidden', [
          'position: absolute;', 'width: 1px;', 'height: 1px;', 'margin: -1px;', 'padding: 0;',
          'overflow: hidden;', 'clip-path: inset(50%);', 'white-space: nowrap;', 'border: 0;',
        ]),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const label = s.label || 'Link text';
    const sentence = [s.before, `[${label}]`, s.after].filter(Boolean).join(' ');
    const line = `${s.thickness}px thick, ${s.offset}px below the text`;
    return [
      `Add a link (a text link, also called a hyperlink) inside a sentence. Use a real <a> element with an href, in a <p> paragraph: "${sentence}", where the words in square brackets are the link.`,
      `The paragraph is ${s.fontSize}px ${fontWords(t)} in ${s.textColour}, with a line height of 1.6. The link is ${s.colour}, ${WEIGHTS[weightOf(s)]}.`,
      {
        always: `Underline the link at all times (${line}). On hover, make the underline 1px thicker.`,
        hover: `Do not underline the link at rest. Show the underline (${line}) on hover. Note: a link that is only a different colour is hard to find for people who cannot see colours, so its colour must have a contrast of 3:1 or more with the text around it.`,
        none: tinted(s)
          ? `Do not underline the link at rest. To show that it is a link, give it a ${tintOf(s, t)} background (a light tint of ${s.colour}) with 1px 4px padding and a 4px corner radius. Show an underline (${line}) on hover.`
          : `Do not underline the link at rest. To show that it is a link, make it bold (700). Show an underline (${line}) on hover.`,
      }[s.underline],
      s.visited ? `Show visited links in ${s.visitedColour} with the :visited selector.` : 'Visited links keep the same colour.',
      newTab(s)
        ? iconCue(s)
          ? `It opens in a new tab: add target="_blank" and rel="noopener noreferrer". Put a small ${Math.round(s.fontSize * 0.85)}px "open in new" icon (Material Symbols: open_in_new) after the link text, hidden from screen readers with aria-hidden="true", and add the words "(opens in a new tab)" in a visually hidden span inside the link, so screen readers read them.`
          : 'It opens in a new tab: add target="_blank" and rel="noopener noreferrer", and add the visible words "(opens in a new tab)" at the end of the link text.'
        : '',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the link, for keyboard users.`,
      'The link text must say where it goes when it is read alone. Do not use "click here".',
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    return [
      contrastWarning('The text', s.textColour, t.background),
      contrastWarning('The link', s.colour, tinted(s) ? tintOf(s, t) : t.background),
      s.visited ? contrastWarning('A visited link', s.visitedColour, tinted(s) ? tintOf(s, t) : t.background) : null,
    ];
  },
};
