// Tabs: Training, Verlauf, Pläne, Übungen – und Einstellungen
// (entspricht HomeView.swift, HistoryView.swift, PlanViews.swift, ExerciseViews.swift)
import {
  store, sortedEntries, setsSummary, workoutTitle, setCount, plannedSetCount, totalVolume, workoutDuration,
  formatKg, formatDuration, fmtNum, parseNum, round2, PLAN_COLORS, MUSCLE_GROUPS, KINDS,
  INCREMENTS, weightUnit, doneSets, bestWeight, bestDuration, bestOneRepMax, fmtDate, relativeDay, startOfWeek,
  sameDay, volumeText, uid, kindTitle
} from './store.js';
import { ui, VIEWS, act, render, push, pop, openModal, closeModal, actionSheet, toast, esc, icon, navBtn, section, row, empty, switchRow, stepper, shareFile, seg, big, stats } from './ui.js';
import { muscleSection, exerciseLoads, planLoads, renameExercise } from './muscles.js';
import { needTick } from './device.js';
import { startWorkout, openWorkout, exerciseLabel, groupedExercises, searchBar, selectRow } from './views-workout.js';

// ========== Training ==========
VIEWS.home = () => {
  const active = store.activeWorkout;
  const next = active ? null : store.nextPlan();
  const names = plan => [...plan.items].sort((a, b) => a.order - b.order).map(i => store.exercise(i.exerciseId)?.name).filter(Boolean).map(n => n.replace(/ \([^)]*\)$/, ''));
  const last = plan => { const d = store.lastDone(plan); return d ? relativeDay(d) : 'noch nie trainiert'; };
  let body = '<section class="sec stack">';
  if (active) {
    needTick(1000);
    body += `<div class="hero"><div class="hero-t tap" data-a="${act(() => openWorkout(active))}" role="button" tabindex="0">
      <div class="hero-l"><span>Laufendes Training</span><span class="num">${setCount(active)} von ${plannedSetCount(active)} Sätzen</span></div>
      <b class="hero-n">${esc(workoutTitle(active))}</b><span class="hero-c num">${formatDuration((Date.now() - active.date) / 1000)}</span></div>
      <button class="primary big wide" data-a="${act(() => openWorkout(active))}">Fortsetzen</button></div>`;
  } else if (next) {
    const n = names(next), rest = n.length - 4;
    body += `<div class="hero"><div class="hero-t tap" data-a="${act(() => push('planView', { id: next.id }))}" role="button" tabindex="0">
      <div class="hero-l"><span>Als Nächstes</span><span>${store.lastDone(next) ? 'Zuletzt ' : ''}${last(next)}</span></div>
      <b class="hero-n">${esc(next.name)}</b><span class="hero-x">${esc(n.slice(0, 4).join(', '))}${rest > 0 ? ` und ${rest} weitere` : ''}</span></div>
      <button class="primary big wide" data-a="${act(() => startWorkout(next))}">${icon('play', 'fillic')}Training starten</button></div>`;
  }
  for (const plan of store.plans) {
    if (next && plan.id === next.id) continue;
    body += `<div class="plancard" role="button" tabindex="0" data-a="${act(() => push('planView', { id: plan.id }))}">
      <div class="col"><b class="h2">${esc(plan.name)}</b><span class="cap ell">${esc(names(plan).join(', '))}</span>
        <span class="cap">${plan.items.length} Übungen · ${last(plan)}</span></div>
      <button class="playc" data-a="${act(() => startWorkout(plan))}" aria-label="${esc(plan.name)} starten">${icon('play', 'fillic')}</button></div>`;
  }
  body += `<button class="plain wide" data-a="${act(() => startWorkout(null))}">${icon('plus')}Freies Training</button>`;
  body += `${bodyWeightCard()}</section>`;
  return {
    title: 'Training',
    right: navBtn(icon('tune'), act(() => openModal('settings')), { label: 'Einstellungen' }),
    body
  };
};

