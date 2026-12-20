const SVG_NS = 'http://www.w3.org/2000/svg';

export function el(tag, options = {}, ...children) {
  const node = document.createElement(tag);
  applyAttributes(node, options);
  appendChildren(node, children);
  return node;
}

export function svgEl(tag, options = {}, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  applyAttributes(node, options, true);
  appendChildren(node, children);
  return node;
}

function applyAttributes(node, options, isSvg = false) {
  for (const [key, value] of Object.entries(options || {})) {
    if (value === null || value === undefined || value === false) continue;

    if (key === 'className') {
      if (isSvg) node.setAttribute('class', value);
      else node.className = value;
    } else if (key === 'dataset' && typeof value === 'object') {
      Object.assign(node.dataset, value);
    } else if (key === 'style' && typeof value === 'object') {
      for (const [prop, propVal] of Object.entries(value)) {
        if (propVal === null || propVal === undefined) continue;
        if (prop.startsWith('--')) {
          node.style.setProperty(prop, String(propVal));
        } else {
          node.style[prop] = String(propVal);
        }
      }
    } else if (key === 'disabled' && !isSvg) {
      node.disabled = Boolean(value);
    } else if (key === 'value' && !isSvg && 'value' in node) {
      node.value = String(value);
    } else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else {
      node.setAttribute(key, String(value));
    }
  }
}

function appendChildren(parent, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) appendChildren(parent, child);
    else if (child instanceof Node) parent.appendChild(child);
    else parent.appendChild(document.createTextNode(String(child)));
  }
}

export function clearElement(element) {
  if (!element) return;

  const skipScrollLock =
    !element.isConnected ||
    element.id === 'app' ||
    element.classList?.contains('view-root') ||
    element.classList?.contains('backdrop-root') ||
    element.classList?.contains('mentor-chat-body') ||
    element.classList?.contains('p2-term-screen') ||
    element.classList?.contains('cyber-modal-backdrop');

  if (skipScrollLock) {
    while (element.firstChild) {
      element.removeChild(element.firstChild);
    }
    return;
  }

  const xBefore = window.scrollX;
  const yBefore = window.scrollY;
  const prevMinHeight = element.style.minHeight;
  const rectH = element.getBoundingClientRect().height;

  if (rectH > 40) {
    element.style.minHeight = `${Math.ceil(rectH)}px`;
  }

  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }

  if (!element.dataset.scrollRestorePending) {
    element.dataset.scrollRestorePending = '1';
    queueMicrotask(() => {
      delete element.dataset.scrollRestorePending;
      element.style.minHeight = prevMinHeight;
      if (yBefore > 20 && window.scrollY < yBefore - 60) {
        window.scrollTo({ left: xBefore, top: yBefore, behavior: 'auto' });
      }
    });
  }
}

if (typeof window !== 'undefined' && !window.__cyberUxEffectsBound) {
  window.__cyberUxEffectsBound = true;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const SPOTLIGHT_SEL = [
    '.cyber-card',
    '.tool-hub-card',
    '.landing-step-card',
    '.p2-glossary-card',
    '.ret-badge-tile',
    '.soc-case-card',
    '.exp-switch-card',
    '.p2-career-select-card',
    '.mission-lobby-card'
  ].join(', ');

  if (finePointer && !reducedMotion) {
    let targetCard = null;
    let mx = 0;
    let my = 0;
    let raf = 0;

    window.addEventListener(
      'pointermove',
      (e) => {
        if (document.documentElement.dataset.fx === 'calm') return;
        const card = e.target?.closest?.(SPOTLIGHT_SEL);
        if (!card) return;
        targetCard = card;
        mx = e.clientX;
        my = e.clientY;
        if (!raf) {
          raf = window.requestAnimationFrame(() => {
            raf = 0;
            if (!targetCard || !targetCard.isConnected) return;
            const r = targetCard.getBoundingClientRect();
            targetCard.style.setProperty('--mx', `${Math.round(mx - r.left)}px`);
            targetCard.style.setProperty('--my', `${Math.round(my - r.top)}px`);
          });
        }
      },
      { passive: true }
    );
  }

  document.addEventListener('pointerdown', (e) => {
    if (reducedMotion || document.documentElement.dataset.fx === 'calm') return;
    const btn = e.target?.closest?.('.cyber-btn--primary, .cyber-btn--secondary, .cyber-chamfer-btn--primary');
    if (!btn || btn.disabled) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 0.45;
    const ripple = document.createElement('span');
    ripple.className = 'cyber-btn-ripple';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.classList.add('cyber-btn--fx');
    btn.append(ripple);
    window.setTimeout(() => ripple.remove(), 540);
  });
}

