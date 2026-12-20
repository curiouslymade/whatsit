// Checks for each component entry: names, settings, HTML, CSS, prompt and behaviour file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { COMPONENTS as ALL_COMPONENTS, GROUPS } from '../src/components/index.js';

// ONLY=id1,id2 npm test checks only those components. It is for work on a few components at a time.
const ONLY = process.env.ONLY?.split(',').map((x) => x.trim()).filter(Boolean);
const COMPONENTS = ONLY ? ALL_COMPONENTS.filter((c) => ONLY.includes(c.id)) : ALL_COMPONENTS;
import { CONTROL_TYPES, resolveSettings, cleanValue, themeKey, SECTIONS, sectionOf, isShown } from '../src/gallery/settings.js';
import { FALLBACK, PRESETS, SITE_LOOK, THEME_CONTROLS, themeCss, themePrompt } from '../src/gallery/theme.js';
import { codeFor, scriptFrom } from '../src/gallery/code.js';
import { contrast } from '../src/lib/colour.js';
import { dedent, escapeHtml, rule, sheet, when } from '../src/lib/text.js';

// Every colour set in day and night, and the site look that the page shows.
const themes = [
  ...Object.entries(PRESETS).flatMap(([name, set]) => [[`${name} day`, set.day], [`${name} night`, set.night]]),
  ['site day', SITE_LOOK.day], ['site night', SITE_LOOK.night],
];

// Every combination would be too many. Try the default, then each option of each control alone.
function variations(entry, theme) {
  const out = [{}];
  for (const c of entry.controls) {
    if (c.type === 'choice') for (const o of c.options) out.push({ [c.key]: o.value });
    if (c.type === 'toggle') out.push({ [c.key]: !c.default });
    if (c.type === 'range') out.push({ [c.key]: c.min }, { [c.key]: c.max });
    if (c.type === 'text' || c.type === 'textarea') out.push({ [c.key]: '' }, { [c.key]: '<b>"Tom & Jerry\'s"</b>' });
    if (c.type === 'colour') out.push({ [c.key]: '#123456' });
  }
  return out.map((changes) => ({ changes, settings: resolveSettings(entry, changes, theme) }));
}

test('each component has a unique id and the required text', () => {
  const ids = new Set();
  for (const e of COMPONENTS) {
    assert.match(e.id, /^[a-z][a-z0-9-]*$/, `${e.id}: id`);
    assert.ok(!ids.has(e.id), `${e.id}: duplicate id`);
    ids.add(e.id);
    assert.ok(e.name && e.summary && e.use, `${e.id}: name, summary and use`);
    assert.ok(GROUPS.includes(e.group), `${e.id}: unknown group ${e.group}`);
    assert.ok(Array.isArray(e.aliases) && e.aliases.length >= 1, `${e.id}: other names`);
    for (const l of e.lookalikes ?? []) assert.ok(l.name && l.note, `${e.id}: look-alike needs a name and a note`);
    assert.equal(typeof e.render, 'function');
    assert.equal(typeof e.prompt, 'function');
  }
});

test('each control is valid and has a first value', () => {
  for (const e of COMPONENTS) {
    const keys = new Set();
    for (const c of e.controls) {
      assert.ok(CONTROL_TYPES.includes(c.type), `${e.id}.${c.key}: type ${c.type}`);
      assert.ok(c.label, `${e.id}.${c.key}: label`);
      assert.ok(!keys.has(c.key), `${e.id}.${c.key}: duplicate key`);
      keys.add(c.key);
      assert.ok(SECTIONS.includes(sectionOf(c)), `${e.id}.${c.key}: unknown section ${c.section}`);
      if (c.from) {
        const keys = typeof c.from === 'function' ? variations(e, FALLBACK.day).map((v) => themeKey(c, v.settings)) : [c.from];
        for (const k of keys) assert.ok(THEME_CONTROLS.some((t) => t.key === k), `${e.id}.${c.key}: unknown theme value ${k}`);
      }
      else assert.notEqual(cleanValue(c, c.default), undefined, `${e.id}.${c.key}: default is not valid`);
    }
  }
});