// ========== Plan ansehen (ohne zu starten) ==========
VIEWS.planView = pg => {
  const plan = store.plan(pg.p.id);
  if (!plan) return { title: 'Plan', body: empty('Diesen Plan gibt es nicht mehr.') };
  const last = store.lastDone(plan);
  const preview = store.planPreview(plan);
  const rows = preview.map(({ item, ex, prev, suggested, start }) => {
    if (!ex) return row('<span class="muted">Gelöschte Übung</span>');
    const isTime = ex.kind === 'time';
    const sets = `${item.sets} ${item.sets === 1 ? 'Satz' : 'Sätze'}${ex.kind === 'unilateral' ? ' pro Seite' : ''}`;
    const value = isTime ? formatDuration(ex.targetSeconds) : formatKg(suggested ?? (prev ? bestWeight(prev.entry) : start));
    return row(`<div class="col"><b class="ell">${esc(ex.name)}</b>
      <span class="cap">${sets}${prev ? ` · zuletzt ${esc(setsSummary(prev.entry))}` : ''}</span></div>
      <div class="val">${big(value)}${suggested != null ? `<span class="inc">${icon('arrowup')}${formatKg(ex.increment)}</span>` : ''}</div>`,
    { a: act(() => push('exercise', { id: ex.id })) });
  }).join('');
  const total = planSets(plan);
  const body = `<section class="sec"><h1 class="title">${esc(plan.name)}</h1>
      <p class="cap">${preview.length} Übungen · ${total} Sätze · ${last ? 'zuletzt ' + relativeDay(last) : 'noch nie trainiert'}</p></section>` +
    `<section class="sec"><div class="card ruled">${rows || row('<span class="muted">Noch keine Übungen im Plan.</span>')}</div></section>` +
    muscleSection(planLoads(plan), 'plan-' + plan.id, 'Diese Muskeln trainierst du');
  return {
    title: '',
    right: navBtn('Bearbeiten', act(() => push('planEdit', { id: plan.id })), { bold: true }),
    body,
    bottom: `<div class="nextstep"><button class="primary big wide" data-a="${act(() => startWorkout(plan))}">${icon('play', 'fillic')}Training starten</button></div>`
  };
};

const planSets = plan => plan.items.reduce((a, i) => a + (store.exercise(i.exerciseId)?.kind === 'unilateral' ? 2 : 1) * i.sets, 0);

// ========== Körpergewicht ==========
function bodyWeightCard() {
  const list = store.bodyWeights;
  const last = list[list.length - 1];
  const recent = list.slice(-10);
  let spark = '';
  if (recent.length > 1) {
    const v = recent.map(b => b.kg), lo = Math.min(...v), hi = Math.max(...v);
    const pts = recent.map((b, i) => [4 + i * 102 / (recent.length - 1), 34 - (hi === lo ? .5 : (b.kg - lo) / (hi - lo)) * 28]);
    const e = pts[pts.length - 1];
    spark = `<svg class="spark" viewBox="0 0 110 40" aria-hidden="true"><polyline points="${pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}"/><circle cx="${e[0]}" cy="${e[1].toFixed(1)}" r="4"/></svg>`;
  }
  return `<div class="plancard" role="button" tabindex="0" data-a="${act(() => push('bodyweight'))}"><div class="col"><span class="cap">Körpergewicht${last ? ' · ' + relativeDay(last.date) : ''}</span>
    ${last ? big(formatKg(last.kg)) : '<b>Eintragen und Entwicklung verfolgen</b>'}</div>${spark || icon('chevron', 'chev')}</div>`;
}

/** Veränderung gegenüber dem Wert von vor etwa 30 Tagen */
function trendText(list) {
  if (list.length < 2) return '';
  const last = list[list.length - 1];
  const ref = [...list].reverse().find(b => b.date <= last.date - 28 * 86400000) || list[0];
  if (ref === last) return '';
  const d = last.kg - ref.kg;
  const days = Math.round((last.date - ref.date) / 86400000);
  return `${d > 0 ? '+' : d < 0 ? '−' : '±'}${fmtNum(Math.abs(round2(d)))} kg in ${days} ${days === 1 ? 'Tag' : 'Tagen'}`;
}

const BW_RANGES = [{ value: 30, label: '1 Monat' }, { value: 90, label: '3 Monate' }, { value: 365, label: '1 Jahr' }, { value: 0, label: 'Alle' }];

