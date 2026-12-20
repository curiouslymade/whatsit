// Colour helpers: read a hex colour and measure contrast as WCAG 2.2 defines it.

export function parseHex(hex) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex ?? '').trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

export function isHex(value) {
  return parseHex(value) !== null;
}

function luminance([r, g, b]) {
  const lin = (c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

// The contrast ratio of two hex colours, from 1 to 21. Null if a colour is not a hex value.
export function contrast(a, b) {
  const ca = parseHex(a);
  const cb = parseHex(b);
  if (!ca || !cb) return null;
  const [hi, lo] = [luminance(ca), luminance(cb)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// A warning for text that is hard to read, or null if the contrast is sufficient.
// Normal text needs 4.5:1. Large or bold text and the edges of controls need 3:1.
export function contrastWarning(what, fg, bg, minimum = 4.5) {
  const ratio = contrast(fg, bg);
  if (ratio === null || ratio >= minimum) return null;
  return `${what} has a contrast of ${ratio.toFixed(1)}:1. It needs ${minimum}:1 or more to be easy to read.`;
}

// A mix of two hex colours: "amount" (0 to 1) of the first, and the rest of the second.
// The result is a hex colour, so the copied code is simple and the contrast can be measured.
export function mixHex(a, b, amount) {
  const ca = parseHex(a);
  const cb = parseHex(b);
  if (!ca || !cb) return a;
  return `#${ca.map((c, i) => Math.round(c * amount + cb[i] * (1 - amount)).toString(16).padStart(2, '0')).join('')}`;
}
