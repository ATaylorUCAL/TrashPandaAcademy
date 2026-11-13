/* Design mode: open the game with ?design to arrange any screen by hand.
   - click an element to select it (it gets a pink outline)
   - drag it to move; drag the little corner box to resize (hold Shift to keep the shape)
   - arrow keys nudge · [ and ] shrink/grow text · Delete hides it (press again to show)
   - Export copies a JSON layout; it is also saved in this browser and applied every time you play.
   Layout values are percentages of the element's positioned parent, so they scale with the stage. */
const KEY = 'tpa-design-layout-v1';
const EDITABLE = [
  // most specific first, so a click picks the smallest piece
  '.home-play', '.home-help', '.home-grownups .home-asset:first-child', '.home-grownups .home-asset:last-child',
  '.home-tools .icon-button', '.home-tools .home-circle', '.home-logo', '.home-opener', '.edition-tag',
  '.story-next', '.story-skip', '.story-dots', '.story-card',
  '.howto-title', '.howto-steps li:nth-child(1)', '.howto-steps li:nth-child(2)', '.howto-steps li:nth-child(3)',
  '.howto-bins > div:nth-child(1)', '.howto-bins > div:nth-child(2)', '.howto-bins > div:nth-child(3)', '.howto-play',
  '.hearts', '.level-pill', '.score', '.hud-exit', '.coach-rocco', '.coach .dressed-rocco', '.coach-q', '.coach-bubble', '.table',
  '.draggable-item', '.pickup-label', '.drop-bin.blue', '.drop-bin.green', '.drop-bin.black',
  '.feedback-tag', '.feedback-sub', '.feedback-rocco', '.feedback-bubble', '.feedback-action',
  '.results-tag', '.results-stars', '.results-rocco', '.results-bubble',
  '.result-actions .art-button:nth-of-type(1)', '.result-actions .art-button:nth-of-type(2)', '.result-links',
  '.closet-title', '.closet-preview', '.wardrobe', '.wallet-pill',
];
export const loadLayout = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const saveLayout = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch {} };
const screenKey = (el) => [...(el.closest('.screen')?.classList || [])].find(c => c.endsWith('-screen')) || 'unknown';
const selectorOf = (el) => EDITABLE.find(sel => el.matches(sel));

/** Apply saved layout to the current DOM (called after every render, in play mode too). */
export function applyLayout(root) {
  const layout = loadLayout();
  root.querySelectorAll('.screen').forEach(screen => {
    const saved = layout[screenKey(screen)]; if (!saved) return;
    for (const [sel, v] of Object.entries(saved)) {
      screen.querySelectorAll(sel).forEach(el => {
        el.style.position = 'absolute'; el.style.inset = 'auto'; el.style.transform = 'none'; el.style.margin = '0';
        el.style.left = v.left + '%'; el.style.top = v.top + '%'; el.style.width = v.width + '%'; el.style.height = v.height + '%';
        if (v.fs) el.style.fontSize = v.fs + 'cqw';
        el.style.display = v.hidden ? 'none' : '';
        el.style.zIndex = v.z ?? '';
      });
    }
  });
}