VIEWS.bodyweight = pg => {
  const s = pg.s;
  const list = store.bodyWeights;
  const last = list[list.length - 1];
  if (!s.init) Object.assign(s, { init: true, range: 90 });
  let body = '';
  if (list.length) {
    const first = list[0];
    const trend = trendText(list);
    body += `<section class="sec bwhead"><h1>${big(formatKg(last.kg), 'xxl')}</h1>${trend ? `<span class="right"><b>${esc(trend.split(' in ')[0])}</b><span class="cap">in ${esc(trend.split(' in ')[1])}</span></span>` : ''}</section>`;
    const from = s.range ? Date.now() - s.range * 86400000 : -Infinity;
    const pts = list.filter(b => b.date >= from).map(b => ({ t: b.date, v: b.kg }));
    body += section({ body: `<div class="pad"><div class="mb">${seg(BW_RANGES, s.range, v => { s.range = v; s.sel = null; render(); })}</div>${pts.length
      ? chart(pts, s, 'kg', false) : '<p class="sub center">Keine Einträge in diesem Zeitraum.</p>'}</div>` });
    body += `<section class="sec">${stats([[signed(last.kg - first.kg) + ' kg', 'Seit Beginn'], [formatKg(Math.min(...list.map(b => b.kg))), 'Tiefstwert'], [list.length, list.length === 1 ? 'Eintrag' : 'Einträge']])}</section>`;
    body += section({ header: 'Einträge', body: [...list].reverse().map((b, i, arr) => {
      const prev = arr[i + 1];
      return row(`<span class="grow">${fmtDate(b.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>${prev ? `<span class="muted num">${signed(b.kg - prev.kg)}</span>` : ''}<b class="num">${formatKg(b.kg)}</b>
        <button class="iconbtn" data-a="${act(() => actionSheet(`Eintrag vom ${fmtDate(b.date, { day: 'numeric', month: 'long' })} löschen?`, [{ label: 'Löschen', destructive: true, fn: () => store.deleteBodyWeight(b) }]))}" aria-label="Löschen">${icon('trash')}</button>`);
    }).join('') });
  } else body = empty('Trag dein Gewicht ein, um die Entwicklung zu sehen.', 'scale');
  return {
    title: 'Körpergewicht', body,
    bottom: `<div class="nextstep"><button class="primary big wide" data-a="${act(() => openModal('bodyweightNew'))}">${icon('plus')}Gewicht eintragen</button></div>`
  };
};

VIEWS.bodyweightNew = pg => {
  const s = pg.s;
  const list = store.bodyWeights;
  if (!s.init) Object.assign(s, { init: true, val: list.length ? fmtNum(list[list.length - 1].kg) : '', day: toDateInput(Date.now()) });
  const save = () => {
    const kg = parseNum(s.val);
    if (kg == null || kg < 20 || kg > 400) { toast('Bitte ein Gewicht in kg eingeben'); return; }
    const [y, m, d] = s.day.split('-').map(Number);
    const date = sameDay(new Date(y, m - 1, d).getTime(), Date.now()) ? Date.now() : new Date(y, m - 1, d, 8).getTime();
    closeModal();
    store.addBodyWeight(round2(kg), date);
    toast(`${formatKg(round2(kg))} eingetragen`);
  };
  return {
    title: 'Gewicht eintragen',
    left: navBtn('Abbrechen', act(closeModal)),
    body: section({ body:
      row(`<label class="grow" for="bw-kg">Gewicht</label><input id="bw-kg" class="amount" type="text" inputmode="decimal" placeholder="0,0" value="${esc(s.val)}" data-in="${act(v => { s.val = v; })}"><span class="cap unit">kg</span>`) +
      row(`<label class="grow" for="bw-day">Datum</label><input id="bw-day" class="date" type="date" value="${s.day}" max="${toDateInput(Date.now())}" data-ch="${act(v => { if (v) s.day = v; render(); })}">`),
      footer: 'Pro Tag zählt ein Wert. Trägst du am selben Tag erneut ein, wird er ersetzt. Am besten immer morgens vor dem Frühstück wiegen.' }),
    bottom: `<div class="nextstep"><button class="primary big wide" data-a="${act(save)}">Eintragen</button></div>`
  };
};

