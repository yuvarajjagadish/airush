import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { PERSONAS } from '../data';
import { LaptopArt, burst, ease } from '../components/ui';
import { sfx, buzz } from '../sfx';

export default function Final({ persona, onRestart }) {
  const p = persona || PERSONAS[0];
  const [code] = useState(() => Math.random().toString(36).slice(2, 6).toUpperCase());

  useEffect(() => {
    const t1 = setTimeout(() => { sfx.match(); buzz([30, 60, 30]); burst(['#00C7FD', '#0071C5', '#FF6B2C', '#FFF4EC']); }, 700);
    const t2 = setTimeout(() => burst(['#00C7FD', '#FFF4EC', p.color]), 1600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="final" style={{ '--c': p.color }}>
      <div className="final-hero">
        <motion.div className="final-avatars" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <motion.span className="fa you" initial={{ x: -80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 14 }}>{p.emoji}</motion.span>
          <motion.span className="fa heart" initial={{ scale: 0 }} animate={{ scale: [0, 1.4, 1] }} transition={{ delay: 0.5, duration: 0.6 }}>♥</motion.span>
          <motion.span className="fa them" initial={{ x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 14 }}>💙</motion.span>
        </motion.div>
        <motion.h2 className="final-title" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, type: 'spring', stiffness: 180, damping: 13 }}>
          <span className="small-caps">It's a</span>
          <span className="serif huge">match</span>
        </motion.h2>
        <p className="lede center">Here's the Intel AI PC built for the <b style={{ color: p.color }}>{p.label}</b> life.</p>
      </div>

      <motion.div className="match-laptop" initial={{ opacity: 0, y: 30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.9, duration: 0.8, ease }}>
        <span className="halo" />
        <LaptopArt theme="intel" size="lg" />
      </motion.div>

      <motion.div className="rec" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, ease }}>
        <h3 className="rec-title">{p.rec.title}</h3>
        <div className="rec-chip">{p.rec.chip}</div>
        <p className="rec-why"><span className="serif">Why you two work:</span> {p.why}</p>
        <ul className="rec-points">
          {p.rec.points.map(([e, t], i) => (
            <motion.li key={t} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.3 + i * 0.12, ease }}>
              <span>{e}</span>{t}
            </motion.li>
          ))}
        </ul>
        <p className="series-note">Powered by Intel Core Ultra Series 3 · NPU up to 50 TOPS · up to 180 platform TOPS*</p>
      </motion.div>

      <motion.div className="ticket" initial={{ opacity: 0, y: 30, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: -1.5 }} transition={{ delay: 1.6, type: 'spring', stiffness: 120, damping: 14 }}>
        <div className="tk-main">
          <span className="tk-eyebrow">AI Rush ticket · Admit one</span>
          <b className="tk-title">Try your AI PC in store</b>
          <span className="tk-row"><small>Ask for</small>{p.rec.title}</span>
          <span className="tk-row"><small>Your vibe</small>{p.emoji} {p.label}</span>
          <span className="tk-code">MATCH-{code}</span>
        </div>
        <div className="tk-stub">
          <QRCodeSVG value={`AI Rush match | ${p.rec.title} | ${p.label} | Code ${code}`} size={104} bgColor="#FFF4EC" fgColor="#140602" level="M" />
          <small>Scan or show</small>
        </div>
      </motion.div>

      <motion.div className="next-step" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>
        <span className="ns-num">Next</span>
        <p>Show this ticket to a store expert. They'll show you this AI PC. Look for the <b>Intel Core Ultra</b> sticker.</p>
      </motion.div>

      <button className="ghost" onClick={() => { sfx.tap(); onRestart(); }}>↻ Play again</button>
      <p className="fine">*Intel published figures (up to). Results vary by laptop design, configuration and usage.</p>
    </div>
  );
}
