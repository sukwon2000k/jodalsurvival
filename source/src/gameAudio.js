// 104 BPM, 8마디. 베이스와 화음, 멜로디를 가볍게 겹친 게임용 오리지널 루프입니다.
const BPM = 104;
const STEP = 60 / BPM / 4;
const CHORDS = [[45,57,60,64,67],[41,53,57,60,64],[48,55,60,64,67],[43,55,59,62,67]];
const MELODY = [
 [72,0,76,0,79,0,0,76,0,74,0,72,69,0,0,0],
 [0,0,72,0,76,0,0,72,69,0,0,67,69,0,0,0],
 [67,0,72,0,76,0,0,74,0,72,0,67,64,0,0,0],
 [0,0,67,0,71,0,0,74,72,0,0,71,67,0,0,0],
 [76,0,79,0,81,0,0,79,0,76,0,74,72,0,0,0],
 [0,0,76,0,72,0,0,69,72,0,0,76,77,0,0,0],
 [76,0,72,0,67,0,0,72,0,74,0,76,79,0,0,0],
 [0,0,74,0,71,0,0,67,69,0,0,71,72,0,0,0]
];
const hz = note => 440 * 2 ** ((note - 69) / 12);

export function createGameAudio(){
 let context, musicBus, effectBus, noiseBuffer, timer, offset = 0, nextTime = 0;
 let musicEnabled = true, effectsEnabled = true;
 // 모든 소리가 하나의 AudioContext를 공유합니다. 재생은 사용자 입력 후 시작합니다.
 function makeContext(){
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return false;
  context = new Audio();
  musicBus = context.createGain();
  effectBus = context.createGain();
  musicBus.gain.value = .64;
  effectBus.gain.value = .65;
  musicBus.connect(context.destination);
  effectBus.connect(context.destination);
  noiseBuffer = context.createBuffer(1, Math.ceil(context.sampleRate * .22), context.sampleRate);
  const samples = noiseBuffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return true;
 }
 function envelope(bus, at, duration, volume, attack = .006){
  const gain = context.createGain();
  gain.gain.setValueAtTime(.0001, at);
  gain.gain.linearRampToValueAtTime(volume, at + attack);
  gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
  gain.connect(bus);
  return gain;
 }
 function tone(bus, at, duration, frequency, type, volume, endFrequency = frequency){
  const oscillator = context.createOscillator();
  const gain = envelope(bus, at, duration, volume);
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, at);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, at + duration);
  oscillator.connect(gain);
  oscillator.start(at);
  oscillator.stop(at + duration);
  oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
 }
 function noise(bus, at, duration, frequency, volume){
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = envelope(bus, at, duration, volume);
  source.buffer = noiseBuffer;
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  filter.Q.value = .9;
  source.connect(filter);
  filter.connect(gain);
  source.start(at);
  source.stop(at + duration);
  source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
 }
 function beat(index, at){
  const bar = Math.floor(index / 16);
  const step = index % 16;
  const [bass, ...chord] = CHORDS[bar % CHORDS.length];
  if (step % 4 === 0) tone(musicBus, at, .13, 108, 'sine', .21, 44);
  if (step === 4 || step === 12) noise(musicBus, at, .09, 1350, .095);
  if (step % 2 === 0) noise(musicBus, at, .035, 6700, step % 4 ? .055 : .028);
  if ([0,3,6,8,11,14].includes(step)){
   tone(musicBus, at, .19, hz(bass + (step === 6 || step === 14 ? 7 : 0)), 'triangle', .115);
  }
  if (step === 2 || step === 10){
   for (const note of chord) tone(musicBus, at, .25, hz(note), 'triangle', .022);
  }
  const note = MELODY[bar][step];
  if (note) tone(musicBus, at, .15, hz(note), 'square', .028);
 }
 function schedule(){
  const now = context.currentTime;
  if (nextTime < now) nextTime = now + .03;
  while (nextTime < now + .16){
   beat(offset, nextTime);
   nextTime += STEP;
   offset = (offset + 1) % 128;
  }
 }
 function stopMusic(){
  if (timer !== undefined) clearInterval(timer);
  timer = undefined;
  if (musicBus) musicBus.gain.value = 0;
 }
 function updateMusic(){
  if (!musicEnabled || document.hidden || context?.state !== 'running'){
   stopMusic();
   return;
  }
  if (timer !== undefined) return;
  musicBus.gain.value = .64;
  nextTime = Math.max(context.currentTime + .03, nextTime);
  schedule();
  timer = setInterval(schedule, 45);
 }
 function unlock(){
  if ((!musicEnabled && !effectsEnabled) || document.hidden) return;
  try {
   if (!context && !makeContext()) return;
   if (context.state === 'running') updateMusic();
   else context.resume().then(updateMusic).catch(() => {});
  } catch { /* 브라우저에서 소리를 사용할 수 없어도 게임은 진행합니다. */ }
 }
 function configure(music, effects){
  musicEnabled = music;
  effectsEnabled = effects;
  if (effectBus) effectBus.gain.value = effects ? .65 : 0;
  updateMusic();
 }
 function play(cue, delay = 0){
  if (!effectsEnabled || !context || document.hidden) return;
  const at = context.currentTime + .014 + delay;
  if (cue === 'choice'){
   tone(effectBus, at, .075, hz(72), 'triangle', .18);
   tone(effectBus, at + .045, .10, hz(79), 'triangle', .13);
  } else if (cue === 'page'){
   noise(effectBus, at, .07, 1500, .26);
   noise(effectBus, at + .04, .09, 2450, .19);
  } else if (cue === 'stamp'){
   tone(effectBus, at, .16, 125, 'triangle', .28, 46);
   noise(effectBus, at, .07, 610, .27);
  }
 }
 function dispose(){
  stopMusic();
  context?.close().catch(() => {});
 }
 return {unlock, configure, play, updateMusic, dispose};
}
