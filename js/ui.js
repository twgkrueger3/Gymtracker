// Render-Kern: Navigation (Tabs, Stapel, Sheets), DOM-Abgleich, Bausteine im iOS-Stil
// (gleiches Gerüst wie in der Essenplan-Web-App)

// ---------- Handler ----------
const H = new Map();
let hid = 0;
/** Registriert eine Aktion für das nächste Rendern und liefert ihre ID. */
export function act(fn) { const id = 'h' + (++hid); H.set(id, fn); return id; }

// ---------- Navigation ----------
let pid = 0;
export const mkPage = (view, p = {}, s = {}) => ({ uid: 'p' + (++pid), view, p, s });

export const ui = {
  tab: 'home',
  roots: { home: mkPage('home'), history: mkPage('history'), plans: mkPage('plans'), exercises: mkPage('exercises') },
  stacks: { home: [], history: [], plans: [], exercises: [] },
  modals: [],
  sheet: null, // Aktionsblatt {title, actions:[{label, fn, destructive}]}
  toast: null,
  scrollTo: null // Übung, zu der nach dem nächsten Zeichnen gescrollt wird
};

export const VIEWS = {};
let renderFn = null;
export function setRender(fn) { renderFn = fn; }
export function render() { renderFn && renderFn(); }

export function push(view, p = {}, s = {}) {
  const pg = mkPage(view, p, s);
  if (ui.modals.length) ui.modals[ui.modals.length - 1].pages.push(pg);
  else ui.stacks[ui.tab].push(pg);
  render();
}
export function pop() {
  if (ui.modals.length) {
    const m = ui.modals[ui.modals.length - 1];
    if (m.pages.length > 1) m.pages.pop(); else ui.modals.pop();
  } else ui.stacks[ui.tab].pop();
  render();
}
export function openModal(view, p = {}, s = {}, opts = {}) {
  ui.modals.push({ uid: 'm' + (++pid), pages: [mkPage(view, p, s)], full: !!opts.full, onClose: opts.onClose });
  render();
}
export function closeModal() {
  const m = ui.modals.pop();
  if (m && m.onClose) m.onClose();
  render();
}
export function actionSheet(title, actions) { ui.sheet = { title, actions }; render(); }
export function toast(text) {
  ui.toast = text;
  render();
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { ui.toast = null; render(); }, 2200);
}

// ---------- DOM-Abgleich (hält Fokus, Scrollpositionen und Eingaben stabil) ----------
function sameNode(a, b) {
  if (a.nodeType !== b.nodeType) return false;
  if (a.nodeType !== 1) return true;
  return a.tagName === b.tagName && a.getAttribute('data-key') === b.getAttribute('data-key') && a.getAttribute('data-page') === b.getAttribute('data-page') && a.getAttribute('type') === b.getAttribute('type');
}
function syncAttrs(from, to) {
  for (const { name } of [...from.attributes]) if (!to.hasAttribute(name)) from.removeAttribute(name);
  for (const { name, value } of [...to.attributes]) if (from.getAttribute(name) !== value) from.setAttribute(name, value);
}
function morph(from, to) {
  if (from.hasAttribute('data-keep') && from.getAttribute('data-keep') === to.getAttribute('data-keep')) return; // z. B. 3D-Modell
  syncAttrs(from, to);
  const tag = from.tagName;
  if (tag === 'INPUT') {
    if (from.type === 'checkbox' || from.type === 'radio') from.checked = to.checked;
    else if (from.type !== 'file' && document.activeElement !== from && from.value !== to.getAttribute('value')) from.value = to.getAttribute('value') ?? '';
    return;
  }
  if (tag === 'TEXTAREA') {
    if (document.activeElement !== from && from.value !== to.value) from.value = to.value;
    return;
  }
  morphChildren(from, to);
  if (tag === 'SELECT') {
    const sel = [...to.options].findIndex(o => o.hasAttribute('selected'));
    if (sel >= 0 && from.selectedIndex !== sel) from.selectedIndex = sel;
  }
}
function morphChildren(from, to) {
  const a = [...from.childNodes], b = [...to.childNodes];
  for (let i = 0; i < b.length; i++) {
    const n = b[i], o = a[i];
    if (!o) { from.appendChild(n); continue; }
    if (sameNode(o, n)) {
      if (o.nodeType === 1) morph(o, n);
      else if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue;
    } else from.replaceChild(n, o);
  }
  for (let i = b.length; i < a.length; i++) from.removeChild(a[i]);
}

const scrollMemory = {};
/** Erst resetHandlers(), dann HTML erzeugen (vergibt neue Handler-IDs), dann paint(). */
export function paint(root, html) {
  const tpl = document.createElement('div');
  tpl.innerHTML = html;
  morphChildren(root, tpl);
  for (const el of root.querySelectorAll('[data-page]')) {
    if (!el._restored) { el._restored = true; el.scrollTop = scrollMemory[el.dataset.page] || 0; }
  }
}
export function resetHandlers() { H.clear(); hid = 0; }

