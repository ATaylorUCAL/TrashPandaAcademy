export const accessories=[
 {id:'classic',name:'Classic Rocco',slot:'hat',asset:'rocco-base.png'},
 {id:'blue',name:'Blue Star Cap',slot:'hat',asset:'cap-blue.png'},
 {id:'rainbow',name:'Rainbow Spinner',slot:'hat',asset:'hat-rainbow.png'},
 {id:'tiara',name:'Heart Tiara',slot:'hat',asset:'tiara.png'},
 {id:'princess',name:'Party Princess',slot:'hat',asset:'hat-princess.png'},
 {id:'none',name:'No backpack',slot:'back',asset:null},
 {id:'heart',name:'Heart Backpack',slot:'back',asset:'bag-heart.png'},
 {id:'wings',name:'Fairy Wings',slot:'back',asset:'wings.png'}
];
export function normalizeOutfit(value){return {hat:accessories.some(a=>a.slot==='hat'&&a.id===value?.hat)?value.hat:'classic',back:accessories.some(a=>a.slot==='back'&&a.id===value?.back)?value.back:'none'};}
export function selectAccessory(outfit,id){const item=accessories.find(a=>a.id===id);return item?{...normalizeOutfit(outfit),[item.slot]:id}:normalizeOutfit(outfit);}
