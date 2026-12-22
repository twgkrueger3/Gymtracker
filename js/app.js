// App-Hülle: Tabs, Navigationsleisten, Sheets, Aktionsblätter, Takt, Offline
import { store, workoutTitle } from './store.js';
import { ui, VIEWS, act, render, pop, closeModal, setRender, paint, resetHandlers, installEvents, esc, icon, navBtn, toast } from './ui.js';
import { takeTick, beep, unlockAudio, requestWakeLock, releaseWakeLock } from './device.js';
import { mountModel } from './muscles.js';
import './views-workout.js';
import './views-main.js';

store.load();
const root = document.getElementById('app');

const TABS = [
  { id: 'home', label: 'Training', icon: 'dumbbell' },
  { id: 'history', label: 'Verlauf', icon: 'calendar' },
  { id: 'plans', label: 'Pläne', icon: 'list' },
  { id: 'exercises', label: 'Übungen', icon: 'figure' }
];

function navBar(v, backLabel, isRoot) {
  if (isRoot) return `<header class="nav root"><h1>${esc(v.title || '')}</h1><div class="nav-r">${v.right || ''}</div></header>`;
  const left = backLabel ? navBtn(icon('back'), act(pop), { label: 'Zurück' }) : (v.left || '');
  return `<header class="nav"><div class="nav-l">${left}</div><div class="nav-t">${v.titleHtml || esc(v.title || '')}</div><div class="nav-r">${v.right || ''}</div></header>`;
}

function pageHTML(pg, backLabel, isRoot = false) {
  const v = VIEWS[pg.view](pg);
  return `<div class="page" ${v.style ? `style="${v.style}"` : ''}>${navBar(v, backLabel, isRoot)}${v.top ? `<div class="topbar">${v.top}</div>` : ''}<main class="scroll" data-page="${pg.uid}">${v.body || ''}<div class="endpad"></div></main>${v.bottom ? `<div class="bottombar">${v.bottom}</div>` : ''}</div>`;
}

function buildApp() {
  const stack = ui.stacks[ui.tab];
  const pg = stack.length ? stack[stack.length - 1] : ui.roots[ui.tab];
  let html = `<div class="screen" data-key="tab-${ui.tab}">${pageHTML(pg, stack.length ? 'Zurück' : null, !stack.length)}</div>`;
  html += `<nav class="tabbar">${TABS.map(t => `<button class="${t.id === ui.tab ? 'on' : ''}" data-a="${act(() => {
    if (ui.tab === t.id) ui.stacks[t.id] = []; else ui.tab = t.id;
    render();
  })}">${icon(t.icon)}<span>${t.label}</span><i></i></button>`).join('')}</nav>`;
  return html + overlays();
}

function overlays() {
  let html = '';
  ui.modals.forEach((m, i) => {
    const top = m.pages[m.pages.length - 1];
    const isTop = i === ui.modals.length - 1;
    html += `<div class="modal ${m.full ? 'full' : ''}" data-key="${m.uid}"><div class="backdrop" ${isTop && !m.full ? `data-a="${act(closeModal)}"` : ''}></div><div class="sheet">${pageHTML(top, m.pages.length > 1 ? 'Zurück' : null)}</div></div>`;
  });
  if (ui.sheet) {
    const close = act(() => { ui.sheet = null; render(); });
    html += `<div class="asheet-layer" data-key="asheet"><div class="backdrop" data-a="${close}"></div><div class="asheet">
      <div class="asheet-group">${ui.sheet.title ? `<div class="asheet-title">${esc(ui.sheet.title)}</div>` : ''}${ui.sheet.actions.map(a =>
        `<button class="${a.destructive ? 'destr' : ''}" data-a="${act(() => { ui.sheet = null; a.fn(); render(); })}">${esc(a.label)}</button>`).join('')}</div>
      <div class="asheet-group"><button class="bold" data-a="${close}">Abbrechen</button></div></div></div>`;
  }
  if (ui.toast) html += `<div class="toast" data-key="toast">${esc(ui.toast)}</div>`;
  return html;
}

// ---------- Zeichnen ----------
let tickTimer = null;
setRender(() => {
  resetHandlers();
  takeTick();
  const html = buildApp();
  paint(root, html);
  mountModel();
  // nach dem Abhaken zur nächsten Übung scrollen
  if (ui.scrollTo) {
    const id = ui.scrollTo;
    ui.scrollTo = null;
    setTimeout(() => {
      const el = root.querySelector(`[data-entry="${id}"]`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }
  clearTimeout(tickTimer);
  const t = takeTick();
  if (t && document.visibilityState === 'visible') tickTimer = setTimeout(render, t);
});
installEvents(root);
store.onChange(render);

// Nach 6 Stunden wird ein laufendes Training automatisch beendet
function checkAutoFinish() {
  const r = store.autoFinish();
  if (!r) return;
  ui.modals = ui.modals.filter(m => !['workout', 'hang'].includes(m.pages[0].view));
  releaseWakeLock();
  toast(r.discarded
    ? 'Training nach 6 Stunden ohne erledigten Satz verworfen'
    : `${workoutTitle(r.workout)} nach 6 Stunden automatisch beendet`);
}
checkAutoFinish();
setInterval(checkAutoFinish, 30000);

// Pausenende: Ton (wenn die App offen ist)
setInterval(() => {
  const r = store.state.rest;
  if (r && !r.alerted && Date.now() >= r.endDate) {
    r.alerted = true;
    store.persist();
    if (store.settings.sound && document.visibilityState === 'visible') beep();
  }
}, 300);

// iOS gibt Audio nur nach einer Berührung frei
root.addEventListener('pointerdown', () => { if (store.activeWorkout) unlockAudio(); }, { passive: true });

// Enter in Textfeldern schließt die Tastatur
root.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'file' && e.target.type !== 'search') e.target.blur();
});
// Beim Antippen eines Zahlenfelds alles markieren, damit man direkt tippen kann
root.addEventListener('focusin', e => {
  const el = e.target;
  if (el.tagName === 'INPUT' && (el.inputMode === 'decimal' || el.inputMode === 'numeric')) setTimeout(() => { try { el.select(); } catch { /* egal */ } }, 0);
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    checkAutoFinish();
    if (ui.modals.some(m => m.pages[0].view === 'workout')) requestWakeLock();
    render();
  }
});

render();

// Speicher dauerhaft anfordern (Safari löscht sonst ggf. Daten nach längerer Nichtnutzung)
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

// Offline-Betrieb
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
