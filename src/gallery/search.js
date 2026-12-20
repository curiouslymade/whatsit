// Search by description. A visitor who does not know the name of a component describes it in
// their own words, for example "the thing that slides in from the side", and the closest
// components come first.
//
// - Small words such as "the", "that" and "a" are ignored.
// - Simple word endings are ignored, so "slides" finds "slide" and "boxes" finds "box".
// - "pop-up", "pop up" and "popup" are the same word.
// - A word can be the start of a longer one while the visitor types ("drop" finds "dropdown"),
//   and a long word can have one wrong letter ("carousal" finds "carousel").
// - Each word scores by where it matches: the name counts most, then the other names, then the
//   plain phrases that people use, then the summary, then the group.

const STOP = new Set(`a an and are as at be by can do does for from get has have i in into is it its
it's like me my of on one or so some something that the their them then there these they thing
things this to up down yes no not used use uses what when where which while who why with you your called name
named component web page site ui element`.split(/\s+/).filter(Boolean));
// "up" and "down" matter in phrases such as "pops up" and "drop down". They are joined to the
// word before them (see pairs below), so they are only stop words when they stand alone.

const WEIGHTS = { name: 6, aliases: 5, phrases: 4, summary: 2, group: 1 };

export function normalise(text) {
  return String(text ?? '')
    .toLowerCase()
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, '')
    .replace(/([a-z])-(?=[a-z])/g, '$1') // pop-up -> popup
    .replace(/[^a-z0-9#]+/g, ' ')
    .trim();
}

// Words that end in "s" but are not plurals.
const KEEP_S = new Set(['status', 'focus', 'previous', 'radius', 'canvas', 'alias', 'bias', 'plus', 'bonus', 'campus', 'news', 'series', 'analysis', 'yes', 'gas', 'bus']);

// Remove simple English word endings.
export function stem(word) {
  if (word.length <= 3) return word;
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (/(ss|sh|ch|x|z)es$/.test(word)) return word.slice(0, -2);
  if (word.endsWith('ing') && word.length > 5) return word.slice(0, -3).replace(/(.)\1$/, '$1');
  if (word.endsWith('ed') && word.length > 4) return word.slice(0, -2).replace(/(.)\1$/, '$1');
  if (word.endsWith('s') && !word.endsWith('ss') && !KEEP_S.has(word)) return word.slice(0, -1);
  return word;
}

// The words of a text, and each pair of neighbouring words joined ("pop up" -> "popup").
function wordsOf(text) {
  const raw = normalise(text).split(' ').filter(Boolean);
  const words = raw.filter((w) => !STOP.has(w)).map(stem);
  const pairs = [];
  for (let i = 0; i + 1 < raw.length; i += 1) pairs.push(stem(raw[i] + raw[i + 1]));
  return { words, pairs };
}

export function buildIndex(components) {
  return components.map((c) => {
    const fields = {
      name: [c.name],
      aliases: c.aliases ?? [],
      phrases: c.phrases ?? [],
      summary: [c.summary ?? ''],
      group: [c.group ?? ''],
    };
    const tokens = new Map(); // word -> best weight
    for (const [field, texts] of Object.entries(fields)) {
      for (const text of texts) {
        const { words, pairs } = wordsOf(text);
        for (const w of [...words, ...pairs]) tokens.set(w, Math.max(tokens.get(w) ?? 0, WEIGHTS[field]));
      }
    }
    const whole = [c.name, ...fields.aliases].map(normalise);
    return { component: c, tokens, whole };
  });
}

// Is a within one letter of b (one letter added, removed or changed)?
function nearly(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i += 1; j += 1; continue; }
    edits += 1;
    if (edits > 1) return false;
    if (a.length > b.length) i += 1;
    else if (b.length > a.length) j += 1;
    else { i += 1; j += 1; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

// The best score of one query word in one component.
function scoreWord(word, tokens) {
  if (tokens.has(word)) return tokens.get(word);
  let best = 0;
  for (const [token, weight] of tokens) {
    if (word.length >= 3 && token.startsWith(word)) best = Math.max(best, weight * 0.8);
    else if (word.length >= 5 && nearly(word, token)) best = Math.max(best, weight * 0.6);
  }
  return best;
}

// The components that match the query, best first. An empty query gives null (show all).
export function searchComponents(index, query) {
  const text = normalise(query);
  if (!text) return null;
  let { words, pairs } = wordsOf(query);
  // A query of small words only, such as "up", still searches for them.
  if (!words.length) words = text.split(' ').map(stem);
  const results = [];
  for (const entry of index) {
    let score = 0;
    let found = 0;
    let strong = false; // a word matches the name or another name
    for (const w of words) {
      const s = scoreWord(w, entry.tokens);
      if (s > 0) { score += s; found += 1; }
      if (s >= WEIGHTS.aliases) strong = true;
    }
    // "pop up" also matches "popup": a joined pair counts as one more word found.
    for (const p of pairs) {
      if (entry.tokens.has(p)) { score += entry.tokens.get(p); found += 1; }
    }
    if (!score) continue;
    // The whole query is the name or another name: that comes first.
    if (entry.whole.includes(text)) score += 20;
    else if (entry.whole.some((w) => w.startsWith(text))) score += 10;
    // Most of the words must match, unless one of them is the name or another name.
    // With one or two words, one is enough.
    const coverage = Math.min(1, found / words.length);
    if (words.length > 2 && coverage < 0.5 && !strong) continue;
    results.push({ component: entry.component, score: score * coverage });
  }
  results.sort((a, b) => b.score - a.score);
  if (!results.length) return [];
  // Leave out weak matches far below the best one.
  const cut = results[0].score * 0.35;
  return results.filter((r) => r.score >= cut).map((r) => r.component);
}