export function installEvents(root) {
  root.addEventListener('click', e => {
    const el = e.target.closest('[data-a]');
    if (!el || el.hasAttribute('disabled') || el.classList.contains('disabled')) return;
    const fn = H.get(el.dataset.a);
    if (fn) { e.preventDefault(); fn(e, el); }
  });
  root.addEventListener('input', e => {
    const el = e.target.closest('[data-in]');
    if (el) H.get(el.dataset.in)?.(el.value, el);
  });
  root.addEventListener('change', e => {
    const el = e.target.closest('[data-ch]');
    if (!el) return;
    const fn = H.get(el.dataset.ch);
    if (!fn) return;
    if (el.type === 'checkbox') fn(el.checked, el);
    else if (el.type === 'file') fn(el.files, el);
    else fn(el.value, el);
  });
  root.addEventListener('scroll', e => {
    const el = e.target;
    if (el.dataset && el.dataset.page) scrollMemory[el.dataset.page] = el.scrollTop;
  }, true);
}

// ---------- Bausteine ----------
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const I = {
  dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  tune: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>',
  figure: '<circle cx="12" cy="4.5" r="2"/><path d="M4 9h16M12 9v6M12 15l-4 6M12 15l4 6M2 7v4M22 7v4"/>',
  stopwatch: '<circle cx="12" cy="14" r="8"/><path d="M12 10v4l2 2M10 2h4M12 2v4"/>',
  flag: '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  ellipsis: '<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  up: '<path d="m18 15-6-6-6 6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  history: '<path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/>',
  arrowup: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
  play: '<path d="M6 3l14 9-14 9z"/>',
  refresh: '<path d="M1 4v6h6M23 20v-6h-6"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4-4.64 4.36A9 9 0 0 1 3.51 15"/>',
  scale: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 9.5a6 6 0 0 1 8 0M12 9.5l1.2-2"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'
};
export function icon(name, cls = '') {
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[name] || ''}</svg>`;
}

/** Große Zahl mit kleiner Einheit: big('9,7 t') */
export function big(text, cls = '') {
  const m = /^(.*\d)\s(\D+)$/.exec(String(text));
  return `<span class="big-n num ${cls}">${m ? `${esc(m[1])}<small> ${esc(m[2])}</small>` : esc(text)}</span>`;
}
/** Kennzahlen nebeneinander: [[Wert, Beschriftung], …] */
export function stats(list) {
  return `<div class="stats">${list.map(([v, l]) => `<div>${big(v)}<span class="cap">${esc(l)}</span></div>`).join('')}</div>`;
}

export function section({ header = '', footer = '', body = '', cls = '' } = {}) {
  if (!body && !header) return '';
  return `<section class="sec ${cls}">${header ? `<h3 class="sec-h">${header}</h3>` : ''}<div class="card ${header ? 'ruled' : ''}">${body}</div>${footer ? `<div class="sec-f">${footer}</div>` : ''}</section>`;
}

export function row(inner, { a = null, cls = '', chevron = false, label = '' } = {}) {
  return `<div class="row ${a ? 'tap' : ''} ${cls}" ${a ? `data-a="${a}" role="button" tabindex="0"` : ''} ${label ? `aria-label="${esc(label)}"` : ''}>${inner}${chevron ? icon('chevron', 'chev') : ''}</div>`;
}

export function seg(options, current, onSelect) {
  return `<div class="seg" role="tablist">${options.map(o =>
    `<button class="${o.value === current ? 'on' : ''}" data-a="${act(() => onSelect(o.value))}" role="tab" aria-selected="${o.value === current}">${esc(o.label)}</button>`).join('')}</div>`;
}

export function switchRow(label, on, onToggle) {
  return row(`<div class="grow">${esc(label)}</div><span class="switch ${on ? 'on' : ''}"><i></i></span>`,
    { a: act(() => onToggle(!on)), label });
}

export function stepper(labelHtml, onMinus, onPlus, { minusDisabled = false, plusDisabled = false } = {}) {
  return `<div class="stepper-row"><div class="grow">${labelHtml}</div><div class="stepper"><button ${minusDisabled ? 'disabled' : ''} data-a="${act(onMinus)}" aria-label="weniger">${icon('minus')}</button><button ${plusDisabled ? 'disabled' : ''} data-a="${act(onPlus)}" aria-label="mehr">${icon('plus')}</button></div></div>`;
}

export function navBtn(content, a, { label = '', bold = false, disabled = false } = {}) {
  return `<button class="navbtn ${bold ? 'bold' : ''}" ${disabled ? 'disabled' : ''} data-a="${a}" ${label ? `aria-label="${esc(label)}"` : ''}>${content}</button>`;
}

export function empty(text, iconName = 'info') {
  return `<div class="empty">${icon(iconName)}<p>${esc(text)}</p></div>`;
}

// ---------- Dateien ----------
export async function shareFile(name, text, mime) {
  const file = new File([text], name, { type: mime });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
