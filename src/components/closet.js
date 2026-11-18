import {badgesView} from './campaign.js';
import {stages} from '../game/campaign.js';
import { accessories, normalizeOutfit } from '../game/closet.js';
import { prices } from '../game/wallet.js';
import { picture, iconButton, artButton, art } from './ui.js';

export function avatar(raw, extra = '', pose = 'rocco-base-hatless.png') {
  const outfit = normalizeOutfit(raw), hat = accessories.find(a => a.id === outfit.hat), back = accessories.find(a => a.id === outfit.back);
  return `<div class="dressed-rocco ${extra} hat-${outfit.hat} back-${outfit.back} pose-${pose.replace(/^rocco-|-hatless\.png$/g, '')}" role="img" aria-label="Rocco wearing ${hat.name}${back.asset ? ' with ' + back.name : ''}"><div class="avatar-rig">${back.asset ? picture(back.asset, '', 'accessory-back') : ''}${picture(pose, '', 'avatar-base')}${picture(hat.asset, '', 'accessory-hat')}${Number.isInteger(raw?.badge)?picture('new/'+stages[raw.badge].badge+'_Vest_192.png','','accessory-badge'):''}</div></div>`;
}

const coinChip = (n) => `<span class="coin-chip"><img src="${art('shop/coin.png')}" alt="">${n}</span>`;

/** wallet is optional: without it every accessory is free (used by tests and as a safe default). */
export function closet(outfit, wallet, progress) {
  const owned = (id) => !wallet || wallet.owned.includes(id);
  const card = (slot, a) => {
    const equipped = outfit[slot] === a.id, has = owned(a.id), price = prices[a.id] ?? 0;
    const label = equipped ? '✓ Equipped' : has ? 'Wear it' : `${price} coins`;
    const action = has ? `data-accessory="${a.id}"` : `data-buy="${a.id}"`;
    return `<button class="accessory-card ${equipped ? 'equipped' : ''} ${has ? '' : 'locked'}" ${action} aria-pressed="${equipped}" aria-label="${has ? 'Equip' : 'Buy'} ${a.name}${has ? '' : ' for ' + price + ' coins'}">${a.asset ? picture(a.asset) : '<span class="no-accessory" aria-hidden="true">✕</span>'}<span>${a.name}</span><small>${label}</small></button>`;
  };
  return `<section class="screen closet-screen" aria-label="Rocco’s Closet">
  ${iconButton('back.png', 'Back to home', 'home', 'closet-back')}
  <header class="closet-title"><h1 tabindex="-1">Rocco’s Closet</h1></header>
  ${wallet ? `<button class="wallet-pill" data-action="coins" aria-label="You have ${wallet.coins} coins. Open the coin shop.">${coinChip(wallet.coins)} <b>+</b></button>` : ''}
  <div class="closet-preview">${avatar({...outfit,badge:progress?.badge})}</div>
  <section class="wardrobe" aria-label="Choose accessories">
    ${['hat', 'back'].map(slot => `<fieldset><legend>${slot === 'hat' ? 'Hats' : 'Backpacks'}</legend><div class="accessory-grid">${accessories.filter(a => a.slot === slot).map(a => card(slot, a)).join('')}</div></fieldset>`).join('')}
    ${progress?badgesView(progress):''}<p class="closet-save" role="status">Earn coins by sorting. Outfits save on this browser.</p>
    ${artButton('../button-options/play-reference-v2.png', 'Play!', 'start', 'closet-play')}
  </section>
</section>`;
}
