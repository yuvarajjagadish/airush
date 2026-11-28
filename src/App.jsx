import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { setSound } from './sfx';
import { Background, ease } from './components/ui';
import Intro from './screens/Intro';
import Game from './screens/Game';
import Results from './screens/Results';
import Final from './screens/Final';
import Workload from './screens/Workload';
import Arena from './screens/Arena';

const IDLE_MS = 90000;
const page = {
  initial: { opacity: 0, y: 24, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -20, filter: 'blur(6px)' },
  transition: { duration: 0.45, ease },
};

export default function App() {
  const [screen, setScreen] = useState('intro');
  const [results, setResults] = useState([]);
  const [persona, setPersona] = useState(null);
  const [mode, setMode] = useState('cheap');
  const [sound, setSoundOn] = useState(true);
  const idle = useRef(null);

  useEffect(() => setSound(sound), [sound]);

  const go = useCallback((s) => { setScreen(s); window.scrollTo({ top: 0, behavior: 'smooth' }); }, []);
  const restart = useCallback(() => { setResults([]); setPersona(null); go('intro'); }, [go]);

  useEffect(() => {
    const arm = () => {
      clearTimeout(idle.current);
      if (screen !== 'intro') idle.current = setTimeout(restart, IDLE_MS);
    };
    arm();
    const evs = ['pointerdown', 'keydown', 'touchstart'];
    evs.forEach((e) => window.addEventListener(e, arm, { passive: true }));
    return () => { clearTimeout(idle.current); evs.forEach((e) => window.removeEventListener(e, arm)); };
  }, [screen, restart]);

  const bg = screen === 'game' ? (mode === 'ai' ? 'final' : 'date') : screen === 'results' ? 'report' : screen === 'workload' ? 'workload' : screen === 'arena' ? 'arena' : screen;

  return (
    <MotionConfig reducedMotion="user">
      <div className={`app scene-${bg}`}>
        <Background screen={bg} />
        <header className="topbar">
          <button className="logo" onClick={restart} aria-label="Restart AI Rush">
            <span className="logo-mark">⚡</span><span>AI<b>Rush</b></span>
          </button>
          <nav className="topnav" aria-label="Primary navigation">
            <button className={screen === 'intro' ? 'active' : ''} onClick={restart}>HOME</button>
            <button className={screen === 'game' ? 'active' : ''} onClick={() => go('game')}>EXPERIENCE</button>
            <button className={screen === 'workload' ? 'active' : ''} onClick={() => go('workload')}>WORKLOAD INTELLIGENCE</button>
            <button className={screen === 'arena' ? 'active' : ''} onClick={() => go('arena')}>AI PC ARENA</button>
          </nav>
          <button className="sound" onClick={() => setSoundOn((s) => !s)} aria-label={sound ? 'Mute sound' : 'Turn sound on'}>{sound ? '🔊' : '🔇'}</button>
        </header>
        <main className={`stage ${screen === 'workload' || screen === 'arena' ? 'stage-wide' : ''}`}>
          <AnimatePresence mode="wait">
            <motion.section key={screen} className="screen" {...page}>
              {screen === 'intro' && <Intro onStart={() => go('game')} onWorkload={() => go('workload')} onArena={() => go('arena')} />}
              {screen === 'arena' && <Arena />}
              {screen === 'game' && <Game onMode={setMode} onFinish={(r) => { setResults(r); go('results'); }} />}
              {screen === 'results' && <Results results={results} onPick={(p) => { setPersona(p); go('final'); }} />}
              {screen === 'final' && <Final persona={persona} onRestart={restart} />}
              {screen === 'workload' && <Workload onFinishPersona={(p) => { setPersona(p); go('final'); }} />}
            </motion.section>
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  );
}
