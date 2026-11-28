import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { BOSSES } from '../data/bossChallenges';
import { ARENA_MISSIONS } from '../data/arenaMissions';
import { ACHIEVEMENTS } from '../data/achievements';
import { ARENA_LEVELS } from '../data/arenaLevels';
import { useArenaProgress } from '../hooks/useArenaProgress';
import { getArenaLevel, calculateBattleXp } from '../engine/xpEngine';
import { shuffleQuestions, applyAnswer } from '../engine/battleEngine';
import { Cta, ease } from '../components/ui';

export default function Arena() {
  const { progress, completeMission, recordBattle } = useArenaProgress();
  const [view, setView] = useState('dashboard');
  const [activeBoss, setActiveBoss] = useState(null);
  const [activeMission, setActiveMission] = useState(null);
  const [unlockNotice, setUnlockNotice] = useState(null);
  const previousAchievements = useRef(progress.achievements);
  useEffect(() => {
    const newest = progress.achievements.find((id) => !previousAchievements.current.includes(id));
    previousAchievements.current = progress.achievements;
    if (newest) {
      const achievement = ACHIEVEMENTS.find((item) => item.id === newest);
      if (achievement) setUnlockNotice(achievement);
      const timer = setTimeout(() => setUnlockNotice(null), 4200);
      return () => clearTimeout(timer);
    }
  }, [progress.achievements]);
  const level = getArenaLevel(progress.totalXp);
  const completedCount = Object.keys(progress.completedBosses).length;
  const missionCount = Object.keys(progress.completedMissions || {}).length;
  const arenaProgress = Math.round(((completedCount * 4 + missionCount * 3) / (16 + 9)) * 100);

  const startBoss = (boss) => {
    if (!progress.unlockedBosses.includes(boss.id)) return;
    setActiveBoss(boss);
    setView('battle');
  };

  return (
    <div className="arena-screen">
      <AnimatePresence>
        {unlockNotice && (
          <motion.div className="achievement-toast" initial={{ opacity: 0, y: -20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12 }}>
            <span>{unlockNotice.icon}</span><div><small>ACHIEVEMENT UNLOCKED</small><b>{unlockNotice.name}</b></div>
          </motion.div>
        )}
      </AnimatePresence>
      {view === 'dashboard' && (
        <ArenaDashboard
          progress={progress}
          level={level}
          completedCount={completedCount}
          missionCount={missionCount}
          arenaProgress={arenaProgress}
          onStartBoss={startBoss}
          onMission={(mission) => { setActiveMission(mission); setView('mission'); }}
        />
      )}
      {view === 'battle' && activeBoss && (
        <BossBattle
          boss={activeBoss}
          progress={progress}
          onExit={() => setView('dashboard')}
          onComplete={recordBattle}
        />
      )}
      {view === 'mission' && activeMission && (
        <Mission
          mission={activeMission}
          progress={progress}
          onComplete={completeMission}
          onExit={() => setView('dashboard')}
        />
      )}
    </div>
  );
}

