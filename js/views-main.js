// Tabs: Training, Verlauf, Pläne, Übungen – und Einstellungen
// (entspricht HomeView.swift, HistoryView.swift, PlanViews.swift, ExerciseViews.swift)
import {
  store, sortedEntries, setsSummary, workoutTitle, setCount, plannedSetCount, totalVolume, workoutDuration,
  formatKg, formatDuration, fmtNum, parseNum, round2, planColor, planColorTitle, PLAN_COLORS, MUSCLE_GROUPS, KINDS,
  INCREMENTS, weightUnit, doneSets, bestWeight, bestDuration, bestOneRepMax, fmtDate, relativeDay, startOfWeek,
  sameDay, volumeText, uid, targetText
} from './store.js';
import { ui, VIEWS, act, render, push, pop, openModal, closeModal, actionSheet, toast, esc, icon, navBtn, section, row, empty, switchRow, stepper, shareFile, seg } from './ui.js';
import { needTick } from './device.js';
import { startWorkout, openWorkout, statTile, exerciseLabel, groupedExercises, searchBar, selectRow } from './views-workout.js';

// ========== Training ==========
VIEWS.home = () => {
  const active = store.activeWorkout;
  const next = store.nextPlan();
  let body = '';
  if (active) {
    needTick(1000);
    const c = active.planColor ? planColor(active.planColor) : 'var(--accent)';
    body += `<section class="sec"><button class="activecard" style="--c:${c}" data-a="${act(() => openWorkout(active))}">
      <div class="col"><span class="cap w">Laufendes Training</span><b class="h2">${esc(workoutTitle(active))}</b>
      <span class="small w num">${formatDuration((Date.now() - active.date) / 1000)} · ${setCount(active)} von ${plannedSetCount(active)} Sätzen</span></div>
      <span class="pillw">Fortsetzen</span></button></section>`;
  }
  body += `<section class="sec"><h2 class="ptitle">Deine Trainings</h2>`;
  for (const plan of store.plans) {
    const c = planColor(plan.colorName);
    const isNext = next && plan.id === next.id;
    const last = store.finishedWorkouts.find(w => w.planName === plan.name);
    const names = [...plan.items].sort((a, b) => a.order - b.order).map(i => store.exercise(i.exerciseId)?.name).filter(Boolean).join(' · ');
    body += `<div class="plancard ${isNext ? 'next' : ''}" style="--c:${c}" role="button" tabindex="0" data-a="${act(() => push('planView', { id: plan.id }))}">
      <i class="stripe"></i>
      <div class="col">
        <div class="line"><b class="h2">${esc(plan.name)}</b>${isNext ? '<span class="badge" style="--c:var(--pc)">Als Nächstes</span>' : ''}</div>
        <span class="cap clamp2">${esc(names)}</span>
        <span class="cap">${plan.items.length} Übungen · ${last ? 'Zuletzt ' + relativeDay(last.date) : 'Noch nie trainiert'}</span>
      </div>
      <button class="playc" data-a="${act(() => startWorkout(plan))}" aria-label="${esc(plan.name)} starten">${icon('play')}</button>
    </div>`;
  }
  body += `<button class="secondary big wide" data-a="${act(() => startWorkout(null))}">${icon('plus')}Freies Training</button></section>`;
  body += section({ header: 'Körpergewicht', body: bodyWeightRow() });
  return {
    title: 'Training',
    right: navBtn(icon('gear'), act(() => openModal('settings')), { label: 'Einstellungen' }),
    body
  };
};

