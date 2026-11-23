// Speak only through an explicitly local English voice. No hosted speech requests.
export function stopReading(){globalThis.speechSynthesis?.cancel();}
export function readAloud(text){const synth=globalThis.speechSynthesis;if(!synth)return false;const voice=synth.getVoices().find(v=>v.localService&&/^en[-_]/i.test(v.lang));if(!voice)return false;synth.cancel();const line=new SpeechSynthesisUtterance(text);line.voice=voice;line.lang=voice.lang;line.rate=.88;line.pitch=1.05;synth.speak(line);return true;}
