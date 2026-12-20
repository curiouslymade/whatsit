// Small text helpers for the generated code.

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

// Make a visitor's text safe to put in HTML text or in a quoted attribute.
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
}

// A marker for a line that a template leaves out. dedent() removes each line that holds only it.
const OMIT = '\u0000';

// The text when the condition is true. Otherwise a marker that removes the line.
export function when(condition, text) {
  return condition ? text : OMIT;
}

// Remove the common indent from a template string, the blank first and last lines,
// the lines that when() left out, and repeated blank lines.
export function dedent(text) {
  const lines = String(text)
    .split('\n')
    .filter((l) => l.trim() !== OMIT)
    .filter((l, i, all) => l.trim() || (i > 0 && all[i - 1].trim()));
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines.at(-1).trim()) lines.pop();
  const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(cut).trimEnd()).join('\n');
}

// One CSS rule. Declarations that are false, null or empty are left out.
export function rule(selector, declarations) {
  const lines = declarations.filter(Boolean).map((d) => `  ${d}`);
  return lines.length ? `${selector} {\n${lines.join('\n')}\n}` : '';
}

// A style sheet from rules. Nested lists and empty rules are allowed.
export function sheet(...rules) {
  return rules.flat(Infinity).filter(Boolean).join('\n\n');
}

// Join parts of a sentence list: "a, b and c".
export function listOf(items) {
  const list = items.filter(Boolean);
  if (list.length <= 1) return list.join('');
  return `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`;
}

// Split the text of an "options" control: one option on each line, or separated by commas.
export function splitOptions(text) {
  return String(text ?? '')
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 20);
}
