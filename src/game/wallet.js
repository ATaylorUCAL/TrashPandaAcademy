// Coin economy. Coins are earned by sorting (10 per correct first try) and spent on
// cosmetics in Rocco's Closet. Coin packs are a DEMO of the monetization model:
// they sit behind a grown-up gate and never charge real money.
export const COINS_PER_POINT = 0.1;
export const prices = { classic: 0, none: 0, blue: 20, rainbow: 30, tiara: 40, princess: 50, heart: 30, wings: 60 };
export const packs = [
  { id: 'small', name: 'Handful', coins: 100, price: '$0.99', asset: 'coins-small.png' },
  { id: 'medium', name: 'Pouch', coins: 300, price: '$2.49', asset: 'coins-medium.png', best: true },
  { id: 'large', name: 'Big Sack', coins: 800, price: '$4.99', asset: 'coins-large.png' },
];
export function normalizeWallet(raw) {
  const coins = Math.max(0, Math.min(99999, Number(raw?.coins) || 0));
  const owned = new Set(['classic', 'none', ...(Array.isArray(raw?.owned) ? raw.owned.filter(id => id in prices) : [])]);
  return { coins, owned: [...owned] };
}
export function earn(wallet, points) { return { ...wallet, coins: wallet.coins + Math.round(points * COINS_PER_POINT) }; }
export function canBuy(wallet, id) { return id in prices && !wallet.owned.includes(id) && wallet.coins >= prices[id]; }
export function buy(wallet, id) {
  if (!canBuy(wallet, id)) return wallet;
  return { coins: wallet.coins - prices[id], owned: [...wallet.owned, id] };
}
export function addPack(wallet, packId) {
  const pack = packs.find(p => p.id === packId);
  return pack ? { ...wallet, coins: wallet.coins + pack.coins } : wallet;
}
/** A simple "ask a grown-up" gate: a small sum a 7-year-old is unlikely to guess on purpose. */
export function makeGate(random = Math.random) {
  const a = 6 + Math.floor(random() * 7), b = 3 + Math.floor(random() * 7);
  return { question: `What is ${a} + ${b}?`, answer: a + b };
}
