import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';

export const ease = [0.22, 1, 0.36, 1];

export const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function burst(colors = ['#FF6B2C', '#FFB547', '#22E39B', '#FFF4EC']) {
  if (reduceMotion()) return;
  const o = { particleCount: 80, spread: 75, startVelocity: 48, colors, scalar: 1.05, ticks: 220 };
  confetti({ ...o, origin: { x: 0.15, y: 0.75 }, angle: 60 });
  confetti({ ...o, origin: { x: 0.85, y: 0.75 }, angle: 120 });
}

/* ----- Scene background: glow layers move with each screen ----- */

const SCENES = {
  intro:  { a: [50, 18, 1.15], b: [12, 85, 0.9], c: [88, 70, 0.7], hue: 'ember' },
  vibe:   { a: [15, 25, 1],    b: [90, 30, 0.8], c: [50, 95, 0.9], hue: 'ember' },
  swipe:  { a: [50, 45, 1.2],  b: [5, 10, 0.7],  c: [95, 90, 0.7], hue: 'ember' },
  match:  { a: [50, 40, 1.4],  b: [20, 80, 1],  c: [80, 20, 1],   hue: 'rose' },
  date:   { a: [50, 70, 0.9],  b: [0, 15, 0.7],  c: [100, 15, 0.7], hue: 'dusk' },
  report: { a: [30, 30, 1],    b: [80, 60, 1],   c: [50, 100, 0.8], hue: 'split' },
  final:  { a: [50, 25, 1.3],  b: [10, 90, 0.9], c: [90, 85, 0.9], hue: 'blue' },
  workload: { a: [35, 20, 1.25], b: [85, 55, 0.9], c: [15, 90, 0.85], hue: 'blue' },
  arena: { a: [50, 18, 1.35], b: [12, 78, 0.9], c: [88, 82, 0.85], hue: 'arena' },
};

const HUES = {
  ember: ['#FF6B2C', '#FF3D1F', '#FFB547'],
  rose:  ['#FF6B2C', '#FF5C8A', '#FFB547'],
  dusk:  ['#C2410C', '#7C2D12', '#FF6B2C'],
  split: ['#FF6B2C', '#0071C5', '#FFB547'],
  blue:  ['#0071C5', '#00C7FD', '#FF6B2C'],
  arena: ['#006AFF', '#8A5CFF', '#00C7FD'],
};

export function Background({ screen }) {
  const s = SCENES[screen] || SCENES.intro;
  const h = HUES[s.hue];
  const t = { duration: 1.6, ease };
  const orb = (k, i) => ({ left: `${s[k][0]}%`, top: `${s[k][1]}%`, scale: s[k][2], backgroundColor: h[i] });
  return (
    <div className="bg" aria-hidden>
      <motion.div className="orb o1" animate={orb('a', 0)} transition={t} />
      <motion.div className="orb o2" animate={orb('b', 1)} transition={t} />
      <motion.div className="orb o3" animate={orb('c', 2)} transition={t} />
      <div className="horizon" />
      <div className="grain" />
      <div className="vignette" />
    </div>
  );
}

/* ----- Laptop render ----- */

export function LaptopArt({ theme, size = 'md', children, off = false, tilt = true }) {
  return (
    <div className={`lt ${theme} ${size} ${tilt ? 'tilt' : ''}`}>
      <div className="lt-lid">
        <div className={`lt-screen ${off ? 'off' : ''}`}>
          {children ?? <Wallpaper theme={theme} />}
          <span className="lt-glare" />
        </div>
        <span className="lt-cam" />
      </div>
      <div className="lt-deck"><span className="lt-keys" /><span className="lt-pad" /></div>
      <div className="lt-lip" />
      <div className="lt-shadow" />
    </div>
  );
}

function Wallpaper({ theme }) {
  if (theme === 'intel') return (
    <div className="wp wp-intel">
      <span className="pulse p1" /><span className="pulse p2" />
      <div className="npu-chip"><b>NPU</b></div>
      <small>Core Ultra</small>
    </div>
  );
  if (theme === 'pinky') return <div className="wp wp-pinky"><span>🎀</span><i>✦</i><i>✦</i><i>✦</i></div>;
  if (theme === 'blaze') return <div className="wp wp-blaze"><b>RGB</b></div>;
  return <div className="wp wp-bob"><span>🫠</span><div className="slowbar"><i /></div></div>;
}

/* ----- Brains meter: five neurons ----- */

export function BrainsMeter({ value = 0, locked = false, big = false, delay = 0 }) {
  return (
    <div className={`brains ${locked ? 'locked' : ''} ${big ? 'big' : ''}`}>
      <div className="neurons">
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.span key={i} className={`neuron ${!locked && i < value ? 'on' : ''}`}
            initial={locked ? false : { scale: 0.4, opacity: 0.3 }}
            animate={locked ? undefined : { scale: 1, opacity: 1 }}
            transition={{ delay: delay + i * 0.12, type: 'spring', stiffness: 400, damping: 14 }}>
            {i < 4 && <em className="synapse" />}
          </motion.span>
        ))}
      </div>
    </div>
  );
}

export function Eyebrow({ children }) {
  return <div className="eyebrow">{children}</div>;
}

export function Cta({ children, onClick, variant = 'ember', className = '', ...rest }) {
  return (
    <motion.button className={`cta ${variant} ${className}`} whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }} onClick={onClick} {...rest}>
      <span className="cta-shine" />
      <span className="cta-label">{children}</span>
    </motion.button>
  );
}
