// The page is one frame with two views. The list of components stays on the left in both views.
// 1. Gallery: the main area shows a grid of tiles, one for each component. A tile is a picture only.
// 2. Workspace: after a click on a tile or a name in the list, the main area shows the customisation:
//    a live preview, the Copy buttons and the settings.
//
// The address decides the view: "#button" opens the button, and no hash shows the gallery. So the
// browser Back button and shared links work.
//
// The dock at the bottom gets a Theme button, Previous and Next buttons, and one button for each
// group of components. Theme opens a window over the page. A group button opens a menu with the
// components in that group.
//
// Each example is drawn inside a shadow root, so its CSS is exactly the CSS that "Copy code" gives,
// and the page styles do not change it. The CSS goes in through adoptedStyleSheets, which the
// Content Security Policy (style-src 'self') allows.
import { COMPONENTS, GROUPS } from '../components/index.js';
import { THEME_CONTROLS, SITE_LOOK, PRESETS, DEFAULT_CHOICE, buildTheme, pageMode, themeCss, themePrompt } from './theme.js';
import { resolveSettings, isShown, SECTIONS, sectionOf } from './settings.js';
import { buildControl, el, quietPasswordManagers } from './controls.js';
import { codeFor } from './code.js';
import { parseHash, readChanges, readTheme, makeHash } from './share.js';
import { promptParts } from './highlight.js';
import { buildIndex, searchComponents } from './search.js';

const behaviours = import.meta.glob('../behaviours/*.js', { eager: true });
const behaviourSources = import.meta.glob('../behaviours/*.js', { eager: true, query: '?raw', import: 'default' });
const behaviourOf = (entry) => entry.behaviour && behaviours[`../behaviours/${entry.behaviour}.js`];
const sourceOf = (entry) => entry.behaviour && behaviourSources[`../behaviours/${entry.behaviour}.js`];

// Styles for the inside of each example: centre the component on the stage.
const STAGE_CSS = ':host { display: block; } .stage { display: grid; justify-items: center; align-items: center; min-height: 100%; }'
  // The "Show again" button, for the preview only: it brings back an example that the visitor closed.
  + ' .stage-again { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 16px; border: 1px solid; border-radius: 999px; background: transparent; font: 500 15px/20px system-ui, sans-serif; cursor: pointer; }'
  + ' .stage-again[hidden] { display: none; } .stage-again:focus-visible { outline: 2px solid; outline-offset: 2px; }';

// The components that show the theme in the theme view.
const THEME_SAMPLES = ['button', 'text-field', 'select'];

