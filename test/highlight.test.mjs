// Checks for the prompt highlights: the words that the Customise options set.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COMPONENTS } from '../src/components/index.js';
import { resolveSettings } from '../src/gallery/settings.js';
import { buildTheme, DEFAULT_CHOICE } from '../src/gallery/theme.js';
import { promptParts } from '../src/gallery/highlight.js';

const theme = buildTheme(DEFAULT_CHOICE, 'day');
const button = COMPONENTS.find((c) => c.id === 'button');

test('the parts join to the same prompt, for every component', () => {
  for (const entry of COMPONENTS) {
    const parts = promptParts(entry, {}, theme);
    assert.equal(parts.map((p) => p.text).join(''), entry.prompt(resolveSettings(entry, {}, theme), theme), entry.id);
  }
});

test('the button label and colour are marked with their options', () => {
  const parts = promptParts(button, { label: 'Book now' }, theme);
  const marked = (label) => parts.filter((p) => p.labels.includes(label)).map((p) => p.text).join(' ');
  assert.match(marked('Label'), /Book now/);
  assert.match(marked('Button colour'), /#[0-9a-f]{6}/);
  // Words that no option changes are not marked.
  assert.ok(parts.some((p) => p.labels.length === 0 && /button/i.test(p.text)));
});

test('every component marks at least one part', () => {
  for (const entry of COMPONENTS) {
    assert.ok(promptParts(entry, {}, theme).some((p) => p.labels.length), entry.id);
  }
});