const signed = d => `${d > 0 ? '+' : d < 0 ? '−' : '±'}${fmtNum(Math.abs(round2(d)))}`;
function toDateInput(t) {
  const d = new Date(t), p = x => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// ========== Verlauf ==========
VIEWS.history = pg => {
  const s = pg.s;
  if (!s.month) { const d = new Date(); s.month = new Date(d.getFullYear(), d.getMonth(), 1).getTime(); }
  const workouts = store.finishedWorkouts;
  let body = `<section class="sec"><h3 class="sec-h">Diese Woche</h3>${weekStats(workouts)}</section>`;
  body += section({ body: `<div class="calbox">${calendar(s, workouts)}</div>` });
  body += section({
    header: 'Alle Trainings',
    body: workouts.length ? workouts.map(w => row(`<div class="col"><b class="h3">${esc(workoutTitle(w))}</b>
        <span class="cap num">${setCount(w)} Sätze · ${volumeText(totalVolume(w))} · ${formatDuration(workoutDuration(w))}</span></div>
        <span class="cap">${fmtDate(w.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
        <button class="iconbtn" data-a="${act(() => actionSheet(`${workoutTitle(w)} vom ${fmtDate(w.date, { day: 'numeric', month: 'long' })} löschen?`, [
          { label: 'Training löschen', destructive: true, fn: () => store.deleteWorkout(w) }]))}" aria-label="Löschen">${icon('trash')}</button>`,
      { a: act(() => push('workout', { id: w.id })) })).join('') : row('<span class="muted">Noch keine abgeschlossenen Trainings.</span>')
  });
  body += `<section class="sec">${bodyWeightCard()}</section>`;
  return { title: 'Verlauf', body };
};

function weekStats(workouts) {
  const from = startOfWeek(Date.now()), to = from + 7 * 86400000;
  const week = workouts.filter(w => w.date >= from && w.date < to);
  const sets = week.reduce((a, w) => a + setCount(w), 0);
  const volume = week.reduce((a, w) => a + totalVolume(w), 0);
  const counts = {};
  for (const w of week) for (const e of w.entries) {
    const g = store.exercise(e.exerciseId)?.muscleGroup || 'Sonstiges';
    counts[g] = (counts[g] || 0) + doneSets(e).length;
  }
  const groups = Object.entries(counts).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...groups.map(g => g[1]));
  const html = stats([[week.length, week.length === 1 ? 'Training' : 'Trainings'], [sets, 'Sätze'], [volumeText(volume), 'Volumen']]);
  if (!groups.length) return html + '<p class="sub mt">Diese Woche noch kein Training.</p>';
  return html + `<div class="mt">${groups.map(([g, n]) =>
    `<div class="gbar"><span class="gl">${esc(g)}</span><div class="gtrack"><div style="width:${Math.max(3, n / max * 100).toFixed(1)}%"></div></div><b class="num gn">${n}</b></div>`).join('')}<p class="cap mt">Sätze pro Muskelgruppe</p></div>`;
}

function calendar(s, workouts) {
  const m = new Date(s.month);
  const y = m.getFullYear(), mo = m.getMonth();
  const days = new Date(y, mo + 1, 0).getDate();
  const lead = (new Date(y, mo, 1).getDay() + 6) % 7;
  const inMonth = workouts.filter(w => { const d = new Date(w.date); return d.getFullYear() === y && d.getMonth() === mo; });
  const shift = n => act(() => { s.month = new Date(y, mo + n, 1).getTime(); render(); });
  let cells = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(d => `<span class="cal-h">${d}</span>`).join('');
  for (let i = 0; i < lead; i++) cells += '<span></span>';
  for (let d = 1; d <= days; d++) {
    const t = new Date(y, mo, d).getTime();
    const ws = inMonth.filter(w => sameDay(w.date, t));
    const cls = `cal-d ${ws.length ? 'has' : ''} ${sameDay(t, Date.now()) ? 'today' : ''} ${t > Date.now() ? 'future' : ''}`;
    cells += ws.length
      ? `<button class="${cls}" data-a="${act(() => push('workout', { id: ws[0].id }))}" aria-label="${d}. ${esc(workoutTitle(ws[0]))}">${d}<small>${esc(ws[0].planName || 'Frei')}</small></button>`
      : `<span class="${cls}">${d}</span>`;
  }
  return `<div class="line"><button class="navbtn" data-a="${shift(-1)}" aria-label="Voriger Monat">${icon('back')}</button>
    <b class="grow center">${fmtDate(s.month, { month: 'long', year: 'numeric' })}</b>
    <button class="navbtn" data-a="${shift(1)}" aria-label="Nächster Monat">${icon('chevron')}</button></div>
    <div class="cal">${cells}</div>
    <p class="cap center">${inMonth.length} ${inMonth.length === 1 ? 'Training' : 'Trainings'} in diesem Monat</p>`;
}

