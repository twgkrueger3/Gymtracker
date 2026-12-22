// Datenmodell, Startdaten und Trainingslogik (entspricht Models.swift, SeedData.swift, WorkoutLogic.swift)

const KEY = 'gymtracker-data-v1';
export const AUTO_FINISH_MS = 6 * 3600 * 1000;
const SETTINGS_KEY = 'gymtracker-settings-v1';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// ---------- Formatierung ----------
const kgFmt = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const n1Fmt = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const fmtNum = v => kgFmt.format(v || 0);
export const formatKg = v => kgFmt.format(v || 0) + ' kg';
export function formatDuration(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const p = x => String(x).padStart(2, '0');
  return h > 0 ? `${h}:${p(m)}:${p(sec)}` : `${m}:${p(sec)}`;
}
export function volumeText(v) {
  return v >= 1000 ? n1Fmt.format(v / 1000) + ' t' : formatKg(v);
}
/** "4,5" oder "4.5" → 4.5; leer/ungültig → null */
export function parseNum(text) {
  const t = String(text ?? '').trim().replace(/\s/g, '').replace(',', '.');
  if (t === '') return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}
export const round2 = v => Math.round(v * 100) / 100;

const dayMs = 86400000;
export function startOfDay(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
export function sameDay(a, b) { return startOfDay(a) === startOfDay(b); }
/** Montag 0:00 der Woche von t */
export function startOfWeek(t) {
  const d = new Date(startOfDay(t));
  const wd = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - wd);
  return d.getTime();
}
const rtf = new Intl.RelativeTimeFormat('de', { numeric: 'auto' });
export function relativeDay(t) {
  const days = Math.round((startOfDay(Date.now()) - startOfDay(t)) / dayMs);
  if (days < 14) return rtf.format(-days, 'day');
  if (days < 60) return rtf.format(-Math.floor(days / 7), 'week');
  return rtf.format(-Math.floor(days / 30), 'month');
}
export const fmtDate = (t, opts) => new Intl.DateTimeFormat('de-DE', opts).format(new Date(t));

// ---------- Konstanten ----------
export const KINDS = [
  { id: 'weight', title: 'Gewicht × Wdh.' },
  { id: 'unilateral', title: 'Einseitig (L/R)' },
  { id: 'time', title: 'Zeit' }
];
export const MUSCLE_GROUPS = ['Brust', 'Rücken', 'Schultern', 'Bizeps', 'Trizeps', 'Unterarme', 'Nacken',
  'Beine', 'Gesäß', 'Waden', 'Bauch', 'Sonstiges'];
export const PLAN_COLORS = ['orange', 'blue', 'green', 'purple', 'red', 'teal', 'pink'];
export const INCREMENTS = [1, 1.25, 2, 2.5, 5, 10];

