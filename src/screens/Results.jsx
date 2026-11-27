import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { PERSONAS } from '../data';
import { burst, ease } from '../components/ui';
import { sfx, buzz } from '../sfx';

export default function Results({ results, onPick }) {
  const cheap = results.filter((r) => r.cheap?.win).length;
  const ai = results.filter((r) => r.ai?.win).length;
  const n = results.length;

  useEffect(() => {
    const t = setTimeout(() => { sfx.match(); buzz([30, 50, 30]); burst(['#00C7FD', '#0071C5', '#FFB547', '#FFF4EC']); }, 500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="results">
      <span className="ready-task">Final score</span>
      <h2 className="title">Same tasks. <span className="serif">Different story.</span></h2>

      <div className="score-duel">
        <motion.div className="sd lose" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, ease }}>
          <span>🐌 Regular laptop</span>
          <b>{cheap}<small>/{n}</small></b>
        </motion.div>
        <div className="sd-vs">vs</div>
        <motion.div className="sd win" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35, ease }}>
          <span>⚡ Intel AI PC</span>
          <b>{ai}<small>/{n}</small></b>
        </motion.div>
      </div>

      <div className="res-table">
        <div className="res-row res-head"><span className="rr-task">Task</span><span>🐌</span><span>⚡</span></div>
        {results.map((r, i) => (
          <motion.div key={r.task.id} className="res-row" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.1 }}>
            <span className="rr-task">{r.task.icon} {r.task.feature}</span>
            <span className={r.cheap?.win ? 'ok' : 'no'}>{r.cheap?.win ? '✅' : '❌'}</span>
            <span className={r.ai?.win ? 'ok' : 'no'}>{r.ai?.win ? '✅' : '❌'}</span>
          </motion.div>
        ))}
      </div>
      <p className="fine">Illustrative demo of AI PC capabilities. Real performance depends on the laptop model.</p>

      <motion.div className="pick" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}>
        <h3>Who are you? <span className="serif">Get your perfect AI PC</span></h3>
        <div className="pick-grid">
          {PERSONAS.map((p) => (
            <motion.button key={p.id} className="pick-chip" style={{ '--c': p.color }} whileTap={{ scale: 0.94 }} onClick={() => { sfx.tap(); onPick(p); }}>
              <span>{p.emoji}</span>{p.label}
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