// ========== Plan ansehen (ohne zu starten) ==========
VIEWS.planView = pg => {
  const plan = store.plan(pg.p.id);
  if (!plan) return { title: 'Plan', body: empty('Diesen Plan gibt es nicht mehr.') };
  const c = planColor(plan.colorName);
  const last = store.lastDone(plan);
  const isNext = store.nextPlan()?.id === plan.id;
  const preview = store.planPreview(plan);
  const totalSets = preview.reduce((a, p) => a + (p.ex?.kind === 'unilateral' ? 2 : 1) * p.item.sets, 0);
  let body = `<section class="sec"><div class="planhead" style="--c:${c}"><i class="stripe"></i><div class="col">
    <div class="line"><b class="h2">${esc(plan.name)}</b>${isNext ? `<span class="badge" style="--c:${c}">Als Nächstes</span>` : ''}</div>
    <span class="cap">${preview.length} Übungen · ${totalSets} Sätze · ${last ? 'Zuletzt ' + relativeDay(last) : 'Noch nie trainiert'}</span></div></div></section>`;
  body += section({ header: 'Übungen', body: preview.map(({ item, ex, prev, suggested, start }, i) => {
    if (!ex) return row(`<span class="sbadge">${i + 1}</span><span class="muted">Gelöschte Übung</span>`);
    const sets = `${item.sets} ${item.sets === 1 ? 'Satz' : 'Sätze'}${ex.kind === 'unilateral' ? ' pro Seite' : ''}`;
    let plan_;
    if (ex.kind === 'time') plan_ = `${sets} · Ziel ${formatDuration(ex.targetSeconds)}`;
    else if (suggested != null) plan_ = `${sets} · ${formatKg(suggested)} × ${ex.targetRepsMin}`;
    else if (prev) plan_ = `${sets} · wie zuletzt`;
    else plan_ = `${sets} · ${formatKg(start)} × ${ex.targetRepsMin}`;
    return row(`<span class="sbadge">${i + 1}</span><div class="col">
      <b class="ell">${esc(ex.name)}</b>
      <span class="sub">${esc(plan_)}</span>
      ${prev ? `<span class="cap">Zuletzt (${fmtDate(prev.workout.date, { day: 'numeric', month: 'short' })}): ${esc(setsSummary(prev.entry))}</span>` : ''}
      ${suggested != null ? `<span class="cap green bold">Steigerung: ${formatKg(suggested)} (+${formatKg(ex.increment)})</span>` : ''}
    </div>`, { a: act(() => push('exercise', { id: ex.id })), chevron: true });
  }).join('') || row('<span class="muted">Noch keine Übungen im Plan.</span>') });
  body += section({ body: row(`${icon('sliders')}<span>Plan bearbeiten</span>`, { cls: 'link', a: act(() => push('planEdit', { id: plan.id })) }) });
  return {
    title: plan.name,
    body,
    bottom: `<div class="nextstep"><button class="primary big wide" style="background:${c}" data-a="${act(() => startWorkout(plan))}">${icon('play')}Training starten</button></div>`
  };
};