// ---------- Startdaten ----------
const SEED_EXERCISES = [
  // Push
  { name: 'Dual Bankdrücken (Maschine)', group: 'Brust', perSide: true, rest: 120, weight: 12.5 },
  { name: 'Incline Chest (Maschine)', group: 'Brust', perSide: true, rest: 120, weight: 12.5 },
  { name: 'Butterfly (Maschine)', group: 'Brust', weight: 40 },
  { name: 'Lateral Raise (Kabelzug)', group: 'Schultern', kind: 'unilateral', rest: 60, weight: 15 },
  { name: 'Trizeps über Kopf (Kabelzug)', group: 'Trizeps', weight: 45 },
  { name: 'Trizeps einzeln', group: 'Trizeps', kind: 'unilateral', rest: 60, weight: 17.5 },
  { name: 'Crunches (Kabelzug)', group: 'Bauch', rest: 60, increment: 5, weight: 60 },
  { name: 'Shoulder Press (Maschine)', group: 'Schultern', rest: 120, weight: 25 },
  { name: 'Finger Curls', group: 'Unterarme', rest: 60, weight: 10 },
  // Pull
  { name: 'T-Row', group: 'Rücken', rest: 150, weight: 47.5 },
  { name: 'Kabelrudern V-Griff', group: 'Rücken', rest: 120, weight: 45 },
  { name: 'Überzüge', group: 'Rücken', weight: 45 },
  { name: 'Reverse Butterfly', group: 'Schultern', weight: 40 },
  { name: 'Preacher Curls', group: 'Bizeps', weight: 35 },
  { name: 'Hammer Curls', group: 'Bizeps', kind: 'unilateral', rest: 60, increment: 2, weight: 10 },
  { name: 'Lat Zug', group: 'Rücken', rest: 120, increment: 5, weight: 109 },
  { name: 'Shrugs', group: 'Nacken', weight: 30 },
  { name: 'Dead Hang', group: 'Unterarme', kind: 'time', rest: 90, seconds: 60 },
  // Leg
  { name: 'Beinpresse schräg', group: 'Beine', rest: 150, increment: 10, weight: 200, variantGroup: 'Beinpresse' },
  { name: 'Beinpresse 45°', group: 'Beine', rest: 150, increment: 10, weight: 220, variantGroup: 'Beinpresse' },
  { name: 'Beinpresse gerade', group: 'Beine', rest: 150, increment: 10, weight: 189, variantGroup: 'Beinpresse' },
  { name: 'Deadlift', group: 'Rücken', rest: 180, increment: 5, weight: 80 },
  { name: 'Adductor', group: 'Beine', increment: 5, weight: 77 },
  { name: 'Beinstrecker', group: 'Beine', increment: 5, weight: 70 },
  { name: 'Hip Thrust', group: 'Gesäß', rest: 120, increment: 5, weight: 60 },
  { name: 'Calf Raises', group: 'Waden', rest: 60, increment: 5, weight: 69 },
  { name: 'Beinbeuger', group: 'Beine', increment: 5, weight: 80 }
];
const SEED_PLANS = [
  { name: 'Push', color: 'orange', items: [
    ['Dual Bankdrücken (Maschine)', 3, 12.5], ['Incline Chest (Maschine)', 3, 12.5], ['Butterfly (Maschine)', 3, 40],
    ['Lateral Raise (Kabelzug)', 2, 15], ['Trizeps über Kopf (Kabelzug)', 3, 45], ['Trizeps einzeln', 2, 17.5],
    ['Crunches (Kabelzug)', 3, 60], ['Shoulder Press (Maschine)', 3, 25], ['Finger Curls', 3, 10]] },
  { name: 'Pull', color: 'blue', items: [
    ['T-Row', 3, 47.5], ['Kabelrudern V-Griff', 3, 45], ['Überzüge', 3, 45], ['Reverse Butterfly', 3, 40],
    ['Preacher Curls', 3, 35], ['Hammer Curls', 2, 10], ['Lat Zug', 3, 109], ['Shrugs', 3, 30], ['Dead Hang', 3, 0]] },
  { name: 'Leg', color: 'green', items: [
    ['Beinpresse schräg', 3, 200], ['Deadlift', 3, 80], ['Adductor', 3, 77], ['Beinstrecker', 3, 70],
    ['Hip Thrust', 3, 60], ['Calf Raises', 3, 69], ['Beinbeuger', 3, 80], ['Crunches (Kabelzug)', 3, 80]] }
];

export function newExercise(name, muscleGroup, extra = {}) {
  return {
    id: uid(), name, muscleGroup, createdAt: Date.now(),
    kind: 'weight', perSide: false, targetRepsMin: 8, targetRepsMax: 12, targetSeconds: 60,
    increment: 2.5, restSeconds: 90, setupNote: '', variantGroup: '', defaultWeight: 0,
    ...extra
  };
}

