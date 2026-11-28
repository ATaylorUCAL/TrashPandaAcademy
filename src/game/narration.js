// Rocco (Gus) and Ms Hazel (Paige) are recorded with ElevenLabs ahead of time (tools/voices.mjs).
// Playback uses those local files only: no speech requests while playing and no browser robot voice.
import {voiceFiles} from '../data/voice-manifest.js';
let current = null;
export const voiceFor = (who, text) => voiceFiles[who + '|' + text] || null;
export function stopReading() { if (current) { current.pause(); current = null; } }
export function readAloud(who, text) {
  const src = voiceFor(who, text);
  if (!src || typeof Audio === 'undefined') return false;
  stopReading(); current = new Audio(src); current.play().catch(() => {});
  return true;
}
