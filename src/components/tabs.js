import { escapeHtml, listOf, rule, sheet, splitOptions } from '../lib/text.js';
import { contrastWarning, mixHex } from '../lib/colour.js';
import { fontStack, fontWords } from '../gallery/theme.js';
import { ICON_HELP, iconOptions, iconSvg, iconWords } from './icons.js';
import { NAV_ICONS } from './sidebar-navigation.js';

const MAX_TABS = 5;

// "a" or "an" before some words.
const withArticle = (words) => `${/^[aeiou]/i.test(words) ? 'an' : 'a'} ${words}`;

const SIZES = {
  small: { height: 36, font: 14, padX: 12, icon: 16 },
  medium: { height: 44, font: 15, padX: 16, icon: 18 },
  large: { height: 52, font: 17, padX: 20, icon: 20 },
};

const STYLES = {
  underline: 'underlined tabs: a 1px line under the whole row, and a 3px bar under the selected tab',
  pill: 'pill tabs: the selected tab is a filled, fully rounded pill',
  boxed: 'boxed tabs (folder tabs): the selected tab has a border on three sides and joins the bordered panel below it',
  segmented: 'a segmented control look: the tabs sit side by side in a tinted track, and the selected tab is filled',
};

const ALIGN = { start: 'flex-start', centre: 'center', end: 'flex-end' };
const ALIGN_WORDS = { start: 'at the left', centre: 'in the centre', end: 'at the right' };

const DEFAULT_ICONS = ['user', 'mail', 'navABell', 'navASettings', 'calendar'];

// The tab labels: 2 to 5 of them.
const tabsOf = (s) => {
  const tabs = splitOptions(s.labels).slice(0, MAX_TABS);
  while (tabs.length < 2) tabs.push(`Tab ${tabs.length + 1}`);
  return tabs;
};

// Which settings apply. The controls, the drawing and the prompt all use these, so a setting that
// is hidden never changes the result.
const hasIcons = (s) => s.iconPosition !== 'none';
const iconShown = (n) => (s) => hasIcons(s) && tabsOf(s).length >= n;
const hasCorners = (s) => s.style === 'boxed' || s.style === 'segmented';
const filled = (s) => s.style === 'pill' || s.style === 'segmented';
const aligned = (s) => !s.fullWidth;

const iconControls = DEFAULT_ICONS.map((icon, i) => ({
  key: `icon${i + 1}`, type: 'choice', section: 'Content', label: `Icon of tab ${i + 1}`, default: icon,
  options: iconOptions(NAV_ICONS), showIf: iconShown(i + 1), ...ICON_HELP,
}));

