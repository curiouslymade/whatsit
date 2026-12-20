// The share link: the component and the visitor's changes, in the address after "#".
//
// Example: #button?label=Book+now&radius=pill&theme=forest&theme.accent=2f6f4e
// - Only the changes go in the link, so most links are short. Each text value has at most 300
//   characters (see settings.js), so the longest link has a few thousand characters.
// - The values stay readable. Colours have no "#", because "#" starts the part of the address
//   that this page reads. Switches are 1 or 0.
// - Browsers do not send the part after "#" to the server, so the settings stay in the browser.
// - Every value goes through cleanValue when the page reads it. An unknown or invalid value is
//   ignored, so an edited or an old link cannot break the page.
import { cleanValue, isShown } from './settings.js';

const THEME = 'theme';

// Split "#button?label=Book+now" into the component id and its values.
export function parseHash(hash) {
  const text = hash.startsWith('#') ? hash.slice(1) : hash;
  const q = text.indexOf('?');
  const rawId = q < 0 ? text : text.slice(0, q);
  let id = rawId;
  try { id = decodeURIComponent(rawId); } catch { /* keep the raw id: it matches no component */ }
  return { id, params: new URLSearchParams(q < 0 ? '' : text.slice(q + 1)) };
}

// One value as text for the link.
function toText(control, value) {
  if (control.type === 'toggle') return value ? '1' : '0';
  if (control.type === 'colour') return String(value).replace(/^#/, '');
  return String(value);
}

// One value from the link, or undefined if it is not valid for the control.
function fromText(control, text) {
  switch (control.type) {
    case 'toggle':
      return text === '1' ? true : text === '0' ? false : undefined;
    case 'colour':
      return cleanValue(control, `#${text.replace(/^#/, '')}`);
    case 'choice': {
      // Some choices have numbers as values. The link has only text, so compare as text.
      const option = control.options.find((o) => String(o.value) === text);
      return option ? option.value : undefined;
    }
    default:
      return cleanValue(control, text);
  }
}

// Read the changes of a component from the link. Keys that the component does not have are ignored.
export function readChanges(controls, params, prefix = '') {
  const changes = {};
  for (const control of controls) {
    const text = params.get(prefix + control.key);
    if (text === null) continue;
    const value = fromText(control, text);
    if (value !== undefined) changes[control.key] = value;
  }
  return changes;
}

// Read the theme from the link: a colour set and its changes, or null when the link has no theme.
export function readTheme(params, presets, themeControls) {
  const preset = params.get(THEME);
  if (!preset || !Object.hasOwn(presets, preset)) return null;
  return { preset, changes: readChanges(themeControls, params, `${THEME}.`) };
}

// Make the part of the address after "#" for a component, its changes and the applied theme.
// "settings" are all the settings of the component. A change to an option that is hidden does
// nothing, so it is left out.
export function makeHash(entry, changes, settings, applied, themeControls) {
  const params = new URLSearchParams();
  for (const control of entry.controls) {
    if (!Object.hasOwn(changes, control.key) || !isShown(control, settings)) continue;
    const value = cleanValue(control, changes[control.key]);
    if (value !== undefined) params.append(control.key, toText(control, value));
  }
  if (applied) {
    params.append(THEME, applied.preset);
    for (const control of themeControls) {
      if (!Object.hasOwn(applied.changes, control.key)) continue;
      const value = cleanValue(control, applied.changes[control.key]);
      if (value !== undefined) params.append(`${THEME}.${control.key}`, toText(control, value));
    }
  }
  const query = params.toString();
  return `#${entry.id}${query ? `?${query}` : ''}`;
}