function seedState() {
  const now = Date.now();
  const exercises = SEED_EXERCISES.map((s, i) => newExercise(s.name, s.group, {
    createdAt: now + i,
    kind: s.kind || 'weight', perSide: !!s.perSide, restSeconds: s.rest ?? 90, increment: s.increment ?? 2.5,
    defaultWeight: s.weight ?? 0, targetSeconds: s.seconds ?? 60, variantGroup: s.variantGroup || ''
  }));
  const byName = Object.fromEntries(exercises.map(e => [e.name, e]));
  const plans = SEED_PLANS.map((p, pi) => ({
    id: uid(), name: p.name, order: pi, colorName: p.color, createdAt: now,
    items: p.items.map(([n, sets, w], ii) => ({ id: uid(), order: ii, sets, startWeight: w, exerciseId: byName[n]?.id || null }))
  }));
  return splitCalfRaises({ version: 1, exercises, plans, workouts: [], bodyWeights: [], rest: null });
}

/**
 * Wadenheben gibt es stehend und sitzend, mit eigenem Gewicht und Verlauf. Läuft einmal pro Datenstand:
 * Die bisherige Übung wird zur stehenden Variante und behält ihren Verlauf.
 */
function splitCalfRaises(state) {
  if (state.calfRaisesSplit) return state;
  state.calfRaisesSplit = true;
  const ex = state.exercises.find(e => e.name === 'Calf Raises');
  if (!ex) return state;
  ex.name = 'Calf Raises stehend';
  ex.variantGroup = ex.variantGroup || 'Calf Raises';
  state.exercises.push({ ...ex, id: uid(), name: 'Calf Raises sitzend', setupNote: '', createdAt: ex.createdAt + .5 });
  return state;
}

// ---------- Speicher ----------
const listeners = new Set();

