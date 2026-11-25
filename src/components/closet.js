import {coinCounter} from './campaign.js';
import {ui} from './overhaul.js';
import {stages} from '../game/campaign.js';
import { accessories, normalizeOutfit } from '../game/closet.js';
import { prices } from '../game/wallet.js';
import { picture, iconButton, artButton, art } from './ui.js';

export function avatar(raw, extra = '', pose = 'rocco-base-hatless.png') {
  const outfit = normalizeOutfit(raw), hat = accessories.find(a => a.id === outfit.hat), back = accessories.find(a => a.id === outfit.back);
  return `<div class="dressed-rocco ${extra} hat-${outfit.hat} back-${outfit.back} pose-${pose.replace(/^rocco-|-hatless\.png$/g, '')}" role="img" aria-label="Rocco wearing ${hat.name}${back.asset ? ' with ' + back.name : ''}"><div class="avatar-rig">${back.asset ? picture(back.asset, '', 'accessory-back') : ''}${picture(pose, '', 'avatar-base')}${picture(hat.asset, '', 'accessory-hat')}${Number.isInteger(raw?.badge)?picture('new/'+stages[raw.badge].badge+'_Vest_192.png','','accessory-badge'):''}</div></div>`;
}

/* Closet: Rocco's Closet Rework background (tabs + empty slots are painted in). Slot boxes
 * were measured from the art, so each item lands inside its lavender square. */
const CELLS = {
  hat: [[41.2, 35.2, 10.8, 12.6], [53, 35.4, 10, 12.4], [64.1, 35.4, 10, 12.4], [75.1, 35.4, 10, 12.4], [86, 35.2, 10, 12.6]],
  back: [[41.2, 53.5, 12.2, 11.2], [54.6, 53.2, 12.4, 11.5], [68.1, 53.5, 12.6, 11.2], [82, 53.5, 13.8, 11.2]],
  badge: [[41.1, 71, 10.3, 12.6], [52.6, 70.8, 10.2, 13], [63.9, 70.8, 10.2, 13], [75.1, 70.8, 10, 13], [85.9, 70.9, 10.3, 12.9]],
};
const R = 'Roccos_Closet_Rework__';
const box = ([l, t, w, h]) => `left:${l}%;top:${t}%;width:${w}%;height:${h}%`;
const tag = (equipped, price) => equipped ? ui(R + 'Overlay_Equipped', '', 'slot-tag') + ui(R + 'Overlay_Checkmark', '', 'slot-check')
  : price ? `<span class="slot-price">${ui(R + 'Overlay_Price_Blank')}<b>${price}</b></span>` : '';

/** wallet is optional: without it every accessory is free (used by tests and as a safe default). */
export function closet(outfit, wallet, progress) {
  const owned = (id) => !wallet || wallet.owned.includes(id);
  const card = (slot, a, i) => {
    const equipped = outfit[slot] === a.id, has = owned(a.id), price = prices[a.id] ?? 0;
    const action = has ? `data-accessory="${a.id}"` : `data-buy="${a.id}"`;
    return `<button class="closet-slot ${equipped ? 'equipped' : ''}" style="${box(CELLS[slot][i])}" ${action} aria-pressed="${equipped}" aria-label="${has ? 'Wear' : 'Buy'} ${a.name}${has ? '' : ' for ' + price + ' coins'}${equipped ? ', equipped' : ''}">` +
      `${a.asset ? picture(a.asset, '', 'slot-art') : '<span class="slot-none" aria-hidden="true">✕</span>'}<span class="slot-name">${a.name}</span>${tag(equipped, has ? 0 : price)}</button>`;
  };
  const hats = accessories.filter(a => a.slot === 'hat').map((a, i) => card('hat', a, i)).join('');
  const backs = accessories.filter(a => a.slot === 'back').map((a, i) => card('back', a, i)).join('') +
    `<div class="closet-slot locked" style="${box(CELLS.back[3])}" aria-label="More backpacks unlock at level 4">${picture('new/Marker_Locked.png', '', 'slot-lock')}<span class="slot-name">Lv. 4</span></div>`;
  const badgeOn = progress?.badge;
  const badges = `<button class="closet-slot ${badgeOn == null ? 'equipped' : ''}" style="${box(CELLS.badge[0])}" data-badge="none" aria-label="No badge"><span class="slot-none" aria-hidden="true">✕</span><span class="slot-name">No badge</span>${badgeOn == null ? tag(true) : ''}</button>` +
    stages.map((s, i) => {
      const earned = progress?.completed.includes(i), on = badgeOn === i;
      return `<button class="closet-slot ${on ? 'equipped' : ''} ${earned ? '' : 'locked'}" style="${box(CELLS.badge[i + 1])}" ${earned ? `data-badge="${i}"` : 'disabled'} aria-label="${s.name} badge${earned ? (on ? ', wearing' : '') : ', finish level ' + (i + 1) + ' to earn it'}">` +
        `${picture('new/' + s.badge + '.png', '', 'slot-art')}<span class="slot-name">${earned ? s.name : 'Level ' + (i + 1)}</span>${on ? tag(true) : earned ? '' : picture('new/Marker_Locked.png', '', 'slot-lock small')}</button>`;
    }).join('') +
    `<div class="closet-slot locked" style="${box(CELLS.badge[4])}" aria-label="More badges coming soon">${picture('new/Marker_Locked.png', '', 'slot-lock')}<span class="slot-name">More soon!</span></div>`;
  return `<section class="screen tpa-closet" aria-label="Rocco’s Closet">
  ${ui(R + 'Closet_Background_Empty_Grid_v4', '', 'tpa-closet-bg')}
  <p class="tpa-closet-tip">Tap to wear it · earn 10 coins for every item you sort right</p>
  <h1 class="sr-only" tabindex="-1">Rocco’s Closet</h1>
  <button class="tpa-closet-back" data-action="home" aria-label="Back to home">${ui(R + 'Button_Back')}</button>
  ${wallet ? coinCounter(wallet.coins, 'tpa-closet-coins') : ''}
  <div class="tpa-closet-rocco">${avatar({...outfit, badge: progress?.badge})}</div>
  ${hats}${backs}${badges}
  <button class="tpa-closet-play" data-action="start" aria-label="Play"><img src="public/assets/button-options/play-reference-v2.png" alt="" draggable="false"></button>
  <p class="sr-only" role="status">Earn coins by sorting. Outfits save on this browser.</p>
</section>`;
}
