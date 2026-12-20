// Highlight the words of a prompt that the Customise options set.
//
// The page does not need to know how each prompt is written. For each option that shows, it makes
// the prompt again with a different value for that option, and compares the two. The words that
// change belong to that option. So "Save changes" belongs to Label, and "#2563eb" to Button colour.
// An option that only adds words when it is on (a switch that is off) has nothing to mark.
import { resolveSettings, isShown } from './settings.js';

// Other values to try for a control: one or two that differ from the current value.
function otherValues(control, value) {
  switch (control.type) {
    case 'toggle': return [!value];
    case 'colour': return [value === '#123456' ? '#654321' : '#123456'];
    case 'range': return [control.min, control.max].filter((v) => v !== value);
    case 'choice': return control.options.map((o) => o.value).filter((v) => v !== value).slice(0, 2);
    default: return [value === 'Qz' ? 'Zq' : 'Qz'];
  }
}

// Split text into words, punctuation and the spaces between them, so a mark holds the words only. Joined again, the parts give the same text.
const split = (text) => text.split(/(\s+|[.,;:!?()"“”]+)/).filter((p) => p !== '');

// The indexes of the parts of "a" that are not in "b", from a word by word comparison.
function changedIn(a, b) {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start += 1;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) { endA -= 1; endB -= 1; }
  const midA = a.slice(start, endA);
  const midB = b.slice(start, endB);
  const changed = [];
  if (!midA.length) return changed;
  // A very large difference: mark the whole middle, rather than compare every pair of words.
  if (midA.length * midB.length > 250000) {
    for (let i = start; i < endA; i += 1) changed.push(i);
    return changed;
  }
  // The longest common subsequence of the two middles. Parts of "a" outside it have changed.
  const n = midA.length;
  const m = midB.length;
  const table = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      table[i][j] = midA[i] === midB[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (midA[i] === midB[j]) { i += 1; j += 1; }
    else if (table[i + 1][j] >= table[i][j + 1]) { changed.push(start + i); i += 1; }
    else j += 1;
  }
  for (; i < n; i += 1) changed.push(start + i);
  return changed;
}

// The prompt in parts: { text, labels }. labels lists the options that set the text, or is empty.
export function promptParts(entry, changes, theme) {
  const settings = resolveSettings(entry, changes, theme);
  const base = entry.prompt(settings, theme);
  const parts = split(base);
  const owners = parts.map(() => new Set());
  for (const control of entry.controls) {
    if (!isShown(control, settings)) continue;
    for (const value of otherValues(control, settings[control.key])) {
      let other;
      try {
        other = entry.prompt(resolveSettings(entry, { ...changes, [control.key]: value }, theme), theme);
      } catch {
        continue;
      }
      for (const i of changedIn(parts, split(other))) {
        if (/[\p{L}\p{N}#]/u.test(parts[i])) owners[i].add(control.label);
      }
    }
  }
  // Join neighbouring parts with the same options, and the spaces between them, into one part.
  const out = [];
  parts.forEach((text, i) => {
    let labels = [...owners[i]];
    if (!/[\p{L}\p{N}#]/u.test(text)) {
      const next = parts.slice(i + 1).findIndex((p) => /[\p{L}\p{N}#]/u.test(p));
      const after = next < 0 ? [] : [...owners[i + 1 + next]];
      const before = out.at(-1)?.labels ?? [];
      labels = before.length && before.join('|') === after.join('|') ? before : [];
    }
    const last = out.at(-1);
    if (last && last.labels.join('|') === labels.join('|')) last.text += text;
    else out.push({ text, labels });
  });
  return out;
}