// ========== Körpergewicht ==========
function bodyWeightRow() {
  const list = store.bodyWeights;
  const last = list[list.length - 1];
  const inner = last
    ? `<div class="col"><span>Aktuell <b class="num">${fmtNum(last.kg)} kg</b></span><span class="cap">${relativeDay(last.date)}${trendText(list) ? ' · ' + trendText(list) : ''}</span></div>`
    : `<div class="col"><span>Körpergewicht eintragen</span><span class="cap">und die Entwicklung verfolgen</span></div>`;
  return row(`${icon('scale')}${inner}`, { a: act(() => push('bodyweight')), chevron: true, cls: 'bwrow' });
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
  if (!s.init) Object.assign(s, { init: true, val: last ? fmtNum(last.kg) : '', day: toDateInput(Date.now()), range: 90 });
  const save = () => {
    const kg = parseNum(s.val);
    if (kg == null || kg < 20 || kg > 400) { toast('Bitte ein Gewicht in kg eingeben'); return; }
    const [y, m, d] = s.day.split('-').map(Number);
    const date = sameDay(new Date(y, m - 1, d).getTime(), Date.now()) ? Date.now() : new Date(y, m - 1, d, 8).getTime();
    store.addBodyWeight(round2(kg), date);
    toast(`${fmtNum(round2(kg))} kg eingetragen`);
  };
  let body = section({ header: 'Neuer Eintrag', body:
    row(`<span class="grow">Gewicht</span><input class="amount" type="text" inputmode="decimal" placeholder="0,0" value="${esc(s.val)}" data-in="${act(v => { s.val = v; })}"><span class="cap unit">kg</span>`) +
    row(`<span class="grow">Datum</span><input class="date" type="date" value="${s.day}" max="${toDateInput(Date.now())}" data-ch="${act(v => { if (v) s.day = v; render(); })}">`) +
    row(`${icon('plus')}<span>Eintragen</span>`, { cls: 'link', a: act(save) }),
    footer: 'Pro Tag zählt ein Wert. Trägst du am selben Tag erneut ein, wird er ersetzt. Am besten immer morgens vor dem Frühstück wiegen.' });

  if (list.length) {
    const first = list[0];
    const tiles = `<div class="tiles3">${statTile(fmtNum(last.kg) + ' kg', 'Aktuell')}${statTile(signed(last.kg - first.kg) + ' kg', 'Seit Beginn')}${statTile(fmtNum(round2(Math.min(...list.map(b => b.kg)))) + ' kg', 'Tiefstwert')}</div>`;
    const from = s.range ? Date.now() - s.range * 86400000 : -Infinity;
    const pts = list.filter(b => b.date >= from).map(b => ({ t: b.date, v: b.kg }));
    body += `<section class="sec">${tiles}</section>`;
    body += section({ header: 'Entwicklung', body: `<div class="pad"><div class="mb">${seg(BW_RANGES, s.range, v => { s.range = v; s.sel = null; render(); })}</div>${pts.length
      ? chart(pts, s, 'kg', false) : '<p class="sub center">Keine Einträge in diesem Zeitraum.</p>'}${trendText(list) ? `<p class="cap center">${esc(trendText(list))}</p>` : ''}</div>` });
    body += section({ header: 'Alle Einträge', body: [...list].reverse().map((b, i, arr) => {
      const prev = arr[i + 1];
      const diff = prev ? `<span class="cap num">${signed(b.kg - prev.kg)}</span>` : '';
      return row(`<span class="grow">${fmtDate(b.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>${diff}<b class="num">${fmtNum(b.kg)} kg</b>
        <button class="iconbtn" data-a="${act(() => actionSheet(`Eintrag vom ${fmtDate(b.date, { day: 'numeric', month: 'long' })} löschen?`, [{ label: 'Löschen', destructive: true, fn: () => store.deleteBodyWeight(b) }]))}" aria-label="Löschen">${icon('trash')}</button>`);
    }).join('') });
  }
  return { title: 'Körpergewicht', body };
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
  let body = section({ header: 'Diese Woche', body: `<div class="pad">${weekStats(workouts)}</div>` });
  body += section({ header: 'Körpergewicht', body: bodyWeightRow() });
  body += section({ body: `<div class="pad">${calendar(s, workouts)}</div>` });
  body += section({
    header: 'Alle Trainings',
    body: workouts.length ? workouts.map(w => {
      const c = w.planColor ? planColor(w.planColor) : 'var(--gray)';
      return row(`<i class="dot" style="background:${c}"></i><div class="col"><div class="line"><b class="grow">${esc(workoutTitle(w))}</b><span class="sub">${fmtDate(w.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span></div>
        <span class="cap num">${setCount(w)} Sätze · ${formatKg(totalVolume(w))} · ${formatDuration(workoutDuration(w))}</span></div>
        <button class="iconbtn" data-a="${act(() => actionSheet(`${workoutTitle(w)} vom ${fmtDate(w.date, { day: 'numeric', month: 'long' })} löschen?`, [
          { label: 'Training löschen', destructive: true, fn: () => store.deleteWorkout(w) }]))}" aria-label="Löschen">${icon('trash')}</button>`,
      { a: act(() => push('workout', { id: w.id })), chevron: true });
    }).join('') : row('<span class="muted">Noch keine abgeschlossenen Trainings.</span>')
  });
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
  let html = `<div class="tiles3">${statTile(week.length, 'Trainings')}${statTile(sets, 'Sätze')}${statTile(volumeText(volume), 'Volumen')}</div>`;
  if (!groups.length) html += `<p class="sub mt">Diese Woche noch kein Training – leg los!</p>`;
  else html += `<div class="mt"><div class="cap bold">Sätze pro Muskelgruppe</div>${groups.map(([g, n]) =>
    `<div class="gbar"><span class="cap1 gl">${esc(g)}</span><div class="gtrack"><div style="width:${Math.max(3, n / max * 100).toFixed(1)}%"></div></div><span class="cap num gn">${n}</span></div>`).join('')}</div>`;
  return html;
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
    const today = sameDay(t, Date.now());
    const c = ws.length ? (ws[0].planColor ? planColor(ws[0].planColor) : 'var(--gray)') : '';
    cells += `<span class="cal-d ${ws.length ? 'has' : ''} ${today ? 'today' : ''}" ${c ? `style="background:${c}"` : ''}>${d}</span>`;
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
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= plans.length) return; [plans[i], plans[j]] = [plans[j], plans[i]]; plans.forEach((p, k) => { p.order = k; }); store.changed(); };
  const body = section({
    body: plans.map((p, i) => s.edit
      ? row(`<i class="dot" style="background:${planColor(p.colorName)}"></i><span class="grow">${esc(p.name)}</span>
          ${reorderBtns(() => move(i, -1), () => move(i, 1), i === 0, i === plans.length - 1)}
          <button class="iconbtn destr" data-a="${act(() => actionSheet(`Plan „${p.name}“ löschen?`, [{ label: 'Plan löschen', destructive: true, fn: () => {
            store.state.plans = store.state.plans.filter(x => x !== p); store.changed(); } }]))}" aria-label="Löschen">${icon('trash')}</button>`)
      : row(`<i class="dot" style="background:${planColor(p.colorName)}"></i><div class="col"><b>${esc(p.name)}</b><span class="cap">${p.items.length} Übungen</span></div>`,
        { a: act(() => push('planEdit', { id: p.id })), chevron: true })
    ).join('') || row('<span class="muted">Noch keine Pläne.</span>')
  });
  return {
    title: 'Pläne',
    left: plans.length ? navBtn(s.edit ? 'Fertig' : 'Bearbeiten', act(() => { s.edit = !s.edit; render(); }), { bold: !!s.edit }) : null,
    right: navBtn(icon('plus'), act(() => {
      const color = PLAN_COLORS[store.state.plans.length % PLAN_COLORS.length];
      const p = { id: uid(), name: 'Neuer Plan', order: plans.length, colorName: color, createdAt: Date.now(), items: [] };
      store.state.plans.push(p);
      store.changed();
      push('planEdit', { id: p.id });
    }), { label: 'Neuer Plan' }),
    body
  };
};

