import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TASKS, MODES } from '../data';
import { Cta, ease } from '../components/ui';
import { sfx, buzz } from '../sfx';

const LAG = 650; // deliberate input lag on the regular laptop

export default function Game({ onFinish, onMode }) {
  const [ti, setTi] = useState(0);
  const [mode, setMode] = useState('cheap');
  const [phase, setPhase] = useState('ready'); // ready | play | done | why
  const [rec, setRec] = useState({});
  const [all, setAll] = useState([]);
  const task = TASKS[ti];

  useEffect(() => { onMode(mode); }, [mode, onMode]);

  useEffect(() => {
    if (phase !== 'ready') return;
    const t = setTimeout(() => setPhase('play'), 1900);
    return () => clearTimeout(t);
  }, [phase, ti, mode]);

  const end = (win, msg) => {
    const r = { ...rec, [mode]: { win, msg } };
    setRec(r);
    setPhase('done');
    if (win) { sfx.win(); buzz(30); } else { sfx.fail(); buzz([40, 30, 40]); }
    setTimeout(() => {
      if (mode === 'cheap') { setMode('ai'); setPhase('ready'); }
      else setPhase('why');
    }, 1700);
  };

  const next = () => {
    sfx.tap();
    const nextAll = [...all, { task, ...rec }];
    setAll(nextAll);
    if (ti + 1 >= TASKS.length) { onFinish(nextAll); return; }
    setRec({}); setMode('cheap'); setTi(ti + 1); setPhase('ready');
  };

  const M = MODES[mode];
  const last = rec[mode];

  return (
    <div className={`game mode-${mode}`}>
      <div className="hud">
        <div className="task-dots">
          {TASKS.map((t, k) => <span key={t.id} className={`td ${k < ti ? 'past' : k === ti ? 'now' : ''}`}>{k < ti ? '✓' : t.icon}</span>)}
        </div>
        <div className={`mode-badge ${mode}`}><span>{M.icon}</span>{M.label}</div>
      </div>

      <AnimatePresence mode="wait">
        {phase === 'ready' && (
          <motion.div key={`ready-${ti}-${mode}`} className="ready" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} transition={{ duration: 0.35, ease }} onClick={() => setPhase('play')}>
            <span className="ready-task">Task {ti + 1} of {TASKS.length} · {M.round}</span>
            <span className="ready-icon">{task.icon}</span>
            <h2 className="title sm">{task.title}</h2>
            <div className={`ready-laptop ${mode}`}>
              <small>Playing on</small>
              <b>{M.icon} {M.label}</b>
            </div>
            <Countdown />
          </motion.div>
        )}

        {(phase === 'play' || phase === 'done') && (
          <motion.div key={`play-${ti}-${mode}`} className="play" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="instr">{task.instr}</div>
            <div className="mg-wrap">
              {task.id === 'blur' && <MgBlur mode={mode} onEnd={end} />}
              {task.id === 'captions' && <MgCaptions mode={mode} onEnd={end} />}
              {task.id === 'photo' && <MgPhoto mode={mode} onEnd={end} />}
              {task.id === 'battery' && <MgBattery mode={mode} onEnd={end} />}
              <AnimatePresence>
                {phase === 'done' && last && (
                  <motion.div className={`outcome ${last.win ? 'win' : 'lose'}`} initial={{ opacity: 0, scale: 1.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>
                    <b>{last.win ? '✅ NAILED IT' : '❌ FAILED'}</b>
                    <span>{last.msg}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {phase === 'why' && (
          <motion.div key={`why-${ti}`} className="why-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }}>
            <span className="ready-task">Task {ti + 1} result</span>
            <h2 className="title sm">{task.icon} {task.title}</h2>
            <div className="vs-rows">
              <div className={`vs-row ${rec.cheap?.win ? 'win' : 'lose'}`}><span>🐌 Regular laptop</span><b>{rec.cheap?.win ? '✅' : '❌'}</b><small>{rec.cheap?.msg}</small></div>
              <div className={`vs-row ${rec.ai?.win ? 'win' : 'lose'}`}><span>⚡ Intel AI PC</span><b>{rec.ai?.win ? '✅' : '❌'}</b><small>{rec.ai?.msg}</small></div>
            </div>
            <div className="why-box"><span className="feat">{task.feature}</span><p><b>Why?</b> {task.why}</p></div>
            <Cta onClick={next} className="wide">{ti + 1 >= TASKS.length ? 'See final score 🏆' : 'Next task →'}</Cta>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Countdown() {
  const [n, setN] = useState(3);
  useEffect(() => {
    const iv = setInterval(() => setN((v) => { if (v > 1) sfx.tap(); return Math.max(1, v - 1); }), 600);
    return () => clearInterval(iv);
  }, []);
  return <motion.div key={n} className="count" initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{n}</motion.div>;
}

function TimeBar({ ms }) {
  return <div className="timebar"><i style={{ animationDuration: `${ms}ms` }} /></div>;
}

/* shared: run a handler with lag on the regular laptop */
function useAct(mode) {
  const [pending, setPending] = useState(false);
  const act = (fn) => {
    sfx.tap(); buzz(8);
    if (mode === 'ai') { fn(); return; }
    setPending(true);
    setTimeout(() => { setPending(false); fn(); }, LAG);
  };
  return [act, pending];
}

function useOnce(onEnd) {
  const done = useRef(false);
  return (win, msg) => { if (done.current) return; done.current = true; onEnd(win, msg); };
}

/* ---------- 1 · Blur before the call ---------- */
function MgBlur({ mode, onEnd }) {
  const DUR = 3200;
  const [blurred, setBlurred] = useState(false);
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState(false);
  const [left, setLeft] = useState(3);
  const st = useRef({ blurred: false, busy: false });
  const finish = useOnce(onEnd);
  const [act, pending] = useAct(mode);

  useEffect(() => {
    const iv = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000);
    const t = setTimeout(() => {
      setLive(true);
      const { blurred: b, busy: bz } = st.current;
      setTimeout(() => finish(b, b ? 'Blurred instantly. Looking clean 😎' : bz ? 'Blur was still loading. Everyone saw your messy room 😬' : 'Too slow! You didn\'t tap in time'), 900);
    }, DUR);
    return () => { clearInterval(iv); clearTimeout(t); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const tap = () => {
    if (st.current.blurred || st.current.busy || live) return;
    act(() => {
      if (mode === 'ai') { st.current.blurred = true; setBlurred(true); return; }
      st.current.busy = true; setBusy(true);
      setTimeout(() => { setBlurred(true); setBusy(false); }, 3200);
    });
  };

  return (
    <>
      <TimeBar ms={DUR} />
      <div className={`mg call ${live ? 'live' : ''}`}>
        <div className={`room ${blurred ? 'blurred' : ''}`}>
          <span style={{ left: '8%', top: '14%' }}>🧦</span><span style={{ right: '10%', top: '10%' }}>🍕</span>
          <span style={{ left: '12%', bottom: '18%' }}>📦</span><span style={{ right: '8%', bottom: '22%' }}>👕</span>
          <span style={{ left: '44%', top: '6%' }}>🗑️</span>
        </div>
        <span className="me">🧑‍💻</span>
        <div className="call-tag">{live ? <><i className="rec" /> LIVE</> : `Call starts in ${left}s`}</div>
        {busy && <div className="busy">⏳ Processing on CPU…</div>}
      </div>
      <button className={`mg-btn ${pending ? 'pending' : ''}`} onClick={tap} disabled={blurred || busy || live}>
        {pending ? '⏳ …' : blurred ? '✓ Blurred' : busy ? 'Working…' : 'BLUR BACKGROUND'}
      </button>
    </>
  );
}

/* ---------- 2 · Captions when Wi-Fi dies ---------- */
const WORDS = ['Neural networks', 'learn patterns', 'from data. Each', 'layer adds', 'more detail…'];
function MgCaptions({ mode, onEnd }) {
  const DUR = 4300;
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [wifi, setWifi] = useState(true);
  const [lines, setLines] = useState(0);
  const st = useRef({ on: false, busy: false });
  const finish = useOnce(onEnd);
  const [act, pending] = useAct(mode);

  useEffect(() => {
    const w = setTimeout(() => setWifi(false), 1000);
    const t = setTimeout(() => {
      const { on: o, busy: b } = st.current;
      finish(o, o ? 'Captions kept going with zero internet 🎙️' : b ? 'Cloud captions need internet. Dead when Wi-Fi died 📵' : 'You didn\'t turn captions on');
    }, DUR);
    return () => { clearTimeout(w); clearTimeout(t); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!on) return;
    const iv = setInterval(() => setLines((n) => Math.min(WORDS.length, n + 1)), 500);
    return () => clearInterval(iv);
  }, [on]);

  const tap = () => {
    if (st.current.on || st.current.busy) return;
    act(() => {
      if (mode === 'ai') { st.current.on = true; setOn(true); }
      else { st.current.busy = true; setBusy(true); }
    });
  };

  return (
    <>
      <TimeBar ms={DUR} />
      <div className="mg lecture">
        <div className={`wifi-pill ${wifi ? '' : 'down'}`}>{wifi ? '📶 Wi-Fi on' : '📵 Wi-Fi died'}</div>
        <span className="prof">👨‍🏫</span>
        <div className="bubble">blah blah blah <i>at 2x speed</i></div>
        <div className="caption-box">
          {on && <span className="npu-chip-sm">⚡ NPU · offline</span>}
          {on && WORDS.slice(0, lines).map((w) => <motion.span key={w} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>{w} </motion.span>)}
          {busy && <span className="cap-err">{wifi ? '☁️ Connecting to cloud…' : '❌ No internet. Captions unavailable'}</span>}
          {!on && !busy && <span className="cap-empty">Captions off</span>}
        </div>
      </div>
      <button className={`mg-btn ${pending ? 'pending' : ''}`} onClick={tap} disabled={on || busy}>
        {pending ? '⏳ …' : on ? '✓ Captions on' : busy ? 'Waiting for cloud…' : 'TURN ON LIVE CAPTIONS'}
      </button>
    </>
  );
}

/* ---------- 3 · Erase the photobomber ---------- */
function MgPhoto({ mode, onEnd }) {
  const DUR = 4200;
  const [erased, setErased] = useState(false);
  const [up, setUp] = useState(false);
  const finish = useOnce(onEnd);
  const [act, pending] = useAct(mode);
  const st = useRef({ started: false });

  useEffect(() => {
    const t = setTimeout(() => finish(false, st.current.started ? 'Still uploading your selfie to a cloud server 📤' : 'The stranger is still in your photo 🕺'), DUR);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const tap = () => {
    if (st.current.started) return;
    st.current.started = true;
    act(() => {
      if (mode === 'ai') {
        setErased(true);
        setTimeout(() => finish(true, 'Erased instantly, right on your laptop 🔒'), 900);
      } else {
        setUp(true);
        setTimeout(() => { setErased(true); setTimeout(() => finish(false, 'Erased, but only after uploading your selfie to a server 📤'), 700); }, 1700);
      }
    });
  };

  return (
    <>
      <TimeBar ms={DUR} />
      <div className="mg selfie">
        <div className="photo-frame">
          <span className="me-big">🤳</span>
          <AnimatePresence>
            {!erased && (
              <motion.button className={`stranger ${pending ? 'pending' : ''}`} onClick={tap} exit={{ scale: 0, opacity: 0, rotate: 30 }} transition={{ duration: 0.3 }} aria-label="Erase the stranger">
                🕺<small>tap me</small>
              </motion.button>
            )}
          </AnimatePresence>
          {erased && mode === 'ai' && <motion.span className="poof" initial={{ scale: 0 }} animate={{ scale: [0, 1.4, 1] }}>✨🔒</motion.span>}
        </div>
        {up && !erased && (
          <div className="upload">
            <span>📤 Uploading photo to cloud server…</span>
            <div className="up-bar"><i /></div>
          </div>
        )}
        {erased && <div className={`photo-note ${mode}`}>{mode === 'ai' ? '🔒 Edited on this laptop. Never uploaded.' : '🌍 Edited on a remote server'}</div>}
      </div>
    </>
  );
}

/* ---------- 4 · Battery to midnight ---------- */
function MgBattery({ mode, onEnd }) {
  const cfg = mode === 'ai' ? { start: 46, drain: 0.2, step: 9 } : { start: 14, drain: 0.5, step: 5 };
  const [prog, setProg] = useState(0);
  const [batt, setBatt] = useState(cfg.start);
  const finish = useOnce(onEnd);
  const [act, pending] = useAct(mode);
  const st = useRef({ prog: 0, over: false });

  useEffect(() => {
    const iv = setInterval(() => {
      setBatt((b) => {
        const nb = b - cfg.drain;
        if (nb <= 0 && !st.current.over) { st.current.over = true; finish(false, `Battery died at ${Math.round(st.current.prog)}%. Assignment gone 💀`); }
        return Math.max(0, nb);
      });
    }, 100);
    const t = setTimeout(() => { if (!st.current.over) { st.current.over = true; finish(false, 'Out of time! Tap faster next round'); } }, 6500);
    return () => { clearInterval(iv); clearTimeout(t); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const tap = () => {
    if (st.current.over) return;
    act(() => {
      if (st.current.over) return;
      const np = Math.min(100, st.current.prog + cfg.step);
      st.current.prog = np; setProg(np);
      if (np >= 100) { st.current.over = true; finish(true, 'Submitted at 11:58 PM with battery to spare ✅'); }
    });
  };

  const dead = batt <= 0;
  const tone = batt > 30 ? 'ok' : batt > 12 ? 'warn' : 'low';
  return (
    <>
      <div className={`mg battery ${dead ? 'dead' : ''}`}>
        <div className="clock">🕚 11:4{Math.min(9, Math.floor(prog / 12))} PM</div>
        <div className={`big-batt ${tone}`}><span className="bb-body"><i style={{ width: `${batt}%` }} /></span><b>{Math.round(batt)}%</b></div>
        <div className="doc-line"><span>📝 Assignment.docx</span><b>{Math.round(prog)}%</b></div>
        <div className="doc-track"><i style={{ width: `${prog}%` }} /></div>
        {dead && <div className="dead-screen">💀 Battery dead</div>}
      </div>
      <button className={`mg-btn mash ${pending ? 'pending' : ''}`} onClick={tap} disabled={dead}>
        {pending ? '⏳ lagging…' : 'TAP TAP TAP ⌨️'}
      </button>
    </>
  );
}
