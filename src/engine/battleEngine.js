export function shuffleQuestions(questions, count = 6) {
  const copy = [...questions];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export function applyAnswer(state, selectedIndex) {
  const question = state.questions[state.questionIndex];
  const correct = selectedIndex === question.c;
  const nextLives = correct ? state.lives : state.lives - 1;
  const nextHealth = correct ? Math.max(0, state.health - state.damage) : state.health;
  return {
    ...state,
    lives: nextLives,
    health: nextHealth,
    correctCount: state.correctCount + (correct ? 1 : 0),
    incorrectCount: state.incorrectCount + (correct ? 0 : 1),
  };
}
