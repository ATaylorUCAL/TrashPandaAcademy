// Pulls lines recorded on the ElevenLabs website (Generation 1 = model eleven_v4) from your history,
// matches them in order to tools/voices.mjs lines by character count, and saves them as tools/takes/<index>.mp3.
// Usage: node tools/pull.mjs <since_unix> <idx> <idx> ...   (dry run with --check)
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const root = new URL('..', import.meta.url).pathname;
const KEY = readFileSync(root + '.env', 'utf8').match(/^\s*ELEVENLABS_API_KEY\s*=\s*["']?([^"'\s]+)/m)[1];
const H = {'xi-api-key': KEY};
const args = process.argv.slice(2).filter(a => a !== '--check'), check = process.argv.includes('--check');
const since = Number(args.shift()), idx = args.map(Number);
const list = execFileSync('node', [root + 'tools/voices.mjs', 'list']).toString().trim().split('\n').map(l => l.split('\t'));
const get = async u => { for (let i = 0; i < 4; i++) { try { const r = await fetch(u, {headers: H}); if (r.ok) return r; throw new Error(r.status + ' ' + (await r.text()).slice(0, 120)); } catch (e) { if (i === 3) throw e; await new Promise(r => setTimeout(r, 1500)); } } };
let items = [], after = '';
for (let p = 0; p < 10; p++) {
  const j = await (await get(`https://api.elevenlabs.io/v1/history?page_size=100${after ? '&start_after_history_item_id=' + after : ''}`)).json();
  items.push(...j.history); if (!j.has_more || j.history.at(-1).date_unix < since) break; after = j.last_history_item_id;
}
const takes = items.filter(h => h.model_id === 'eleven_v4' && h.date_unix >= since).sort((a, b) => a.date_unix - b.date_unix)
  .map(h => ({id: h.history_item_id, t: h.date_unix, n: h.character_count_change_to - h.character_count_change_from}));
console.log('takes since', since, ':', takes.map(t => `${t.t}:${t.n}`).join(' '));
if (!idx.length) process.exit(0);
const want = idx.map(i => ({i, text: list[i][3], n: [...list[i][3]].length}));
let k = 0, ok = true; const pairs = [];
for (const w of want) { const t = takes[k++]; if (!t || t.n !== w.n) { console.log('MISMATCH at', w.i, w.text, 'want', w.n, 'got', t?.n); ok = false; break; } pairs.push([w, t]); }
if (!ok || check) { console.log(ok ? 'all match' : 'stopping'); process.exit(ok ? 0 : 1); }
mkdirSync(root + 'tools/takes', {recursive: true});
for (const [w, t] of pairs) { const r = await get(`https://api.elevenlabs.io/v1/history/${t.id}/audio`); writeFileSync(root + `tools/takes/${w.i}.mp3`, Buffer.from(await r.arrayBuffer())); console.log('saved', w.i, w.text); }