function ArenaDashboard({ progress, level, completedCount, missionCount, arenaProgress, onStartBoss, onMission }) {
  return (
    <div className="arena-dashboard">
      <section className="arena-hero">
        <div>
          <span className="arena-eyebrow">AI PC ARENA</span>
          <h1>Enter the <em>Silicon Arena</em></h1>
          <p>Test your AI PC knowledge. Unlock missions. Defeat every boss.</p>
        </div>
        <div className="player-level">
          <div className="level-orbit"><b>{level.current.level}</b></div>
          <span>LEVEL {level.current.level}</span>
          <strong>{level.current.name}</strong>
        </div>
      </section>

      <section className="arena-stats">
        <div><span>TOTAL XP</span><b>{progress.totalXp}</b></div>
        <div><span>NEXT LEVEL</span><b>{level.next ? `${level.next.minXp - progress.totalXp} XP` : 'MAX LEVEL'}</b></div>
        <div><span>BOSSES</span><b>{completedCount} / 4</b></div>
        <div><span>MISSIONS</span><b>{missionCount} / 3</b></div>
      </section>

      <div className="arena-xp">
        <div><span>ARENA PROGRESS</span><b>{arenaProgress}%</b></div>
        <div className="arena-xp-track"><motion.i initial={{ width: 0 }} animate={{ width: `${arenaProgress}%` }} transition={{ duration: 0.7, ease }} /></div>
      </div>

      <section>
        <div className="arena-section-title"><div><span>BOSS CHAPTERS</span><h2>Challenge the Arena</h2></div><b>{completedCount}/4 defeated</b></div>
        <div className="boss-grid">
          {BOSSES.map((boss, index) => {
            const unlocked = progress.unlockedBosses.includes(boss.id);
            const completed = Boolean(progress.completedBosses[boss.id]);
            return (
              <motion.article key={boss.id} className={`boss-card ${!unlocked ? 'locked' : ''}`} style={{ '--boss': boss.color }} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.07 }}>
                <div className="boss-emblem"><span>{boss.icon}</span>{completed && <i>✓</i>}</div>
                <div className="boss-card-copy"><span>{boss.difficulty} · {boss.subtitle}</span><h3>{boss.name}</h3><p>{boss.questions.length} knowledge challenges</p></div>
                <div className="boss-card-foot">
                  <b>{boss.reward} XP reward</b>
                  <button type="button" disabled={!unlocked} onClick={() => onStartBoss(boss)}>{completed ? 'Battle again' : unlocked ? 'Enter battle' : 'Locked'} <span>{unlocked ? '→' : '🔒'}</span></button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      <section className="mission-section">
        <div className="arena-section-title"><div><span>QUICK MISSIONS</span><h2>Train before the bosses</h2></div></div>
        <div className="mission-grid">
          {ARENA_MISSIONS.map((mission) => {
            const completed = Boolean(progress.completedMissions?.[mission.id]);
            return (
              <article key={mission.id} className={completed ? 'complete' : ''}>
                <span className="mission-icon">{completed ? '✓' : mission.icon}</span>
                <div><h3>{mission.name}</h3><p>{mission.instruction}</p></div>
                <button type="button" onClick={() => onMission(mission)}>{completed ? 'Review' : 'Start'} · {mission.reward} XP</button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="achievement-section">
        <div className="arena-section-title"><div><span>ACHIEVEMENT VAULT</span><h2>Collection</h2></div><b>{progress.achievements.length}/{ACHIEVEMENTS.length}</b></div>
        <div className="achievement-grid">
          {ACHIEVEMENTS.map((achievement) => {
            const unlocked = progress.achievements.includes(achievement.id);
            return (
              <article key={achievement.id} className={unlocked ? 'unlocked' : ''}>
                <span>{achievement.icon}</span><div><b>{achievement.name}</b><small>{achievement.description}</small></div>
              </article>
            );
          })}
        </div>
      </section>

      <EvolutionTree totalXp={progress.totalXp} />
    </div>
  );
}

function EvolutionTree({ totalXp }) {
  const level = getArenaLevel(totalXp);
  return (
    <section className="evolution-section">
      <div className="arena-section-title"><div><span>EVOLUTION PATH</span><h2>Your journey</h2></div></div>
      <div className="evolution-tree">
        {ARENA_LEVELS.map((item) => (
          <div key={item.level} className={item.level < level.current.level ? 'past' : item.level === level.current.level ? 'current' : ''}>
            <span>{item.level}</span><b>{item.name}</b><small>{item.minXp} XP</small>
          </div>
        ))}
      </div>
    </section>
  );
}

function BossBattle({ boss, progress, onExit, onComplete }) {
  const questions = useMemo(() => shuffleQuestions(boss.questions, 6), [boss]);
  const [state, setState] = useState({
    health: boss.health, lives: 3, questionIndex: 0, questions,
    correctCount: 0, incorrectCount: 0, damage: boss.damage, secondsRemaining: boss.seconds,
  });
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [result, setResult] = useState(null);
  const [recorded, setRecorded] = useState(false);
  const [attack, setAttack] = useState(false);

  useEffect(() => {
    if (!boss.seconds || result || feedback) return undefined;
    const timer = setInterval(() => {
      setState((old) => {
        if (old.secondsRemaining <= 1) {
          clearInterval(timer);
          setResult({ victory: false, reason: 'Time expired', score: 0, secondsRemaining: 0, incorrectCount: old.incorrectCount, rewardXp: 0 });
          return { ...old, secondsRemaining: 0 };
        }
        return { ...old, secondsRemaining: old.secondsRemaining - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [boss.seconds, result, feedback]);

  useEffect(() => {
    if (result && result.victory && !recorded) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.7 }, colors: [boss.color, '#FFF4EC', '#8A5CFF'] });
    }
  }, [result, recorded, boss]);

  const answer = (index) => {
    if (selected !== null) return;
    setSelected(index);
    const next = applyAnswer(state, index);
    const question = state.questions[state.questionIndex];
    const correct = index === question.c;
    setState(next);
    setFeedback({ correct, explanation: question.explanation });
    if (!correct) {
      setAttack(true);
      setTimeout(() => setAttack(false), 650);
    }
  };

  const continueBattle = () => {
    const defeated = state.health <= 0;
    const noLives = state.lives <= 0;
    const completedQuestions = state.questionIndex + 1 >= state.questions.length;
    if (defeated || noLives || completedQuestions) {
      const victory = defeated && state.lives > 0;
      const accuracy = Math.round((state.correctCount / state.questions.length) * 100);
      const wasFirstAttempt = !progress.completedBosses[boss.id];
      const rewardXp = victory ? calculateBattleXp(boss, {
        correct: state.correctCount,
        total: state.questions.length,
        secondsRemaining: state.secondsRemaining,
        wasFirstAttempt,
      }) : 0;
      const battleResult = {
        victory,
        reason: victory ? 'Boss defeated' : noLives ? 'All lives lost' : 'Boss survived',
        score: accuracy,
        secondsRemaining: state.secondsRemaining,
        incorrectCount: state.incorrectCount,
        rewardXp,
        awardedXp: victory && !progress.completedBosses[boss.id] ? rewardXp : 0,
      };
      setResult(battleResult);
      if (!recorded) {
        onComplete(boss, battleResult);
        setRecorded(true);
      }
      return;
    }
    setSelected(null);
    setFeedback(null);
    setState((old) => ({ ...old, questionIndex: old.questionIndex + 1 }));
  };

  const retry = () => {
    setResult(null);
    setRecorded(false);
    setSelected(null);
    setFeedback(null);
    const retryQuestions = shuffleQuestions(boss.questions, 6);
    setState({ health: boss.health, lives: 3, questionIndex: 0, questions: retryQuestions, correctCount: 0, incorrectCount: 0, damage: boss.damage, secondsRemaining: boss.seconds });
  };

  const current = state.questions[state.questionIndex];
  if (result) {
    return (
      <BattleResult
        boss={boss}
        result={result}
        onRetry={retry}
        onExit={onExit}
      />
    );
  }

  return (
    <div className={`boss-battle ${attack ? 'boss-attacks' : ''}`} style={{ '--boss': boss.color }}>
      <div className="battle-header">
        <button type="button" className="battle-back" onClick={onExit}>← Arena</button>
        <div><span>{boss.difficulty} battle</span><h1>{boss.name}</h1></div>
        <div className="battle-lives" aria-label={`${state.lives} lives left`}>{[0, 1, 2].map((life) => <span key={life} className={life < state.lives ? 'full' : ''}>♥</span>)}</div>
      </div>

      <div className="boss-stage">
        <motion.div className="boss-avatar" animate={attack ? { x: [0, -12, 12, 0], rotate: [0, -3, 3, 0] } : { y: [0, -5, 0] }} transition={attack ? { duration: 0.5 } : { repeat: Infinity, duration: 2.4 }}>
          <span>{boss.icon}</span>
        </motion.div>
        <div className="boss-health">
          <div><span>{boss.name}</span><b>{state.health}/{boss.health}</b></div>
          <div className="health-track"><motion.i animate={{ width: `${(state.health / boss.health) * 100}%` }} transition={{ duration: 0.45 }} /></div>
        </div>
      </div>

      <section className="battle-question">
        <div className="question-meta">
          <span>QUESTION {state.questionIndex + 1} / {state.questions.length}</span>
          {boss.seconds && <b className={state.secondsRemaining <= 8 ? 'danger' : ''}>⏱ {state.secondsRemaining}s</b>}
        </div>
        <div className="battle-progress">{state.questions.map((_, index) => <i key={index} className={index < state.questionIndex ? 'past' : index === state.questionIndex ? 'current' : ''} />)}</div>
        <h2>{current.q}</h2>
        <div className="answer-grid">
          {current.a.map((answerText, index) => (
            <button
              type="button"
              key={answerText}
              disabled={selected !== null}
              className={`${selected === index ? (index === current.c ? 'correct' : 'incorrect') : ''} ${feedback && index === current.c ? 'correct' : ''}`}
              onClick={() => answer(index)}
            >
              <span>{String.fromCharCode(65 + index)}</span>{answerText}
            </button>
          ))}
        </div>
        <AnimatePresence>
          {feedback && (
            <motion.div className={`answer-feedback ${feedback.correct ? 'correct' : 'incorrect'}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <b>{feedback.correct ? 'Direct hit!' : 'Boss counterattack!'}</b>
              <p>{feedback.explanation}</p>
              <Cta onClick={continueBattle} variant={feedback.correct ? 'blue' : 'ember'}>{state.health <= 0 || state.lives <= 0 || state.questionIndex + 1 >= state.questions.length ? 'View result' : 'Continue'} →</Cta>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}

function BattleResult({ boss, result, onRetry, onExit }) {
  const alreadyCompleted = result.awardedXp === 0;
  return (
    <motion.div className={`battle-result ${result.victory ? 'victory' : 'defeat'}`} style={{ '--boss': boss.color }} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
      <span className="result-icon">{result.victory ? '♛' : '⌁'}</span>
      <span className="arena-eyebrow">{result.victory ? 'Arena secured' : 'Battle interrupted'}</span>
      <h1>{result.victory ? 'Victory!' : 'Defeat'}</h1>
      <p>{result.victory ? `${boss.name} has been defeated.` : 'Three lives are gone—or the clock ran out. Study the lesson and retry.'}</p>
      {result.victory && (
        <div className="reward-panel">
          <b>{result.awardedXp || 0}</b><span>XP earned</span>
          {alreadyCompleted && <small>First-win XP is already collected. Replays do not award XP.</small>}
        </div>
      )}
      <div className="result-actions">
        {!result.victory && <Cta onClick={onRetry} variant="blue">Retry battle</Cta>}
        <button type="button" className="ghost" onClick={onExit}>Return to Arena</button>
      </div>
    </motion.div>
  );
}

function Mission({ mission, progress, onComplete, onExit }) {
  const completed = Boolean(progress.completedMissions?.[mission.id]);
  const [selected, setSelected] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [awarded, setAwarded] = useState(false);

  const toggle = (index) => {
    if (submitted) return;
    setSelected((old) => old.includes(index) ? old.filter((item) => item !== index) : [...old, index]);
  };

  const submit = () => {
    setSubmitted(true);
    const exact = [...selected].sort().join('|') === [...mission.correct].sort().join('|');
    if (exact) {
      setAwarded(!completed);
      onComplete(mission);
    }
  };

  const correct = [...selected].sort().join('|') === [...mission.correct].sort().join('|');
  return (
    <div className="arena-mission">
      <button type="button" className="battle-back" onClick={onExit}>← Arena</button>
      <span className="arena-eyebrow">Mission · {mission.reward} XP</span>
      <h1>{mission.name}</h1>
      <p>{mission.instruction}</p>
      {completed && <div className="mission-complete-note">✓ Mission completed and XP collected</div>}
      <div className="mission-options">
        {mission.options.map((option, index) => (
          <button type="button" key={option} className={`${selected.includes(index) ? 'selected' : ''} ${submitted && mission.correct.includes(index) ? 'correct' : submitted ? 'dimmed' : ''}`} onClick={() => toggle(index)}>
            <span>{selected.includes(index) ? '✓' : '+'}</span>{option}
          </button>
        ))}
      </div>
      {!submitted ? (
        <Cta onClick={submit} variant="blue" disabled={selected.length === 0}>Submit mission</Cta>
      ) : (
        <motion.div className={`mission-feedback ${correct ? 'correct' : 'incorrect'}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <b>{correct ? 'Mission complete!' : 'Review the highlighted matches.'}</b>
          <p>{correct ? `You earned ${awarded ? mission.reward : 0} XP. These choices are now part of your Arena record.` : 'Try again after comparing each option with the mission objective.'}</p>
          <button type="button" className="ghost" onClick={() => { setSubmitted(false); setSelected([]); }}>Try again</button>
        </motion.div>
      )}
    </div>
  );
}