// ========== Pläne ==========
VIEWS.plans = pg => {
  const s = pg.s;
  const plans = store.plans;
  const plan = plans.find(p => p.id === s.id) || plans[0];
  const add = act(() => {
    const p = { id: uid(), name: 'Neuer Plan', order: plans.length, colorName: PLAN_COLORS[plans.length % PLAN_COLORS.length], createdAt: Date.now(), items: [] };
    store.state.plans.push(p);
    s.id = p.id; s.edit = false;
    store.changed();
  });
  return {
    title: 'Pläne',
    right: navBtn(icon('plus'), add, { label: 'Neuer Plan' }),
    body: plan ? `<section class="sec">${seg(plans.map(p => ({ value: p.id, label: p.name })), plan.id, id => { s.id = id; s.edit = false; render(); })}</section>${planEditor(plan, s)}`
      : empty('Noch keine Pläne.', 'list')
  };
};

function reorderBtns(up, down, upDis, downDis) {
  return `<div class="stepper mini"><button ${upDis ? 'disabled' : ''} data-a="${act(up)}" aria-label="nach oben">${icon('up')}</button><button ${downDis ? 'disabled' : ''} data-a="${act(down)}" aria-label="nach unten">${icon('down')}</button></div>`;
}

VIEWS.planEdit = pg => {
  const plan = store.plan(pg.p.id);
  if (!plan) return { title: 'Plan', body: empty('Diesen Plan gibt es nicht mehr.') };
  return { title: plan.name, body: planEditor(plan, pg.s, pop) };
};

function planEditor(plan, s, onDeleted) {
  const items = [...plan.items].sort((a, b) => a.order - b.order);
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= items.length) return; [items[i], items[j]] = [items[j], items[i]]; items.forEach((it, k) => { it.order = k; }); store.changed(); };

  const rows = items.map((item, i) => {
    const ex = store.exercise(item.exerciseId);
    const uni = ex?.kind === 'unilateral', isTime = ex?.kind === 'time';
    const name = esc(ex?.name || 'Gelöschte Übung');
    if (s.edit) return row(`<b class="grow">${name}</b>${reorderBtns(() => move(i, -1), () => move(i, 1), i === 0, i === items.length - 1)}
      <button class="iconbtn" data-a="${act(() => { plan.items = plan.items.filter(x => x !== item); store.changed(); })}" aria-label="${name} entfernen">${icon('trash')}</button>`);
    const set = d => act(() => { item.sets = Math.min(10, Math.max(1, item.sets + d)); store.changed(); });
    return row(`<div class="col"><b>${name}</b>${isTime ? `<span class="cap">Zielzeit ${formatDuration(ex.targetSeconds)}</span>`
      : `<label class="cap startw">Start <input class="amount" type="text" inputmode="decimal" value="${fmtNum(item.startWeight)}" data-ch="${act(v => { const n = parseNum(v); if (n != null && n >= 0) item.startWeight = round2(n); store.changed(); })}"> ${esc(weightUnit(ex))}</label>`}</div>
      <div class="setstep"><div class="stepper"><button ${item.sets <= 1 ? 'disabled' : ''} data-a="${set(-1)}" aria-label="${name}: weniger Sätze">${icon('minus')}</button><b class="num">${item.sets}</b><button ${item.sets >= 10 ? 'disabled' : ''} data-a="${set(1)}" aria-label="${name}: mehr Sätze">${icon('plus')}</button></div>
      <span class="cap">${uni ? 'Sätze pro Seite' : 'Sätze'}</span></div>`);
  }).join('');
  let body = section({
    header: `<span class="grow">${items.length} ${items.length === 1 ? 'Übung' : 'Übungen'}, ${planSets(plan)} Sätze</span>${items.length ? `<button class="inline-link" data-a="${act(() => { s.edit = !s.edit; render(); })}">${s.edit ? 'Fertig' : 'Reihenfolge ändern'}</button>` : ''}`,
    body: rows || row('<span class="muted">Noch keine Übungen im Plan.</span>'),
    footer: 'Das Startgewicht zählt nur, solange es für die Übung in diesem Plan noch keinen Verlauf gibt.'
  });
  body += `<section class="sec"><button class="outline wide" data-a="${act(() => openModal('picker', { onSelect: ex => {
    const order = plan.items.length ? Math.max(...plan.items.map(x => x.order)) + 1 : 0;
    plan.items.push({ id: uid(), order, sets: ex.kind === 'unilateral' ? 2 : 3, startWeight: ex.defaultWeight, exerciseId: ex.id });
    store.changed();
  } }))}">${icon('plus')}Übung hinzufügen</button></section>`;
  const plans = store.plans, pi = plans.findIndex(p => p.id === plan.id);
  const movePlan = d => { const j = pi + d; if (j < 0 || j >= plans.length) return; [plans[pi], plans[j]] = [plans[j], plans[pi]]; plans.forEach((p, k) => { p.order = k; }); store.changed(); };
  body += section({ header: 'Plan', body:
    row(`<label class="grow" for="pn-${plan.id}">Name</label><input id="pn-${plan.id}" class="field r" type="text" value="${esc(plan.name)}" data-ch="${act(v => { plan.name = v.trim() || plan.name; store.changed(); })}">`) +
    (plans.length > 1 ? row(`<span class="grow">Position ${pi + 1} von ${plans.length}</span>${reorderBtns(() => movePlan(-1), () => movePlan(1), pi === 0, pi === plans.length - 1)}`) : '') +
    row(`${icon('trash')}<span>Plan löschen</span>`, { cls: 'link destr', a: act(() => actionSheet(`Plan „${plan.name}“ löschen?`, [{ label: 'Plan löschen', destructive: true, fn: () => {
      if (onDeleted) onDeleted();
      store.state.plans = store.state.plans.filter(x => x.id !== plan.id); store.changed(); } }])) })
  });
  return body;
}