export const store = {
  state: null,
  settings: { sound: true },

  load() {
    try { this.state = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { this.state = null; }
    if (!this.state || !Array.isArray(this.state.exercises)) { this.state = seedState(); this.persist(); }
    if (!this.state.calfRaisesSplit) { splitCalfRaises(this.state); this.persist(); }
    if (!Array.isArray(this.state.bodyWeights)) this.state.bodyWeights = [];
    try { Object.assign(this.settings, JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')); } catch { /* egal */ }
  },
  persist() {
    try { localStorage.setItem(KEY, JSON.stringify(this.state)); }
    catch { this.saveError = true; }
  },
  saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings)); } catch { /* egal */ } },
  onChange(fn) { listeners.add(fn); },
  /** Nach jeder Änderung aufrufen: speichert und zeichnet neu. */
  changed() { this.persist(); listeners.forEach(f => f()); },

  // ----- Abfragen -----
  get exercises() { return this.state.exercises; },
  get plans() { return [...this.state.plans].sort((a, b) => a.order - b.order); },
  get workouts() { return [...this.state.workouts].sort((a, b) => b.date - a.date); },
  get finishedWorkouts() { return this.workouts.filter(w => w.isFinished); },
  get activeWorkout() { return this.workouts.find(w => !w.isFinished) || null; },
  exercise(id) { return id ? this.state.exercises.find(e => e.id === id) || null : null; },
  workout(id) { return this.state.workouts.find(w => w.id === id) || null; },
  plan(id) { return this.state.plans.find(p => p.id === id) || null; },
  exercisesByName() { return [...this.state.exercises].sort((a, b) => a.name.localeCompare(b.name, 'de')); },

  /** Alle Einträge einer Übung mit ihrem Training */
  entriesOf(exerciseId) {
    const out = [];
    for (const w of this.state.workouts) for (const e of w.entries) if (e.exerciseId === exerciseId) out.push({ entry: e, workout: w });
    return out;
  },

  /** Letzter abgeschlossener Eintrag vor `date`. Bevorzugt Trainings desselben Plans. */
  lastEntry(exerciseId, date, excludingEntryId, preferPlan) {
    const cands = this.entriesOf(exerciseId)
      .filter(({ entry, workout }) => entry.id !== excludingEntryId && workout.isFinished && workout.date < date && entry.sets.some(s => s.isDone))
      .sort((a, b) => b.workout.date - a.workout.date);
    if (preferPlan) { const same = cands.find(c => c.workout.planName === preferPlan); if (same) return same; }
    return cands[0] || null;
  },

  /** Bestleistung aus allen anderen abgeschlossenen Trainings. */
  historicalBest(exerciseId, excludingWorkoutId) {
    const best = { weight: 0, duration: 0, hasHistory: false };
    for (const { entry, workout } of this.entriesOf(exerciseId)) {
      if (workout.id === excludingWorkoutId || !workout.isFinished) continue;
      for (const s of entry.sets) if (s.isDone) {
        best.hasHistory = true;
        best.weight = Math.max(best.weight, s.weight);
        best.duration = Math.max(best.duration, s.duration);
      }
    }
    return best;
  },

  /**
   * Reihenfolge im laufenden Training: Erledigte Übungen zuerst (so, wie sie beendet wurden),
   * dann die aktuelle Übung, dann die offenen in Planreihenfolge.
   */
  trainingOrder(workout) {
    const all = sortedEntries(workout);
    const done = all.filter(isComplete).sort((a, b) => completedTime(a) - completedTime(b) || a.order - b.order);
    const open = all.filter(e => !isComplete(e));
    const current = open.find(e => e.id === workout.focusId) || open[0] || null;
    return { done, current, open: open.filter(e => e !== current), all: [...done, ...(current ? [current] : []), ...open.filter(e => e !== current)] };
  },

  previousEntry(entry, workout) {
    if (!entry.exerciseId) return null;
    return this.lastEntry(entry.exerciseId, workout.date, entry.id, workout.planName);
  },

  // ----- Training aufbauen -----
  startWorkout(plan) {
    const w = { id: uid(), date: Date.now(), note: '', planName: plan?.name || '', planColor: plan?.colorName || '', endedAt: null, isFinished: false, entries: [] };
    this.state.workouts.push(w);
    if (plan) {
      let order = 0;
      for (const item of [...plan.items].sort((a, b) => a.order - b.order)) {
        const ex = this.exercise(item.exerciseId);
        if (!ex) continue;
        this.addEntry(ex, w, order++, item.sets, item.startWeight);
      }
    }
    this.changed();
    return w;
  },

  addEntry(exercise, workout, order, sets, startWeight) {
    const entry = { id: uid(), order, exerciseId: exercise.id, plannedSets: sets, progressionNote: '', sets: [] };
    workout.entries.push(entry);
    this.fillSets(entry, exercise, workout, startWeight);
    return entry;
  },

  /** Erzeugt die Sätze neu – vorbelegt mit den Werten vom letzten Mal bzw. mit dem Steigerungs-Vorschlag. */
  fillSets(entry, exercise, workout, startWeight) {
    entry.sets = [];
    let previous = this.lastEntry(exercise.id, workout.date, entry.id, workout.planName);
    // Gleiche Übung aus einem anderen Plan (z. B. Crunches Push vs. Leg): dann zählt das Startgewicht des Plans.
    if (previous && startWeight > 0 && workout.planName && previous.workout.planName !== workout.planName) previous = null;
    const prevSets = previous ? doneSets(previous.entry) : [];

    let suggested = null;
    entry.progressionNote = '';
    if (exercise.kind !== 'time' && prevSets.length && prevSets.every(s => s.reps >= exercise.targetRepsMax)) {
      suggested = Math.max(...prevSets.map(s => s.weight)) + exercise.increment;
      entry.progressionNote = `Steigerung: ${formatKg(suggested)} (+${formatKg(exercise.increment)})`;
    }
    const fallback = startWeight > 0 ? startWeight : exercise.defaultWeight > 0 ? exercise.defaultWeight : 20;
    const sides = exercise.kind === 'unilateral' ? ['L', 'R'] : [''];
    let order = 0;
    for (let i = 0; i < Math.max(entry.plannedSets, 1); i++) {
      for (const side of sides) {
        const same = prevSets.filter(s => s.side === side);
        const tpl = i < same.length ? same[i] : same[same.length - 1];
        entry.sets.push({
          id: uid(), order: order++,
          weight: suggested ?? tpl?.weight ?? fallback,
          reps: suggested != null ? exercise.targetRepsMin : (tpl?.reps ?? exercise.targetRepsMin),
          isDone: false, side, duration: tpl?.duration ?? exercise.targetSeconds, completedAt: null
        });
      }
    }
  },

  addSet(entry) {
    const ex = this.exercise(entry.exerciseId);
    const cur = sortedSets(entry);
    const sides = ex?.kind === 'unilateral' ? ['L', 'R'] : [''];
    let order = (cur.length ? cur[cur.length - 1].order : -1) + 1;
    for (const side of sides) {
      const tpl = [...cur].reverse().find(s => s.side === side) || cur[cur.length - 1];
      entry.sets.push({
        id: uid(), order: order++, reps: tpl?.reps ?? ex?.targetRepsMin ?? 10, weight: tpl?.weight ?? ex?.defaultWeight ?? 20,
        isDone: false, side, duration: tpl?.duration ?? ex?.targetSeconds ?? 60, completedAt: null
      });
    }
    this.changed();
  },

  /** Übung im Training tauschen (auch Variante). Sätze nur neu, solange nichts abgehakt ist. */
  swapExercise(entry, workout, exercise) {
    entry.exerciseId = exercise.id;
    if (!entry.sets.some(s => s.isDone)) this.fillSets(entry, exercise, workout, null);
    this.changed();
  },

  /** Entfernt nicht abgehakte Sätze und schließt das Training ab. */
  finish(workout, endedAt = Date.now()) {
    for (const e of workout.entries) e.sets = e.sets.filter(s => s.isDone);
    workout.entries = workout.entries.filter(e => e.sets.length);
    // Der Verlauf zeigt die Übungen in der Reihenfolge, in der sie wirklich trainiert wurden
    [...workout.entries].sort((a, b) => completedTime(a) - completedTime(b) || a.order - b.order).forEach((e, i) => { e.order = i; });
    delete workout.focusId;
    delete workout.collapsedId;
    workout.endedAt = endedAt;
    workout.isFinished = true;
    this.state.rest = null;
    this.changed();
  },

  /**
   * Beendet ein Training, das seit 6 Stunden läuft. Als Ende zählt der letzte abgehakte Satz.
   * Ohne abgehakten Satz wird es verworfen. Liefert {workout, discarded} oder null.
   */
  autoFinish() {
    const w = this.activeWorkout;
    if (!w || Date.now() - w.date < AUTO_FINISH_MS) return null;
    const times = w.entries.flatMap(e => e.sets.filter(s => s.isDone).map(s => s.completedAt || w.date));
    if (!times.length) { this.deleteWorkout(w); return { workout: w, discarded: true }; }
    this.finish(w, Math.min(Math.max(...times), w.date + AUTO_FINISH_MS));
    return { workout: w, discarded: false };
  },

  // ----- Körpergewicht -----
  get bodyWeights() { return [...this.state.bodyWeights].sort((a, b) => a.date - b.date); },
  addBodyWeight(kg, date = Date.now()) {
    // ein Eintrag pro Tag: gleicher Tag wird überschrieben
    const same = this.state.bodyWeights.find(b => sameDay(b.date, date));
    if (same) { same.kg = kg; same.date = date; }
    else this.state.bodyWeights.push({ id: uid(), date, kg });
    this.changed();
  },
  deleteBodyWeight(entry) {
    this.state.bodyWeights = this.state.bodyWeights.filter(b => b.id !== entry.id);
    this.changed();
  },

  deleteWorkout(workout) {
    this.state.workouts = this.state.workouts.filter(w => w.id !== workout.id);
    if (!workout.isFinished) this.state.rest = null;
    this.changed();
  },

  /** Datum des letzten abgeschlossenen Trainings eines Plans (oder null). */
  lastDone(plan) {
    return this.finishedWorkouts.find(w => w.planName === plan.name)?.date ?? null;
  },

  /** Vorschlag: der Plan, der am längsten nicht abgeschlossen wurde (nie trainiert zuerst, sonst nach Reihenfolge). */
  nextPlan() {
    let best = null, bestDate = Infinity;
    for (const p of this.plans) {
      const d = this.lastDone(p) ?? -Infinity;
      if (d < bestDate) { best = p; bestDate = d; }
    }
    return best;
  },

  /** Was ein Plan beim Start vorbelegen würde – für die Vorschau (wie fillSets, ohne etwas anzulegen). */
  planPreview(plan) {
    return [...plan.items].sort((a, b) => a.order - b.order).map(item => {
      const ex = this.exercise(item.exerciseId);
      if (!ex) return { item, ex: null };
      let prev = this.lastEntry(ex.id, Date.now() + 1, null, plan.name);
      if (prev && item.startWeight > 0 && prev.workout.planName !== plan.name) prev = null;
      const prevSets = prev ? doneSets(prev.entry) : [];
      let suggested = null;
      if (ex.kind !== 'time' && prevSets.length && prevSets.every(s => s.reps >= ex.targetRepsMax)) {
        suggested = Math.max(...prevSets.map(s => s.weight)) + ex.increment;
      }
      const start = item.startWeight > 0 ? item.startWeight : ex.defaultWeight > 0 ? ex.defaultWeight : 20;
      return { item, ex, prev, suggested, start };
    });
  },

  /** Neue Bestleistungen in diesem Training, als Text. */
  records(workout) {
    const out = [];
    for (const entry of sortedEntries(workout)) {
      const ex = this.exercise(entry.exerciseId);
      if (!ex) continue;
      const best = this.historicalBest(ex.id, workout.id);
      if (!best.hasHistory) continue;
      if (ex.kind === 'time') {
        const d = bestDuration(entry);
        if (d > best.duration) out.push(`${ex.name}: ${formatDuration(d)} (vorher ${formatDuration(best.duration)})`);
      } else {
        const w = bestWeight(entry);
        if (w > best.weight) out.push(`${ex.name}: ${formatKg(w)} (vorher ${formatKg(best.weight)})`);
      }
    }
    return out;
  },

  /** Der Satz, der eine neue Bestleistung aufstellt (nur einer pro Übung). */
  recordSetId(entry, workout) {
    const ex = this.exercise(entry.exerciseId);
    if (!ex) return null;
    const done = sortedSets(entry).filter(s => s.isDone);
    if (!done.length) return null;
    const best = this.historicalBest(ex.id, workout.id);
    if (!best.hasHistory) return null;
    const key = ex.kind === 'time' ? 'duration' : 'weight';
    const top = Math.max(...done.map(s => s[key]));
    if (top <= best[key]) return null;
    return done.find(s => s[key] === top).id;
  },

  deleteExercise(ex) {
    this.state.exercises = this.state.exercises.filter(e => e.id !== ex.id);
    // Wie SwiftData (nullify): Planeinträge und Trainingseinträge bleiben, zeigen „Gelöschte Übung“.
    this.changed();
  },

  // ----- Pausen-Timer -----
  startRest(seconds, label) {
    if (!(seconds > 0)) { this.state.rest = null; return; }
    this.state.rest = { endDate: Date.now() + seconds * 1000, total: seconds, label, alerted: false };
  },
  addRest(seconds) {
    const r = this.state.rest;
    if (!r) return;
    const end = r.endDate + seconds * 1000;
    if (end <= Date.now()) { this.state.rest = null; }
    else { r.endDate = end; r.total = Math.max(r.total + seconds, 1); r.alerted = false; }
    this.changed();
  },
  stopRest() { this.state.rest = null; this.changed(); },

  // ----- Sicherung -----
  exportJSON() {
    return JSON.stringify({ app: 'gymtracker-web', version: 1, exportedAt: new Date().toISOString(), data: this.state }, null, 1);
  },
  importJSON(text) {
    const obj = JSON.parse(text);
    const data = obj && obj.data ? obj.data : obj;
    if (!data || !Array.isArray(data.exercises) || !Array.isArray(data.plans) || !Array.isArray(data.workouts)) {
      throw new Error('Das ist keine Gymtracker-Sicherung.');
    }
    this.state = splitCalfRaises({ version: 1, rest: null, bodyWeights: [], ...data });
    this.changed();
  },
  reset() { this.state = seedState(); this.changed(); }
};

