export const A = 'public/assets/production/';
export const ART = 'public/assets/art/';
export const art = (path) => ART + path;
export const picture = (file, alt = '', cls = '') => `<img class="${cls}" src="${A + file}" alt="${alt}" draggable="false">`;
export const artButton = (file, label, action, cls = '') => `<button class="art-button ${cls}" data-action="${action}" aria-label="${label}">${picture(file)}</button>`;
export const iconButton = (file, label, action, cls = '') => artButton(file, label, action, `icon-button ${cls}`);
