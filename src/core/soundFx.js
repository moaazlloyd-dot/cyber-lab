const SOUND_KEY = 'cyber_lab_sound_v1';
let audioCtx = null;

export function isSoundEnabled() {
  try {
    return window.localStorage.getItem(SOUND_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSoundEnabled(on) {
  try {
    window.localStorage.setItem(SOUND_KEY, on ? '1' : '0');
  } catch {}
}

function playTone(freq, dur = 0.06, gainVal = 0.04, type = 'sine', delay = 0) {
  if (!isSoundEnabled()) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur);
  } catch {}
}

export function playClickFx() {
  playTone(620, 0.045, 0.03, 'triangle', 0);
}

export function playSuccessFx() {
  playTone(523.25, 0.08, 0.038, 'sine', 0);
  playTone(659.25, 0.12, 0.04, 'sine', 0.065);
}

export function createSoundToggleBtn() {
  return null;
}