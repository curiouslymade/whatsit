// Checks for search by description: what people type when they do not know the name.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COMPONENTS } from '../src/components/index.js';
import { buildIndex, searchComponents, normalise, stem } from '../src/gallery/search.js';

const index = buildIndex(COMPONENTS);
const top = (q, n = 3) => (searchComponents(index, q) ?? []).slice(0, n).map((c) => c.id);

// [what someone types, the component they mean]. It must be in the first three results.
const CASES = [
  ['the thing that slides in from the side', 'drawer'],
  ['grey boxes while the page loads', 'skeleton-loader'],
  ['dots under a slideshow', 'carousel'],
  ['pictures that slide left and right', 'carousel'],
  ['small message that pops up and goes away', 'toast'],
  ['pop up box in the middle of the screen', 'modal-dialog'],
  ['popup', 'modal-dialog'],
  ['are you sure you want to delete', 'alert-dialog'],
  ['spinning circle', 'spinner'],
  ['round profile picture', 'avatar'],
  ['questions that open when you click', 'accordion'],
  ['trail of links at the top', 'breadcrumb'],
  ['page 1 2 3 links', 'pagination'],
  ['three dots menu', 'dropdown-menu'],
  ['hamburger menu', 'navigation-drawer'],
  ['on off switch', 'toggle-switch'],
  ['star rating', 'rating'],
  ['boxes for the code from a text message', 'one-time-code-input'],
  ['drop down list', 'select'],
  ['arrow that takes you to the top', 'back-to-top-button'],
  ['numbered steps across the top of a form', 'stepper'],
  ['text that shows when you hover', 'tooltip'],
  ['big number with a label', 'statistic'],
  ['carousal', 'carousel'],
  ['button', 'button'],
  ['tabs', 'tabs'],
];

for (const [query, id] of CASES) {
  test(`"${query}" finds ${id}`, () => {
    assert.ok(top(query).includes(id), `got ${top(query).join(', ')}`);
  });
}

test('a name typed in full comes first', () => {
  for (const c of COMPONENTS) assert.equal(top(c.name, 1)[0], c.id, c.name);
});

test('every component has plain phrases', () => {
  for (const c of COMPONENTS) assert.ok(Array.isArray(c.phrases) && c.phrases.length >= 5, c.id);
});

test('words are tidied before they are compared', () => {
  assert.equal(normalise('Pop-up  Café!'), 'popup cafe');
  assert.equal(stem('boxes'), 'box');
  assert.equal(stem('slides'), 'slide');
  assert.equal(stem('menus'), 'menu');
  assert.equal(searchComponents(index, '   '), null);
  assert.deepEqual(searchComponents(index, 'zzzz qqqq'), []);
});