const svg = (paths, size = 20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const ICONS = {
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  palette: '<circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  prev: '<path d="m15 18-6-6 6-6"/>',
  next: '<path d="m9 18 6-6-6-6"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  again: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  Actions: '<path d="M14 4.1 12 6"/><path d="m5.1 8-2.9-.8"/><path d="m6 12-1.9 2"/><path d="M7.2 2.2 8 5.1"/><path d="M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z"/>',
  Inputs: '<path d="M5 4h1a3 3 0 0 1 3 3 3 3 0 0 1 3-3h1"/><path d="M13 20h-1a3 3 0 0 1-3-3 3 3 0 0 1-3 3H5"/><path d="M5 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h1"/><path d="M13 8h7a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-7"/><path d="M9 7v10"/>',
  Content: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/>',
  Selection: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="m8 12 3 3 5-6"/>',
  Navigation: '<path d="M12 3 4 21l8-4 8 4-8-18Z"/>',
  Feedback: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.5 21a1.7 1.7 0 0 0 3 0"/>',
  Overlays: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
  other: '<rect width="18" height="18" x="3" y="3" rx="2"/>',
  panel: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>',
  reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
};

const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export function initGallery(doc = document, win = window) {
  const root = doc.querySelector('[data-gallery]');
  if (!root) return;

  // state.applied is the theme that the visitor applied in the Theme window, or null.
  const state = { applied: null, components: Object.fromEntries(COMPONENTS.map((c) => [c.id, {}])) };
  // The look on the page: the site look until the visitor applies a theme.
  const theme = () => (state.applied ? buildTheme(state.applied, pageMode(doc)) : { ...SITE_LOOK[pageMode(doc)] });
  // The theme of the copied code and prompt: never the site look.
  const codeTheme = () => buildTheme(state.applied ?? DEFAULT_CHOICE, pageMode(doc));
  const byId = new Map(COMPONENTS.map((c) => [c.id, c]));
  const byName = new Map(COMPONENTS.map((c) => [c.name.toLowerCase(), c]));
  const groups = GROUPS.map((name) => ({ name, items: COMPONENTS.filter((c) => c.group === name) })).filter((g) => g.items.length);
  const baseTitle = doc.title;

  const stageSheet = new CSSStyleSheet();
  stageSheet.replaceSync(STAGE_CSS);

  function makeStage(host) {
    const shadow = host.attachShadow({ mode: 'open' });
    const sheet = new CSSStyleSheet();
    shadow.adoptedStyleSheets = [stageSheet, sheet];
    // An example can hold a form, for example a search field. Sending it would leave this page.
    shadow.addEventListener('submit', (event) => event.preventDefault());
    // This page uses the address after # to choose the component. So a link in an example must not
    // change it: a link to "#" does nothing, and a link to "#part" goes to that part of the example.
    shadow.addEventListener('click', (event) => {
      const link = event.target.closest?.('a[href^="#"]');
      if (!link || event.defaultPrevented) return;
      event.preventDefault();
      const id = link.getAttribute('href').slice(1);
      const target = id && shadow.getElementById(id);
      if (!target) return;
      if (!target.matches('a, button, input, select, textarea, [tabindex]')) target.setAttribute('tabindex', '-1');
      target.scrollIntoView({ block: 'nearest' });
      target.focus({ preventScroll: true });
    });
    return { host, shadow, sheet };
  }

  // Put a component into a stage. A live stage can be used, and its behaviour runs.
  // live is true only for the preview in the workspace. The other drawings (the gallery tiles, the
  // hover card and the Theme window samples) are small, so they use the entry's simple settings.
  function paint(stage, entry, t, live) {
    const s = resolveSettings(entry, live ? state.components[entry.id] : { ...state.components[entry.id], ...entry.thumb }, t);
    const rendered = entry.render(s, t);
    stage.host.style.background = t.background;
    // previewCss is for the page only, for example to keep a dialog inside its stage. The copied code does not have it.
    stage.sheet.replaceSync(rendered.previewCss ? `${rendered.css}\n${rendered.previewCss}` : rendered.css);
    stage.shadow.innerHTML = `<div class="stage">${rendered.html}</div>`;
    quietPasswordManagers(stage.shadow); // the preview only: the copied code stays clean
    // Each drawing runs setup() again. The signal stops the listeners of the last drawing that
    // live on longer than its HTML, for example on window or on the shadow root.
    stage.controller?.abort();
    if (live) {
      stage.controller = new AbortController();
      behaviourOf(entry)?.setup(stage.shadow, stage.controller.signal);
      watchClosed(stage, t, () => paint(stage, entry, t, true));
    }
    return { s, rendered };
  }

  // When the visitor closes an example, for example an alert or a banner, the preview is empty.
  // A "Show again" button then draws the example again. It is part of the page, not the copied code.
  function watchClosed(stage, t, redraw) {
    const box = stage.shadow.querySelector('.stage');
    const again = el(doc, 'button', { class: 'stage-again', type: 'button', hidden: true });
    again.innerHTML = `${svg(ICONS.again, 18)}<span>Show again</span>`;
    again.style.color = t.text;
    again.style.borderColor = t.border;
    again.addEventListener('click', () => {
      redraw();
      stage.shadow.querySelector('.stage button:not(.stage-again)')?.focus();
    });
    box.append(again);
    const check = () => {
      const closed = [...box.children].every((child) => child === again || child.hidden);
      if (closed === !again.hidden) return;
      again.hidden = !closed;
      // The close button had the focus, and it is now hidden. Give the focus to Show again.
      if (closed) again.focus({ preventScroll: true });
    };
    const observer = new MutationObserver(check);
    observer.observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
    stage.controller.signal.addEventListener('abort', () => observer.disconnect());
  }

  // ---------- Gallery ----------
  const browse = root.querySelector('[data-browse]');
  const groupsBox = root.querySelector('[data-groups]');
  const tiles = new Map();
  const tileGroups = new Map();
  for (const group of groups) {
    const gid = `group-${slug(group.name)}`;
    const section = el(doc, 'section', { class: 'group', 'aria-labelledby': gid });
    section.append(el(doc, 'h2', { class: 'group__title', id: gid }, group.name));
    const list = el(doc, 'ul', { class: 'tiles' });
    for (const entry of group.items) {
      const li = el(doc, 'li', { class: 'tile' });
      const host = el(doc, 'div', { class: 'tile__stage', inert: true });
      const link = el(doc, 'a', { class: 'tile__link', href: `#${entry.id}` }, entry.name);
      const name = el(doc, 'h3', { class: 'tile__name' });
      name.append(link);
      li.append(host, name);
      list.append(li);
      tiles.set(entry.id, { li, link, ...makeStage(host) });
    }
    section.append(list);
    groupsBox.append(section);
    tileGroups.set(group.name, section);
  }
  const galleryEmpty = el(doc, 'p', { class: 'groups__empty', hidden: true }, 'Nothing matches. Try other words, for example "box that pops up".');
  groupsBox.append(galleryEmpty);
  const drawTiles = () => {
    const t = theme();
    for (const entry of COMPONENTS) paint(tiles.get(entry.id), entry, t, false);
  };

  // ---------- The list on the left ----------
  const sidebar = root.querySelector('[data-sidebar]');
  const sideLinks = new Map(); // id → link. The gallery has the id "".
  const sideGroups = new Map();

  const searchBox = el(doc, 'div', { class: 'sidebar__search' });
  const search = el(doc, 'input', {
    class: 'sidebar__input', id: 'component-search', type: 'search', placeholder: 'Search', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Search by name, or describe the component',
  });
  const searchIcon = el(doc, 'span', { class: 'sidebar__search-icon' });
  searchIcon.innerHTML = svg(ICONS.search, 18);
  // A hint for the keyboard shortcut that opens the search window. Hidden on touch screens.
  const isMac = /Mac|iPhone|iPad/.test(win.navigator.userAgentData?.platform ?? win.navigator.platform ?? '');
  const shortcut = el(doc, 'kbd', { class: 'sidebar__kbd', 'aria-hidden': 'true' }, isMac ? '⌘F' : 'Ctrl F');
  searchBox.append(searchIcon, search, shortcut);
  quietPasswordManagers(search);

  // The list can fold to a narrow rail of icons, to give the workspace more room. The choice is
  // kept for the next visit. public/theme.js sets it before the page draws.
  const html = doc.documentElement;
  const sideBar = el(doc, 'div', { class: 'sidebar__bar' });
  const collapse = el(doc, 'button', { class: 'sidebar__collapse', type: 'button', 'aria-controls': 'component-list' });
  collapse.innerHTML = svg(ICONS.panel, 18);
  const railSearch = el(doc, 'button', { class: 'sidebar__rail-btn sidebar__rail-search', type: 'button', 'aria-label': 'Search components', title: 'Search' });
  railSearch.innerHTML = svg(ICONS.search, 18);
  sideBar.append(searchBox, collapse, railSearch);
  function setFolded(folded, save = true) {
    if (folded) html.setAttribute('data-sidebar', 'folded');
    else html.removeAttribute('data-sidebar');
    collapse.setAttribute('aria-expanded', String(!folded));
    const label = folded ? 'Open the list' : 'Fold the list';
    collapse.setAttribute('aria-label', label);
    collapse.title = label;
    for (const item of sidebar.querySelectorAll('.sidebar__top .sidebar__item')) {
      if (folded) item.title = item.textContent; else item.removeAttribute('title');
    }
    // save is false only for the first call, before the hover card exists.
    if (!save) return;
    try { win.localStorage.setItem('sidebar', folded ? 'folded' : 'open'); } catch { /* storage blocked */ }
    hidePeek();
  }
  collapse.addEventListener('click', () => setFolded(html.getAttribute('data-sidebar') !== 'folded'));
  railSearch.addEventListener('click', () => { setFolded(false); search.focus(); });

  const scroll = el(doc, 'div', { class: 'sidebar__scroll', id: 'component-list' });
  const sideItem = (id, href, text, icon, extra = '') => {
    const a = el(doc, 'a', { class: `sidebar__item ${extra}`.trim(), href, 'data-id': id });
    if (icon) {
      const i = el(doc, 'span', { class: 'sidebar__icon' });
      i.innerHTML = svg(icon, 18);
      a.append(i);
    }
    a.append(el(doc, 'span', { class: 'sidebar__text' }, text));
    sideLinks.set(id, a);
    return a;
  };
  const top = el(doc, 'div', { class: 'sidebar__top' });
  top.append(sideItem('', '#', 'All components', ICONS.grid, 'sidebar__item--home'));
  const themeItem = el(doc, 'button', { class: 'sidebar__item sidebar__item--theme', type: 'button', 'aria-haspopup': 'dialog' });
  const themeIcon = el(doc, 'span', { class: 'sidebar__icon' });
  themeIcon.innerHTML = svg(ICONS.palette, 18);
  themeItem.append(themeIcon, el(doc, 'span', { class: 'sidebar__text' }, 'Theme'));
  themeItem.addEventListener('click', () => openTheme());
  top.append(themeItem);
  scroll.append(top);
  for (const group of groups) {
    const block = el(doc, 'div', { class: 'sidebar__group' });
    block.append(el(doc, 'p', { class: 'sidebar__title', id: `side-${slug(group.name)}` }, group.name));
    const list = el(doc, 'ul', { class: 'sidebar__list', 'aria-labelledby': `side-${slug(group.name)}` });
    for (const entry of group.items) {
      const li = el(doc, 'li');
      li.append(sideItem(entry.id, `#${entry.id}`, entry.name));
      list.append(li);
    }
    block.append(list);
    scroll.append(block);
    sideGroups.set(group.name, block);
  }
  const sideEmpty = el(doc, 'p', { class: 'sidebar__empty', hidden: true }, 'No matches');
  scroll.append(sideEmpty);
  sidebar.append(sideBar, scroll);
  setFolded(html.getAttribute('data-sidebar') === 'folded', false);

  // Search by name or by description (see search.js). The best matches come first: in each list,
  // and the group with the best match comes first. An empty search puts the order back.
  const searchIndex = buildIndex(COMPONENTS);
  let matches = COMPONENTS;
  function applySearch() {
    const found = searchComponents(searchIndex, search.value);
    matches = found ?? COMPONENTS;
    const rank = new Map(matches.map((c, i) => [c.id, i]));
    for (const c of COMPONENTS) {
      sideLinks.get(c.id).parentElement.hidden = !rank.has(c.id);
      tiles.get(c.id).li.hidden = !rank.has(c.id);
    }
    const order = [...matches, ...COMPONENTS.filter((c) => !rank.has(c.id))];
    for (const c of order) {
      const tile = tiles.get(c.id).li;
      tile.parentElement.append(tile);
      const side = sideLinks.get(c.id).parentElement;
      side.parentElement.append(side);
    }
    const best = (group) => Math.min(...group.items.map((c) => rank.get(c.id) ?? Infinity));
    const groupOrder = found ? [...groups].sort((a, b) => best(a) - best(b)) : groups;
    for (const group of groupOrder) {
      const any = best(group) < Infinity;
      sideGroups.get(group.name).hidden = !any;
      tileGroups.get(group.name).hidden = !any;
      groupsBox.append(tileGroups.get(group.name));
      scroll.append(sideGroups.get(group.name));
    }
    groupsBox.append(galleryEmpty);
    scroll.append(sideEmpty);
    sideEmpty.hidden = matches.length > 0;
    galleryEmpty.hidden = matches.length > 0;
  }
  search.addEventListener('input', applySearch);
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && matches.length && search.value.trim()) {
      e.preventDefault();
      win.location.hash = matches[0].id;
    } else if (e.key === 'Escape' && search.value) {
      e.preventDefault();
      search.value = '';
      applySearch();
    }
  });

  // ---------- The search window ----------
  // Ctrl+F (Cmd+F on a Mac) opens a window with one search box and a list of results, the same as
  // the search in the list. Arrow keys move through the results, Enter opens one, Escape closes.
  // A second Ctrl+F while the window is open gives the browser's own Find, as usual.
  // The bar sits in the middle of the window, and the results open below it.
  const finder = el(doc, 'dialog', { class: 'modal finder', 'aria-label': 'Search components', closedby: 'any' });
  const finderField = el(doc, 'div', { class: 'finder__field' });
  const finderIcon = el(doc, 'span', { class: 'finder__icon' });
  finderIcon.innerHTML = svg(ICONS.search, 20);
  const finderInput = el(doc, 'input', {
    class: 'finder__input', type: 'text', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'finder-list',
    'aria-autocomplete': 'list', 'aria-label': 'Search by name, or describe the component', placeholder: 'Search',
    autocomplete: 'off', spellcheck: 'false',
  });
  finderField.append(finderIcon, finderInput);
  const finderHint = el(doc, 'p', { class: 'finder__hint', role: 'status' });
  const finderList = el(doc, 'ul', { class: 'finder__list', id: 'finder-list', role: 'listbox', 'aria-label': 'Components' });
  finder.append(finderField, finderHint, finderList);
  doc.body.append(finder);
  quietPasswordManagers(finder);

  let finderResults = [];
  let finderActive = -1;
  function setFinderActive(i) {
    finderActive = i;
    [...finderList.children].forEach((li, j) => li.setAttribute('aria-selected', String(j === i)));
    const li = finderList.children[i];
    if (li) { finderInput.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); }
    else finderInput.removeAttribute('aria-activedescendant');
  }
  function drawFinder() {
    const found = searchComponents(searchIndex, finderInput.value);
    finderResults = (found ?? []).slice(0, 8);
    finderList.replaceChildren(...finderResults.map((c, i) => {
      const li = el(doc, 'li', { class: 'finder__option', role: 'option', id: `finder-${c.id}`, 'aria-selected': 'false' });
      li.append(el(doc, 'span', { class: 'finder__name' }, c.name), el(doc, 'span', { class: 'finder__group' }, c.group), el(doc, 'span', { class: 'finder__summary' }, c.summary));
      li.addEventListener('click', () => openFromFinder(c));
      li.addEventListener('pointermove', () => { if (finderActive !== i) setFinderActive(i); });
      return li;
    }));
    finderInput.setAttribute('aria-expanded', String(finderResults.length > 0));
    // An empty box is a plain search bar. Only a search with no results shows a message.
    const none = found !== null && !finderResults.length;
    finderHint.textContent = none ? 'Nothing matches. Try other words, for example "box that pops up".' : '';
    finderHint.hidden = !none;
    finder.classList.toggle('finder--bar', found === null);
    setFinderActive(finderResults.length ? 0 : -1);
  }
  function openFromFinder(entry) {
    finder.close();
    win.location.hash = entry.id;
  }
  function openFinder() {
    hidePeek();
    finderInput.value = '';
    drawFinder();
    finder.showModal();
    finderInput.focus();
  }
  finderInput.addEventListener('input', drawFinder);
  finderInput.addEventListener('keydown', (e) => {
    const n = finderResults.length;
    if (e.key === 'ArrowDown' && n) { e.preventDefault(); setFinderActive((finderActive + 1) % n); }
    else if (e.key === 'ArrowUp' && n) { e.preventDefault(); setFinderActive((finderActive - 1 + n) % n); }
    else if (e.key === 'Enter' && finderActive >= 0) { e.preventDefault(); openFromFinder(finderResults[finderActive]); }
  });
  // A click on the dimmed page outside the window closes it, also in browsers without closedby.
  finder.addEventListener('click', (e) => { if (e.target === finder) finder.close(); });
  doc.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== 'f') return;
    if (finder.open || doc.querySelector('dialog[open]')) return; // the browser's own Find
    e.preventDefault();
    openFinder();
  });

  // A preview card next to the list, when the pointer is on a name. Only on screens with a mouse.
  const peek = el(doc, 'div', { class: 'peek', 'aria-hidden': 'true', hidden: true });
  const peekStage = makeStage(el(doc, 'div', { class: 'peek__stage', inert: true }));
  const peekSummary = el(doc, 'p', { class: 'peek__summary' });
  peek.append(peekSummary, peekStage.host);
  doc.body.append(peek);
  const canPeek = win.matchMedia?.('(hover: hover) and (pointer: fine) and (min-width: 900px)');
  let peekTimer;
  function hidePeek() {
    clearTimeout(peekTimer);
    peek.hidden = true;
  }
  function showPeek(link, entry) {
    paint(peekStage, entry, theme(), false);
    peekSummary.textContent = entry.summary;
    peek.hidden = false;
    const r = link.getBoundingClientRect();
    const h = peek.offsetHeight;
    const y = Math.min(Math.max(r.top + r.height / 2 - h / 2, 12), win.innerHeight - h - 12);
    peek.style.left = `${sidebar.getBoundingClientRect().right + 12}px`;
    peek.style.top = `${y}px`;
  }
  sidebar.addEventListener('pointerover', (e) => {
    const link = e.target.closest?.('a[data-id]');
    if (!link || !canPeek?.matches) return;
    const entry = byId.get(link.dataset.id);
    clearTimeout(peekTimer);
    if (!entry || entry.id === current) { hidePeek(); return; }
    peekTimer = setTimeout(() => showPeek(link, entry), peek.hidden ? 150 : 0);
  });
  sidebar.addEventListener('pointerout', (e) => {
    const link = e.target.closest?.('a[data-id]');
    if (link && !link.contains(e.relatedTarget)) hidePeek();
  });
  sidebar.addEventListener('click', hidePeek);
  scroll.addEventListener('scroll', hidePeek, { passive: true });
  win.addEventListener('scroll', hidePeek, { passive: true });

  // ---------- The dock: Previous, Next and the group menus ----------
  const dock = doc.querySelector('.dock');
  const dockButton = (label, icon) => {
    const b = el(doc, 'button', { class: 'dock__btn', type: 'button' });
    b.innerHTML = `<span class="dock__icon">${svg(icon, 22)}</span>`;
    b.append(el(doc, 'span', { class: 'dock__label' }, label));
    return b;
  };
  const prevButton = dockButton('Previous', ICONS.prev);
  const nextButton = dockButton('Next', ICONS.next);
  let prevEntry = null;
  let nextEntry = null;
  prevButton.addEventListener('click', () => { if (prevEntry) win.location.hash = prevEntry.id; });
  nextButton.addEventListener('click', () => { if (nextEntry) win.location.hash = nextEntry.id; });

  const groupButtons = new Map();
  const menuLinks = new Map();
  const menus = groups.map((group) => {
    const button = dockButton(group.name, ICONS[group.name] ?? ICONS.other);
    button.classList.add('dock__btn--group');
    const menu = el(doc, 'div', { class: 'dock-menu', id: `menu-${slug(group.name)}`, popover: 'auto' });
    button.setAttribute('popovertarget', menu.id);
    // No title in the menu: the button under it already says the group.
    const list = el(doc, 'ul', { class: 'dock-menu__list', 'aria-label': group.name });
    for (const entry of group.items) {
      const li = el(doc, 'li');
      const a = el(doc, 'a', { class: 'dock-menu__item', href: `#${entry.id}` }, entry.name);
      menuLinks.set(entry.id, a);
      li.append(a);
      list.append(li);
    }
    menu.append(list);
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.hidePopover?.(); });
    // Open the menu above its button. The menu has a fixed width, so it can be placed before it shows.
    menu.addEventListener('beforetoggle', (e) => {
      if (e.newState !== 'open') return;
      const r = button.getBoundingClientRect();
      const width = 240;
      const x = Math.min(Math.max(r.left + r.width / 2 - width / 2, 8), win.innerWidth - width - 8);
      menu.style.left = `${x}px`;
      menu.style.bottom = `${win.innerHeight - dock.getBoundingClientRect().top + 8}px`;
    });
    menu.addEventListener('toggle', (e) => button.setAttribute('aria-expanded', String(e.newState === 'open')));
    doc.body.append(menu);
    groupButtons.set(group.name, button);
    return button;
  });
  // The Theme button: the first button, in terracotta, like the Record button in Echoform.
  const themeButton = el(doc, 'button', { class: 'dock__btn dock__btn--primary', type: 'button', 'aria-haspopup': 'dialog' });
  themeButton.innerHTML = `<span class="dock__icon">${svg(ICONS.palette, 22)}</span>`;
  themeButton.append(el(doc, 'span', { class: 'dock__label' }, 'Theme'));
  themeButton.addEventListener('click', () => openTheme());
  if (dock) dock.prepend(themeButton, prevButton, nextButton, ...menus, el(doc, 'span', { class: 'dock__sep', 'aria-hidden': 'true' }));

  function updateDock() {
    const i = COMPONENTS.findIndex((c) => c.id === current);
    prevEntry = i > 0 ? COMPONENTS[i - 1] : null;
    nextEntry = i < 0 ? COMPONENTS[0] : COMPONENTS[i + 1] ?? null;
    for (const [button, entry, word] of [[prevButton, prevEntry, 'Previous'], [nextButton, nextEntry, 'Next']]) {
      button.disabled = !entry;
      button.setAttribute('aria-label', entry ? `${word}: ${entry.name}` : word);
    }
    const group = byId.get(current)?.group;
    for (const [name, button] of groupButtons) button.classList.toggle('dock__btn--current', name === group);
    for (const [id, a] of menuLinks) {
      if (id === current) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
  }

  // ---------- The workspace ----------
  const work = root.querySelector('[data-work]');
  let current = null; // the id of the component in the workspace
  let view = null; // the parts of the main area that change

  function markCurrent(id) {
    for (const [key, a] of sideLinks) {
      if (key === id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    const still = win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    sideLinks.get(id)?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: still ? 'auto' : 'smooth' });
  }

  function heading(kicker, title, summary) {
    const head = el(doc, 'header', { class: 'work__head' });
    if (kicker) head.append(el(doc, 'p', { class: 'kicker' }, kicker));
    head.append(el(doc, 'h1', { class: 'work__title', id: 'work-title', tabindex: '-1' }, title));
    if (summary) head.append(el(doc, 'p', { class: 'work__summary' }, summary));
    return head;
  }

  // A click outside the "Often confused with" note closes it. wordRows() sets closeNote.
  let closeNote = null;
  doc.addEventListener('click', (e) => closeNote?.(e.target));

  // "Also called" and "Often confused with": each is a label and a row of tags.
  function wordRows(entry) {
    const box = el(doc, 'div', { class: 'words' });
    const row = (label) => {
      const r = el(doc, 'div', { class: 'words__row' });
      r.append(el(doc, 'span', { class: 'words__label' }, label));
      const list = el(doc, 'ul', { class: 'tags' });
      r.append(list);
      box.append(r);
      return list;
    };
    if (entry.aliases?.length) {
      const list = row('Also called');
      for (const a of entry.aliases) list.append(el(doc, 'li', { class: 'tag' }, a));
    }
    if (entry.lookalikes?.length) {
      const list = row('Often confused with');
      const note = el(doc, 'p', { class: 'words__note', id: 'lookalike-note', hidden: true });
      const buttons = entry.lookalikes.map((l) => {
        const li = el(doc, 'li');
        const b = el(doc, 'button', { class: 'tag tag--button', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'lookalike-note' }, l.name);
        b.addEventListener('click', () => {
          const open = b.getAttribute('aria-expanded') !== 'true';
          for (const other of buttons) other.setAttribute('aria-expanded', 'false');
          b.setAttribute('aria-expanded', String(open));
          // The note, and a link to the other component when the library has it.
          note.replaceChildren(el(doc, 'span', {}, l.note));
          const target = byName.get(l.name.toLowerCase());
          if (target) {
            // An arrow only, on the right of the note. Its name says where it goes.
            const go = el(doc, 'a', { class: 'words__go', href: `#${target.id}`, 'aria-label': `Open ${target.name}`, title: `Open ${target.name}` });
            go.innerHTML = svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', 18);
            note.append(go);
          }
          note.hidden = !open;
          if (open) placeNote(b);
        });
        li.append(b);
        list.append(li);
        return b;
      });
      box.append(note);
      // Line the note up with the left edge of the pill that opened it. Where the row has little
      // room to the right, the note wraps onto more lines. Only below 240px does it move left.
      function placeNote(button) {
        const rowWidth = box.getBoundingClientRect().width;
        const pill = button.getBoundingClientRect().left - box.getBoundingClientRect().left;
        const left = Math.max(0, Math.min(pill, rowWidth - 240));
        note.style.left = `${left}px`;
        note.style.maxWidth = `${Math.min(576, rowWidth - left)}px`;
      }
      // Close the note with Escape, or with a click anywhere else.
      const close = () => {
        note.hidden = true;
        for (const b of buttons) b.setAttribute('aria-expanded', 'false');
      };
      box.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !note.hidden) { e.preventDefault(); close(); }
      });
      // One listener for the page: each new component replaces the last close function.
      closeNote = (target) => { if (!note.hidden && !box.contains(target)) close(); };
    }
    return box;
  }

  // Copy prompt and Copy code are equal choices, so they look the same. The filled style is kept for
  // the one main action of a screen, such as Apply in the Theme window.
  function copyButtons(promptText, codeText, codeLabel = 'Copy code') {
    const actions = el(doc, 'div', { class: 'work__actions' });
    const a = el(doc, 'button', { class: 'btn btn--secondary', type: 'button' }, 'Copy prompt');
    const b = el(doc, 'button', { class: 'btn btn--secondary', type: 'button' }, codeLabel);
    wireCopy(a, promptText);
    wireCopy(b, codeText);
    actions.append(a, b);
    return actions;
  }

  // The Customise column: the controls in sections, each section in a grid with two columns.
  function settingsPanel(controlList, prefix, onChange, onReset) {
    const panel = el(doc, 'div', { class: 'settings' });
    const head = el(doc, 'div', { class: 'settings__head' });
    const tools = el(doc, 'div', { class: 'settings__tools' });
    const findBtn = el(doc, 'button', { class: 'icon-btn', type: 'button', 'aria-label': 'Search the options', title: 'Search the options', 'aria-expanded': 'false', 'aria-controls': `${prefix}-find` });
    findBtn.innerHTML = svg(ICONS.search, 18);
    const reset = el(doc, 'button', { class: 'icon-btn', type: 'button', 'aria-label': 'Reset all options', title: 'Reset all options' });
    reset.innerHTML = svg(ICONS.reset, 18);
    reset.addEventListener('click', onReset);
    tools.append(findBtn, reset);
    head.append(el(doc, 'h2', { class: 'settings__heading' }, 'Customise'), tools);
    // The search row is part of the head, so it stays at the top while the options scroll.

    // Search the options: show only the options whose name or section has every word.
    const findRow = el(doc, 'div', { class: 'settings__find', id: `${prefix}-find`, hidden: true });
    const find = el(doc, 'input', { class: 'settings__find-input', type: 'search', placeholder: 'Search the options', 'aria-label': 'Search the options', autocomplete: 'off', spellcheck: 'false' });
    quietPasswordManagers(find);
    findRow.append(find);
    const none = el(doc, 'p', { class: 'settings__none', hidden: true }, 'No options match.');
    head.append(findRow);
    // Only the options scroll. The head, with the search, stays in place above them.
    const body = el(doc, 'div', { class: 'settings__body' });
    panel.append(head, body);
    const { controls, sections } = buildSections(body, controlList, prefix, onChange);
    body.append(none);
    const labels = new Map(controlList.map((c) => [c.key, `${c.label} ${sectionOf(c)}`.toLowerCase()]));
    function applyFind() {
      const words = find.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let shown = 0;
      for (const [key, c] of controls) {
        const out = words.length > 0 && !words.every((w) => labels.get(key).includes(w));
        c.element.classList.toggle('is-filtered', out);
        if (!out && !c.element.hidden) shown++;
      }
      for (const { section, grid } of sections) {
        section.classList.toggle('is-filtered', ![...grid.children].some((c) => !c.hidden && !c.classList.contains('is-filtered')));
      }
      none.hidden = words.length === 0 || shown > 0;
    }
    function openFind(open) {
      findRow.hidden = !open;
      findBtn.setAttribute('aria-expanded', String(open));
      if (open) find.focus();
      else { find.value = ''; applyFind(); }
    }
    findBtn.addEventListener('click', () => openFind(findRow.hidden));
    find.addEventListener('input', applyFind);
    find.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); openFind(false); findBtn.focus(); }
    });
    return { panel, controls, sections, applyFind };
  }

  // The controls in sections. A section has a title only when there is more than one section.
  function buildSections(parent, controlList, prefix, onChange) {
    const names = [...new Set(controlList.map(sectionOf))].sort((a, b) => SECTIONS.indexOf(a) - SECTIONS.indexOf(b));
    const controls = new Map();
    const sections = [];
    for (const name of names) {
      const section = el(doc, 'section', { class: 'settings__section' });
      if (names.length > 1) section.append(el(doc, 'h3', { class: 'settings__title' }, name));
      const grid = el(doc, 'div', { class: 'settings__grid' });
      for (const control of controlList.filter((c) => sectionOf(c) === name)) {
        const c = buildControl(doc, control, prefix, onChange);
        controls.set(control.key, c);
        grid.append(c.element);
      }
      section.append(grid);
      parent.append(section);
      sections.push({ section, grid });
    }
    return { controls, sections };
  }

  function showComponent(entry) {
    const head = heading(entry.group, entry.name, entry.summary);
    head.append(wordRows(entry));

    // One box with three tabs: the live preview, the prompt and the code. The prompt and the code
    // scroll inside the box.
    const viewer = el(doc, 'div', { class: 'viewer' });
    const bar = el(doc, 'div', { class: 'viewer__bar' });
    const tabList = el(doc, 'div', { class: 'viewer__tabs', role: 'tablist', 'aria-label': `${entry.name}: preview, prompt and code` });
    const previewHost = el(doc, 'div', { class: 'work__preview viewer__panel', role: 'tabpanel' });
    const preview = makeStage(previewHost);
    // Each panel takes its name from its tab (aria-labelledby below).
    const prompt = el(doc, 'pre', { class: 'output viewer__panel', role: 'tabpanel', tabindex: '0', hidden: true });
    const code = el(doc, 'pre', { class: 'output viewer__panel', role: 'tabpanel', tabindex: '0', hidden: true });
    const panes = [['preview', 'Preview', previewHost], ['prompt', 'Prompt', prompt], ['code', 'Code', code]];
    const tabs = panes.map(([key, label, panel], i) => {
      const id = `tab-${key}`;
      panel.id = `panel-${key}`;
      panel.setAttribute('aria-labelledby', id);
      const tab = el(doc, 'button', { class: 'viewer__tab', type: 'button', role: 'tab', id, 'aria-controls': panel.id, 'aria-selected': String(i === 0), tabindex: i === 0 ? '0' : '-1' }, label);
      tab.addEventListener('click', () => select(i));
      tabList.append(tab);
      return tab;
    });
    function select(i, focus = false) {
      tabs.forEach((tab, j) => {
        tab.setAttribute('aria-selected', String(i === j));
        tab.tabIndex = i === j ? 0 : -1;
        panes[j][2].hidden = i !== j;
      });
      // Preview shows both copy buttons. The Prompt tab shows only Copy prompt, and the Code tab
      // shows only Copy code.
      const key = panes[i][0];
      copyPrompt.hidden = key === 'code';
      copyCode.hidden = key === 'prompt';
      if (focus) tabs[i].focus();
    }
    // The arrow keys move between the tabs.
    tabList.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(doc.activeElement);
      if (i < 0) return;
      const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select((next + tabs.length) % tabs.length, true);
    });
    // Copy prompt and Copy code sit in the bar of the box, on the same line as the tabs.
    const actions = copyButtons(() => prompt.textContent, () => code.textContent);
    // Copy link gives the address of this component with its settings and theme. It shows on every tab.
    const copyLink = el(doc, 'button', { class: 'btn btn--secondary', type: 'button' }, 'Copy link');
    wireCopy(copyLink, () => win.location.href);
    actions.append(copyLink);
    actions.classList.add('viewer__actions');
    for (const b of actions.children) b.classList.add('btn--sm');
    const [copyPrompt, copyCode] = actions.children;
    bar.append(tabList, actions);
    viewer.append(bar, previewHost, prompt, code);


    const warningBox = el(doc, 'div', { class: 'notice', hidden: true });
    const warnings = el(doc, 'ul', { class: 'notice__list' });
    warningBox.append(el(doc, 'p', { class: 'notice__title' }, 'Hard to read'), warnings);

    const stageCol = el(doc, 'div', { class: 'work__stage' });
    stageCol.append(viewer, warningBox);

    const { panel, controls, sections, applyFind } = settingsPanel(
      entry.controls,
      entry.id,
      (key, value) => { state.components[entry.id][key] = value; drawCurrent(); },
      () => { state.components[entry.id] = {}; drawCurrent(); },
    );

    const body = el(doc, 'div', { class: 'work__body' });
    body.append(stageCol, panel);
    work.replaceChildren(head, body);
    view = { entry, preview, controls, sections, warnings, warningBox, prompt, code, applyFind };
  }

  // ---------- The theme window ----------
  // A window over the page, the same as the order window in Echoform. The visitor chooses a colour
  // set and changes the colours and corners. The samples in the window show the choice at
  // once, but the page changes only when the visitor presses Apply.
  let draft = structuredClone(DEFAULT_CHOICE);
  const themeBox = el(doc, 'dialog', { class: 'modal theme-modal', 'aria-labelledby': 'theme-title', closedby: 'any' });
  const themeClose = el(doc, 'button', { class: 'modal__close', type: 'button', 'aria-label': 'Close' });
  themeClose.innerHTML = svg(ICONS.close, 18);
  themeClose.addEventListener('click', () => themeBox.close());
  const themeSamples = el(doc, 'div', { class: 'theme-modal__samples' });
  const themeStages = THEME_SAMPLES.map((id) => {
    const host = el(doc, 'div', { class: 'theme-modal__sample', inert: true });
    themeSamples.append(host);
    return { entry: byId.get(id), stage: makeStage(host) };
  });
  const presetControl = buildControl(doc, {
    key: 'preset', type: 'choice', label: 'Colours',
    options: Object.entries(PRESETS).map(([value, p]) => ({ value, label: p.label })),
  }, 'theme', (key, value) => {
    // A new colour set replaces the colour changes, and keeps the corners.
    const keep = Object.fromEntries(Object.entries(draft.changes).filter(([k]) => k === 'radius'));
    draft = { preset: value, changes: keep };
    drawTheme();
  });
  presetControl.element.classList.add('theme-modal__presets');
  const themeSettings = el(doc, 'div', { class: 'theme-modal__settings' });
  const { controls: themeControls } = buildSections(themeSettings, THEME_CONTROLS, 'theme', (key, value) => { draft.changes[key] = value; drawTheme(); });
  const draftTheme = () => buildTheme(draft, pageMode(doc));

  const themeActions = el(doc, 'div', { class: 'work__actions modal__actions' });
  const apply = el(doc, 'button', { class: 'btn btn--primary', type: 'button' }, 'Apply');
  apply.addEventListener('click', () => {
    state.applied = structuredClone(draft);
    themeBox.close();
    refreshAll();
    announce(`The ${PRESETS[draft.preset].label} theme is applied to every component.`);
  });
  const copies = copyButtons(() => themePrompt(draftTheme()), () => themeCss(draftTheme()));
  const themeReset = el(doc, 'button', { class: 'btn btn--text', type: 'button', 'aria-label': 'Reset: show the colours of this site' }, 'Reset');
  themeReset.addEventListener('click', () => {
    state.applied = null;
    draft = structuredClone(DEFAULT_CHOICE);
    themeBox.close();
    refreshAll();
    announce('The examples use the colours of this site again.');
  });
  themeActions.append(apply, ...copies.children, themeReset);
  themeBox.append(
    // The page outside an open dialog is inert, so the dialog has its own place for messages.
    el(doc, 'p', { class: 'visually-hidden', 'aria-live': 'polite', 'data-announce': '' }),
    themeClose,
    el(doc, 'h2', { class: 'modal__title', id: 'theme-title' }, 'Theme'),
    el(doc, 'p', { class: 'modal__lead' }, 'Choose the colours and corners for every component. The copied code and prompts use this theme. Press Apply to show it on the page.'),
    themeSamples,
    presetControl.element,
    themeSettings,
    themeActions,
  );
  // A click on the dimmed page outside the window closes it, also in browsers without closedby.
  themeBox.addEventListener('click', (e) => { if (e.target === themeBox) themeBox.close(); });
  doc.body.append(themeBox);
  quietPasswordManagers(themeBox);

  function drawTheme() {
    if (!themeBox.open) return;
    const t = draftTheme();
    for (const { entry, stage } of themeStages) paint(stage, entry, t, false);
    presetControl.setValue(draft.preset);
    for (const control of THEME_CONTROLS) themeControls.get(control.key).setValue(t[control.key]);
  }
  function openTheme() {
    hidePeek();
    // Start from the applied theme. Without one, start from the default colour set.
    draft = structuredClone(state.applied ?? DEFAULT_CHOICE);
    if (!themeBox.open) themeBox.showModal();
    drawTheme();
  }

  function drawCurrent() {
    if (!view) return;
    const t = theme();
    const { entry } = view;
    const { s } = paint(view.preview, entry, t, true);
    // The code, the prompt and the checks use the theme of the copied code.
    const ct = codeTheme();
    const sc = resolveSettings(entry, state.components[entry.id], ct);
    const rendered = entry.render(sc, ct);
    for (const control of entry.controls) {
      const c = view.controls.get(control.key);
      c.setValue(s[control.key]);
      c.element.hidden = !isShown(control, s);
    }
    for (const { section, grid } of view.sections) section.hidden = ![...grid.children].some((c) => !c.hidden);
    view.applyFind();
    const warnings = (entry.checks?.(sc, ct) ?? []).filter(Boolean);
    view.warnings.replaceChildren(...warnings.map((w) => el(doc, 'li', {}, w)));
    view.warningBox.hidden = warnings.length === 0;
    view.code.textContent = codeFor(entry, rendered, sourceOf(entry));
    // The prompt, with the words that the Customise options set in <mark>. Copy prompt takes the
    // text only (textContent), so the copied prompt has no marks.
    view.prompt.replaceChildren(...promptParts(entry, state.components[entry.id], ct).map((part) => {
      if (!part.labels.length) return part.text;
      const label = `Set by ${part.labels.join(', ')}`;
      return el(doc, 'mark', { class: 'prompt-mark', title: label }, part.text);
    }));
    // The address holds the changes and the theme, so the visitor can copy it or share it.
    // replaceState does not add a step to the history, so Back still goes to the last component.
    // The mark { whatsit: true } says that this page wrote the address. See route().
    const hash = makeHash(entry, state.components[entry.id], s, state.applied, THEME_CONTROLS);
    if (win.location.hash !== hash || !win.history.state?.whatsit) win.history.replaceState({ whatsit: true }, '', win.location.pathname + win.location.search + hash);
  }

  // ---------- Views ----------
  function openWorkspace(id) {
    if (id === current) return;
    const fromGallery = current === null;
    // Previous and Next keep the focus, so a keyboard user can press them again.
    const stepper = [prevButton, nextButton].find((b) => b === doc.activeElement);
    current = id;
    view?.preview.controller?.abort();
    hidePeek();
    showComponent(byId.get(id));
    browse.hidden = true;
    work.hidden = false;
    doc.body.classList.add('workspace-open');
    doc.title = `${byId.get(id).name} · ${baseTitle}`;
    markCurrent(id);
    updateDock();
    drawCurrent();
    win.scrollTo(0, 0);
    // From the gallery, move the focus to the new heading. In the list, keep it on the link.
    if (stepper) {
      // At the first or the last component, the pressed button is off. Move to the other one.
      if (stepper.disabled) (stepper === prevButton ? nextButton : prevButton).focus();
    } else if (fromGallery || !sidebar.contains(doc.activeElement)) work.querySelector('#work-title').focus({ preventScroll: true });
  }

  function openGallery() {
    const last = current;
    view?.preview.controller?.abort();
    current = null;
    view = null;
    work.replaceChildren();
    work.hidden = true;
    browse.hidden = false;
    doc.body.classList.remove('workspace-open');
    doc.title = baseTitle;
    markCurrent('');
    updateDock();
    drawTiles();
    if (last && tiles.has(last) && !tiles.get(last).li.hidden) {
      const { link, li } = tiles.get(last);
      link.focus({ preventScroll: true });
      li.scrollIntoView({ block: 'center' });
    } else {
      win.scrollTo(0, 0);
    }
  }

  let firstRoute = true;
  function route() {
    const { id, params } = parseHash(win.location.hash);
    // An old link to "#theme" opens the theme window over the gallery.
    if (id === 'theme') { win.history.replaceState(null, '', win.location.pathname + win.location.search); openTheme(); return; }
    if (!byId.has(id)) { if (current !== null) openGallery(); return; }
    // A share link: its settings and theme replace the ones on the page. This happens when the page
    // opens, and when the visitor pastes a new link. It does not happen on Back or Forward to an
    // address that this page wrote: that address can hold an older theme, and the visitor's
    // current settings stay. A link with no settings, for example from the list, also keeps them.
    const fromLink = firstRoute || !win.history.state?.whatsit;
    firstRoute = false;
    if (fromLink && params.toString() !== '') {
      state.components[id] = readChanges(byId.get(id).controls, params);
      state.applied = readTheme(params, PRESETS, THEME_CONTROLS);
    }
    if (id === current) drawCurrent();
    else openWorkspace(id);
  }
  win.addEventListener('hashchange', route);

  // Escape in the workspace goes back to the gallery. It does not when it closes a menu, clears
  // the search or closes a list in the preview.
  const menuOpen = () => { try { return Boolean(doc.querySelector(':popover-open')); } catch { return false; } };
  doc.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || current === null || e.defaultPrevented || menuOpen() || doc.querySelector('dialog[open]')) return;
    if (e.composedPath().some((n) => n instanceof Element && n.classList.contains('work__preview'))) return;
    win.location.hash = '';
  });

  function refreshAll() {
    if (current === null) drawTiles();
    else drawCurrent();
    drawTheme();
  }

  // The examples follow the day and night setting of the page until the visitor changes the theme.
  new MutationObserver(refreshAll).observe(doc.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  drawTiles();
  markCurrent('');
  updateDock();
  route();
}

// A copy button: put the text on the clipboard, and say "Copied" for 2 seconds.
function wireCopy(button, getText) {
  const label = button.textContent;
  let timer;
  button.addEventListener('click', async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(getText());
    } catch {
      ok = false;
    }
    button.textContent = ok ? 'Copied' : 'Copy failed';
    announce(ok ? `${label}: copied to the clipboard.` : 'The browser blocked the clipboard. Open the Prompt or Code tab and copy the text.');
    clearTimeout(timer);
    timer = setTimeout(() => { button.textContent = label; }, 2000);
  });
}

function announce(message) {
  // While a dialog is open, the page behind it is inert, so use the message place in the dialog.
  const region = document.querySelector('dialog[open] [data-announce]') ?? document.querySelector('main [data-announce], [data-announce]');
  if (!region) return;
  region.textContent = '';
  setTimeout(() => { region.textContent = message; }, 50);
}