export default {
  id: 'tabs',
  name: 'Tabs',
  // The gallery tile, the hover card and the Theme window show the simplest tabs: words only.
  thumb: { iconPosition: 'none' },
  group: 'Navigation',
  aliases: ['tab bar', 'tab strip', 'tabbed interface', 'tab panel'],
  phrases: [
    'labels that switch the content below',
    'click a label to change the panel',
    'folder tabs above a box',
    'row of headings with one underlined',
    'switch views without a new page',
    'like tabs in a filing cabinet',
    'buttons that swap the section shown',
    'same place different content per label',
  ],
  summary: 'A row of labels that each show a different panel of content in the same place.',
  use: 'Use tabs to split related content into a few panels, when people need only one at a time. Do not use tabs to go to other pages: use a navigation bar.',
  lookalikes: [
    { name: 'Segmented control', note: 'A segmented control looks like tabs, but it changes a setting or filters a view. Tabs show a different panel.' },
    { name: 'Accordion', note: 'An accordion stacks the headings and can open more than one panel. Tabs show one panel at a time.' },
    { name: 'Navigation bar', note: 'A navigation bar goes to other pages. Tabs change the content on this page.' },
  ],
  behaviour: 'tabs',
  controls: [
    { key: 'labels', type: 'textarea', label: 'Tabs (one on each line)', default: 'Profile\nMessages\nNotifications', help: 'Use 2 to 5 short labels.' },
    { key: 'selected', type: 'range', section: 'Content', label: 'Selected tab', min: 1, max: MAX_TABS, step: 1, unit: '', default: 1, help: 'The tab that is open when the page loads. 1 is the first tab.' },
    {
      key: 'iconPosition', type: 'choice', section: 'Content', label: 'Icons', default: 'none',
      options: [{ value: 'none', label: 'None' }, { value: 'before', label: 'Before the words' }, { value: 'above', label: 'Above the words' }],
    },
    ...iconControls,
    {
      key: 'style', type: 'choice', label: 'Style', default: 'underline',
      options: [{ value: 'underline', label: 'Underline' }, { value: 'pill', label: 'Pill' }, { value: 'boxed', label: 'Boxed' }, { value: 'segmented', label: 'Segmented' }],
    },
    {
      key: 'size', type: 'choice', label: 'Size', default: 'medium',
      options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }],
    },
    { key: 'fullWidth', type: 'toggle', section: 'Style', label: 'Full width', default: false },
    {
      key: 'align', type: 'choice', label: 'Tab position', default: 'start', showIf: aligned,
      options: [{ value: 'start', label: 'Left' }, { value: 'centre', label: 'Centre' }, { value: 'end', label: 'Right' }],
    },
    { key: 'selectedColour', type: 'colour', label: 'Selected tab colour', from: (s) => (filled(s) ? 'accent' : 'link') },
    { key: 'textColour', type: 'colour', label: 'Other tabs colour', from: 'muted' },
    { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', from: 'radius', showIf: hasCorners },
    {
      key: 'activation', type: 'choice', section: 'Behaviour', label: 'Arrow keys', default: 'automatic',
      help: 'What happens when a keyboard user presses the arrow keys. Pick "Only move focus" if a panel is slow to load. Enter then opens it.',
      options: [{ value: 'automatic', label: 'Show the panel' }, { value: 'manual', label: 'Only move focus' }],
    },
  ],

  render(s, t) {
    const tabs = tabsOf(s);
    const selected = Math.min(s.selected, tabs.length) - 1;
    const size = SIZES[s.size];
    const tabLines = tabs.map((label, i) => {
      const on = i === selected;
      const icon = hasIcons(s) ? iconSvg(s[`icon${i + 1}`], size.icon, 'tabs__icon') : '';
      return `    <button class="tabs__tab" type="button" role="tab" id="tabs-tab-${i + 1}" aria-selected="${on}" aria-controls="tabs-panel-${i + 1}"${on ? '' : ' tabindex="-1"'}>${icon}<span>${escapeHtml(label)}</span></button>`;
    });
    const panelLines = tabs.map((label, i) => [
      `  <div class="tabs__panel" role="tabpanel" id="tabs-panel-${i + 1}" aria-labelledby="tabs-tab-${i + 1}" tabindex="0"${i === selected ? '' : ' hidden'}>`,
      `    <p>The content of the ${escapeHtml(label)} tab goes here.</p>`,
      '  </div>',
    ].join('\n'));
    const html = [
      `<div class="tabs" data-activation="${s.activation}">`,
      '  <div class="tabs__list" role="tablist" aria-label="Account settings">',
      ...tabLines,
      '  </div>',
      ...panelLines,
      '</div>',
    ].join('\n');

    const above = s.iconPosition === 'above';
    const r = hasCorners(s) ? s.radius : 0;
    const inner = s.style === 'segmented' ? Math.max(0, r - 4) : r;
    const track = mixHex(t.text, t.background, 0.06);
    const css = sheet(
      rule('.tabs', ['width: 100%;', 'max-width: 560px;', `font-family: ${fontStack(t)};`, `color: ${t.text};`]),
      rule('.tabs__list', [
        'display: flex;', aligned(s) && `justify-content: ${ALIGN[s.align]};`,
        {
          underline: ['gap: 4px;', `border-bottom: 1px solid ${t.border};`],
          pill: ['gap: 8px;', 'flex-wrap: wrap;'],
          boxed: ['gap: 4px;', `border-bottom: 1px solid ${t.border};`],
          segmented: ['gap: 4px;', 'padding: 4px;', `border-radius: ${r}px;`, `background: ${track};`, !s.fullWidth && 'width: fit-content;', !s.fullWidth && s.align === 'centre' && 'margin: 0 auto;', !s.fullWidth && s.align === 'end' && 'margin-left: auto;'],
        }[s.style],
      ].flat()),
      rule('.tabs__tab', [
        'display: inline-flex;', 'align-items: center;', 'justify-content: center;', above ? 'flex-direction: column;' : 'gap: 8px;',
        above && 'gap: 4px;', s.fullWidth && 'flex: 1;', 'box-sizing: border-box;',
        `min-height: ${above ? size.height + 20 : size.height}px;`, `padding: ${above ? 6 : 0}px ${size.padX}px;`,
        'border: 0;', 'background: transparent;', `color: ${s.textColour};`,
        'font: inherit;', `font-size: ${size.font}px;`, 'font-weight: 600;', 'cursor: pointer;',
        {
          underline: ['border-radius: 4px 4px 0 0;', 'margin-bottom: -1px;', 'border-bottom: 3px solid transparent;'],
          pill: ['border-radius: 999px;'],
          boxed: [`border-radius: ${r}px ${r}px 0 0;`, 'border: 1px solid transparent;', 'margin-bottom: -1px;'],
          segmented: [`border-radius: ${inner}px;`],
        }[s.style],
        'transition: background-color 150ms ease-out, color 150ms ease-out;',
      ].flat()),
      rule('.tabs__tab:hover:not([aria-selected="true"])', [`background: ${mixHex(t.text, t.background, s.style === 'segmented' ? 0.12 : 0.06)};`, `color: ${t.text};`]),
      rule('.tabs__tab[aria-selected="true"]', {
        underline: [`color: ${s.selectedColour};`, `border-bottom-color: ${s.selectedColour};`],
        pill: [`background: ${s.selectedColour};`, `color: ${t.onAccent};`],
        boxed: [`color: ${s.selectedColour};`, `background: ${t.surface};`, `border-color: ${t.border};`, `border-bottom-color: ${t.surface};`],
        segmented: [`background: ${s.selectedColour};`, `color: ${t.onAccent};`],
      }[s.style]),
      rule('.tabs__tab:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      hasIcons(s) && rule('.tabs__icon', ['flex: none;']),
      rule('.tabs__panel', s.style === 'boxed'
        ? ['padding: 16px;', `border: 1px solid ${t.border};`, 'border-top: 0;', `border-radius: 0 0 ${r}px ${r}px;`, `background: ${t.surface};`]
        : ['padding: 16px 4px;']),
      rule('.tabs__panel p', ['margin: 0;']),
      rule('.tabs__panel:focus-visible', [`outline: 2px solid ${t.focus};`, 'outline-offset: 2px;']),
      rule('@media (prefers-reduced-motion: reduce)', ['.tabs__tab { transition: none; }']),
    );
    return { html, css };
  },

  prompt(s, t) {
    const tabs = tabsOf(s);
    const selected = Math.min(s.selected, tabs.length) - 1;
    const size = SIZES[s.size];
    const names = tabs.map((label, i) => `"${label}"${hasIcons(s) ? ` with ${withArticle(iconWords(s[`icon${i + 1}`]))}` : ''}`);
    return [
      `Add tabs (a tabbed interface) with ${tabs.length} tabs: ${listOf(names)}. Each tab shows its own panel of content below the row of tabs, and only one panel shows at a time.`,
      `Follow the ARIA tabs pattern: a container with role="tablist" and an aria-label, a <button type="button" role="tab"> for each tab with aria-selected and aria-controls, and a role="tabpanel" for each panel with aria-labelledby and tabindex="0". Hide the other panels with the hidden attribute.`,
      `Use a roving tabindex: only the selected tab has tabindex="0", the others have tabindex="-1", so the Tab key moves into the row and then to the panel. The Left and Right arrow keys move focus between the tabs and wrap at the ends, Home goes to the first tab and End to the last.`,
      s.activation === 'automatic'
        ? 'Activate a tab as soon as it gets focus from an arrow key (automatic activation).'
        : 'Arrow keys only move focus. Enter, Space or a click activate the tab (manual activation).',
      `The "${tabs[selected]}" tab is selected at the start.`,
      `Draw ${STYLES[s.style]}.`,
      {
        underline: `The selected tab has ${s.selectedColour} text and a 3px ${s.selectedColour} bar. The line under the row is ${t.border}.`,
        pill: `The selected tab has a ${s.selectedColour} background and ${t.onAccent} text.`,
        boxed: `The selected tab has ${s.selectedColour} text, a ${t.surface} background and a 1px ${t.border} border, with ${s.radius}px corners at the top. The panel has the same border and background, with ${s.radius}px corners at the bottom.`,
        segmented: `The track is ${mixHex(t.text, t.background, 0.06)} with 4px padding and corner radius ${s.radius}px. The selected tab has a ${s.selectedColour} background and ${t.onAccent} text.`,
      }[s.style],
      `The other tabs have ${s.textColour} text and a light tint behind them on hover. Tabs are ${size.height}px tall${hasIcons(s) && s.iconPosition === 'above' ? ' plus room for the icon' : ''}, with ${size.padX}px side padding and ${size.font}px semibold text in ${fontWords(t)}.`,
      hasIcons(s) ? `Put each icon, ${size.icon}px, ${s.iconPosition === 'above' ? 'above' : 'before'} the words of its tab, and hide it from screen readers with aria-hidden="true".` : '',
      s.fullWidth ? 'Make the tabs share the full width of the row equally.' : `Put the tabs ${ALIGN_WORDS[s.align]} of the row.`,
      `Focus state: a 2px ${t.focus} focus ring, 2px outside the focused tab or panel.`,
    ].filter(Boolean).join(' ');
  },

  checks(s, t) {
    const selectedBg = { underline: t.background, pill: s.selectedColour, boxed: t.surface, segmented: s.selectedColour }[s.style];
    const selectedInk = filled(s) ? t.onAccent : s.selectedColour;
    const otherBg = s.style === 'segmented' ? mixHex(t.text, t.background, 0.06) : t.background;
    return [
      contrastWarning('The selected tab', selectedInk, selectedBg),
      contrastWarning('The other tabs', s.textColour, otherBg),
    ];
  },
};