if (typeof window !== 'undefined' && !window.__cyberStreakModalBound) {
  window.__cyberStreakModalBound = true;

  const createStreakFlameSvg = () =>
    svgEl(
      'svg',
      { viewBox: '0 0 64 64', className: 'streak-cele-flame-svg', 'aria-hidden': 'true' },
      svgEl('ellipse', { cx: 32, cy: 56, rx: 16, ry: 4.5, fill: 'rgba(251, 191, 36, 0.28)' }),
      svgEl('path', {
        d: 'M33 6 C36 16, 48 22, 48 36 C48 47, 40 54, 32 54 C22 54, 16 46, 16 36 C16 26, 23 19, 25 14 C27 19, 29 21, 31 19 C29 14, 31 9, 33 6 Z',
        fill: '#f59e0b',
        stroke: '#fde68a',
        'stroke-width': '1.6',
        'stroke-linejoin': 'round'
      }),
      svgEl('path', {
        d: 'M32 24 C36 30, 40 34, 40 41 C40 46, 36.5 50, 32 50 C27.5 50, 24 46, 24 41 C24 35, 28 31, 32 24 Z',
        fill: '#fde047'
      })
    );

  const createCheckSvg = () =>
    svgEl(
      'svg',
      { viewBox: '0 0 16 16', className: 'streak-cele-check-svg', 'aria-hidden': 'true' },
      svgEl('path', {
        d: 'M3.2 8.4 L6.4 11.6 L12.8 4.4',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2.4',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      })
    );

  window.addEventListener('cyberlab:streak-milestone', (e) => {
    const detail = e.detail || {};
    const today = detail.today || new Date().toISOString().slice(0, 10);
    if (!detail.force) {
      try {
        if (window.sessionStorage.getItem('cyber_lab_streak_shown') === today) return;
        window.sessionStorage.setItem('cyber_lab_streak_shown', today);
      } catch {}
    }

    const isAr = document.documentElement.dir !== 'ltr';
    const streak = Math.max(1, Number(detail.streak) || 1);
    const activeSet = new Set(Array.isArray(detail.activeDates) ? detail.activeDates : [today]);
    const dayLetters = isAr ? ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const now = new Date();
    const offsetStart = streak >= 5 ? -4 : -(streak - 1);

    let goalDays = 7;
    try {
      const savedGoal = Number(window.localStorage.getItem('cyber_lab_streak_goal_v1'));
      if (savedGoal > 0) goalDays = savedGoal;
    } catch {}

    const daysRow = [];
    for (let i = 0; i < 5; i++) {
      const offset = offsetStart + i;
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const lit = offset <= 0 && (activeSet.has(key) || offset === 0);
      const isToday = offset === 0;
      daysRow.push(
        el(
          'div',
          { className: isToday ? 'streak-cele-day streak-cele-day--today' : 'streak-cele-day' },
          el('span', { className: 'streak-cele-day__lbl' }, dayLetters[d.getDay()]),
          el('span', { className: lit ? 'streak-cele-day__dot streak-cele-day__dot--lit' : 'streak-cele-day__dot' }, lit ? createCheckSvg() : null)
        )
      );
    }

    const closeModal = () => {
      window.removeEventListener('keydown', onEsc);
      document.body.classList.remove('modal-open-lock');
      backdrop.classList.add('streak-cele-backdrop--closing');
      window.setTimeout(() => backdrop.remove(), 200);
    };

    const onEsc = (ev) => {
      if (ev.key === 'Escape') closeModal();
    };

    const backdrop = el(
      'div',
      {
        className: 'cyber-modal-backdrop streak-cele-backdrop',
        role: 'dialog',
        'aria-modal': 'true',
        dir: isAr ? 'rtl' : 'ltr',
        onClick: (ev) => { if (ev.target === backdrop) closeModal(); }
      },
      el(
        'div',
        { className: 'cyber-modal streak-cele-modal' },
        el('div', { className: 'streak-cele-glow', 'aria-hidden': 'true' }),
        el('div', { className: 'streak-cele-flame-wrap' }, createStreakFlameSvg()),
        el('bdi', { dir: 'ltr', className: 'streak-cele-num text-mono' }, String(streak)),
        el(
          'h2',
          { className: 'streak-cele-title' },
          isAr ? (streak === 1 ? 'يوم حماسة!' : `${streak} أيام حماسة!`) : `${streak}-Day Cyber Streak!`
        ),
        el('span', { className: 'cyber-badge cyber-badge--amber text-mono' }, isAr ? `هدفك الحالي: ${streak} / ${goalDays} يوم` : `Goal: ${streak} / ${goalDays} days`),
        el(
          'div',
          { className: 'streak-cele-card' },
          el('div', { className: 'streak-cele-week' }, daysRow),
          el(
            'p',
            { className: 'streak-cele-warn' },
            isAr
              ? 'لكن إن لم تتدرّب غدًا فستعود بسلسلة حماستك إلى نقطة الصفر. حافظ على الدرع!'
              : 'Train again tomorrow to keep your cyber defense streak alive—don’t reset to zero!'
          )
        ),
        el(
          'div',
          { className: 'streak-cele-actions' },
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--ghost cyber-btn--md',
              onClick: () => {
                closeModal();
                window.location.hash = '#/progress';
              }
            },
            isAr ? 'استعرض تقدّمي' : 'View Progress'
          ),
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--primary cyber-btn--md streak-cele-cta',
              onClick: closeModal
            },
            isAr ? 'يمكنني فعلها!' : 'I Can Do This!'
          )
        )
      )
    );

    document.body.classList.add('modal-open-lock');
    document.body.append(backdrop);
    window.addEventListener('keydown', onEsc);
  });
}