// Records every spoken line and sound effect with ElevenLabs, once, into public/assets/audio.
// The key is read from .env (ELEVENLABS_API_KEY) and never printed or shipped to the browser.
// Usage: node tools/voices.mjs plan | voices | sample | all | sfx   (add --force to re-record)
import {readFileSync, writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {questions} from '../src/data/questions.js';
import {kid} from '../src/components/flow.js';
import {storyBeats} from '../src/components/views.js';
import {endingBeats, managerJoke} from '../src/components/campaign.js';
import {TUTORIAL_LINE, ALMOST_LINE} from '../src/data/lines.js';

const root = new URL('..', import.meta.url).pathname;
const env = existsSync(root + '.env') ? readFileSync(root + '.env', 'utf8') : '';
const KEY = (process.env.ELEVENLABS_API_KEY || (env.match(/^\s*ELEVENLABS_API_KEY\s*=\s*["']?([^"'\s]+)/m) || [])[1] || '').trim();
const API = 'https://api.elevenlabs.io';
const force = process.argv.includes('--force');
const mode = process.argv[2] || 'plan';

export const SPEAKERS = {rocco: 'Gus - Natural Goofy', hazel: 'Paige'};

export function lines() {
  const L = [];
  storyBeats.forEach(b => L.push(['hazel', b.text]));
  L.push(['hazel', TUTORIAL_LINE], ['hazel', ALMOST_LINE], ['rocco', 'Yes! ' + kid(questions.find(q => q.id === 'apple'))[2]]);
  for (const q of questions) {
    const [t0, t1, t2] = kid(q);
    L.push(['rocco', `${t0}. ${t1} Where does it go?`], ['rocco', t2], ['hazel', `Hold up, Rocco! ${managerJoke(q.bin)} ${t2}`]);
  }
  endingBeats.forEach(([, , text], i) => L.push([i === 0 ? 'hazel' : 'rocco', text]));
  return L;
}
export const lineFile = (who, text) => `${who}-${createHash('sha1').update(who + '|' + text).digest('hex').slice(0, 10)}.mp3`;

export const SFX = {
  tap: ['soft cute bubbly pop, a single short button tap for a kids game, clean, no music', 0.5],
  correct: ['bright happy two-note sparkle chime, kids game correct answer, cheerful, no music', 1.2],
  wrong: ['soft gentle cartoon boing, playful wrong answer for a kids game, friendly not harsh, no music', 1],
  drop: ['small object dropping into a plastic recycling bin, light thunk with a tiny rattle', 0.8],
  star: ['magical twinkle sparkle, a star appearing, kids game reward, no music', 1.2],
  coin: ['two shiny coins clinking, cartoon coin collect sound, kids game', 0.9],
  win: ['short celebratory sparkle burst with a happy whoosh and twinkles, level complete for a kids game, no melody, no music', 2.2],
  popup: ['soft airy whoosh pop, a cartoon panel popping open, kids game', 0.6],
  page: ['paper storybook page turning, crisp single page flip', 0.8],
  equip: ['magical shimmer sparkle, trying on a cute outfit, cartoon', 1],
  heart: ['soft cartoon deflate pop, losing a life in a kids game, gentle, no music', 0.9],
};

async function call(path, opts = {}) {
  const r = await fetch(API + path, {...opts, headers: {'xi-api-key': KEY, ...(opts.body ? {'content-type': 'application/json'} : {}), ...(opts.headers || {})}});
  if (!r.ok) throw new Error(`${path} → ${r.status} ${(await r.text()).slice(0, 300)}`);
  return r;
}
async function findVoice(name) {
  const mine = await (await call('/v2/voices?page_size=100&search=' + encodeURIComponent(name))).json();
  const hit = mine.voices?.find(v => v.name.toLowerCase().startsWith(name.toLowerCase()));
  if (hit) return {id: hit.voice_id, name: hit.name, where: 'my voices'};
  const lib = await (await call('/v1/shared-voices?page_size=20&search=' + encodeURIComponent(name))).json();
  const s = lib.voices?.find(v => v.name.toLowerCase().startsWith(name.toLowerCase()));
  if (!s) throw new Error('Voice not found: ' + name);
  return {id: s.voice_id, name: s.name, where: 'library', owner: s.public_owner_id};
}
async function tts(voiceId, text, out) {
  const body = {text, model_id: 'eleven_multilingual_v2', voice_settings: {stability: 0.45, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true}};
  const r = await call(`/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {method: 'POST', body: JSON.stringify(body)});
  writeFileSync(out, Buffer.from(await r.arrayBuffer()));
}
async function sfx(name, [text, secs]) {
  const r = await call('/v1/sound-generation?output_format=mp3_44100_128', {method: 'POST', body: JSON.stringify({text, duration_seconds: secs, prompt_influence: 0.6})});
  writeFileSync(root + `public/assets/audio/sfx/${name}.mp3`, Buffer.from(await r.arrayBuffer()));
}

const L = lines();
if (mode === 'list') { L.forEach(([w, t], i) => console.log([i, w, lineFile(w, t), t].join('\t'))); process.exit(0); }
if (mode === 'import') { // files recorded on the website, in list order, named <index>.mp3 in tools/takes
  const manifest = {}; let n = 0;
  L.forEach(([w, t], i) => { const src = root + `tools/takes/${i}.mp3`, f = lineFile(w, t); if (existsSync(src)) { writeFileSync(root + 'public/assets/audio/voice/' + f, readFileSync(src)); n++; } if (existsSync(root + 'public/assets/audio/voice/' + f)) manifest[w + '|' + t] = 'public/assets/audio/voice/' + f; });
  writeFileSync(root + 'src/data/voice-manifest.js', '// Generated by tools/voices.mjs — speaker|line → recorded file\nexport const voiceFiles = ' + JSON.stringify(manifest, null, 1) + ';\n');
  console.log('imported', n, 'manifest lines', Object.keys(manifest).length); process.exit(0);
}
if (mode === 'plan') {
  const chars = L.reduce((n, [, t]) => n + t.length, 0);
  console.log(JSON.stringify({lines: L.length, rocco: L.filter(l => l[0] === 'rocco').length, hazel: L.filter(l => l[0] === 'hazel').length, characters: chars, sfx: Object.keys(SFX).length, key: KEY ? 'present' : 'missing'}));
  process.exit(0);
}
if (!KEY) { console.error('No ELEVENLABS_API_KEY in .env'); process.exit(1); }
mkdirSync(root + 'public/assets/audio/voice', {recursive: true}); mkdirSync(root + 'public/assets/audio/sfx', {recursive: true});
const vfile = root + 'tools/voices.json';
let V = existsSync(vfile) ? JSON.parse(readFileSync(vfile, 'utf8')) : null;
if (!V || mode === 'voices') {
  V = {};
  for (const [who, name] of Object.entries(SPEAKERS)) V[who] = await findVoice(name);
  for (const v of Object.values(V)) if (v.where === 'library') {
    await call(`/v1/voices/add/${v.owner}/${v.id}`, {method: 'POST', body: JSON.stringify({new_name: v.name})}).then(r => r.json()).then(j => { v.id = j.voice_id || v.id; v.where = 'added to my voices'; }).catch(e => console.error('add failed (using library id):', e.message.slice(0, 120)));
  }
  writeFileSync(vfile, JSON.stringify(V, null, 2)); console.log(JSON.stringify(V));
  if (mode === 'voices') process.exit(0);
}
if (mode === 'sample') {
  await tts(V.rocco.id, 'Hi, I’m Rocco! Let’s clean our town together. Where does this banana peel go?', root + 'public/assets/audio/voice/sample-rocco.mp3');
  await tts(V.hazel.id, 'Hold up, Rocco! The worms missed their lunch! Food scraps go in the green bin.', root + 'public/assets/audio/voice/sample-hazel.mp3');
  console.log('samples written'); process.exit(0);
}
if (mode === 'all') {
  const manifest = {}; let made = 0;
  for (const [who, text] of L) {
    const f = lineFile(who, text), out = root + 'public/assets/audio/voice/' + f;
    manifest[who + '|' + text] = 'public/assets/audio/voice/' + f;
    if (!existsSync(out) || force) { await tts(V[who].id, text, out); made++; }
  }
  writeFileSync(root + 'src/data/voice-manifest.js', '// Generated by tools/voices.mjs — speaker|line → recorded file\nexport const voiceFiles = ' + JSON.stringify(manifest, null, 1) + ';\n');
  console.log('voice lines recorded:', made, 'of', L.length);
}
if (mode === 'all' || mode === 'sfx') {
  let made = 0;
  for (const [name, spec] of Object.entries(SFX)) { if (!existsSync(root + `public/assets/audio/sfx/${name}.mp3`) || force) { await sfx(name, spec); made++; } }
  console.log('sound effects made:', made);
}
