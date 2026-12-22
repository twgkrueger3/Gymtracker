// Trainierte Muskeln: Belastung berechnen, Liste und 3D-Modell anzeigen
import { store, fmtNum } from './store.js';
import { act, render, esc, seg } from './ui.js';
import { selectRow } from './views-workout.js';
import { MUSCLES, createMuscleModel } from './muskelmodell.js';
import { EXERCISES, GROUP_MUSCLES, MERGE } from './muscle-data.js';

const byId = new Map(MUSCLES.map(m => [m.id, m]));
const BACK = new Set(['deltoideus-hinten', 'triceps-lang', 'triceps-seitlich', 'triceps-mitte', 'trapezius', 'levator-scapulae', 'latissimus-dorsi',
  'infraspinatus', 'supraspinatus', 'teres-minor', 'teres-major', 'rhomboideus-major', 'erector-spinae', 'gluteus-maximus', 'gluteus-medius',
  'biceps-femoris', 'semitendinosus', 'semimembranosus', 'gastrocnemius-innen', 'gastrocnemius-aussen', 'soleus', 'adductor-magnus']);

// ---------- Belastung ----------
const entryFor = ex => EXERCISES[ex.name] || EXERCISES[ex.muscleKey] || null;

/** Beim Umbenennen bleibt die Zuordnung der ursprünglichen Übung erhalten. */
export function renameExercise(ex, name) {
  if (EXERCISES[ex.name]) ex.muscleKey = ex.name;
  ex.name = name;
}

/** {weights: Map id → 1 | 0.5, coarse (nur nach Muskelgruppe)} */
function musclesOf(ex) {
  let def = entryFor(ex);
  const coarse = !def;
  if (!def) def = GROUP_MUSCLES[ex.muscleGroup];
  if (def?.variants) def = def.variants.find(v => v.id === ex.muscleVariant) || def.variants[0];
  const weights = new Map();
  for (const id of def?.main || []) weights.set(id, 1);
  for (const id of def?.help || []) if (!weights.has(id)) weights.set(id, .5);
  return { weights, coarse };
}

export const exerciseLoads = ex => ({ kind: 'exercise', ...musclesOf(ex) });

function sumLoads(items) {
  const out = { kind: 'sets', weights: new Map(), coarse: [] };
  for (const { ex, sets } of items) {
    if (!ex || !sets) continue;
    const r = musclesOf(ex);
    if (r.coarse && r.weights.size && !out.coarse.includes(ex)) out.coarse.push(ex);
    for (const [id, k] of r.weights) out.weights.set(id, (out.weights.get(id) || 0) + k * sets);
  }
  return out;
}
export const planLoads = plan => sumLoads(plan.items.map(i => ({ ex: store.exercise(i.exerciseId), sets: i.sets })));
/** Zählt nur erledigte Sätze. Links und rechts zusammen sind ein Satz. */
export const workoutLoads = w => sumLoads(w.entries.map(e => {
  const done = e.sets.filter(s => s.isDone);
  const l = done.filter(s => s.side === 'L').length, r = done.filter(s => s.side === 'R').length;
  return { ex: store.exercise(e.exerciseId), sets: done.length - l - r + (l + r) / 2 };
}));

// ---------- Stufen und Farben ----------
const darkMode = matchMedia('(prefers-color-scheme: dark)');
const COLORS = { light: ['#C23E08', '#E98B5D', '#F0BFA2'], dark: ['#FF6A2B', '#A8603F', '#7A5D50'] };
const colors = () => COLORS[darkMode.matches ? 'dark' : 'light'];

/** Stufe 0 (stark) bis 2 (wenig) und die Beschriftung dazu */
function levels(loads) {
  if (loads.kind === 'exercise') return { of: v => v >= 1 ? 0 : 1, legend: ['Hauptmuskel', 'Unterstützend'] };
  const top = Math.max(0, ...loads.weights.values());
  const half = v => Math.ceil(v * 2) / 2;
  const hi = Math.max(half(top * 2 / 3), .5), mid = half(top / 3);
  const legend = [`ab ${fmtNum(hi)} Sätzen`];
  if (mid < hi) legend.push(`ab ${fmtNum(mid)}`);
  if ([...loads.weights.values()].some(v => v < mid)) legend.push('weniger');
  return { of: v => v >= hi ? 0 : v >= mid ? 1 : 2, legend };
}

function listRows(loads) {
  const left = new Map(loads.weights), rows = [];
  for (const [de, la, ids] of MERGE) {
    const v = left.get(ids[0]);
    if (v && ids.every(id => left.get(id) === v)) { rows.push({ de, la, ids, v }); ids.forEach(id => left.delete(id)); }
  }
  for (const [id, v] of left) rows.push({ de: byId.get(id).de, la: byId.get(id).la, ids: [id], v });
  const pos = id => MUSCLES.findIndex(m => m.id === id);
  return rows.sort((a, b) => b.v - a.v || pos(a.ids[0]) - pos(b.ids[0]));
}

// ---------- Anzeige ----------
const slots = new Map(); // Schlüssel → {loads, view, sel, all}
const setsText = v => `${fmtNum(v)} ${v === 1 ? 'Satz' : 'Sätze'}`;

