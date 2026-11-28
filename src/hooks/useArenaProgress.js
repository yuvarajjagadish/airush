import { useEffect, useState } from 'react';
import { calculateArenaAchievements } from '../engine/achievementEngine';

const STORAGE_KEY = 'airush-arena-progress-v1';

const DEFAULT_PROGRESS = {
  totalXp: 0,
  completedBosses: {},
  unlockedBosses: ['bottlenecker'],
  achievements: [],
  bestBattleScores: {},
  totalBattles: 0,
  perfectRuns: 0,
  speedDemonWins: 0,
  completedMissions: {},
};

function isValidProgress(value) {
  return value && typeof value === 'object' &&
    Number.isFinite(value.totalXp) &&
    typeof value.completedBosses === 'object' &&
    Array.isArray(value.unlockedBosses) &&
    Array.isArray(value.achievements);
}

function loadProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!isValidProgress(stored)) return DEFAULT_PROGRESS;
    return { ...DEFAULT_PROGRESS, ...stored };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useArenaProgress() {
  const [progress, setProgress] = useState(loadProgress);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { /* storage unavailable */ }
  }, [progress]);

  const updateProgress = (updater) => setProgress((old) => {
    const next = typeof updater === 'function' ? updater(old) : { ...old, ...updater };
    return { ...next, achievements: calculateArenaAchievements(next) };
  });

  const completeMission = (mission) => updateProgress((old) => {
    if (old.completedMissions?.[mission.id]) return old;
    return {
      ...old,
      totalXp: old.totalXp + mission.reward,
      completedMissions: { ...old.completedMissions, [mission.id]: { reward: mission.reward, completedAt: Date.now() } },
    };
  });

  const recordBattle = (boss, result) => {
    let earnedXp = 0;
    let newlyCompleted = false;
    updateProgress((old) => {
      const alreadyCompleted = Boolean(old.completedBosses[boss.id]);
      newlyCompleted = result.victory && !alreadyCompleted;
      earnedXp = result.victory ? (alreadyCompleted ? 0 : result.rewardXp) : 0;
      if (result.victory && !alreadyCompleted) {
        const bossIndex = ['bottlenecker', 'cloud', 'privacy', 'battery'].indexOf(boss.id);
        const unlocked = new Set(old.unlockedBosses);
        if (bossIndex >= 0) {
          const nextId = ['bottlenecker', 'cloud', 'privacy', 'battery'][bossIndex + 1];
          if (nextId) unlocked.add(nextId);
        }
        const completedBosses = { ...old.completedBosses, [boss.id]: { score: result.score, completedAt: Date.now() } };
        const bestBattleScores = { ...old.bestBattleScores, [boss.id]: Math.max(old.bestBattleScores[boss.id] || 0, result.score) };
        return {
          ...old,
          totalXp: old.totalXp + earnedXp,
          completedBosses,
          unlockedBosses: [...unlocked],
          bestBattleScores,
          totalBattles: old.totalBattles + 1,
          perfectRuns: old.perfectRuns + (result.incorrectCount === 0 ? 1 : 0),
          speedDemonWins: old.speedDemonWins + (boss.seconds && result.secondsRemaining >= boss.seconds * 0.4 && result.incorrectCount === 0 ? 1 : 0),
        };
      }
      return { ...old, totalBattles: old.totalBattles + 1 };
    });
    return { earnedXp, newlyCompleted };
  };

  return { progress, updateProgress, completeMission, recordBattle };
}