// ---------- Hilfen zu Einträgen (wie die berechneten Eigenschaften in Swift) ----------
export const sortedEntries = w => [...w.entries].sort((a, b) => a.order - b.order);
export const sortedSets = e => [...e.sets].sort((a, b) => a.order - b.order);
export const doneSets = e => sortedSets(e).filter(s => s.isDone);
export const bestWeight = e => Math.max(0, ...doneSets(e).map(s => s.weight));
export const bestDuration = e => Math.max(0, ...doneSets(e).map(s => s.duration));
/** Geschätztes 1-Wiederholungs-Maximum (Epley-Formel). */
export const bestOneRepMax = e => Math.max(0, ...doneSets(e).map(s => s.weight * (1 + s.reps / 30)));
export function entryVolume(e) {
  if (store.exercise(e.exerciseId)?.kind === 'time') return 0;
  return doneSets(e).reduce((a, s) => a + s.weight * s.reps, 0);
}
export const isComplete = e => e.sets.length > 0 && e.sets.every(s => s.isDone);
/** Zeitpunkt, zu dem die Übung zuerst fertig war (Korrekturen an einem Satz ändern die Reihenfolge nicht). */
export const completedTime = e => e.doneAt || Math.max(0, ...e.sets.filter(s => s.isDone).map(s => s.completedAt || 0));
export const workoutTitle = w => w.planName || 'Freies Training';
export const setCount = w => w.entries.reduce((a, e) => a + e.sets.filter(s => s.isDone).length, 0);
export const plannedSetCount = w => w.entries.reduce((a, e) => a + e.sets.length, 0);
export const totalVolume = w => w.entries.reduce((a, e) => a + entryVolume(e), 0);
export const workoutDuration = w => ((w.endedAt ?? Date.now()) - w.date) / 1000;

