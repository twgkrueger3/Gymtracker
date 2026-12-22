// Laufendes bzw. abgeschlossenes Training, Stoppuhr, Zusammenfassung, Übungsauswahl, neue Übung
// (entspricht WorkoutViews.swift, RestTimer.swift und Teilen von ExerciseViews.swift)
import {
  store, sortedEntries, sortedSets, doneSets, isComplete, setsSummary, workoutTitle, setCount, plannedSetCount,
  totalVolume, workoutDuration, formatKg, formatDuration, fmtNum, parseNum, round2, targetText,
  weightUnit, variantLabel, MUSCLE_GROUPS, KINDS, newExercise, fmtDate, volumeText, AUTO_FINISH_MS, relativeDay
} from './store.js';
import { ui, VIEWS, act, render, pop, push, openModal, closeModal, actionSheet, toast, esc, icon, navBtn, section, row, seg, empty, big, stats } from './ui.js';
import { muscleSection, workoutLoads } from './muscles.js';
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

// ---------- Training ----------
VIEWS.workout = pg => {
  const w = store.workout(pg.p.id);
  if (!w) return { title: 'Training', left: navBtn('Schließen', act(closeModal)), body: empty('Dieses Training gibt es nicht mehr.') };
  const live = !w.isFinished;
  const s = pg.s;
  const t = live ? store.trainingOrder(w) : null;
  const entries = live ? t.all : sortedEntries(w);
  if (!s.init) { s.init = true; s.expanded = []; }

  const toggleExpanded = id => { s.expanded = s.expanded.includes(id) ? s.expanded.filter(x => x !== id) : [...s.expanded, id]; render(); };
  // Eine offene Übung vorziehen: Sie wird zur aktuellen, abgehakte Sätze der bisherigen bleiben erhalten.
  const focus = entry => { w.focusId = entry.id; delete w.collapsedId; ui.scrollTo = entry.id; store.changed(); };

  // Die aktuelle Übung ein- oder ausklappen. Die nächste Übung ist wieder ausgeklappt.
  const toggleCurrent = entry => { if (w.collapsedId === entry.id) delete w.collapsedId; else w.collapsedId = entry.id; store.changed(); };

  const toggleSet = (set, entry) => {
    const wasComplete = isComplete(entry);
    set.isDone = !set.isDone;
    set.completedAt = set.isDone ? Date.now() : null;
    if (set.isDone && live) {
      if (!isComplete(entry)) w.focusId = entry.id;
      const ex = store.exercise(entry.exerciseId);
      if (ex && !(ex.kind === 'unilateral' && set.side === 'L')) {
        const next = nextSetDescription(w);
        if (next) { unlockAudio(); store.startRest(ex.restSeconds, next); }
      }
      if (!wasComplete && isComplete(entry)) {
        if (!entry.doneAt) entry.doneAt = Date.now();
        delete w.focusId;
        s.expanded = s.expanded.filter(x => x !== entry.id);
        ui.scrollTo = store.trainingOrder(w).current?.id || null;
      } else w.focusId = entry.id;
    } else if (live && wasComplete) w.focusId = entry.id;
    store.changed();
  };

  const actions = {
    toggleExpanded, toggleSet, toggleCurrent, focus,
    startHang: (set, entry) => openModal('hang', { wid: w.id, eid: entry.id, sid: set.id, onDone: () => { if (!set.isDone) toggleSet(set, entry); } }, {}, { full: true }),
    entryMenu: entry => actionSheet(store.exercise(entry.exerciseId)?.name || 'Übung', [
      { label: 'Später machen (ans Ende)', fn: () => {
        entry.order = Math.max(...w.entries.map(e => e.order)) + 1;
        delete w.focusId;
        ui.scrollTo = store.trainingOrder(w).current?.id || null;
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
    if (Date.now() - w.date > AUTO_FINISH_MS - 3600000) body += `<p class="sec cap center">Wird um ${fmtDate(w.date + AUTO_FINISH_MS, { hour: '2-digit', minute: '2-digit' })} Uhr automatisch beendet.</p>`;
  } else {
    body += `<section class="sec"><h1 class="title sm">${esc(workoutTitle(w))}</h1></section><section class="sec">${stats([[formatDuration(workoutDuration(w)), 'Dauer'], [setCount(w), 'Sätze'], [volumeText(totalVolume(w)), 'Volumen']])}</section>`;
    body += section({ body:
      row(`<span class="grow">Datum</span><input class="date" type="datetime-local" value="${toLocalInput(w.date)}" data-ch="${act(v => { const t = new Date(v).getTime(); if (Number.isFinite(t)) { const d = t - w.date; w.date = t; if (w.endedAt) w.endedAt += d; store.changed(); } })}">`) +
      row(`<textarea class="field" rows="1" placeholder="Notiz" data-ch="${act(v => { w.note = v; store.changed(); })}">${esc(w.note)}</textarea>`)
    });
  }

  if (live) {
    if (t.done.length) body += `<section class="sec donelist" aria-label="Erledigte Übungen">${t.done.map(e => entryRow(e, w, true, s, actions)).join('')}</section>`;
    if (t.current) body += entryCard(t.current, w, true, actions);
    if (t.open.length) body += `<section class="sec openlist" aria-label="Offene Übungen">${t.open.map((e, i) => openRow(e, t.done.length + 2 + i, actions)).join('')}</section>`;
  } else {
    body += `<section class="sec"><h3 class="sec-h">Übungen</h3><div class="ruled-top">${entries.map(e => entryRow(e, w, false, s, actions)).join('')}</div></section>`;
    body += muscleSection(workoutLoads(w), 'w-' + w.id, 'Trainierte Muskeln');
  }

  body += `<section class="sec stack"><button class="plain wide" data-a="${act(() => openModal('picker', { onSelect: ex => {
    const order = w.entries.length ? Math.max(...w.entries.map(e => e.order)) + 1 : 0;
    const entry = store.addEntry(ex, w, order, ex.kind === 'unilateral' ? 2 : 3, null);
    if (!live) s.expanded.push(entry.id);
    store.changed();
  } }))}">${icon('plus')}Übung hinzufügen</button>${live ? `<button class="${t.current ? 'outline' : 'primary big'} wide" data-a="${act(() => confirmFinish(w))}">Training beenden</button>` : ''}</section>`;

  const rest = store.state.rest;
  return {
    title: live ? workoutTitle(w) : '',
    titleHtml: live ? `${esc(workoutTitle(w))} <span class="clock num">${formatDuration((Date.now() - w.date) / 1000)}</span>` : '',
    top: live ? progress(w, entries) : '',
    left: live ? navBtn(icon('down'), act(closeModal), { label: 'Minimieren' }) : null,
    right: live ? navBtn(icon('ellipsis'), act(() => actionSheet(null, [
      { label: 'Training beenden', fn: () => confirmFinish(w) },
      { label: 'Training verwerfen', destructive: true, fn: () => confirmDiscard(w) }
    ])), { label: 'Menü' }) : '',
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
  for (const entry of store.trainingOrder(w).all) {
    const set = sortedSets(entry).find(x => !x.isDone);
    if (!set) continue;
    const ex = store.exercise(entry.exerciseId);
    const name = ex?.name || 'Übung';
    if (ex?.kind === 'time') return `${name} · ${formatDuration(set.duration)}`;
    return `${name}${set.side ? ` (${set.side})` : ''} · ${formatKg(set.weight)} × ${set.reps}`;
  }
  return null;
}

// ---------- Fortschritt oben: ein Abschnitt pro Übung ----------
function progress(w, entries) {
  return `<div class="segs" role="img" aria-label="${setCount(w)} von ${plannedSetCount(w)} Sätzen erledigt">${entries.map(e =>
    `<i><b style="width:${e.sets.length ? (doneSets(e).length / e.sets.length * 100).toFixed(1) : 0}%"></b></i>`).join('')}</div>`;
}

const checkIcon = done => done ? `<span class="ckc on">${icon('check')}</span>` : '<span class="ckc"></span>';

// ---------- Erledigte Übung (kompakt, antippen zum Korrigieren) ----------
function entryRow(entry, w, live, s, A) {
  const ex = store.exercise(entry.exerciseId);
  const expanded = s.expanded.includes(entry.id);
  const record = store.recordSetId(entry, w);
  return `<div class="erow" data-key="r-${entry.id}" data-entry="${entry.id}"><div class="ehead" role="button" tabindex="0" aria-expanded="${expanded}" data-a="${act(() => A.toggleExpanded(entry.id))}">
    ${live ? checkIcon(true) : ''}<div class="col"><b>${esc(ex?.name || 'Gelöschte Übung')}</b><span class="cap num">${esc(setsSummary(entry))}</span></div>
    ${record ? `<span class="rec" role="img" aria-label="Bestleistung">${icon('trophy')}</span>` : ''}${icon('down', 'chev2' + (expanded ? ' flip' : ''))}</div>
    ${expanded ? `<div class="ebody">${setRows(entry, w, live, A)}</div>` : ''}</div>`;
}

// ---------- Offene Übung (antippen zieht sie vor) ----------
function openRow(entry, number, A) {
  const ex = store.exercise(entry.exerciseId);
  return `<button class="orow" data-key="o-${entry.id}" data-a="${act(() => A.focus(entry))}" aria-label="${esc(ex?.name || 'Übung')} jetzt machen"><span class="onum num">${number}</span>
    <span class="col"><b>${esc(ex?.name || 'Gelöschte Übung')}</b><span class="cap">${esc(openText(entry, ex))}</span></span>${entry.progressionNote ? `<span class="inc" role="img" aria-label="Steigerung fällig">${icon('arrowup')}</span>` : ''}</button>`;
}

/** Was bei einer Übung noch ansteht, in einer Zeile */
function openText(entry, ex) {
  const sets = sortedSets(entry), done = doneSets(entry).length, next = sets.find(x => !x.isDone);
  const uni = ex?.kind === 'unilateral', n = uni ? sets.length / 2 : sets.length;
  return done ? `${done} von ${sets.length} Sätzen erledigt`
    : !next ? '' : `${fmtNum(n)} ${n === 1 ? 'Satz' : 'Sätze'}${uni ? ' pro Seite' : ''} · ${ex?.kind === 'time' ? formatDuration(next.duration) : `${formatKg(next.weight)} × ${next.reps}`}`;
}

// ---------- Aktuelle Übung ----------
function entryCard(entry, w, live, A) {
  const ex = store.exercise(entry.exerciseId);
  const collapsed = w.collapsedId === entry.id;
  const wrap = inner => `<section class="sec entry" data-key="e-${entry.id}" data-entry="${entry.id}"><div class="card current">${inner}</div></section>`;
  let html = `<div class="chead"><div class="col"><div class="line"><h2 class="grow"><button class="cfold" aria-expanded="${!collapsed}" data-a="${act(() => A.toggleCurrent(entry))}"><span>${esc(ex?.name || 'Gelöschte Übung')}</span>${icon('down', 'chev2' + (collapsed ? '' : ' flip'))}</button></h2>
    <button class="iconbtn" data-a="${act(() => A.entryMenu(entry))}" aria-label="Optionen">${icon('ellipsis')}</button></div>`;
  if (collapsed) return wrap(html + `<span class="cap">${esc(openText(entry, ex))}</span></div></div>`);
  if (ex) {
    const prev = store.previousEntry(entry, w);
    html += `<span class="cap">${esc(targetText(ex))}</span>`;
    if (prev) html += `<span class="cap">Zuletzt (${esc(relativeDay(prev.workout.date))}) ${esc(setsSummary(prev.entry))}</span>`;
    if (ex.setupNote) html += `<span class="cap">Gerät: ${esc(ex.setupNote)}</span>`;
    if (entry.progressionNote) html += `<span class="inc">${icon('arrowup')}${formatKg(ex.increment)} mehr als zuletzt</span>`;
  }
  html += '</div></div>';
  if (ex && ex.variantGroup) {
    const variants = store.exercises.filter(v => v.variantGroup === ex.variantGroup).sort((a, b) => a.createdAt - b.createdAt);
    if (variants.length > 1) html += `<div class="cvar">${seg(variants.map(v => ({ value: v.id, label: variantLabel(v) })), ex.id,
      id => { if (id !== ex.id) store.swapExercise(entry, w, store.exercise(id)); })}</div>`;
  }
  return wrap(html + setRows(entry, w, live, A));
}

function setRows(entry, w, live, A) {
  const ex = store.exercise(entry.exerciseId), kind = ex?.kind || 'weight', unit = weightUnit(ex);
  const sets = sortedSets(entry), recordId = store.recordSetId(entry, w);
  const active = live ? sets.find(x => !x.isDone) : null;
  const p = live ? store.previousEntry(entry, w) : null, prevSets = p ? doneSets(p.entry) : [];
  let html = '';
  sets.forEach((set, i) => {
    const pos = sets.slice(0, i).filter(x => x.side === set.side).length;
    const sameSide = prevSets.filter(x => x.side === set.side);
    if (set === active) html += activeSet(set, entry, kind, unit, ex?.increment ?? 2.5, pos + 1, sets.filter(x => x.side === set.side).length, sameSide[pos] || null, A);
    else html += setRow(set, entry, kind, unit, `Satz ${pos + 1}${set.side ? ' ' + set.side : ''}`, set.id === recordId, A);
  });
  return html + `<button class="addset" data-a="${act(() => { if (live) w.focusId = entry.id; store.addSet(entry); })}">${icon('plus')}${kind === 'unilateral' ? 'Satz hinzufügen (L + R)' : 'Satz hinzufügen'}</button>`;
}

// ---------- Aktueller Satz (groß, mit +/−) ----------
function activeSet(set, entry, kind, unit, increment, number, total, prev, A) {
  const side = set.side === 'L' ? ' · links' : set.side === 'R' ? ' · rechts' : '';
  const prevText = prev ? (kind === 'time' ? `zuletzt ${formatDuration(prev.duration)}` : `zuletzt ${formatKg(prev.weight)} × ${prev.reps}`) : '';
  const ch = fn => { fn(); store.changed(); };
  let mid;
  if (kind === 'time') {
    mid = `<div class="adjcol"><span class="adjin num center">${formatDuration(set.duration)}</span><div class="adj">${adjBtn('minus', () => ch(() => { set.duration = Math.max(0, set.duration - 5); }), 'Zeit')}${adjBtn('plus', () => ch(() => { set.duration += 5; }), 'Zeit')}</div></div>
      <button class="outline wide" data-a="${act(() => A.startHang(set, entry))}">${icon('stopwatch')}Stoppuhr starten</button>`;
  } else {
    mid = `<div class="adjrow">
      ${adjCol('Gewicht', fmtNum(set.weight), unit, 'decimal', v => { const n = parseNum(v); if (n != null && n >= 0) set.weight = round2(n); store.changed(); },
        () => ch(() => { set.weight = Math.max(0, round2(set.weight - increment)); }), () => ch(() => { set.weight = round2(set.weight + increment); }))}
      ${adjCol('Wiederholungen', String(set.reps), 'Wdh.', 'numeric', v => { const n = parseNum(v); if (n != null && n >= 0) set.reps = Math.round(n); store.changed(); },
        () => ch(() => { set.reps = Math.max(0, set.reps - 1); }), () => ch(() => { set.reps += 1; }))}
    </div>`;
  }
  return `<div class="activeset" data-key="as-${set.id}">
    <div class="line"><b class="grow">Satz ${number} von ${total}${side}</b><span class="cap">${esc(prevText)}</span></div>
    ${mid}
    <button class="primary big wide done-btn" data-a="${act(() => A.toggleSet(set, entry))}">${icon('check')}Satz erledigt</button>
  </div>`;
}

function adjCol(label, value, unit, mode, onChange, minus, plus) {
  return `<div class="adjcol"><label class="adjv"><input class="adjin num ${value.length > 4 ? 'long' : ''}" type="text" inputmode="${mode}" value="${value}" style="width:${Math.max(1.1, [...value].reduce((a, c) => a + (c === ',' ? .25 : .47), .12)).toFixed(2)}em" data-ch="${act(onChange)}" aria-label="${label}"><span class="muted adju">${esc(unit).replace('/', '<br>/ ')}</span></label>
    <div class="adj">${adjBtn('minus', minus, label)}${adjBtn('plus', plus, label)}</div></div>`;
}

function adjBtn(name, fn, label) {
  return `<button class="adjbtn" data-a="${act(fn)}" aria-label="${label} ${name === 'plus' ? 'erhöhen' : 'verringern'}">${icon(name)}</button>`;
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
    <button class="ckbtn" data-a="${act(() => A.toggleSet(set, entry))}" aria-label="${set.isDone ? 'Satz wieder öffnen' : 'Satz erledigt'}">${checkIcon(set.isDone)}</button>
    <span class="setlabel num">${esc(label)}</span>
    ${mid}
    ${isRecord ? `<span class="rec" role="img" aria-label="Bestleistung">${icon('trophy')}</span>` : ''}
    <button class="iconbtn del" data-a="${del}" aria-label="Satz löschen">${icon('x')}</button>
  </div>`;
}

// ---------- Pausen-Timer ----------
function restBar(rest) {
  needTick(250);
  const remaining = Math.max(0, (rest.endDate - Date.now()) / 1000);
  const finished = remaining <= 0;
  const progress = rest.total > 0 ? Math.min(Math.max((rest.total - remaining) / rest.total, 0), 1) : 1;
  return `<div class="restbar"><div class="prog"><div style="width:${(progress * 100).toFixed(1)}%"></div></div>
    <div class="line">
      <div class="col"><span class="cap1">${finished ? 'Los geht’s:' : 'Pause, danach'} ${esc(rest.label)}</span>
      <span class="resttime num">${formatDuration(Math.ceil(remaining))}</span></div>
      ${finished ? '' : `<button class="pill" data-a="${act(() => store.addRest(-15))}">−15</button><button class="pill" data-a="${act(() => store.addRest(15))}">+15</button>`}
      <button class="pill strong" data-a="${act(() => store.stopRest())}">${finished ? 'OK' : 'Weiter'}</button>
    </div>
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
      : `<div class="hangnum num ">${formatDuration(elapsed)}</div><div class="sub">${reached ? 'Ziel erreicht' : 'Ziel ' + formatDuration(target)}</div>
         <div class="prog hp"><div style="width:${(Math.min(elapsed / Math.max(target, 1), 1) * 100).toFixed(1)}%;background:var(--accent-fill)"></div></div>`}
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
  let body = `<section class="sec sumhead"><h1 class="title sm">${esc(workoutTitle(w))} geschafft</h1><p class="cap">${fmtDate(w.date, { weekday: 'long', day: 'numeric', month: 'long' })}</p></section>`;
  body += `<section class="sec">${stats([[formatDuration(workoutDuration(w)), 'Dauer'], [setCount(w), 'Sätze'], [volumeText(totalVolume(w)), 'Volumen']])}</section>`;
  if (records.length) body += `<section class="sec"><div class="hero recbox"><b>${records.length === 1 ? 'Neue Bestleistung' : records.length + ' neue Bestleistungen'}</b><div class="recs">${records.map(r => {
    const [, name, value, before] = /^(.*): (.*) \(vorher (.*)\)$/.exec(r) || [null, r, '', ''];
    return `<div>${big(value)}<span class="cap">${esc(name)}<br>vorher ${esc(before)}</span></div>`;
  }).join('')}</div></div></section>`;
  body += muscleSection(workoutLoads(w), 'w-' + w.id, 'Trainierte Muskeln');
  body += section({ header: 'Übungen', body: sortedEntries(w).map(e => row(`<div class="col"><b>${esc(store.exercise(e.exerciseId)?.name || 'Gelöschte Übung')}</b><span class="cap num">${esc(setsSummary(e))}</span></div>`)).join('') || row('<span class="muted">Keine Sätze</span>') });
  return { title: '', body, bottom: `<div class="nextstep"><button class="primary big wide" data-a="${act(closeModal)}">Fertig</button></div>` };
};

// ---------- Übung auswählen ----------
/** Zuletzt bewegtes Höchstgewicht, sonst das Standardgewicht */
function lastWeight(ex) {
  const e = store.lastEntry(ex.id, Infinity, null);
  return e ? Math.max(...doneSets(e.entry).map(s => s.weight)) : ex.defaultWeight;
}
export function exerciseLabel(ex) {
  const tag = ex.kind === 'unilateral' ? '<span class="cap bold">L/R</span>' : ex.kind === 'time' ? `<span class="muted">${icon('stopwatch', 'sm')}</span>` : '';
  return `<span class="grow">${esc(ex.name)}</span>${tag}${ex.kind === 'time' || !ex.defaultWeight ? '' : `<span class="muted num">${formatKg(lastWeight(ex))}</span>`}`;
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
