import { el, svgEl, clearElement } from './dom.js';

const SOUND_PREF_KEY = 'cyber_lab_sound_v1';
let audioCtx = null;

export function isSoundEnabled() {
  try {
    return window.localStorage.getItem(SOUND_PREF_KEY) !== '0';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled) {
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, enabled ? '1' : '0');
  } catch {}
}

function getCtx() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  return audioCtx;
}

function unlockAudio() {
  try {
    const ctx = getCtx();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  } catch {}
}

if (typeof window !== 'undefined' && !window.__cyberAudioUnlockAdded) {
  window.__cyberAudioUnlockAdded = true;
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('keydown', unlockAudio, { passive: true });
}

async function playTone(freq, duration = 0.1, type = 'triangle', volume = 0.14, delay = 0) {
  if (!isSoundEnabled()) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const startAt = ctx.currentTime + delay;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startAt);

    gain.gain.setValueAtTime(0.001, startAt);
    gain.gain.linearRampToValueAtTime(volume, startAt + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, startAt + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.02);
  } catch {}
}

export function playClickFx() {
  playTone(720, 0.075, 'triangle', 0.1, 0);
}

export function playSuccessFx() {
  playTone(523.25, 0.11, 'triangle', 0.15, 0);
  playTone(659.25, 0.11, 'triangle', 0.15, 0.08);
  playTone(783.99, 0.18, 'sine', 0.17, 0.16);
}

function createSpeakerSvg(on) {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
    svgEl('polygon', {
      points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.9',
      'stroke-linejoin': 'round'
    }),
    on
      ? svgEl('path', {
          d: 'M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.9',
          'stroke-linecap': 'round'
        })
      : svgEl('path', {
          d: 'M22 9l-6 6M16 9l6 6',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.9',
          'stroke-linecap': 'round'
        })
  );
}

export function createSoundToggleBtn(lang = 'ar') {
  let active = isSoundEnabled();
  const isAr = lang === 'ar';

  const btn = el(
    'button',
    {
      type: 'button',
      'data-sound-toggle': '1',
      className: active ? 'cyber-bar__icon-btn cyber-sound-btn cyber-sound-btn--on' : 'cyber-bar__icon-btn cyber-sound-btn',
      title: isAr ? (active ? 'كتم المؤثرات الصوتية' : 'تشغيل المؤثرات الصوتية') : (active ? 'Mute Sound FX' : 'Enable Sound FX'),
      'aria-pressed': String(active),
      onClick: () => {
        active = !active;
        setSoundEnabled(active);
        btn.className = active ? 'cyber-bar__icon-btn cyber-sound-btn cyber-sound-btn--on' : 'cyber-bar__icon-btn cyber-sound-btn';
        btn.setAttribute('aria-pressed', String(active));
        btn.title = isAr ? (active ? 'كتم المؤثرات الصوتية' : 'تشغيل المؤثرات الصوتية') : (active ? 'Mute Sound FX' : 'Enable Sound FX');
        clearElement(btn);
        btn.append(createSpeakerSvg(active));
        if (active) playSuccessFx();
      }
    },
    createSpeakerSvg(active)
  );

  return btn;
}