// ========== Übungen ==========
VIEWS.exercises = pg => {
  const body = searchBar(pg.s) + groupedExercises(pg.s.q, ex => row(exerciseLabel(ex), { a: act(() => push('exercise', { id: ex.id })), chevron: true }));
  return {
    title: 'Übungen',
    right: navBtn(icon('plus'), act(() => openModal('newExercise')), { label: 'Neue Übung' }),
    body
  };
};

VIEWS.exercise = pg => {
  const ex = store.exercise(pg.p.id);
  if (!ex) return { title: 'Übung', body: empty('Diese Übung gibt es nicht mehr.') };
  const isTime = ex.kind === 'time';
  const history = store.entriesOf(ex.id)
    .filter(({ entry, workout }) => workout.isFinished && doneSets(entry).length)
    .sort((a, b) => b.workout.date - a.workout.date);
  const ch = fn => v => { fn(v); store.changed(); };
  let body = `<section class="sec"><h1 class="title sm">${esc(ex.name)}</h1><p class="cap">${esc(ex.muscleGroup)} · ${esc(kindTitle(ex.kind))}</p></section>`;

  if (history.length) {
    const max = f => Math.max(...history.map(h => f(h.entry)));
    body += `<section class="sec">${stats(isTime
      ? [[formatDuration(max(bestDuration)), 'Längste Zeit'], [history.length, 'Trainings']]
      : [[formatKg(max(bestWeight)), 'Höchstgewicht'], [formatKg(Math.round(max(bestOneRepMax) * 10) / 10), '1RM geschätzt'], [history.length, history.length === 1 ? 'Training' : 'Trainings']])}</section>`;
    const points = [...history].reverse().map(h => ({ t: h.workout.date, v: isTime ? bestDuration(h.entry) : bestWeight(h.entry) }));
    body += section({ body: `<div class="pad"><b>${isTime ? 'Längste Zeit' : 'Höchstes Gewicht'} pro Training</b>${chart(points, pg.s, isTime ? 's' : weightUnit(ex), isTime)}</div>` });
  }
  body += muscleSection(exerciseLoads(ex), 'ex-' + ex.id, 'Trainierte Muskeln', ex);

  let settings = row(`<label class="grow" for="exn">Name</label><input id="exn" class="field r" type="text" value="${esc(ex.name)}" placeholder="Name" data-ch="${act(ch(v => { if (v.trim()) renameExercise(ex, v.trim()); }))}">`) +
    selectRow('Muskelgruppe', MUSCLE_GROUPS.map(g => [g, g]), ex.muscleGroup, ch(v => { ex.muscleGroup = v; })) +
    selectRow('Art', KINDS.map(k => [k.id, k.title]), ex.kind, ch(v => { ex.kind = v; }));
  const step = (label, key, min, max, by, fmt = x => x) => row(stepper(`<span>${label}: <b class="num">${fmt(ex[key])}</b></span>`,
    () => { ex[key] = Math.max(min, ex[key] - by); store.changed(); }, () => { ex[key] = Math.min(max, ex[key] + by); store.changed(); },
    { minusDisabled: ex[key] <= min, plusDisabled: ex[key] >= max }));
  if (isTime) settings += step('Zielzeit', 'targetSeconds', 5, 600, 5, formatDuration);
  else {
    settings += step('Wdh. mindestens', 'targetRepsMin', 1, 50, 1) + step('Wdh. höchstens', 'targetRepsMax', 1, 50, 1) +
      selectRow('Steigerung um', INCREMENTS.map(v => [v, formatKg(v)]), ex.increment, ch(v => { ex.increment = Number(v); })) +
      switchRow('Gewicht pro Seite', ex.perSide, on => { ex.perSide = on; store.changed(); }) +
      row(`<span class="grow">Standardgewicht</span><input class="amount" type="text" inputmode="decimal" value="${fmtNum(ex.defaultWeight)}" data-ch="${act(ch(v => { const n = parseNum(v); if (n != null && n >= 0) ex.defaultWeight = round2(n); }))}"><span class="cap unit">kg</span>`);
  }
  settings += step('Pause', 'restSeconds', 0, 600, 15, formatDuration);
  body += section({ header: 'Einstellungen', body: settings });
  body += section({ header: 'Geräte-Einstellung', footer: 'Wird beim Training unter dem Übungsnamen angezeigt.',
    body: row(`<textarea class="field" rows="2" placeholder="z. B. Sitz Stufe 4, Lehne 2" data-ch="${act(ch(v => { ex.setupNote = v.trim(); }))}">${esc(ex.setupNote)}</textarea>`) });
  body += section({ header: 'Variantengruppe', footer: 'Übungen mit derselben Gruppe kannst du im Training per Umschalter austauschen. Jede Variante behält ihren eigenen Verlauf.',
    body: row(`<input class="field" type="text" placeholder="z. B. Beinpresse" value="${esc(ex.variantGroup)}" data-ch="${act(ch(v => { ex.variantGroup = v.trim(); }))}">`) });
  if (history.length) body += section({ header: 'Verlauf', body: history.map(({ entry, workout }) =>
    row(`<div class="col"><b class="small">${fmtDate(workout.date, { weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' })}</b><span class="sub">${esc(setsSummary(entry))}</span></div>`)).join('') });
  body += section({ body: row(`${icon('trash')}<span>Übung löschen</span>`, { cls: 'link destr', a: act(() => actionSheet(
    `„${ex.name}“ löschen?${history.length ? ' Im Verlauf steht sie danach als „Gelöschte Übung“.' : ''}`,
    [{ label: 'Übung löschen', destructive: true, fn: () => { pop(); store.deleteExercise(ex); } }])) }) });
  return { title: '', body };
};

