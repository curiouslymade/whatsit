// The settings of one component: the visitor's changes, else the theme value, else the default.
import { parseHex } from '../lib/colour.js';

export const CONTROL_TYPES = ['text', 'textarea', 'colour', 'range', 'choice', 'toggle'];
const MAX_TEXT = 300;

// Return a valid value for the control, or undefined if the value is not valid.
export function cleanValue(control, value) {
  switch (control.type) {
    case 'text':
    case 'textarea': {
      if (typeof value !== 'string') return undefined;
      // A share link can hold any characters. Remove control characters, and line breaks from a
      // one-line field, so that the copied code and prompt hold only text that the field can show.
      const lines = value.replace(/\r\n?/g, '\n');
      const clean = control.type === 'text' ? lines.replace(/[\n\t]+/g, ' ') : lines;
      return clean.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').slice(0, MAX_TEXT);
    }
    case 'colour': {
      // Always "#" and six lower-case digits, which is the form that a colour input can show.
      const rgb = parseHex(value);
      return rgb ? `#${rgb.map((n) => n.toString(16).padStart(2, '0')).join('')}` : undefined;
    }
    case 'range': {
      const n = Number(value);
      if (value === '' || value === null || !Number.isFinite(n)) return undefined;
      // Keep the value on a step, so that a value such as 1.5 from a link cannot be an item number.
      const step = control.step || 1;
      const stepped = control.min + Math.round((n - control.min) / step) * step;
      return Math.min(control.max, Math.max(control.min, Number(stepped.toFixed(6))));
    }
    case 'choice':
      return control.options.some((o) => o.value === value) ? value : undefined;
    case 'toggle':
      return typeof value === 'boolean' ? value : undefined;
    default:
      return undefined;
  }
}

// The first value of a control, before the visitor changes it. "from" names a theme value.
// It can be a function of the settings before it, for example a colour that depends on a style.
export function themeKey(control, settings = {}) {
  return typeof control.from === 'function' ? control.from(settings) : control.from;
}

export function defaultValue(control, theme, settings) {
  return control.from ? theme[themeKey(control, settings)] : control.default;
}

// All the settings of a component. Unknown or invalid changes are ignored.
export function resolveSettings(entry, changes = {}, theme = {}) {
  const settings = {};
  for (const control of entry.controls) {
    const changed = Object.hasOwn(changes, control.key) ? cleanValue(control, changes[control.key]) : undefined;
    settings[control.key] = changed ?? defaultValue(control, theme, settings);
  }
  return settings;
}

// Is the control visible with these settings? A control can depend on another one.
export function isShown(control, settings) {
  return !control.showIf || control.showIf(settings);
}

// The Customise column puts the controls in sections. A control can name its section.
// Otherwise the type decides: words go in "Content", looks in "Style" and switches in "Behaviour".
export const SECTIONS = ['Content', 'Style', 'Behaviour'];
export function sectionOf(control) {
  if (control.section) return control.section;
  if (control.type === 'text' || control.type === 'textarea') return 'Content';
  if (control.type === 'toggle') return 'Behaviour';
  return 'Style';
}