function reorderBtns(up, down, upDis, downDis) {
  return `<div class="stepper mini"><button ${upDis ? 'disabled' : ''} data-a="${act(up)}" aria-label="nach oben">${icon('up')}</button><button ${downDis ? 'disabled' : ''} data-a="${act(down)}" aria-label="nach unten">${icon('down')}</button></div>`;
}

VIEWS.planEdit = pg => {
  const plan = store.plan(pg.p.id);
  if (!plan) return { title: 'Plan', body: empty('Diesen Plan gibt es nicht mehr.') };
  const s = pg.s;
  const items = [...plan.items].sort((a, b) => a.order - b.order);
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= items.length) return; [items[i], items[j]] = [items[j], items[i]]; items.forEach((it, k) => { it.order = k; }); store.changed(); };

  let body = section({ header: 'Plan', body:
    row(`<input class="field" type="text" placeholder="Name" value="${esc(plan.name)}" data-ch="${act(v => { plan.name = v.trim() || plan.name; store.changed(); })}">`) +
    selectRow('Farbe', PLAN_COLORS.map(c => [c, planColorTitle(c)]), plan.colorName, v => { plan.colorName = v; store.changed(); })
  });
  const rows = items.map((item, i) => {
    const ex = store.exercise(item.exerciseId);
    const uni = ex?.kind === 'unilateral', isTime = ex?.kind === 'time';
    const head = `<div class="line"><b class="grow">${esc(ex?.name || 'Gelöschte Übung')}</b>${s.edit
      ? `${reorderBtns(() => move(i, -1), () => move(i, 1), i === 0, i === items.length - 1)}<button class="iconbtn destr" data-a="${act(() => { plan.items = plan.items.filter(x => x !== item); store.changed(); })}" aria-label="Entfernen">${icon('trash')}</button>` : ''}</div>`;
    const sets = stepper(`<span class="small">${item.sets} ${item.sets === 1 ? 'Satz' : 'Sätze'}${uni ? ' pro Seite' : ''}</span>`,
      () => { item.sets = Math.max(1, item.sets - 1); store.changed(); }, () => { item.sets = Math.min(10, item.sets + 1); store.changed(); },
      { minusDisabled: item.sets <= 1, plusDisabled: item.sets >= 10 });
    const weight = isTime ? '' : `<div class="line"><span class="small grow">Startgewicht</span><input class="amount" type="text" inputmode="decimal" value="${fmtNum(item.startWeight)}" data-ch="${act(v => { const n = parseNum(v); if (n != null && n >= 0) item.startWeight = round2(n); store.changed(); })}"><span class="cap unit">${esc(weightUnit(ex))}</span></div>`;
    return row(`<div class="col gap">${head}${sets}${weight}</div>`);
  }).join('');
  body += section({
    header: `<span class="grow">Übungen</span>${items.length ? `<button class="inline-link nocase" data-a="${act(() => { s.edit = !s.edit; render(); })}">${s.edit ? 'Fertig' : 'Reihenfolge ändern'}</button>` : ''}`,
    body: rows + row(`${icon('plus')}<span>Übung hinzufügen</span>`, { cls: 'link', a: act(() => openModal('picker', { onSelect: ex => {
      const order = plan.items.length ? Math.max(...plan.items.map(x => x.order)) + 1 : 0;
      plan.items.push({ id: uid(), order, sets: ex.kind === 'unilateral' ? 2 : 3, startWeight: ex.defaultWeight, exerciseId: ex.id });
      store.changed();
    } })) }),
    footer: 'Das Startgewicht wird nur genutzt, solange es für die Übung in diesem Plan noch keinen Verlauf gibt. Danach übernimmt die App dein letztes Gewicht.'
  });
  return { title: plan.name, body };
};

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
  let body = '';

  if (history.length) {
    body += section({ header: 'Bestleistung', body: isTime
      ? kv('Längste Zeit', formatDuration(Math.max(...history.map(h => bestDuration(h.entry))))) + kv('Trainings', history.length)
      : kv('Höchstes Gewicht', formatKg(Math.max(...history.map(h => bestWeight(h.entry))))) +
        kv('Geschätztes 1RM', formatKg(Math.max(...history.map(h => bestOneRepMax(h.entry))))) + kv('Trainings', history.length) });
    const points = [...history].reverse().map(h => ({ t: h.workout.date, v: isTime ? bestDuration(h.entry) : bestWeight(h.entry) }));
    body += section({ header: isTime ? 'Längste Zeit pro Training' : 'Höchstes Gewicht pro Training',
      body: `<div class="pad">${chart(points, pg.s, isTime ? 's' : weightUnit(ex), isTime)}</div>` });
  }

  let settings = row(`<input class="field" type="text" value="${esc(ex.name)}" placeholder="Name" data-ch="${act(ch(v => { if (v.trim()) ex.name = v.trim(); }))}">`) +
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
  return { title: ex.name, body };
};

const kv = (k, v) => row(`<span class="grow">${esc(k)}</span><span class="muted num">${esc(v)}</span>`);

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