function niceStep(raw) {
  const p = Math.pow(10, Math.floor(Math.log10(raw || 1)));
  return [1, 2, 2.5, 5, 10].map(m => m * p).find(v => v >= raw) || 10 * p;
}

/** Liniendiagramm einer Reihe; Tippen auf einen Punkt zeigt den Wert. */
function chart(points, s, unit, isTime) {
  const W = 340, H = 180, L = 40, R = 12, T = 12, B = 26;
  const vals = points.map(p => p.v);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (lo === hi) { lo = Math.max(0, lo - 5); hi = hi + 5; }
  const pad = (hi - lo) * 0.12; lo = Math.max(0, lo - pad); hi = hi + pad;
  let ticks = [lo, (lo + hi) / 2, hi];
  if (!isTime) {
    const st = niceStep((hi - lo) / 3);
    lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st;
    if (hi - lo < 2 * st) hi = lo + 2 * st;
    ticks = [];
    for (let v = lo; v <= hi + st / 2; v += st) ticks.push(round2(v));
  }
  // x nach Datum, damit Abstände zwischen den Einträgen stimmen
  const t0 = points[0].t, t1 = points[points.length - 1].t;
  const x = i => t1 === t0 ? L + (W - L - R) / 2 : L + (points[i].t - t0) / (t1 - t0) * (W - L - R);
  const y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const fmtV = v => isTime ? formatDuration(v) : fmtNum(round2(v));
  const sel = s.sel != null && s.sel < points.length ? s.sel : points.length - 1;
  let svg = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Verlauf">`;
  ticks.forEach(t => { svg += `<line x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}" class="grid"/><text x="${L - 6}" y="${y(t) + 4}" text-anchor="end" class="axis">${fmtV(t)}</text>`; });
  svg += `<text x="${L}" y="${H - 6}" class="axis">${fmtDate(points[0].t, { day: 'numeric', month: 'short' })}</text>`;
  if (points.length > 1) svg += `<text x="${W - R}" y="${H - 6}" text-anchor="end" class="axis">${fmtDate(points[points.length - 1].t, { day: 'numeric', month: 'short' })}</text>`;
  if (points.length > 1) svg += `<polyline class="ln" points="${points.map((p, i) => `${x(i)},${y(p.v)}`).join(' ')}"/>`;
  const many = points.length > 30;
  points.forEach((p, i) => {
    if (!many || i === sel) svg += `<circle cx="${x(i)}" cy="${y(p.v)}" r="${i === sel ? 6 : 4}" class="pt ${i === sel ? 'sel' : ''}"/>`;
    svg += `<circle cx="${x(i)}" cy="${y(p.v)}" r="16" class="hit" data-a="${act(() => { s.sel = i; render(); })}"/>`;
  });
  svg += '</svg>';
  const p = points[sel];
  return `${svg}<div class="cap center">${fmtDate(p.t, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}: <b class="num txt">${isTime ? formatDuration(p.v) : fmtNum(p.v) + ' ' + esc(unit)}</b></div>`;
}