/** Kurzform der Sätze: „50 kg × 8, 8, 8“, bei einseitigen Übungen „… pro Seite“ bzw. „L … · R …“. */
export function setsSummary(e) {
  const list = doneSets(e).length ? doneSets(e) : sortedSets(e);
  if (store.exercise(e.exerciseId)?.kind === 'time') return list.map(s => formatDuration(s.duration)).join(', ');
  const text = sets => {
    const groups = [];
    for (const s of sets) {
      const g = groups[groups.length - 1];
      if (g && g.w === s.weight) g.r.push(s.reps); else groups.push({ w: s.weight, r: [s.reps] });
    }
    return groups.map(g => `${formatKg(g.w)} × ${g.r.join(', ')}`).join(' · ');
  };
  if (!list.some(s => s.side)) return text(list);
  const l = text(list.filter(s => s.side === 'L')), r = text(list.filter(s => s.side === 'R'));
  return l === r ? `${l} pro Seite` : [l && `L ${l}`, r && `R ${r}`].filter(Boolean).join(' / ');
}

// ---------- Hilfen zu Übungen ----------
export const kindTitle = k => (KINDS.find(x => x.id === k) || KINDS[0]).title;
export const weightUnit = ex => ex?.perSide ? 'kg/Seite' : 'kg';
/** Kurzname innerhalb einer Variantengruppe, z. B. "schräg" für "Beinpresse schräg". */
export function variantLabel(ex) {
  if (!ex.variantGroup || !ex.name.startsWith(ex.variantGroup)) return ex.name;
  const rest = ex.name.slice(ex.variantGroup.length).trim();
  return rest ? rest[0].toUpperCase() + rest.slice(1) : ex.name;
}
export function targetText(ex) {
  const rest = `Pause ${formatDuration(ex.restSeconds)}`;
  if (ex.kind === 'time') return `Ziel ${formatDuration(ex.targetSeconds)} · ${rest}`;
  if (ex.kind === 'unilateral') return `Ziel ${ex.targetRepsMin}–${ex.targetRepsMax} Wdh. pro Seite · ${rest}`;
  return `Ziel ${ex.targetRepsMin}–${ex.targetRepsMax} Wdh. · ${rest}`;
}