export function startDesignMode(root) {
  document.body.classList.add('design-mode');
  const layout = loadLayout();
  let sel = null, drag = null;
  const bar = document.createElement('div');
  bar.className = 'design-bar';
  bar.innerHTML = `<b>DESIGN MODE</b><span class="design-screens">${['home','story','howto','game','correct','wrong','results','closet'].map(n => `<button data-show="${n}">${{home:'Home',story:'Story',howto:'How to Play',game:'Game',correct:'Correct',wrong:'Not Quite',results:'Results',closet:'Closet'}[n]}</button>`).join('')}</span><span class="design-name">click something</span>
    <button data-d="export">Export</button><button data-d="reset-one">Reset this</button><button data-d="reset">Reset all</button><button data-d="done">Done</button>
    <small>drag = move · corner = resize · Shift = keep shape · arrows = nudge · [ ] = text size · Delete = hide</small>`;
  document.body.append(bar);
  const handle = document.createElement('div'); handle.className = 'design-handle'; handle.hidden = true; document.body.append(handle);

  const inner = (p) => { const pr = p.getBoundingClientRect(); return { left: pr.left + p.clientLeft, top: pr.top + p.clientTop, width: p.clientWidth, height: p.clientHeight }; };
  const pct = (el) => {
    const p = el.offsetParent || el.parentElement, pr = inner(p), r = el.getBoundingClientRect();
    return { left: (r.left - pr.left) / pr.width * 100, top: (r.top - pr.top) / pr.height * 100, width: r.width / pr.width * 100, height: r.height / pr.height * 100 };
  };
  const record = (el, extra = {}) => {
    const s = screenKey(el), k = selectorOf(el); if (!k) return;
    const cur = { ...pct(el), ...(layout[s]?.[k] || {}), ...extra };
    const box = pct(el); Object.assign(cur, box, extra);
    (layout[s] ||= {})[k] = Object.fromEntries(Object.entries(cur).map(([a, b]) => [a, typeof b === 'number' ? +b.toFixed(2) : b]));
    saveLayout(layout);
  };
  const place = (el, box) => {
    const parent = el.offsetParent; if (parent && !parent.classList.contains('screen') && getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
    el.style.position = 'absolute'; el.style.inset = 'auto'; el.style.transform = 'none'; el.style.margin = '0';
    el.style.left = box.left + '%'; el.style.top = box.top + '%'; el.style.width = box.width + '%'; el.style.height = box.height + '%';
  };
  const showHandle = () => {
    if (!sel) { handle.hidden = true; return; }
    const r = sel.getBoundingClientRect(); handle.hidden = false;
    handle.style.left = (r.right - 9) + 'px'; handle.style.top = (r.bottom - 9) + 'px';
  };
  const select = (el) => {
    root.querySelectorAll('.design-selected').forEach(e => e.classList.remove('design-selected'));
    sel = el; if (el) { el.classList.add('design-selected'); bar.querySelector('.design-name').textContent = selectorOf(el) + ' · ' + screenKey(el); }
    showHandle();
  };

  root.addEventListener('pointerdown', e => {
    const el = e.target.closest(EDITABLE.join(','));
    if (!el) return;
    e.preventDefault(); e.stopPropagation();
    select(el);
    // freeze siblings in a flex/grid row so moving one piece doesn't reflow the rest
    const parent = el.parentElement, disp = getComputedStyle(parent).display;
    if (/flex|grid/.test(disp)) { const sibs = [...parent.children].filter(c => c !== el && selectorOf(c)); const boxes = sibs.map(pct); sibs.forEach((c, i) => { place(c, boxes[i]); record(c); }); }
    const box = pct(el); place(el, box);
    const p = inner(el.offsetParent);
    drag = { el, box, sx: e.clientX, sy: e.clientY, pw: p.width, ph: p.height, mode: 'move' };
    el.setPointerCapture(e.pointerId);
  }, true);
  handle.addEventListener('pointerdown', e => {
    if (!sel) return; e.preventDefault();
    const p = inner(sel.offsetParent);
    drag = { el: sel, box: pct(sel), sx: e.clientX, sy: e.clientY, pw: p.width, ph: p.height, mode: 'resize', ratio: sel.getBoundingClientRect().width / sel.getBoundingClientRect().height };
    handle.setPointerCapture(e.pointerId);
  });
  const move = e => {
    if (!drag) return;
    const dx = (e.clientX - drag.sx) / drag.pw * 100, dy = (e.clientY - drag.sy) / drag.ph * 100;
    const b = { ...drag.box };
    if (drag.mode === 'move') { b.left += dx; b.top += dy; }
    else { b.width = Math.max(3, drag.box.width + dx); b.height = e.shiftKey ? b.width * drag.pw / drag.ph / drag.ratio : Math.max(3, drag.box.height + dy); }
    place(drag.el, b); showHandle();
  };
  const up = () => { if (!drag) return; record(drag.el); drag = null; showHandle(); };
  document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  // click-through blocker so buttons don't fire while designing
  root.addEventListener('click', e => { if (e.target.closest(EDITABLE.join(','))) { e.preventDefault(); e.stopPropagation(); } }, true);

  document.addEventListener('keydown', e => {
    if (!sel || e.target.tagName === 'INPUT') return;
    const b = pct(sel), step = e.shiftKey ? 1 : 0.25;
    if (e.key === 'ArrowLeft') b.left -= step; else if (e.key === 'ArrowRight') b.left += step;
    else if (e.key === 'ArrowUp') b.top -= step; else if (e.key === 'ArrowDown') b.top += step;
    else if (e.key === '[' || e.key === ']') {
      const cur = parseFloat(sel.style.fontSize) || parseFloat(getComputedStyle(sel).fontSize) / (sel.closest('.screen').getBoundingClientRect().width / 100);
      const fs = +(cur + (e.key === ']' ? .15 : -.15)).toFixed(2); sel.style.fontSize = fs + 'cqw'; record(sel, { fs }); return;
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      const s = screenKey(sel), k = selectorOf(sel), hidden = !(layout[s]?.[k]?.hidden); sel.style.display = hidden ? 'none' : ''; record(sel, { hidden }); return;
    } else return;
    e.preventDefault(); place(sel, b); record(sel); showHandle();
  });
  bar.addEventListener('click', e => {
    if (e.target.dataset.show) { select(null); window.__tpaShow(e.target.dataset.show); return; }
    const d = e.target.dataset.d; if (!d) return;
    if (d === 'export') { const txt = JSON.stringify(layout, null, 1); navigator.clipboard?.writeText(txt); alert('Layout copied to the clipboard (and saved in this browser).'); }
    if (d === 'reset-one' && sel) { const s = screenKey(sel), k = selectorOf(sel); delete layout[s]?.[k]; saveLayout(layout); sel.removeAttribute('style'); select(null); }
    if (d === 'reset') { localStorage.removeItem(KEY); location.reload(); }
    if (d === 'done') { location.href = location.pathname; }
  });
  new ResizeObserver(showHandle).observe(document.body);
}
