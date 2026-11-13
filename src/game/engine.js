export const BINS = ['blue', 'green', 'black', 'dropoff'];
export function shuffle(items, random = Math.random) {
 const copy = [...items];
 for (let i = copy.length - 1; i > 0; i--) {
  const j = Math.floor(random() * (i + 1));
  [copy[i], copy[j]] = [copy[j], copy[i]];
 }
 return copy;
}
export function createGame(items, random = Math.random) {
 if (!items.length) throw new Error('A game needs questions');
 const regular = items.filter(i => !i.boss), boss = items.filter(i => i.boss);
 return { items: [...shuffle(regular, random), ...boss], index: 0, answers: [], score: 0, streak: 0, bestStreak: 0, phase: 'question' };
}
export function answer(state, bin) {
 if (state.phase !== 'question' || !BINS.includes(bin)) return state;
 const item = state.items[state.index];
 const correct = item.bin === bin;
 const firstTry = !state.answers.some(a => a.id === item.id);
 const earned = correct && firstTry ? 100 : 0;
 const streak = firstTry ? (correct ? state.streak + 1 : 0) : state.streak;
 const record = { id: item.id, chosen: bin, correct };
 return { ...state, phase: 'feedback', lastAttempt: { ...record, earned }, score: state.score + earned, streak, bestStreak: Math.max(streak, state.bestStreak), answers: firstTry ? [...state.answers, record] : state.answers };
}
export function retry(state) {
 if (state.phase !== 'feedback' || state.lastAttempt?.correct !== false) return state;
 return { ...state, phase: 'question' };
}
export function advance(state) {
 if (state.phase !== 'feedback' || !state.lastAttempt?.correct) return state;
 return state.index + 1 === state.items.length ? { ...state, phase: 'results' } : { ...state, index: state.index + 1, lastAttempt: null, phase: 'question' };
}
export function rank(correct, total) {
 const ratio = correct / total;
 return ratio === 1 ? 'Master Trash Panda' : ratio >= .75 ? 'Neighbourhood Hero' : ratio >= .5 ? 'Sorting Scout' : 'Curious Cub';
}
