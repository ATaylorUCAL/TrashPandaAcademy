// Quiet, original synthesized background loop; no downloaded recordings.
let context, timer;
export function stopMusic(){clearInterval(timer);timer=null;context?.suspend();}
export function startMusic(){
 try {
  context??=new(window.AudioContext||window.webkitAudioContext)();context.resume();
  if(timer)return;
  const notes=[261.63,329.63,392,329.63,293.66,349.23,440,349.23];let step=0;
  const play=()=>{const t=context.currentTime,osc=context.createOscillator(),gain=context.createGain();osc.type='sine';osc.frequency.value=notes[step++%notes.length];gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.025,t+.04);gain.gain.exponentialRampToValueAtTime(.001,t+.65);osc.connect(gain);gain.connect(context.destination);osc.start(t);osc.stop(t+.7);};
  play();timer=setInterval(play,750);
 }catch{}
}
