// Short ElevenLabs sound effects (tools/voices.mjs). No music anywhere.
const cache = {};
let enabled = () => true;
export const SFX_NAMES = ['tap', 'correct', 'wrong', 'drop', 'star', 'coin', 'win', 'popup', 'page', 'equip', 'heart'];
export function sfxEnabled(fn) { enabled = fn; }
export function preloadSfx() { if (typeof Audio !== 'undefined') SFX_NAMES.forEach(n => { const a = cache[n] ??= new Audio(`public/assets/audio/sfx/${n}.mp3`); a.preload = 'auto'; }); }
export function sfx(name, volume = .6, delay = 0) {
  if (!enabled() || typeof Audio === 'undefined') return;
  const go = () => { try { const a = (cache[name] ??= new Audio(`public/assets/audio/sfx/${name}.mp3`)).cloneNode(); a.volume = volume; a.play().catch(() => {}); } catch {} };
  delay ? setTimeout(go, delay) : go();
}