test('each component renders in day and night with each setting', () => {
  for (const e of COMPONENTS) {
    for (const [mode, theme] of themes) {
      for (const { changes, settings } of variations(e, theme)) {
        const where = `${e.id} (${mode}, ${JSON.stringify(changes)})`;
        const { html, css } = e.render(settings, theme);
        assert.ok(html.trim().startsWith('<'), `${where}: html`);
        assert.ok(!/undefined|NaN|\[object Object\]/.test(html + css), `${where}: a value is missing`);
        assert.ok(!html.includes('<b>'), `${where}: text is not escaped`);
        assert.ok(!/\sstyle="/.test(html), `${where}: inline style="" is blocked by the Content Security Policy`);
        assert.ok(!/<script/i.test(html), `${where}: a script must be a behaviour file`);
        assert.equal((css.match(/{/g) ?? []).length, (css.match(/}/g) ?? []).length, `${where}: CSS braces`);
        // Each part that takes focus needs a visible focus style. A part with nothing to focus needs none.
        const focusable = /<(a\s[^>]*href|button|input|select|textarea|summary)\b|tabindex="0"/i.test(html);
        if (focusable) assert.match(css, /focus-visible/, `${where}: no focus style`);
        // Each selector names a class, so the copied CSS cannot change other parts of a page.
        for (const [, selectors] of css.matchAll(/(?:^|\n)([^{}@\n][^{}]*?)\s*\{/g)) {
          for (const sel of selectors.split(',')) {
            if (/^\s*(from|to|\d+%)\s*$/.test(sel)) continue;
            assert.match(sel, /\.[a-z]/, `${where}: selector "${sel.trim()}" has no class`);
          }
        }
        assert.ok(!/\u0000/.test(html + css), `${where}: an omitted line is left`);

        const prompt = e.prompt(settings, theme);
        assert.ok(prompt.length > 80, `${where}: prompt is too short`);
        assert.ok(!/undefined|NaN|\[object Object\]/.test(prompt), `${where}: prompt has a missing value`);
        assert.match(prompt.toLowerCase(), new RegExp(e.name.toLowerCase().split(' ')[0]), `${where}: prompt does not name the component`);
      }
    }
  }
});

test('the first settings of each style pass the contrast checks', () => {
  for (const e of COMPONENTS) {
    for (const [mode, theme] of themes) {
      for (const { changes, settings: s } of variations(e, theme).filter((v) => !e.controls.some((c) => c.type === 'colour' && Object.hasOwn(v.changes, c.key)))) {
        const warnings = (e.checks?.(s, theme) ?? []).filter(Boolean);
        assert.deepEqual(warnings, [], `${e.id} (${mode}, ${JSON.stringify(changes)})`);
      }
    }
  }
});

test('each behaviour file exists and becomes a plain script', () => {
  for (const e of COMPONENTS.filter((c) => c.behaviour)) {
    const file = new URL(`../src/behaviours/${e.behaviour}.js`, import.meta.url);
    assert.ok(existsSync(file), `${e.id}: behaviour file is missing`);
    const source = readFileSync(file, 'utf8');
    assert.match(source, /export function setup\(root = document(, signal)?\)/, `${e.id}: behaviour must export setup(root = document)`);
    const script = scriptFrom(source);
    assert.ok(!/\bexport\b/.test(script) && script.trim().endsWith('setup();'), `${e.id}: script`);
    const code = codeFor(e, e.render(resolveSettings(e, {}, FALLBACK.day), FALLBACK.day), source);
    assert.match(code, /<script>[\s\S]*setup\(\);[\s\S]*<\/script>/);
  }
});

test('invalid changes are ignored', () => {
  const button = ALL_COMPONENTS.find((c) => c.id === 'button');
  const s = resolveSettings(button, { colour: 'red; background: url(x)', size: 'huge', radius: 999, fullWidth: 'yes', label: 42 }, FALLBACK.day);
  assert.equal(s.colour, FALLBACK.day.accent);
  assert.equal(s.size, 'large');
  assert.equal(s.radius, 32);
  assert.equal(s.fullWidth, false);
  assert.equal(s.label, 'Save changes');
});

test('the theme gives a prompt and CSS custom properties', () => {
  const css = themeCss(FALLBACK.day);
  assert.match(css, /--accent: #2563eb;/);
  assert.match(css, /--radius: 8px;/);
  assert.match(themePrompt(FALLBACK.night), /text colour: #f1f5f9/);
});

test('no colour set of the copied code uses the colours of the site design', () => {
  const site = new Set([...Object.values(SITE_LOOK.day), ...Object.values(SITE_LOOK.night)].filter((v) => typeof v === 'string' && v.startsWith('#')));
  for (const [name, set] of Object.entries(PRESETS)) {
    for (const mode of ['day', 'night']) {
      for (const value of Object.values(set[mode])) assert.ok(!site.has(value), `${name} ${mode}: ${value} is a site colour`);
    }
  }
});

test('each colour set is easy to read', () => {
  for (const [name, set] of Object.entries(PRESETS)) {
    for (const mode of ['day', 'night']) {
      const t = set[mode];
      const at = `${name} ${mode}`;
      assert.ok(contrast(t.text, t.background) >= 4.5, `${at}: text`);
      assert.ok(contrast(t.text, t.surface) >= 4.5, `${at}: text on surface`);
      assert.ok(contrast(t.muted, t.surface) >= 4.5, `${at}: secondary text`);
      assert.ok(contrast(t.onAccent, t.accent) >= 4.5, `${at}: text on accent`);
      assert.ok(contrast(t.link, t.surface) >= 4.5, `${at}: link`);
      assert.ok(contrast(t.error, t.surface) >= 4.5, `${at}: error`);
      assert.ok(contrast(t.border, t.surface) >= 3, `${at}: border`);
      assert.ok(contrast(t.focus, t.background) >= 3, `${at}: focus ring`);
    }
  }
});

// A different valid value for a control, to see if a change makes a difference.
function otherValue(c, value) {
  if (c.type === 'choice') return c.options.find((o) => o.value !== value).value;
  if (c.type === 'toggle') return !value;
  if (c.type === 'range') return value === c.max ? c.min : c.max;
  if (c.type === 'colour') return value === '#123456' ? '#654321' : '#123456';
  return `${value} changed`;
}

test('a hidden option never changes the example, the code or the prompt', () => {
  for (const entry of COMPONENTS) {
    for (const [name, t] of themes) {
      for (const { changes, settings } of variations(entry, t)) {
        const before = entry.render(settings, t);
        const prompt = entry.prompt(settings, t);
        for (const c of entry.controls) {
          if (isShown(c, settings)) continue;
          const after = resolveSettings(entry, { ...changes, [c.key]: otherValue(c, settings[c.key]) }, t);
          const at = `${entry.id} (${name}, ${JSON.stringify(changes)}): hidden option "${c.key}"`;
          assert.deepEqual(entry.render(after, t), before, `${at} changes the example`);
          assert.equal(entry.prompt(after, t), prompt, `${at} changes the prompt`);
        }
      }
    }
  }
});

test('every icon choice has ten icons and a link to Google icons', () => {
  for (const entry of COMPONENTS) {
    for (const c of entry.controls) {
      const icons = c.options?.filter((o) => o.svg) ?? [];
      if (!icons.length) continue;
      const at = `${entry.id}: ${c.key}`;
      if (c.key !== 'arrow') assert.equal(icons.length, 10, `${at}: ten icons`);
      assert.match(c.helpLink?.href ?? '', /^https:\/\/fonts\.google\.com\/icons$/, `${at}: link`);
      assert.ok(c.help, `${at}: help text`);
    }
  }
});

test('the simple settings for tiles name real controls and draw without hint text', () => {
  for (const entry of COMPONENTS) {
    if (!entry.thumb) continue;
    const keys = new Set(entry.controls.map((c) => c.key));
    for (const key of Object.keys(entry.thumb)) assert.ok(keys.has(key), `${entry.id}: thumb key ${key}`);
    const [, t] = themes[0];
    const s = resolveSettings(entry, entry.thumb, t);
    for (const [key, value] of Object.entries(entry.thumb)) assert.equal(s[key], value, `${entry.id}: ${key}`);
    assert.ok(!entry.render(s, t).html.includes('field__hint'), `${entry.id}: hint drawn`);
  }
});

test('the example HTML has no inline styles, scripts or event attributes (the CSP blocks them)', () => {
  for (const entry of COMPONENTS) {
    for (const [name, t] of themes) {
      for (const { changes, settings } of variations(entry, t)) {
        const { html, css } = entry.render(settings, t);
        const at = `${entry.id} (${name}, ${JSON.stringify(changes)})`;
        assert.doesNotMatch(html, /\sstyle\s*=/i, `${at}: style attribute`);
        assert.doesNotMatch(html, /<script/i, `${at}: script in the HTML (use a behaviour file)`);
        assert.doesNotMatch(html, /\son[a-z]+\s*=/i, `${at}: event attribute`);
        assert.doesNotMatch(css, /undefined|NaN|\[object/, `${at}: a value is missing in the CSS`);
        assert.doesNotMatch(html, /undefined|NaN|\[object/, `${at}: a value is missing in the HTML`);
      }
    }
  }
});

test('ids are unique across the whole list', () => {
  const ids = ALL_COMPONENTS.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('helpers', () => {
  assert.equal(escapeHtml('<a href="x">&\'</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
  assert.equal(dedent(`
    a {
      ${when(false, 'gone')}
      b
    }
  `), 'a {\n  b\n}');
  assert.equal(sheet(rule('a', ['b;', false, null]), rule('c', [false]), [[rule('d', ['e;'])]]), 'a {\n  b;\n}\n\nd {\n  e;\n}');
  assert.equal(Math.round(contrast('#000000', '#ffffff')), 21);
});

test('behaviours remove their page-wide listeners and timers when the preview draws again', () => {
  for (const name of new Set(COMPONENTS.map((c) => c.behaviour).filter(Boolean))) {
    const source = readFileSync(new URL(`../src/behaviours/${name}.js`, import.meta.url), 'utf8');
    const wide = /\b(window|document|root)\.addEventListener\(/.test(source) || /setInterval\(/.test(source);
    if (!wide) continue;
    assert.match(source, /export function setup\(root = document, signal\)/, `${name}: setup needs a signal`);
    // Each page-wide listener has "signal" before the next listener starts.
    const parts = source.split(/\b(?=(?:window|document|root)\.addEventListener\()/).slice(1);
    for (const part of parts) assert.match(part.split('addEventListener(')[1].split(/\.addEventListener\(/)[0], /signal/, `${name}: ${part.slice(0, 60)}`);
    if (/setInterval\(/.test(source)) assert.match(source, /signal\?\.addEventListener\('abort'/, `${name}: stop the timer`);
  }
});
