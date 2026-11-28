export function calculateArenaAchievements(progress) {
  const completed = Object.keys(progress.completedBosses || {});
  const unlocked = new Set(progress.achievements || []);
  if (completed.length > 0) unlocked.add('first-blood');
  if (completed.includes('bottlenecker')) unlocked.add('silicon-scholar');
  if (completed.includes('cloud')) unlocked.add('cloud-conqueror');
  if (completed.includes('privacy')) unlocked.add('privacy-guardian');
  if (completed.includes('battery')) unlocked.add('power-master');
  if (completed.length === 4) unlocked.add('ai-legend');
  if (progress.perfectRuns > 0) unlocked.add('perfect-run');
  if (progress.speedDemonWins > 0) unlocked.add('speed-demon');
  return [...unlocked];
}
