// Geräte-Funktionen: Neuzeichnen im Takt, Bildschirm anlassen, Signalton

// ---------- Takt ----------
// Ansichten mit laufender Uhr melden beim Zeichnen, wie oft sie aktualisiert werden wollen.
let wanted = null;
export function needTick(ms) { wanted = wanted == null ? ms : Math.min(wanted, ms); }
export function takeTick() { const t = wanted; wanted = null; return t; }

// ---------- Bildschirm anlassen (während eines Trainings) ----------
let lock = null;
let lockWanted = false;
export async function requestWakeLock() {
  lockWanted = true;
  try {
    if ('wakeLock' in navigator && !lock && document.visibilityState === 'visible') {
      lock = await navigator.wakeLock.request('screen');
      lock.addEventListener('release', () => { lock = null; });
    }
  } catch { /* nicht unterstützt */ }
}
export function releaseWakeLock() {
  lockWanted = false;
  try { lock && lock.release(); } catch { /* egal */ }
  lock = null;
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && lockWanted) requestWakeLock();
});

// ---------- Signalton ----------
let ctx = null;
/** Muss aus einer Nutzeraktion heraus laufen, sonst bleibt der Ton auf dem iPhone stumm. */
export function unlockAudio() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'transient';
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    // stiller Puls, damit iOS den Kontext freigibt
    const o = ctx.createOscillator(), g = ctx.createGain();
    g.gain.value = 0; o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.01);
  } catch { /* kein Audio */ }
}

export function beep() {
  try {
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime;
    [0, 0.22, 0.44].forEach((d, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = i === 2 ? 1175 : 880;
      g.gain.setValueAtTime(0.0001, t0 + d);
      g.gain.exponentialRampToValueAtTime(0.35, t0 + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + (i === 2 ? 0.35 : 0.16));
      o.connect(g); g.connect(ctx.destination);
      o.start(t0 + d); o.stop(t0 + d + 0.4);
    });
  } catch { /* kein Audio */ }
  if (navigator.vibrate) navigator.vibrate([150, 80, 150]);
}
