// The editor controls. Each control is a real form control with a visible label.
// buildControl() returns the element and a setValue() function, so the page can update the
// value when the theme changes.

function el(doc, tag, attrs = {}, text) {
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === true) node.setAttribute(k, '');
    else if (v !== false && v !== null && v !== undefined) node.setAttribute(k, String(v));
  }
  if (text !== undefined) node.textContent = text;
  return node;
}

// Browsers with field-sizing size a text box to its text without help.
const GROWS_BY_ITSELF = globalThis.CSS?.supports?.('field-sizing', 'content') ?? false;

export function buildControl(doc, control, idPrefix, onChange) {
  const id = `${idPrefix}-${control.key}`;
  const wrap = el(doc, 'div', { class: `control control--${control.type}`, 'data-key': control.key });
  let setValue;
  // Help text sits in a bubble that an "i" button next to the label opens. It keeps the panel short.
  const info = control.help ? infoButton(doc, id, control) : null;
  // The label, and the "i" button on the same line.
  const head = (label) => {
    if (!info) return label;
    const row = el(doc, 'div', { class: 'control__head' });
    row.append(label, info);
    return row;
  };

  switch (control.type) {
    case 'text':
    case 'textarea': {
      wrap.append(head(el(doc, 'label', { class: 'control__label', for: id }, control.label)));
      // A one-line value is a text box that wraps and grows, so long text stays in view. It takes no
      // line breaks: Enter does nothing, and a pasted line break becomes a space.
      const single = control.type === 'text';
      const input = el(doc, 'textarea', {
        class: `control__input${single ? ' control__input--grow' : ''}`, id, rows: single ? 1 : 4, spellcheck: 'false', maxlength: 300, autocomplete: 'off',
      });
      const fit = () => {
        if (!single || GROWS_BY_ITSELF) return;
        input.style.height = 'auto';
        // Not drawn yet (scrollHeight 0): keep the height from the style sheet.
        if (input.scrollHeight > 0) input.style.height = `${input.scrollHeight + 2}px`;
      };
      if (single) {
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
      }
      input.addEventListener('input', () => {
        if (single && /[\r\n]/.test(input.value)) input.value = input.value.replace(/[\r\n]+/g, ' ');
        fit();
        onChange(control.key, input.value);
      });
      wrap.append(input);
      setValue = (v) => { if (input.value !== v) { input.value = v; fit(); } };
      break;
    }
    case 'colour': {
      wrap.append(head(el(doc, 'label', { class: 'control__label', for: id }, control.label)));
      const row = el(doc, 'div', { class: 'control__row' });
      const picker = el(doc, 'input', { class: 'control__swatch', id, type: 'color' });
      const hex = el(doc, 'input', {
        class: 'control__input control__hex', type: 'text', 'aria-label': `${control.label} (hex value)`,
        maxlength: 7, spellcheck: 'false', autocomplete: 'off', pattern: '#[0-9a-fA-F]{6}',
      });
      picker.addEventListener('input', () => { hex.value = picker.value; onChange(control.key, picker.value); });
      hex.addEventListener('input', () => {
        const v = hex.value.trim();
        if (/^#[0-9a-f]{6}$/i.test(v)) { picker.value = v.toLowerCase(); onChange(control.key, v.toLowerCase()); }
      });
      row.append(picker, hex);
      wrap.append(row);
      setValue = (v) => { picker.value = v; if (doc.activeElement !== hex) hex.value = v; };
      break;
    }
    case 'range': {
      wrap.append(head(el(doc, 'label', { class: 'control__label', for: id }, control.label)));
      const row = el(doc, 'div', { class: 'control__row' });
      const input = el(doc, 'input', { class: 'control__range', id, type: 'range', min: control.min, max: control.max, step: control.step ?? 1 });
      const out = el(doc, 'output', { class: 'control__output', for: id });
      input.addEventListener('input', () => { out.value = `${input.value}${control.unit ?? ''}`; onChange(control.key, Number(input.value)); });
      row.append(input, out);
      wrap.append(row);
      setValue = (v) => { input.value = String(v); out.value = `${v}${control.unit ?? ''}`; };
      break;
    }
    case 'choice': {
      // A segmented control: a group of radio buttons that look like one bar.
      // The group takes its name from the words of the legend only, not from the "i" button in it.
      const set = el(doc, 'fieldset', { class: 'control__set', 'aria-labelledby': `${id}-name` });
      const legend = el(doc, 'legend', { class: 'control__label' });
      legend.append(el(doc, 'span', { id: `${id}-name` }, control.label));
      set.append(legend);
      if (info) legend.append(info);
      // An icon choice shows a grid of icons. Each icon has its name as a tooltip and for screen readers.
      const icons = control.options.some((o) => o.svg);
      const bar = el(doc, 'div', { class: icons ? 'segmented segmented--icons' : 'segmented' });
      const radios = control.options.map((o) => {
        const rid = `${id}-${o.value}`;
        const radio = el(doc, 'input', { class: 'segmented__input', type: 'radio', id: rid, name: id, value: o.value });
        radio.addEventListener('change', () => radio.checked && onChange(control.key, o.value));
        const label = el(doc, 'label', { class: 'segmented__label', for: rid }, o.svg ? '' : o.label);
        if (o.svg) {
          label.innerHTML = o.svg; // our own icon markup, not visitor text
          label.append(el(doc, 'span', { class: 'visually-hidden' }, o.label));
          label.title = o.label;
        }
        bar.append(radio, label);
        return radio;
      });
      set.append(bar);
      wrap.append(set);
      setValue = (v) => radios.forEach((r) => { r.checked = r.value === v; });
      break;
    }
    case 'toggle': {
      // A toggle switch: a checkbox with role="switch".
      const input = el(doc, 'input', { class: 'switch__input', id, type: 'checkbox', role: 'switch' });
      input.addEventListener('change', () => onChange(control.key, input.checked));
      const label = el(doc, 'label', { class: 'switch', for: id });
      label.append(el(doc, 'span', { class: 'switch__text' }, control.label), el(doc, 'span', { class: 'switch__track', 'aria-hidden': 'true' }));
      wrap.append(input, label);
      // The "i" button sits after the words and before the switch (see .switch in app.css).
      if (info) wrap.append(info);
      setValue = (v) => { input.checked = Boolean(v); };
      break;
    }
    default:
      throw new Error(`Unknown control type: ${control.type}`);
  }
  if (info) {
    wrap.classList.add('control--has-help');
    wrap.append(info.bubble);
    // Screen readers read the help text with the control, without the button.
    wrap.querySelector('fieldset, input, textarea')?.setAttribute('aria-describedby', info.bubble.id);
  }
  quietPasswordManagers(wrap);
  return { element: wrap, setValue };
}

const INFO_ICON = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>';

// An "i" button and its bubble (a toggletip). A click or Enter opens the bubble and keeps it open.
// A mouse that rests on the button also opens it. Escape, a click elsewhere, or a scroll closes it.
// The bubble is a popover, so it shows above the scroll box of the panel and is never cut off.
function infoButton(doc, id, control) {
  const bubbleId = `${id}-help`;
  const button = el(doc, 'button', { class: 'control__info', type: 'button', 'aria-label': `About ${control.label}`, title: `About ${control.label}` });
  button.innerHTML = INFO_ICON; // our own icon markup
  const bubble = el(doc, 'div', { class: 'info-bubble', id: bubbleId, popover: 'auto' });
  bubble.append(el(doc, 'span', {}, control.help));
  if (control.helpLink) {
    const a = el(doc, 'a', { href: control.helpLink.href, target: '_blank', rel: 'noopener noreferrer' }, control.helpLink.text);
    bubble.append(' ', a);
  }
  const win = doc.defaultView;
  const canPop = typeof bubble.showPopover === 'function';
  if (!canPop) bubble.hidden = true;
  const isOpen = () => (canPop ? bubble.matches(':popover-open') : !bubble.hidden);

  // Put the bubble under the button, inside the window.
  const place = () => {
    const r = button.getBoundingClientRect();
    const width = Math.min(300, win.innerWidth - 16);
    bubble.style.width = `${width}px`;
    bubble.style.left = `${Math.max(8, Math.min(r.left - 12, win.innerWidth - width - 8))}px`;
    bubble.style.top = `${r.bottom + 6}px`;
  };
  const closeOnScroll = () => hide();
  function show() {
    if (isOpen()) return;
    place();
    if (canPop) bubble.showPopover(); else bubble.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    win.addEventListener('scroll', closeOnScroll, { capture: true, passive: true, once: true });
  }
  function hide() {
    if (canPop) { if (isOpen()) bubble.hidePopover(); } else bubble.hidden = true;
  }
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', bubbleId);
  // The bubble can also close by itself (Escape, or a click elsewhere).
  bubble.addEventListener('toggle', (e) => {
    if (e.newState === 'closed') {
      button.setAttribute('aria-expanded', 'false');
      pinned = false;
      win.removeEventListener('scroll', closeOnScroll, { capture: true });
    }
  });

  let pinned = false;
  let timer;
  // A click on the button while the bubble is open would first close it (light dismiss) and then
  // open it again. So note on pointerdown whether it was open.
  let wasOpen = false;
  button.addEventListener('pointerdown', () => { wasOpen = isOpen() && pinned; });
  button.addEventListener('click', () => {
    clearTimeout(timer);
    if (wasOpen || (isOpen() && pinned)) { hide(); wasOpen = false; return; }
    show();
    pinned = true;
    wasOpen = false;
  });
  button.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { e.preventDefault(); hide(); } });
  button.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(timer);
    timer = setTimeout(show, 250);
  });
  const leave = (e) => {
    if (e.pointerType !== 'mouse' || pinned) return;
    clearTimeout(timer);
    // Give the mouse time to move from the button into the bubble, for example to the link.
    timer = setTimeout(() => { if (!bubble.matches(':hover') && !button.matches(':hover')) hide(); }, 200);
  };
  button.addEventListener('pointerleave', leave);
  bubble.addEventListener('pointerleave', leave);
  Object.defineProperty(button, 'bubble', { value: bubble });
  return button;
}

// Ask password managers (LastPass, 1Password, Bitwarden, Dashlane) not to add their icons or fill
// these fields. They are search boxes, settings and examples, not real sign-in forms.
const IGNORE = { 'data-lpignore': 'true', 'data-1p-ignore': '', 'data-bwignore': 'true', 'data-form-type': 'other' };
export function quietPasswordManagers(root) {
  const fields = root.matches?.('input, textarea, select') ? [root] : root.querySelectorAll('input, textarea, select');
  for (const field of fields) for (const [k, v] of Object.entries(IGNORE)) field.setAttribute(k, v);
}

export { el };
