// Laufendes bzw. abgeschlossenes Training, Stoppuhr, Zusammenfassung, Übungsauswahl, neue Übung
// (entspricht WorkoutViews.swift, RestTimer.swift und Teilen von ExerciseViews.swift)
import {
  store, sortedEntries, sortedSets, doneSets, isComplete, setsSummary, workoutTitle, setCount, plannedSetCount,
  totalVolume, workoutDuration, formatKg, formatDuration, fmtNum, parseNum, round2, planColor, targetText,
  weightUnit, variantLabel, MUSCLE_GROUPS, KINDS, newExercise, fmtDate, volumeText, AUTO_FINISH_MS
} from './store.js';
import { ui, VIEWS, act, render, pop, push, openModal, closeModal, actionSheet, toast, esc, icon, navBtn, section, row, seg, empty } from './ui.js';
import { needTick, requestWakeLock, releaseWakeLock, unlockAudio } from './device.js';

// ---------- Öffnen ----------
export function openWorkout(w) {
  openModal('workout', { id: w.id }, {}, { full: true, onClose: releaseWakeLock });
  requestWakeLock();
}

export function startWorkout(plan) {
  const active = store.activeWorkout;
  if (active) {
    actionSheet('Training läuft noch. Beende oder verwirf zuerst dein laufendes Training.', [
      { label: 'Laufendes Training öffnen', fn: () => openWorkout(active) }
    ]);
    return;
  }
  unlockAudio();
  openWorkout(store.startWorkout(plan));
}

const tintOf = w => w.planColor ? planColor(w.planColor) : 'var(--accent)';

// ---------- Training ----------
VIEWS.workout = pg => {
  const w = store.workout(pg.p.id);
  if (!w) return { title: 'Training', left: navBtn('Schließen', act(closeModal)), body: empty('Dieses Training gibt es nicht mehr.') };
  const live = !w.isFinished;
  const s = pg.s;
  const entries = sortedEntries(w);
  const current = live ? entries.find(e => !isComplete(e)) : null;
  if (!s.init) { s.init = true; s.expanded = live && current ? [current.id] : []; }
  const tint = tintOf(w);

  const toggleExpanded = id => { s.expanded = s.expanded.includes(id) ? s.expanded.filter(x => x !== id) : [...s.expanded, id]; render(); };
  const focusNext = (excludeId) => {
    const next = sortedEntries(w).find(e => !isComplete(e) && e.id !== excludeId) || null;
    if (next && !s.expanded.includes(next.id)) s.expanded.push(next.id);
    if (next) ui.scrollTo = next.id;
  };

  const toggleSet = (set, entry) => {
    const wasComplete = isComplete(entry);
    set.isDone = !set.isDone;
    set.completedAt = set.isDone ? Date.now() : null;
    if (set.isDone && live) {
      const ex = store.exercise(entry.exerciseId);
      if (ex && !(ex.kind === 'unilateral' && set.side === 'L')) {
        const next = nextSetDescription(w);
        if (next) { unlockAudio(); store.startRest(ex.restSeconds, next); }
      }
      if (!wasComplete && isComplete(entry)) {
        s.expanded = s.expanded.filter(x => x !== entry.id);
        focusNext(entry.id);
      }
    }
    store.changed();
  };

  const actions = {
    toggleExpanded, toggleSet,
    startHang: (set, entry) => openModal('hang', { wid: w.id, eid: entry.id, sid: set.id, onDone: () => { if (!set.isDone) toggleSet(set, entry); } }, {}, { full: true }),
    entryMenu: entry => actionSheet(store.exercise(entry.exerciseId)?.name || 'Übung', [
      { label: 'Später machen (ans Ende)', fn: () => {
        entry.order = Math.max(...w.entries.map(e => e.order)) + 1;
        s.expanded = s.expanded.filter(x => x !== entry.id);
        focusNext(entry.id);
        store.changed();
      } },
      { label: 'Übung tauschen', fn: () => openModal('picker', { onSelect: ex => store.swapExercise(entry, w, ex) }) },
      { label: 'Übung entfernen', destructive: true, fn: () => {
        w.entries = w.entries.filter(e => e !== entry);
        s.expanded = s.expanded.filter(x => x !== entry.id);
        store.changed();
      } }
    ])
  };

  let body = '';
  if (live) {
    needTick(1000);
    body += section({ body: progressHeader(w, entries, tint) });
  } else {
    body += section({ body:
      row(`<span class="grow">Datum</span><input class="date" type="datetime-local" value="${toLocalInput(w.date)}" data-ch="${act(v => { const t = new Date(v).getTime(); if (Number.isFinite(t)) { const d = t - w.date; w.date = t; if (w.endedAt) w.endedAt += d; store.changed(); } })}">`) +
      row(`<textarea class="field" rows="1" placeholder="Notiz" data-ch="${act(v => { w.note = v; store.changed(); })}">${esc(w.note)}</textarea>`)
    });
  }

  entries.forEach((entry, i) => { body += entrySection(entry, w, i + 1, tint, s.expanded.includes(entry.id), entry === current, live, actions); });

  body += section({ body: row(`${icon('plus')}<span>Übung hinzufügen</span>`, { cls: 'link', a: act(() => openModal('picker', { onSelect: ex => {
    const order = w.entries.length ? Math.max(...w.entries.map(e => e.order)) + 1 : 0;
    const entry = store.addEntry(ex, w, order, ex.kind === 'unilateral' ? 2 : 3, null);
    s.expanded.push(entry.id);
    ui.scrollTo = entry.id;
    store.changed();
  } })) }) });

  if (live) body += `<div class="pad-x sec"><button class="primary big wide tinted" data-a="${act(() => confirmFinish(w))}">${icon('flag')}Training beenden</button></div>`;

  const rest = store.state.rest;
  return {
    title: workoutTitle(w),
    left: live ? navBtn(icon('down'), act(closeModal), { label: 'Minimieren' }) : null,
    right: live ? navBtn(icon('ellipsis'), act(() => actionSheet(null, [
      { label: 'Alle Übungen einklappen', fn: () => { s.expanded = []; } },
      { label: 'Training beenden', fn: () => confirmFinish(w) },
      { label: 'Training verwerfen', destructive: true, fn: () => confirmDiscard(w) }
    ])), { label: 'Menü' }) : '',
    style: `--tint:${tint}`,
    body,
    bottom: live && rest ? restBar(rest) : ''
  };
};

