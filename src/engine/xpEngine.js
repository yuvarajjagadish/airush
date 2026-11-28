import { ARENA_LEVELS } from '../data/arenaLevels';

export function getArenaLevel(totalXp) {
  let current = ARENA_LEVELS[0];
  for (const level of ARENA_LEVELS) {
    if (totalXp >= level.minXp) current = level;
  }
  const next = ARENA_LEVELS.find((level) => level.level === current.level + 1) || null;
  return { current, next, progress: next
    ? Math.max(0, Math.min(100, ((totalXp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100 };
}

export function calculateBattleXp(boss, { correct, total, secondsRemaining, wasFirstAttempt }) {
  if (secondsRemaining === null) secondsRemaining = 0;
  const accuracy = total ? correct / total : 0;
  const accuracyBonus = Math.round(accuracy * 50);
  const speedBonus = boss.seconds && secondsRemaining >= boss.seconds * 0.4 ? 50 : 0;
  const firstAttemptBonus = wasFirstAttempt ? 25 : 0;
  return boss.reward + accuracyBonus + speedBonus + firstAttemptBonus;
}
