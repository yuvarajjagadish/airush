import { motion } from 'framer-motion';
import { Cta, ease } from '../components/ui';
import { sfx, buzz } from '../sfx';

const STEPS = [
  ['🐌', 'Play a task on a', 'regular laptop', 'slow'],
  ['⚡', 'Play the same task on an', 'Intel AI PC', 'fast'],
  ['🏆', 'See which one', 'actually wins', 'win'],
];

export default function Intro({ onStart, onWorkload, onArena }) {
  const start = () => { sfx.tap(); buzz(); onStart(); };
  return (
    <div className="intro">
      <motion.div className="rush-logo" initial={{ scale: 0.4, opacity: 0, rotate: -8 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 13 }}>
        <span className="bolt">⚡</span>
        <h1>AI <span className="serif">Rush</span></h1>
      </motion.div>

      <motion.p className="rush-tag" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        Same task. Two laptops.<br /><b>Feel the difference.</b>
      </motion.p>

      <div className="steps">
        {STEPS.map(([e, a, b, tone], i) => (
          <motion.div key={b} className={`step-card ${tone}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 + i * 0.15, duration: 0.5, ease }}>
            <span className="step-n">{i + 1}</span>
            <span className="step-e">{e}</span>
            <span className="step-t">{a}<br /><b>{b}</b></span>
          </motion.div>
        ))}
      </div>

      <motion.div className="hero-cta" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}>
        <Cta onClick={start} className="xl">Start the rush ⚡</Cta>
        {onWorkload && <button className="workload-home-link" onClick={onWorkload}>Discover your AI workload <span>→</span></button>}
        {onArena && <button className="arena-home-link" onClick={onArena}>Enter the AI PC Arena <span>⚔</span></button>}
        <div className="microcopy"><span className="live" /> 4 tasks · 90 seconds · No login</div>
      </motion.div>
    </div>
  );
}