function toLocalInput(t) {
  const d = new Date(t);
  const p = x => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function confirmFinish(w) {
  const open = plannedSetCount(w) - setCount(w);
  actionSheet(open > 0 ? `Training beenden? ${open} nicht abgehakte ${open === 1 ? 'Satz wird' : 'Sätze werden'} entfernt.` : 'Training beenden? Alle Sätze erledigt – stark!', [
    { label: 'Beenden', fn: () => {
      store.finish(w);
      releaseWakeLock();
      ui.modals = ui.modals.filter(m => m.pages[0].view !== 'workout');
      openModal('summary', { id: w.id });
    } }
  ]);
}

function confirmDiscard(w) {
  actionSheet('Training verwerfen? Das Training und alle eingetragenen Sätze werden gelöscht.', [
    { label: 'Verwerfen', destructive: true, fn: () => { closeModal(); store.deleteWorkout(w); } }
  ]);
}

/** Beschreibung des nächsten offenen Satzes für den Pausen-Timer. */
function nextSetDescription(w) {
  for (const entry of sortedEntries(w)) {
    const set = sortedSets(entry).find(x => !x.isDone);
    if (!set) continue;
    const ex = store.exercise(entry.exerciseId);
    const name = ex?.name || 'Übung';
    if (ex?.kind === 'time') return `${name} · ${formatDuration(set.duration)}`;
    return `${name}${set.side ? ` (${set.side})` : ''} · ${formatKg(set.weight)} × ${set.reps}`;
  }
  return null;
}

// ---------- Fortschritt oben ----------
function progressHeader(w, entries, tint) {
  const done = setCount(w), total = plannedSetCount(w);
  const fin = entries.filter(isComplete).length;
  return `<div class="pad"><div class="line base"><span class="clock num">${formatDuration((Date.now() - w.date) / 1000)}</span><span class="grow"></span>
    <div class="right"><div class="small bold">${fin} / ${entries.length} Übungen</div><div class="cap">${done} / ${total} Sätze</div></div></div>
    <div class="prog"><div style="width:${total ? (done / total * 100).toFixed(1) : 0}%;background:${tint}"></div></div>
    ${Date.now() - w.date > AUTO_FINISH_MS - 3600000 ? `<div class="cap">Wird um ${fmtDate(w.date + AUTO_FINISH_MS, { hour: '2-digit', minute: '2-digit' })} Uhr automatisch beendet.</div>` : ''}</div>`;
}

// ---------- Eine Übung ----------
function entrySection(entry, w, number, tint, expanded, isCurrent, live, A) {
  const ex = store.exercise(entry.exerciseId);
  const kind = ex?.kind || 'weight';
  const sets = sortedSets(entry);
  const done = sets.filter(x => x.isDone).length;
  const complete = isComplete(entry);
  const recordId = store.recordSetId(entry, w);

  // Kopfzeile
  const badgeHtml = complete
    ? `<span class="sbadge done">${icon('check')}</span>`
    : `<span class="sbadge ${isCurrent ? 'cur' : ''}">${number}</span>`;
  let subtitle;
  if (complete || !live) subtitle = setsSummary(entry);
  else {
    const next = sets.find(x => !x.isDone);
    subtitle = !next ? '' : kind === 'time'
      ? `${done}/${sets.length} Sätze · ${formatDuration(next.duration)}`
      : `${done}/${sets.length} Sätze · ${formatKg(next.weight)} × ${next.reps}`;
  }
  const dueHint = live && !complete && !expanded && entry.progressionNote
    ? `<div class="cap green bold line">${icon('arrowup', 'sm')}Steigerung fällig</div>` : '';
  let html = `<div class="row ehead">
    <div class="line grow tap" data-a="${act(() => A.toggleExpanded(entry.id))}">${badgeHtml}
      <div class="col"><div class="line"><span class="ename ${complete && live ? 'muted' : ''}">${esc(ex?.name || 'Gelöschte Übung')}</span>${recordId ? '<span>🏆</span>' : ''}</div>
      <div class="sub ell">${esc(subtitle)}</div>${dueHint}</div>
      ${icon('down', 'chev2' + (expanded ? ' flip' : ''))}</div>
    ${live ? `<button class="iconbtn" data-a="${act(() => A.entryMenu(entry))}" aria-label="Optionen">${icon('ellipsis')}</button>` : ''}
  </div>`;

  if (expanded) {
    // Varianten
    if (ex && ex.variantGroup) {
      const variants = store.exercises.filter(v => v.variantGroup === ex.variantGroup).sort((a, b) => a.createdAt - b.createdAt);
      if (variants.length > 1) html += `<div class="row">${seg(variants.map(v => ({ value: v.id, label: variantLabel(v) })), ex.id,
        id => { if (id !== ex.id) store.swapExercise(entry, w, store.exercise(id)); })}</div>`;
    }
    // Infos
    if (ex) {
      const prev = store.previousEntry(entry, w);
      html += `<div class="row info"><div class="col">
        <div class="line">${icon('target')}<span>${esc(targetText(ex))}</span></div>
        ${ex.setupNote ? `<div class="line">${icon('sliders')}<span>${esc(ex.setupNote)}</span></div>` : ''}
        ${prev ? `<div class="line top">${icon('history')}<span>Letztes Mal (${fmtDate(prev.workout.date, { day: 'numeric', month: 'short' })}): ${esc(setsSummary(prev.entry))}</span></div>` : ''}
        ${live && entry.progressionNote ? `<div class="line green bold">${icon('arrowup')}<span>${esc(entry.progressionNote)}</span></div>` : ''}
      </div></div>`;
    }
    const prevSets = (() => { const p = store.previousEntry(entry, w); return p ? doneSets(p.entry) : []; })();
    const active = live ? sets.find(x => !x.isDone) : null;
    const unit = weightUnit(ex);
    sets.forEach((set, i) => {
      const pos = sets.slice(0, i).filter(x => x.side === set.side).length;
      const label = set.side ? `${pos + 1} ${set.side}` : `${i + 1}`;
      const sameSide = prevSets.filter(x => x.side === set.side);
      const prev = pos < sameSide.length ? sameSide[pos] : null;
      if (set === active) html += activeSet(set, entry, kind, unit, ex?.increment ?? 2.5, pos + 1, sets.filter(x => x.side === set.side).length, prev, A);
      else html += setRow(set, entry, kind, unit, label, set.id === recordId, A);
    });
    html += row(`${icon('plus')}<span>${kind === 'unilateral' ? 'Satz hinzufügen (L + R)' : 'Satz hinzufügen'}</span>`, { cls: 'link small', a: act(() => store.addSet(entry)) });
  }
  return `<section class="sec entry" data-key="e-${entry.id}" data-entry="${entry.id}"><div class="card ${isCurrent && live ? 'current' : ''}">${html}</div></section>`;
}

// ---------- Aktueller Satz (groß, mit +/−) ----------
function activeSet(set, entry, kind, unit, increment, number, total, prev, A) {
  const side = set.side === 'L' ? ' · links' : set.side === 'R' ? ' · rechts' : '';
  const prevText = prev ? (kind === 'time' ? `zuletzt ${formatDuration(prev.duration)}` : `zuletzt ${formatKg(prev.weight)} × ${prev.reps}`) : '';
  const ch = fn => { fn(); store.changed(); };
  let mid;
  if (kind === 'time') {
    mid = `<div class="adj">${adjBtn('minus', () => ch(() => { set.duration = Math.max(0, set.duration - 5); }))}
      <span class="bignum num grow center">${formatDuration(set.duration)}</span>
      ${adjBtn('plus', () => ch(() => { set.duration += 5; }))}</div>
      <button class="secondary wide" data-a="${act(() => A.startHang(set, entry))}">${icon('stopwatch')}Stoppuhr starten</button>`;
  } else {
    mid = `<div class="adjrow">
      <div class="adjcol"><div class="adj">${adjBtn('minus', () => ch(() => { set.weight = Math.max(0, round2(set.weight - increment)); }))}
        <input class="adjin num" type="text" inputmode="decimal" value="${fmtNum(set.weight)}" data-ch="${act(v => { const n = parseNum(v); if (n != null && n >= 0) set.weight = round2(n); store.changed(); })}" aria-label="Gewicht">
        ${adjBtn('plus', () => ch(() => { set.weight = round2(set.weight + increment); }))}</div><span class="cap">${esc(unit)}</span></div>
      <span class="muted times">×</span>
      <div class="adjcol"><div class="adj">${adjBtn('minus', () => ch(() => { set.reps = Math.max(0, set.reps - 1); }))}
        <input class="adjin num reps" type="text" inputmode="numeric" value="${set.reps}" data-ch="${act(v => { const n = parseNum(v); if (n != null && n >= 0) set.reps = Math.round(n); store.changed(); })}" aria-label="Wiederholungen">
        ${adjBtn('plus', () => ch(() => { set.reps += 1; }))}</div><span class="cap">Wdh.</span></div>
    </div>`;
  }
  return `<div class="row activeset" data-key="as-${set.id}"><div class="col gap">
    <div class="line"><span class="small bold grow">Satz ${number} von ${total}${side}</span><span class="cap">${esc(prevText)}</span></div>
    ${mid}
    <button class="primary big wide done-btn" data-a="${act(() => A.toggleSet(set, entry))}">${icon('check')}Satz erledigt</button>
  </div></div>`;
}

function adjBtn(name, fn) {
  return `<button class="adjbtn" data-a="${act(fn)}" aria-label="${name === 'plus' ? 'mehr' : 'weniger'}">${icon(name)}</button>`;
}

// ---------- Kompakter Satz ----------
function setRow(set, entry, kind, unit, label, isRecord, A) {
  const del = act(() => { entry.sets = entry.sets.filter(x => x !== set); store.changed(); });
  let mid;
  if (kind === 'time') {
    mid = `<span class="num grow">${formatDuration(set.duration)}</span>
      <div class="stepper mini"><button data-a="${act(() => { set.duration = Math.max(0, set.duration - 5); store.changed(); })}" aria-label="weniger">${icon('minus')}</button><button data-a="${act(() => { set.duration = Math.min(600, set.duration + 5); store.changed(); })}" aria-label="mehr">${icon('plus')}</button></div>
      <button class="iconbtn accent" data-a="${act(() => A.startHang(set, entry))}" aria-label="Stoppuhr">${icon('stopwatch')}</button>`;
  } else {
    mid = `<input class="amount w" type="text" inputmode="decimal" value="${fmtNum(set.weight)}" data-ch="${act(v => { const n = parseNum(v); if (n != null && n >= 0) set.weight = round2(n); store.changed(); })}" aria-label="Gewicht">
      <span class="cap unit">${esc(unit)}</span><span class="muted">×</span>
      <input class="amount r" type="text" inputmode="numeric" value="${set.reps}" data-ch="${act(v => { const n = parseNum(v); if (n != null && n >= 0) set.reps = Math.round(n); store.changed(); })}" aria-label="Wiederholungen">
      <span class="grow"></span>`;
  }
  return `<div class="row setrow ${set.isDone ? 'isdone' : ''}" data-key="s-${set.id}">
    <button class="ckbtn" data-a="${act(() => A.toggleSet(set, entry))}" aria-label="${set.isDone ? 'Satz offen' : 'Satz erledigt'}">${set.isDone
      ? `<svg class="ic ck" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="var(--green)" stroke="none"/><path d="m7.5 12.5 3 3 6-6.5" stroke="#fff" stroke-width="2.4" fill="none"/></svg>`
      : `<svg class="ic ck off" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>`}</button>
    <span class="setlabel num">${esc(label)}</span>
    ${mid}
    ${isRecord ? '<span>🏆</span>' : ''}
    <button class="iconbtn del" data-a="${del}" aria-label="Satz löschen">${icon('x')}</button>
  </div>`;
}

// ---------- Pausen-Timer ----------
function restBar(rest) {
  needTick(250);
  const remaining = Math.max(0, (rest.endDate - Date.now()) / 1000);
  const finished = remaining <= 0;
  const progress = rest.total > 0 ? Math.min(Math.max((rest.total - remaining) / rest.total, 0), 1) : 1;
  return `<div class="restbar ${finished ? 'fin' : ''}">
    <div class="line">
      <div class="col"><span class="cap1">${finished ? "Los geht's" : 'Als Nächstes'}: ${esc(rest.label)}</span>
      <span class="resttime num">${formatDuration(Math.ceil(remaining))}</span></div>
      ${finished ? '' : `<button class="pill" data-a="${act(() => store.addRest(-15))}">−15</button><button class="pill" data-a="${act(() => store.addRest(15))}">+15</button>`}
      <button class="pill strong" data-a="${act(() => store.stopRest())}">${finished ? 'OK' : 'Weiter'}</button>
    </div>
    <div class="prog"><div style="width:${(progress * 100).toFixed(1)}%;background:${finished ? 'var(--green)' : 'var(--accent)'}"></div></div>
  </div>`;
}

// ---------- Stoppuhr für Zeitübungen (Dead Hang) ----------
VIEWS.hang = pg => {
  const w = store.workout(pg.p.wid);
  const entry = w?.entries.find(e => e.id === pg.p.eid);
  const set = entry?.sets.find(x => x.id === pg.p.sid);
  if (!set) return { title: 'Zeit', left: navBtn('Abbrechen', act(closeModal)), body: '' };
  const ex = store.exercise(entry.exerciseId);
  const target = ex?.targetSeconds || 60;
  if (!pg.s.start) pg.s.start = Date.now() + 3000;
  needTick(100);
  const now = Date.now();
  const counting = now < pg.s.start;
  const elapsed = Math.max(0, (now - pg.s.start) / 1000);
  const reached = !counting && Math.floor(elapsed) >= target;
  if (reached && !pg.s.buzzed) { pg.s.buzzed = true; if (navigator.vibrate) navigator.vibrate(200); }
  const body = `<div class="hang">
    ${counting
      ? `<div class="hangnum">${Math.ceil((pg.s.start - now) / 1000)}</div><div class="sub">Bereit machen …</div>`
      : `<div class="hangnum num ${reached ? 'green' : ''}">${formatDuration(elapsed)}</div><div class="sub">Ziel ${formatDuration(target)}</div>
         <div class="prog hp"><div style="width:${(Math.min(elapsed / Math.max(target, 1), 1) * 100).toFixed(1)}%;background:${reached ? 'var(--green)' : 'var(--accent)'}"></div></div>`}
  </div>`;
  return {
    title: ex?.name || 'Zeit',
    left: navBtn('Abbrechen', act(closeModal)),
    body,
    bottom: `<div class="nextstep"><button class="primary big wide stopbtn" data-a="${act(() => {
      set.duration = Math.floor(Math.max(0, (Date.now() - pg.s.start) / 1000));
      closeModal();
      pg.p.onDone();
      store.changed();
    })}">Stopp</button></div>`
  };
};

// ---------- Zusammenfassung ----------
VIEWS.summary = pg => {
  const w = store.workout(pg.p.id);
  if (!w) return { title: 'Zusammenfassung', right: navBtn('Fertig', act(closeModal), { bold: true }), body: '' };
  const records = store.records(w);
  let body = `<div class="donebox"><div class="emoji">${records.length ? '🏆' : '💪'}</div><h2>Training abgeschlossen!</h2><p class="muted">${esc(workoutTitle(w))}</p></div>`;
  body += `<section class="sec"><div class="tiles3">${statTile(formatDuration(workoutDuration(w)), 'Dauer')}${statTile(setCount(w), 'Sätze')}${statTile(volumeText(totalVolume(w)), 'Volumen')}</div></section>`;
  if (records.length) body += section({ header: 'Neue Bestleistungen', body: records.map(r => row(`${icon('trophy')}<span>${esc(r)}</span>`, { cls: 'small rec' })).join('') });
  body += section({ header: 'Übungen', body: sortedEntries(w).map(e => row(`<div class="col"><span class="small bold">${esc(store.exercise(e.exerciseId)?.name || '–')}</span><span class="cap">${esc(setsSummary(e))}</span></div>`)).join('') || row('<span class="muted">Keine Sätze</span>') });
  return { title: 'Zusammenfassung', right: navBtn('Fertig', act(closeModal), { bold: true }), body };
};

export function statTile(value, label) {
  return `<div class="tile center"><b class="num">${esc(value)}</b><span>${esc(label)}</span></div>`;
}

// ---------- Übung auswählen ----------
export function exerciseLabel(ex) {
  const tag = ex.kind === 'unilateral' ? '<span class="cap bold">L/R</span>' : ex.kind === 'time' ? `<span class="muted">${icon('stopwatch', 'sm')}</span>` : '';
  return `<span class="grow">${esc(ex.name)}</span>${tag}`;
}

export function groupedExercises(query, rowFn) {
  const q = (query || '').trim().toLocaleLowerCase('de');
  const list = store.exercisesByName().filter(e => !q || e.name.toLocaleLowerCase('de').includes(q));
  const groups = [...MUSCLE_GROUPS, ...new Set(list.map(e => e.muscleGroup).filter(g => !MUSCLE_GROUPS.includes(g)))];
  let html = '';
  for (const g of groups) {
    const items = list.filter(e => e.muscleGroup === g);
    if (items.length) html += section({ header: esc(g), body: items.map(rowFn).join('') });
  }
  return html || empty(q ? 'Keine Übung gefunden.' : 'Noch keine Übungen.', 'search');
}

export function searchBar(s, placeholder = 'Übung suchen') {
  return `<div class="searchbar">${icon('search')}<input type="search" placeholder="${placeholder}" value="${esc(s.q || '')}" data-in="${act(v => { s.q = v; render(); })}"></div>`;
}

VIEWS.picker = pg => {
  const body = searchBar(pg.s) + groupedExercises(pg.s.q, ex => row(exerciseLabel(ex), { a: act(() => { closeModal(); pg.p.onSelect(ex); }) }));
  return {
    title: 'Übung wählen',
    left: navBtn('Abbrechen', act(closeModal)),
    right: navBtn(icon('plus'), act(() => push('newExercise', { inModal: true })), { label: 'Neue Übung' }),
    body
  };
};

// ---------- Neue Übung ----------
VIEWS.newExercise = pg => {
  const s = pg.s;
  if (!s.init) Object.assign(s, { init: true, name: '', group: MUSCLE_GROUPS[0], kind: 'weight' });
  const valid = s.name.trim().length > 0;
  const save = () => {
    const ex = newExercise(s.name.trim(), s.group, { kind: s.kind });
    if (s.kind === 'unilateral') ex.restSeconds = 60;
    store.state.exercises.push(ex);
    store.changed();
    if (ui.modals.length && ui.modals[ui.modals.length - 1].pages.length > 1) pop(); else closeModal();
    toast(`„${ex.name}“ angelegt`);
  };
  const body = section({ body:
    row(`<input class="field" type="text" placeholder="Name der Übung" value="${esc(s.name)}" data-in="${act(v => { s.name = v; render(); })}">`) +
    selectRow('Muskelgruppe', MUSCLE_GROUPS.map(g => [g, g]), s.group, v => { s.group = v; render(); }) +
    selectRow('Art', KINDS.map(k => [k.id, k.title]), s.kind, v => { s.kind = v; render(); })
  });
  const isStacked = ui.modals.length && ui.modals[ui.modals.length - 1].pages.length > 1;
  return {
    title: 'Neue Übung',
    left: isStacked ? null : navBtn('Abbrechen', act(closeModal)),
    right: navBtn('Sichern', act(save), { bold: true, disabled: !valid }),
    body
  };
};

export function selectRow(label, options, value, onChange) {
  return row(`<span class="grow">${esc(label)}</span><select class="select" data-ch="${act(onChange)}">${options.map(([v, t]) =>
    `<option value="${esc(v)}" ${String(v) === String(value) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`);
}
