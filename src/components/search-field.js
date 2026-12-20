import { dedent, escapeHtml, rule, sheet, when } from '../lib/text.js';
import { contrast, contrastWarning, mixHex } from '../lib/colour.js';
import { fontWords } from '../gallery/theme.js';
import { fieldControls, fieldFill, fieldIcon, fieldRules, hasBackground, hasCorners, hasIcon } from './field-style.js';
import { defineIcons, iconSvg, iconWords } from './icons.js';

defineIcons({
  inAClose: { label: 'Cross', material: 'close', paths: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>' },
});

// The heights of the shared field sizes. The Search button and the Clear button use the same height.
const HEIGHTS = { small: 40, medium: 48, large: 56 };

// Which settings apply. The controls, the drawing and the prompt all use these.
const shaped = (s) => s.variant === 'outlined'; // only an outlined field can have fully round ends
const pill = (s) => shaped(s) && s.shape === 'pill';
const hasButton = (s) => s.button !== 'none';
const textButton = (s) => s.button === 'text';
const radiusShown = (s) => hasCorners(s) && !pill(s);

// A search field is never required and has no error state. A pill has fully round ends.
const shared = (s) => ({ ...s, required: false, state: 'default', radius: pill(s) ? 999 : s.radius });
// The corner radius of the Search button: the same as the field.
const buttonRadius = (s) => (pill(s) ? 999 : hasCorners(s) ? s.radius : 0);

// The colour inside the field, and a placeholder colour that is easy to read on it.
const fillOf = (s, t) => (hasBackground(s) ? fieldFill(s, t) : t.background);
const placeholderColour = (s, t) => (contrast(t.muted, fillOf(s, t)) >= 4.5 ? t.muted : mixHex(t.text, t.muted, 0.5));

// The shared field options that a search field uses, by key.
const FIELD = Object.fromEntries(fieldControls().map((c) => [c.key, c]));

export default {
  id: 'search-field',
  name: 'Search field',
  // The gallery tile, the hover card and the Theme window show a simple example: no Search button.
  thumb: { button: 'none' },
  group: 'Inputs',
  aliases: ['search box', 'search bar', 'search input', 'site search'],
  phrases: ['box with a magnifying glass', 'type to find something on the site', 'search box at the top of the page', 'where you type what you are looking for', 'bar to look things up', 'find box with a clear cross', 'box with a search button next to it'],
  summary: 'A box where you type words to find pages or items, with a magnifying glass icon.',
  use: 'Use a search field when there is a lot of content, and people know what they want. Put it in the same place on each page, usually at the top.',
  lookalikes: [
    { name: 'Combo box', note: 'A combo box shows a list of suggestions as you type, and you choose one of them. A search field sends your words to a results page.' },
    { name: 'Text field', note: 'A text field is part of a form that you fill in. A search field finds things.' },
    { name: 'Filter chips', note: 'Filter chips make a list of results shorter. A search field finds the results.' },
  ],
  behaviour: 'search-field',
  controls: [
    { key: 'label', type: 'text', label: 'Label', default: 'Search this site' },
    { key: 'showLabel', type: 'toggle', section: 'Content', label: 'Show the label', default: false, help: 'Most search fields hide the label to save space. Screen readers still read a hidden label.' },
    { key: 'placeholder', type: 'text', label: 'Placeholder', default: 'Search', help: 'Grey text inside the empty field, for example "Search". It disappears when the person types.' },
    { key: 'clear', type: 'toggle', section: 'Content', label: 'Clear button', default: true, help: 'A cross that empties the field. It shows when there is text in the field.' },
    {
      key: 'button', type: 'choice', section: 'Content', label: 'Search button', default: 'text',
      options: [{ value: 'none', label: 'None' }, { value: 'text', label: 'Words' }, { value: 'icon', label: 'Icon' }],
    },
    { key: 'buttonText', type: 'text', label: 'Search button text', default: 'Search', showIf: textButton },
    { ...FIELD.icon, default: 'search' },
    FIELD.variant,
    FIELD.size,
    {
      key: 'shape', type: 'choice', label: 'Shape', default: 'rounded', showIf: shaped,
      options: [{ value: 'rounded', label: 'Rounded corners' }, { value: 'pill', label: 'Pill' }],
    },
    FIELD.background,
    FIELD.borderColour,
    FIELD.borderWidth,
    { ...FIELD.radius, showIf: radiusShown },
    { key: 'buttonColour', type: 'colour', label: 'Search button colour', from: 'accent', showIf: hasButton },
    { key: 'buttonTextColour', type: 'colour', label: 'Search button text colour', from: 'onAccent', showIf: hasButton },
  ],

  render(s, t) {
    const id = 'search';
    const f = shared(s);
    const h = HEIGHTS[s.size];
    const padX = s.variant === 'underlined' ? 2 : 14;
    const buttonInner = textButton(s) ? escapeHtml(s.buttonText || 'Search') : iconSvg('search', 20);
    const html = dedent(`
      <form class="field search-field" role="search" action="/search" method="get">
        <label class="field__label${s.showLabel ? '' : ' search-field__hidden'}" for="${id}">${escapeHtml(s.label || 'Search')}</label>
        <div class="search-field__row">
          <div class="field__control">
            ${when(hasIcon(s), fieldIcon(s))}
            <input class="field__input search-field__input" id="${id}" name="q" type="search" enterkeyhint="search"${s.placeholder ? ` placeholder="${escapeHtml(s.placeholder)}"` : ''}>
            ${when(s.clear, `<button class="search-field__clear" type="button" aria-label="Clear search" hidden>${iconSvg('inAClose', 20)}</button>`)}
          </div>
          ${when(hasButton(s), `<button class="search-field__button" type="submit"${textButton(s) ? '' : ' aria-label="Search"'}>${buttonInner}</button>`)}
        </div>
      </form>
    `);

    const css = sheet(
      fieldRules(f, t, '.search-field__input', '.field__control'),
      rule('.search-field', ['max-width: 480px;', 'margin: 0;']),
      rule('.search-field__row', ['display: flex;', 'gap: 8px;']),
      rule('.search-field__row .field__control', ['flex: 1;', 'min-width: 0;']),
      s.clear && rule('.search-field__input', [`padding-right: ${h}px;`]),
      rule('.search-field__input::-webkit-search-cancel-button,\n.search-field__input::-webkit-search-decoration', ['-webkit-appearance: none;']),
      rule('.search-field__input::placeholder', [`color: ${placeholderColour(s, t)};`, 'opacity: 1;']),
      !s.showLabel && rule('.search-field__hidden', ['position: absolute;', 'width: 1px;', 'height: 1px;', 'overflow: hidden;', 'clip-path: inset(50%);', 'white-space: nowrap;']),
      s.clear && [
        rule('.search-field__clear', [
          'position: absolute;', 'top: 4px;', 'right: 4px;', 'bottom: 4px;', `width: ${h - 8}px;`,
          'display: inline-flex;', 'align-items: center;', 'justify-content: center;', 'padding: 0;', 'border: 0;',
          `border-radius: ${pill(s) ? 999 : hasCorners(s) ? Math.max(0, s.radius - 2) : 4}px;`,
          'background: transparent;', `color: ${t.muted};`, 'cursor: pointer;',
        ]),
        rule('.search-field__clear[hidden]', ['display: none;']),
        rule('.search-field__clear:hover', [`background: color-mix(in srgb, ${t.text} 10%, transparent);`]),
        rule('.search-field__clear:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 0;']),
      ],
      hasButton(s) && [
        rule('.search-field__button', [
          'flex: none;', 'display: inline-flex;', 'align-items: center;', 'justify-content: center;',
          `min-height: ${h}px;`, textButton(s) ? 'padding: 0 20px;' : `width: ${h}px;`, !textButton(s) && 'padding: 0;',
          'border: 0;', `border-radius: ${buttonRadius(s)}px;`,
          `background: ${s.buttonColour};`, `color: ${s.buttonTextColour};`,
          'font: inherit;', 'font-size: 16px;', 'font-weight: 600;', 'cursor: pointer;',
        ]),
        rule('.search-field__button:hover', [`background: ${mixHex(s.buttonColour, '#000000', 0.85)};`]),
        rule('.search-field__button:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      ],
    );
    return { html, css };
  },

  prompt(s, t) {
    const h = HEIGHTS[s.size];
    const label = s.label || 'Search';
    const fill = fieldFill(s, t);
    const box = {
      outlined: `a ${s.borderWidth}px ${s.borderColour} border, ${pill(s) ? 'fully round ends (a pill shape)' : `a ${s.radius}px corner radius`} and a ${s.background} background`,
      filled: `a ${fill} background (a light tint), a 2px ${s.borderColour} border only along the bottom and ${s.radius}px corners at the top`,
      underlined: `no background and a 2px ${s.borderColour} border only along the bottom`,
    }[s.variant];
    return [
      'Add a search field (a search box).',
      'Put it in a <form role="search"> that sends the words to the results page with method="get", so the results have their own address.',
      `Use <input type="search" name="q" enterkeyhint="search">${s.placeholder ? ` with the placeholder "${s.placeholder}" in ${placeholderColour(s, t)}` : ''}.`,
      s.showLabel
        ? `Put the visible label "${label}" above the field, as a <label> element.`
        : `Give it the label "${label}" as a <label> element that is visually hidden but read by screen readers. Do not use the placeholder as the only label.`,
      `Make the field ${h}px tall with ${box}. Use 16px ${fontWords(t)} for the text.`,
      hasIcon(s) ? `Put a 20px ${iconWords(s.icon)} inside the start of the field, in ${t.muted}. Hide it from screen readers with aria-hidden="true".` : '',
      s.clear
        ? `Put a Clear button inside the end of the field: a <button type="button"> with a 20px cross icon (Material Symbols: close) in ${t.muted} and aria-label="Clear search". Show it only when the field has text. It empties the field and moves the focus back to the field. Hide the browser's own clear button.`
        : "Hide the browser's own clear button.",
      hasButton(s)
        ? `After the field, 8px from it, put a Search button: a <button type="submit">, ${h}px tall, ${s.buttonColour} background, ${s.buttonTextColour} ${textButton(s) ? `semibold text "${s.buttonText || 'Search'}" and 20px padding at each side` : 'search icon (Material Symbols: search), square, with aria-label="Search"'}, and the same corners as the field. Make the background about 15% darker on hover.`
        : 'There is no Search button: the Enter key sends the search.',
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the field and each button.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const fill = fillOf(s, t);
    return [
      contrastWarning('The text in the field', t.text, fill),
      s.placeholder ? contrastWarning('The placeholder', placeholderColour(s, t), fill) : null,
      hasIcon(s) ? contrastWarning('The icon', t.muted, fill, 3) : null,
      s.clear ? contrastWarning('The Clear button', t.muted, fill, 3) : null,
      contrastWarning('The border of the field', s.borderColour, t.background, 3),
      hasButton(s) ? contrastWarning('The text on the Search button', s.buttonTextColour, s.buttonColour) : null,
    ];
  },
};
