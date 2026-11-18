// Pointer events support mouse, pen and touch without native image-drag quirks.
export function findDropTarget(x,y,targets){
 return targets.find(({rect})=>x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom)?.bin ?? null;
}
export function attachDrag(root,{canDrag,onDrop,announce}){
 let active=null, suppressClickUntil=0;
 root.addEventListener('click',e=>{if(e.target.closest('#sorting-item')&&Date.now()<suppressClickUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
 function clear(){
  if(!active)return;
  const {node,id,ghost}=active;active=null;
  ghost?.remove();node.classList.remove('drag-origin');
  root.querySelectorAll('.drop-hover').forEach(el=>el.classList.remove('drop-hover'));
  if(node.hasPointerCapture(id))node.releasePointerCapture(id);
 }
 root.addEventListener('pointerdown',e=>{
  const node=e.target.closest('#sorting-item');
  if(!node||e.button!==0||!canDrag()||active)return;
  active={node,id:e.pointerId,startX:e.clientX,startY:e.clientY,ghost:null,bin:null};
  node.setPointerCapture(e.pointerId);
 });
 root.addEventListener('pointermove',e=>{
  if(!active||active.id!==e.pointerId)return;
  if(!canDrag()){clear();return;}
  if(!active.ghost&&Math.hypot(e.clientX-active.startX,e.clientY-active.startY)<7)return;
  e.preventDefault();
  if(!active.ghost){
   const rect=active.node.getBoundingClientRect();
   const ghost=active.node.querySelector('img').cloneNode();
   ghost.className='drag-ghost';ghost.alt='';ghost.setAttribute('aria-hidden','true');
   ghost.style.width=rect.width+'px';ghost.style.height=rect.height+'px';
   document.body.append(ghost);active.ghost=ghost;active.node.classList.add('drag-origin');
   announce('Item picked up. Drop it into a bin.');
  }
  active.ghost.style.left=e.clientX+'px';active.ghost.style.top=e.clientY+'px';
  const targets=[...root.querySelectorAll('[data-bin]:not(:disabled)')];
  active.bin=findDropTarget(e.clientX,e.clientY,targets.map(el=>({bin:el.dataset.bin,rect:el.getBoundingClientRect()})));
  targets.forEach(el=>el.classList.toggle('drop-hover',el.dataset.bin===active.bin));
 });
 root.addEventListener('pointerup',e=>{
  if(!active||active.id!==e.pointerId)return;
  const moved=!!active.ghost;
  const bin=moved?findDropTarget(e.clientX,e.clientY,[...root.querySelectorAll('[data-bin]:not(:disabled)')].map(el=>({bin:el.dataset.bin,rect:el.getBoundingClientRect()}))):null;
  if(moved)suppressClickUntil=Date.now()+400;
  clear();
  if(moved&&bin&&canDrag())onDrop(bin);
  else if(moved)announce('Item returned. Drop it on a bin to sort it.');
 });
 root.addEventListener('pointercancel',clear);
 root.addEventListener('lostpointercapture',clear);
 window.addEventListener('blur',clear);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')clear();});
 return clear;
}
