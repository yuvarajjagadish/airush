let ctx = null;
let enabled = true;

export const setSound = (v) => { enabled = v; };

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.12, type = 'sine', vol = 0.15, when = 0, slideTo) {
  if (!enabled) return;
  try {
    const c = ac();
    const t = c.currentTime + when;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  } catch { /* audio not available */ }
}

export const sfx = {
  tap: () => tone(700, 0.06, 'triangle', 0.08),
  swipe: () => tone(320, 0.2, 'sine', 0.1, 0, 1100),
  nope: () => tone(420, 0.2, 'sine', 0.1, 0, 140),
  match: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, i * 0.08)),
  win: () => [784, 1046, 1318].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, i * 0.09)),
  fail: () => { tone(220, 0.3, 'sawtooth', 0.05, 0, 110); tone(180, 0.35, 'square', 0.03, 0.12, 90); },
  whoosh: () => tone(900, 0.3, 'sine', 0.06, 0, 200),
};

export const buzz = (p = 20) => {
  try { if (navigator.vibrate) navigator.vibrate(p); } catch { /* no haptics */ }
};