export function muscleSection(loads, key, title, ex = null) {
  const st = slots.get(key) || { view: null, sel: null, all: false };
  slots.set(key, st);
  st.loads = loads;
  const head = `<h3 class="sec-h">${esc(title)}</h3>`;
  const variants = ex && entryFor(ex)?.variants;
  const active = variants && (variants.find(v => v.id === ex.muscleVariant) || variants[0]);
  const choice = variants ? `<div class="mchoice">${selectRow('Ausführung', variants.map(v => [v.id, v.label]), active.id, id => {
    ex.muscleVariant = id; st.view = null; st.sel = null; store.changed();
  })}</div>` : '';
  if (!loads.weights.size) return '';

  const lv = levels(loads), col = colors(), rows = listRows(loads);
  if (!st.view) {
    let back = 0, front = 0;
    for (const [id, v] of loads.weights) BACK.has(id) ? back += v ** 2 : front += v ** 2;
    st.view = back > front ? 'hinten' : 'vorn';
  }
  const shown = st.all || rows.length <= 7 ? rows : rows.slice(0, 6);
  const sel = byId.get(st.sel);
  const selV = sel && loads.weights.get(sel.id);
  const valueText = v => loads.kind === 'sets' ? setsText(v) : v >= 1 ? 'Hauptmuskel' : 'Unterstützend';
  const info = sel
    ? `<div class="minfo" aria-live="polite"><b>${esc(sel.de)}</b><span class="cap">${esc(sel.la)} · ${selV ? valueText(selV) : 'hier nicht trainiert'}</span><span class="cap">${esc(sel.fn)}</span></div>`
    : '<p class="cap" aria-live="polite">Ziehe zum Drehen, tippe auf einen Muskel für mehr Infos.</p>';
  const note = loads.kind === 'sets'
    ? 'Gezählt werden Sätze pro Muskel: ganz als Hauptmuskel, halb, wenn er unterstützt. Das schätzt den Trainingsreiz, misst aber keine Anspannung.' +
      (loads.coarse.length ? ` Nur grob nach Muskelgruppe zugeordnet: ${loads.coarse.map(e => esc(e.name)).join(', ')}.` : '')
    : loads.coarse ? 'Eigene Übung, daher nur grob nach der Muskelgruppe zugeordnet.' : '';
  return `<section class="sec" data-key="musc-${esc(key)}">${head}<div class="card musc">
    ${choice}
    ${seg([{ value: 'vorn', label: 'Vorn' }, { value: 'seite', label: 'Seite' }, { value: 'hinten', label: 'Hinten' }], st.view, v => { st.view = v; model?.setView(v); render(); })}
    <div class="musc-c" data-keep="${esc(key)}"></div>
    <div class="legend">${lv.legend.map((t, i) => `<span><i style="background:${col[i]}"></i>${t}</span>`).join('')}</div>
    ${info}
    <div class="mlist">${shown.map(r => `<button aria-pressed="${r.ids.includes(st.sel)}" data-a="${act(() => { st.sel = r.ids.includes(st.sel) ? null : r.ids[0]; if (st.sel) { st.view = BACK.has(st.sel) ? 'hinten' : 'vorn'; model?.setView(st.view); } render(); })}"><i style="background:${col[lv.of(r.v)]}"></i><span class="grow"><b>${esc(r.de)}</b><span class="cap">${esc(r.la)}</span></span>${loads.kind === 'sets' ? `<span class="num">${setsText(r.v)}</span>` : ''}</button>`).join('')}</div>
    ${shown.length < rows.length ? `<button class="inline-link" data-a="${act(() => { st.all = true; render(); })}">Alle ${rows.length} Muskeln zeigen</button>` : ''}
    
  </div>${note ? `<p class="sec-f">${note}</p>` : ''}</section>`;
}

// ---------- 3D-Modell: eine Instanz für die ganze App, sie wandert in den sichtbaren Platzhalter ----------
let model = null, canvas = null, loading = null, failed = false, painted = '', current = null;

function loadModel() {
  loading ??= import('../vendor/three.module.min.js').then(THREE => {
    canvas = document.createElement('canvas');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Drehbares 3D-Modell mit den trainierten Muskeln. Dieselben Angaben stehen in der Liste darunter.');
    canvas.addEventListener('webglcontextrestored', () => setTimeout(() => model?.resize(), 0));
    current.replaceChildren(canvas);
    model = createMuscleModel(THREE, canvas, { onPick: id => { const st = slots.get(current?.dataset.keep); if (st) { st.sel = id; render(); } } });
  }).catch(() => { failed = true; model = null; }).then(() => mountModel());
}
const seen = new IntersectionObserver(list => { if (list.some(x => x.isIntersecting)) loadModel(); }, { rootMargin: '200px' });

/** Nach jedem Zeichnen aufrufen */
export function mountModel() {
  const all = document.querySelectorAll('.musc-c');
  const slot = all[all.length - 1];
  if (!slot) { current = null; seen.disconnect(); return; }
  const moved = slot !== current || !slot.contains(canvas);
  current = slot;
  if (failed) { if (!slot.textContent) slot.innerHTML = '<p class="cap">Das 3D-Modell kann auf diesem Gerät nicht angezeigt werden. Die Liste zeigt dieselben Muskeln.</p>'; return; }
  if (!model) { if (moved) { slot.innerHTML = '<p class="cap">3D-Modell wird geladen …</p>'; seen.disconnect(); seen.observe(slot); } return; }
  const st = slots.get(slot.dataset.keep);
  if (moved) { slot.replaceChildren(canvas); model.resize(); }
  const lv = levels(st.loads), col = colors();
  const key = [slot.dataset.keep, darkMode.matches, st.sel, ...[...st.loads.weights].flat()].join();
  if (key === painted) return;
  const first = moved || !painted;
  painted = key;
  model.setBody(darkMode.matches ? '#4a4b50' : '#f3f1ec');
  model.setColors(id => { const v = st.loads.weights.get(id); return v ? col[lv.of(v)] : null; },
    { reveal: ['erector-spinae', 'flexor-digitorum'].filter(id => lv.of(st.loads.weights.get(id) || 0) === 0) });
  model.select(st.sel);
  if (first) model.setView(st.view, false);
}
addEventListener('resize', () => model?.resize());
darkMode.addEventListener('change', () => render());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') model?.resize(); });