// ========== Einstellungen ==========
VIEWS.settings = () => {
  const restoreId = act(files => {
    const f = files && files[0];
    if (!f) return;
    f.text().then(text => {
      actionSheet('Sicherung wiederherstellen? Alle aktuellen Daten in der App werden ersetzt.', [
        { label: 'Wiederherstellen', destructive: true, fn: () => {
          try { store.importJSON(text); toast('Sicherung wiederhergestellt'); }
          catch (e) { toast(e.message || 'Datei konnte nicht gelesen werden'); }
        } }
      ]);
    });
  });
  const stamp = new Date().toISOString().slice(0, 10);
  let body = section({ header: 'Pausen-Timer', body:
    switchRow('Signalton bei Pausenende', store.settings.sound, on => { store.settings.sound = on; store.saveSettings(); render(); }),
    footer: 'Der Ton kommt, solange die App geöffnet ist. Ist der Stummschalter am iPhone an, bleibt er leise.' });
  body += section({ header: 'Sicherung', body:
    row(`${icon('share')}<span>Sicherung exportieren</span>`, { cls: 'link', a: act(() => shareFile(`Gymtracker-Sicherung ${stamp}.json`, store.exportJSON(), 'application/json')) }) +
    `<label class="row link filebtn">${icon('upload')}<span>Sicherung wiederherstellen</span><input type="file" accept=".json,application/json" hidden data-ch="${restoreId}"></label>`,
    footer: `Deine Daten liegen nur auf diesem Gerät, im Speicher der Web-App. Exportiere ab und zu eine Sicherung und lege sie in iCloud Drive. ${store.state.workouts.length} Trainings, ${store.state.exercises.length} Übungen, ${store.state.plans.length} Pläne gespeichert.` });
  body += section({ body: row(`${icon('refresh')}<span>Auf Startdaten zurücksetzen</span>`, { cls: 'link destr', a: act(() => actionSheet(
    'Alle Trainings, Pläne und Übungen löschen und die Startdaten (Push, Pull, Leg) neu anlegen?',
    [{ label: 'Alles zurücksetzen', destructive: true, fn: () => { store.reset(); closeModal(); toast('Zurückgesetzt'); } }])) }) });
  return { title: 'Einstellungen', right: navBtn('Fertig', act(closeModal), { bold: true }), body };
};
