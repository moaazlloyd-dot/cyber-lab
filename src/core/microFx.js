import { playClickFx, playSuccessFx } from './soundFx.js';

export function triggerElementShake(el) {
  if (!el) return;
  el.classList.remove('fx-shake');
  void el.offsetWidth;
  el.classList.add('fx-shake');
  window.setTimeout(() => el.classList.remove('fx-shake'), 380);
}

export function spawnXpBurst(anchorEl, text = '+50 XP') {
  if (document.documentElement.dataset.fx === 'calm') return;
  const rect = anchorEl?.getBoundingClientRect?.() || {
    left: window.innerWidth / 2,
    top: window.innerHeight / 2,
    width: 0
  };
  const cx = rect.left + rect.width / 2;
  const cy = rect.top;

  const badge = document.createElement('span');
  badge.className = 'fx-xp-burst';
  badge.textContent = text;
  badge.style.left = `${cx}px`;
  badge.style.top = `${cy}px`;
  document.body.append(badge);
  window.setTimeout(() => badge.remove(), 1100);

  const colors = ['#10e88a', '#22d3ee', '#fbbf24', '#a78bfa'];
  for (let i = 0; i < 10; i++) {
    const dot = document.createElement('span');
    dot.className = 'fx-spark-dot';
    const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.35;
    const dist = 34 + Math.random() * 44;
    dot.style.left = `${cx}px`;
    dot.style.top = `${cy}px`;
    dot.style.background = colors[i % colors.length];
    dot.style.setProperty('--tx', `${Math.round(Math.cos(angle) * dist)}px`);
    dot.style.setProperty('--ty', `${Math.round(Math.sin(angle) * dist)}px`);
    document.body.append(dot);
    window.setTimeout(() => dot.remove(), 700);
  }
}

export function fxClick() {
  playClickFx();
}

export function fxSuccess(anchorEl = null, xpText = '') {
  playSuccessFx();
  if (anchorEl && xpText) spawnXpBurst(anchorEl, xpText);
}