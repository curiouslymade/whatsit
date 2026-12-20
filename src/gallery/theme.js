// The theme: the shared settings that every component starts from.
//
// Two looks are kept apart:
// - SITE_LOOK is how the examples look on the page until a visitor applies a theme. It matches the
//   site, so the page is calm. It is for display only: no copied code or prompt contains it.
// - PRESETS are the colour sets in the Theme window. The copied code and prompt always use one of
//   them, with the visitor's changes. Until a visitor applies a theme, they use DEFAULT_CHOICE.
// Each set has a light (day) and a dark (night) version, so the examples follow the page setting.

export const FONTS = {
  jost: { label: 'Jost', stack: '"Jost", "Futura", sans-serif', words: 'Jost (a geometric sans-serif font)' },
  system: { label: 'System', stack: 'system-ui, sans-serif', words: 'the system font of the device' },
};

// Each theme value, and the words for a prompt.
export const THEME_CONTROLS = [
  { key: 'accent', type: 'colour', label: 'Accent colour', words: 'accent colour' },
  { key: 'onAccent', type: 'colour', label: 'Text on the accent', words: 'text on the accent colour' },
  { key: 'link', type: 'colour', label: 'Link colour', words: 'link and text-button colour' },
  { key: 'text', type: 'colour', label: 'Text colour', words: 'text colour' },
  { key: 'muted', type: 'colour', label: 'Secondary text', words: 'secondary text colour' },
  { key: 'surface', type: 'colour', label: 'Surface colour', words: 'surface colour (fields and panels)' },
  { key: 'background', type: 'colour', label: 'Background colour', words: 'page background colour' },
  { key: 'border', type: 'colour', label: 'Border colour', words: 'border colour' },
  { key: 'focus', type: 'colour', label: 'Focus ring colour', words: 'focus ring colour' },
  { key: 'error', type: 'colour', label: 'Error colour', words: 'error colour' },
  { key: 'success', type: 'colour', label: 'Success colour', words: 'success colour' },
  { key: 'radius', type: 'range', label: 'Corner radius', min: 0, max: 24, step: 1, unit: 'px', default: 8, words: 'corner radius' },
];

// The look of the site (Two Moons), for display on the page only.
export const SITE_LOOK = {
  day: {
    accent: '#a4532b', onAccent: '#fff7ee', link: '#8a4222', text: '#2b1d13', muted: '#5c4b3d', surface: '#f4eee4',
    background: '#ebe3d5', border: '#7c7262', focus: '#3b2244', error: '#8a4222', success: '#22605a', radius: 2, font: 'jost',
  },
  night: {
    accent: '#a4532b', onAccent: '#fff7ee', link: '#f3a581', text: '#fff7ee', muted: '#b6aca3', surface: '#413329',
    background: '#302015', border: '#9a8c81', focus: '#e5c6ff', error: '#f09a74', success: '#93d0c6', radius: 2, font: 'jost',
  },
};

const SHAPE = { radius: 8, font: 'system' };

// The colour sets in the Theme window. None of them uses the colours of the site.
export const PRESETS = {
  slate: {
    label: 'Slate',
    day: { accent: '#2563eb', onAccent: '#ffffff', link: '#1d4ed8', text: '#0f172a', muted: '#475569', surface: '#ffffff', background: '#f8fafc', border: '#64748b', focus: '#2563eb', error: '#b91c1c', success: '#15803d', ...SHAPE },
    night: { accent: '#60a5fa', onAccent: '#0f172a', link: '#93c5fd', text: '#f1f5f9', muted: '#94a3b8', surface: '#1e293b', background: '#0f172a', border: '#8391a7', focus: '#93c5fd', error: '#f87171', success: '#4ade80', ...SHAPE },
  },
  forest: {
    label: 'Forest',
    day: { accent: '#15803d', onAccent: '#ffffff', link: '#166534', text: '#14281d', muted: '#4b5d52', surface: '#ffffff', background: '#f6faf7', border: '#6b7f72', focus: '#15803d', error: '#b91c1c', success: '#15803d', ...SHAPE },
    night: { accent: '#4ade80', onAccent: '#052e16', link: '#86efac', text: '#ecfdf3', muted: '#9fb8a8', surface: '#1a2e22', background: '#0f1f16', border: '#7d9a88', focus: '#86efac', error: '#f87171', success: '#4ade80', ...SHAPE },
  },
  ocean: {
    label: 'Ocean',
    day: { accent: '#0f766e', onAccent: '#ffffff', link: '#115e59', text: '#0b2527', muted: '#4a6063', surface: '#ffffff', background: '#f5fafa', border: '#667f81', focus: '#0f766e', error: '#b91c1c', success: '#15803d', ...SHAPE },
    night: { accent: '#2dd4bf', onAccent: '#042f2e', link: '#5eead4', text: '#ecfeff', muted: '#9bb7b9', surface: '#16302f', background: '#0b1f1f', border: '#7a9a9b', focus: '#5eead4', error: '#f87171', success: '#4ade80', ...SHAPE },
  },
  graphite: {
    label: 'Graphite',
    day: { accent: '#18181b', onAccent: '#ffffff', link: '#18181b', text: '#18181b', muted: '#52525b', surface: '#ffffff', background: '#fafafa', border: '#71717a', focus: '#18181b', error: '#b91c1c', success: '#15803d', ...SHAPE },
    night: { accent: '#fafafa', onAccent: '#18181b', link: '#e4e4e7', text: '#fafafa', muted: '#a1a1aa', surface: '#27272a', background: '#18181b', border: '#8b8b93', focus: '#e4e4e7', error: '#f87171', success: '#4ade80', ...SHAPE },
  },
};

// The theme that copied code uses until a visitor applies a theme.
export const DEFAULT_CHOICE = { preset: 'slate', changes: {} };

// The first values of the copied code: the default colour set. The tests use these too.
export const FALLBACK = { day: PRESETS.slate.day, night: PRESETS.slate.night };

// A full theme from a choice: a colour set and the visitor's changes.
export function buildTheme(choice, mode) {
  const set = PRESETS[choice?.preset] ?? PRESETS.slate;
  return { ...set[mode === 'night' ? 'night' : 'day'], ...(choice?.changes ?? {}) };
}

// "day" or "night", from the page.
export function pageMode(doc = globalThis.document) {
  return doc?.documentElement?.getAttribute('data-theme') === 'night' ? 'night' : 'day';
}

export function fontStack(theme) {
  return (FONTS[theme.font] ?? FONTS.system).stack;
}

export function fontWords(theme) {
  return (FONTS[theme.font] ?? FONTS.system).words;
}

// A prompt that describes the whole theme, and the same theme as CSS custom properties.
export function themePrompt(theme) {
  const lines = THEME_CONTROLS.map((c) => {
    if (c.type === 'range') return `- ${c.words}: ${theme[c.key]}${c.unit}`;
    return `- ${c.words}: ${theme[c.key]}`;
  });
  return [
    'Use these design tokens for every component in this project. Store them as CSS custom properties, and use the properties, not fixed values.',
    ...lines,
    'Give each interactive element a visible 2px focus ring in the focus ring colour, 2px outside the element.',
  ].join('\n');
}

export function themeCss(theme) {
  const name = (key) => `--${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
  const lines = THEME_CONTROLS.map((c) => {
    if (c.type === 'range') return `  ${name(c.key)}: ${theme[c.key]}${c.unit};`;
    return `  ${name(c.key)}: ${theme[c.key]};`;
  });
  return `:root {\n${lines.join('\n')}\n}`;
}
