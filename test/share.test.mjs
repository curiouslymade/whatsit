// Checks for the share link: the settings survive the trip through the address.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COMPONENTS } from '../src/components/index.js';
import { resolveSettings, isShown } from '../src/gallery/settings.js';
import { PRESETS, THEME_CONTROLS, buildTheme, DEFAULT_CHOICE } from '../src/gallery/theme.js';
import { parseHash, readChanges, readTheme, makeHash } from '../src/gallery/share.js';

const theme = buildTheme(DEFAULT_CHOICE, 'day');

// A value for each control that is not its first value, so the link has something to carry.
function otherValue(control, first) {
  switch (control.type) {
    case 'toggle': return !first;
    case 'colour': return first === '#123456' ? '#abcdef' : '#123456';
    case 'range': return first === control.min ? control.max : control.min;
    case 'choice': return control.options.find((o) => o.value !== first)?.value ?? first;
    default: return 'Café & "tea" #1 ?=+ 100%\nsecond line';
  }
}

test('no component uses the key "theme"', () => {
  for (const c of COMPONENTS) {
    for (const control of c.controls) assert.ok(control.key !== 'theme' && !control.key.startsWith('theme.'), `${c.id}: ${control.key}`);
  }
});

test('every component keeps its changes through a link', () => {
  for (const entry of COMPONENTS) {
    for (const control of entry.controls) {
      const first = resolveSettings(entry, {}, theme);
      const changes = { [control.key]: otherValue(control, first[control.key]) };
      const settings = resolveSettings(entry, changes, theme);
      const hash = makeHash(entry, changes, settings, null, THEME_CONTROLS);
      const { id, params } = parseHash(hash);
      assert.equal(id, entry.id);
      const back = readChanges(entry.controls, params);
      // A hidden option is left out of the link. A shown option comes back the same.
      const expected = isShown(control, settings) ? { [control.key]: settings[control.key] } : {};
      assert.deepEqual(back, expected, `${entry.id}.${control.key}: ${hash}`);
    }
  }
});

test('a link without changes is the component id only', () => {
  const button = COMPONENTS.find((c) => c.id === 'button');
  assert.equal(makeHash(button, {}, resolveSettings(button, {}, theme), null, THEME_CONTROLS), '#button');
  assert.deepEqual(parseHash('#button'), { id: 'button', params: new URLSearchParams() });
});

test('the theme survives a link, and an unknown theme is ignored', () => {
  const button = COMPONENTS.find((c) => c.id === 'button');
  const applied = { preset: 'forest', changes: { accent: '#2F6F4E', radius: 12 } };
  const hash = makeHash(button, {}, resolveSettings(button, {}, theme), applied, THEME_CONTROLS);
  assert.equal(hash, '#button?theme=forest&theme.accent=2f6f4e&theme.radius=12');
  assert.deepEqual(readTheme(parseHash(hash).params, PRESETS, THEME_CONTROLS), { preset: 'forest', changes: { accent: '#2f6f4e', radius: 12 } });
  assert.equal(readTheme(new URLSearchParams('theme=toString'), PRESETS, THEME_CONTROLS), null);
  assert.equal(readTheme(new URLSearchParams('theme=nope'), PRESETS, THEME_CONTROLS), null);
});

test('bad values in a link are ignored', () => {
  const button = COMPONENTS.find((c) => c.id === 'button');
  const params = new URLSearchParams('style=<script>&radius=999&nothing=1&label=Hello');
  const changes = readChanges(button.controls, params);
  assert.equal(changes.style, undefined);
  assert.equal(changes.nothing, undefined);
  assert.equal(changes.label, 'Hello');
  const settings = resolveSettings(button, changes, theme);
  for (const control of button.controls) assert.notEqual(settings[control.key], undefined);
  // A broken id does not throw.
  assert.doesNotThrow(() => parseHash('#%E0%A4%A?x=1'));
});

test('a link with every text box full stays under 8,000 characters', () => {
  let longest = 0;
  for (const entry of COMPONENTS) {
    const first = resolveSettings(entry, {}, theme);
    const changes = {};
    for (const control of entry.controls) {
      changes[control.key] = control.type === 'text' || control.type === 'textarea' ? 'a b,'.repeat(75) : otherValue(control, first[control.key]);
    }
    const hash = makeHash(entry, changes, resolveSettings(entry, changes, theme), { preset: 'slate', changes: {} }, THEME_CONTROLS);
    longest = Math.max(longest, hash.length);
  }
  assert.ok(longest < 8000, `longest link: ${longest}`);
});

test('a number between two steps is moved to a step, and every component still draws', () => {
  for (const entry of COMPONENTS) {
    for (const control of entry.controls.filter((c) => c.type === 'range')) {
      const changes = readChanges(entry.controls, new URLSearchParams(`${control.key}=${control.min + (control.step || 1) / 2 + 0.01}`));
      const s = resolveSettings(entry, changes, theme);
      const steps = (s[control.key] - control.min) / (control.step || 1);
      assert.ok(Math.abs(steps - Math.round(steps)) < 1e-9 || s[control.key] === control.max, `${entry.id}.${control.key}: ${s[control.key]}`);
      assert.doesNotThrow(() => { entry.render(s, theme); entry.prompt(s, theme); entry.checks?.(s, theme); }, `${entry.id}.${control.key}`);
    }
  }
});

test('text and colours from a link are cleaned', () => {
  const button = COMPONENTS.find((c) => c.id === 'button');
  const changes = readChanges(button.controls, new URLSearchParams('label=a%0Ab%00c%09d&colour=ABC%0A'));
  assert.equal(changes.label, 'a bc d');
  assert.equal(changes.colour, '#aabbcc');
});
