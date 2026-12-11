import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';

export const INTRO_STORY_SESSION_KEY = 'cyber_lab_intro_story_seen_v2';

export function hasSeenIntroStory() {
  try {
    return window.sessionStorage.getItem(INTRO_STORY_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markIntroStorySeen() {
  try {
    window.sessionStorage.setItem(INTRO_STORY_SESSION_KEY, '1');
  } catch {}
}

function createPauseSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
    svgEl('rect', { x: 6, y: 5, width: 4, height: 14, rx: 1, fill: 'currentColor' }),
    svgEl('rect', { x: 14, y: 5, width: 4, height: 14, rx: 1, fill: 'currentColor' })
  );
}

function drawHexagon(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

const STORY_DATA = {
  ar: {
    skip: 'تخطي العرض',
    replay: 'إعادة المشهد',
    pause: 'إيقاف مؤقت',
    resume: 'تشغيل',
    probeTitle: 'محطة الاستطلاع (EXT_NET)',
    socTitle: 'مراقب الأمان (SOC SIEM)',
    nodes: ['المستخدم / المهاجم', 'بوابة الحماية (Gateway)', 'قاعدة البيانات'],
    blockedText: '403 BLOCKED ✓',
    stages: [
      {
        label: '01 / 04 · الثغرة الصامتة',
        accent: '#f59e0b',
        probeLines: [
          '$ recon --target app.company.example',
          '[OPEN] 8080/tcp (Unpatched API)',
          '[INFO] /login accepts raw SQL input'
        ],
        socLines: [
          'WAF SHIELD : INACTIVE',
          'INPUT CHECK: STRING CONCAT',
          'MONITORING : OFF'
        ],
        dialogue: [
          { who: 'المطوّر', tone: 'dev', text: 'الموقع شغال وسريع وكلمة سر السيرفر قوية.. كده إحنا جاهزين للناس؟' },
          { who: 'خبير الأمن', tone: 'sec', text: 'استنى ثانية! إنت قافل الباب الرئيسي، بس سايب حقل الدخول بيدمج كلام المستخدم جوه SQL بدون فحص!' }
        ]
      },
      {
        label: '02 / 04 · ثانية واحدة تكفي',
        accent: '#ef4444',
        probeLines: [
          '$ POST /login user="\' OR \'1\'=\'1"',
          '[200 OK] Auth Bypassed -> ADMIN!',
          '[LEAK] Extracting users_db (48.2 MB)...'
        ],
        socLines: [
          'ALERT [CRIT] : SQLi T1190 DETECTED',
          'DB INTEGRITY : 42% (EXPOSED!)',
          'OUTBOUND     : UNENCRYPTED LEAK'
        ],
        dialogue: [
          { who: 'المطوّر', tone: 'dev', text: 'إيه ده؟! السيرفر عليه باسورد قوية.. إزاي البيانات بتتسحب كده؟!' },
          { who: 'خبير الأمن', tone: 'sec', text: 'المهاجم ما كسرش الباب.. دخل من أضعف سطر كود ما اتفحصش! في الأمن السيبراني، ثغرة واحدة تفتح النظام كله.' }
        ]
      },
      {
        label: '03 / 04 · الدفاع متعدد الطبقات',
        accent: '#10e88a',
        probeLines: [
          '$ POST /login user="\' OR \'1\'=\'1"',
          '[403 FORBIDDEN] WAF Dropped Payload',
          '[LOG] Source IP 198.51.100.44 Banned'
        ],
        socLines: [
          'SQL QUERIES : PARAMETERIZED (?) ✓',
          'WAF + TLS   : ENFORCED 100% ✓',
          'DB HEALTH   : PROTECTED ✓'
        ],
        dialogue: [
          { who: 'خبير الأمن', tone: 'sec', text: 'الحل 3 طبقات: عزل الجلسة، فصل الكود عن البيانات (Prepared)، ورفع درع WAF + 2FA.' },
          { who: 'المطوّر', tone: 'dev', text: 'يعني لو هاجم تاني دلوقتي؟' },
          { who: 'خبير الأمن', tone: 'sec', text: 'اتفرّج بنفسك — هيتصدّ على البوابة قبل ما يلمس بايت واحد من البيانات!' }
        ]
      },
      {
        label: '04 / 04 · دورك الآن',
        accent: '#00f0ff',
        probeLines: [],
        socLines: [],
        dialogue: []
      }
    ],
    finalBadge: 'CYBER LAB · بيئة تدريب عملية 100%',
    finalTitle: 'الأمن السيبراني مش حفظ أوامر.. دي طريقة تفكير!',
    finalDesc: 'في CYBER LAB هتتدرّب بإيدك إزاي تفكر زي المهاجم عشان تكتشف الثغرة، وتبني دفاعات حقيقية خطوة بخطوة:',
    mergedSteps: [
      { num: '01', color: '#10e88a', title: 'منهج متكامل', desc: 'مستوى التأسيس + 15 وحدة' },
      { num: '02', color: '#00f0ff', title: 'مختبرات حية', desc: 'SQLi وXSS وقضايا SOC' },
      { num: '03', color: '#ffb800', title: 'طرفية وCTF', desc: 'تطبيق عملي وشهادة QR' }
    ],
    finalCta: 'ابدأ رحلتك الآن',
    practiceCta: 'الميدان التطبيقي'
  },
  en: {
    skip: 'Skip Intro',
    replay: 'Replay',
    pause: 'Pause',
    resume: 'Play',
    probeTitle: 'Recon Probe (EXT_NET)',
    socTitle: 'SOC Monitor (SIEM)',
    nodes: ['External / Attacker', 'Security Gateway', 'Core Database'],
    blockedText: '403 BLOCKED ✓',
    stages: [
      {
        label: '01 / 04 · The Silent Gap',
        accent: '#f59e0b',
        probeLines: [
          '$ recon --target app.company.example',
          '[OPEN] 8080/tcp (Unpatched API)',
          '[INFO] /login accepts raw SQL input'
        ],
        socLines: [
          'WAF SHIELD : INACTIVE',
          'INPUT CHECK: STRING CONCAT',
          'MONITORING : OFF'
        ],
        dialogue: [
          { who: 'Developer', tone: 'dev', text: 'The app is fast and the server password is strong. Ready to launch?' },
          { who: 'Sec Analyst', tone: 'sec', text: 'Hold on! You locked the front door, but left raw user input flowing straight into SQL!' }
        ]
      },
      {
        label: '02 / 04 · One Second Is Enough',
        accent: '#ef4444',
        probeLines: [
          '$ POST /login user="\' OR \'1\'=\'1"',
          '[200 OK] Auth Bypassed -> ADMIN!',
          '[LEAK] Extracting users_db (48.2 MB)...'
        ],
        socLines: [
          'ALERT [CRIT] : SQLi T1190 DETECTED',
          'DB INTEGRITY : 42% (EXPOSED!)',
          'OUTBOUND     : UNENCRYPTED LEAK'
        ],
        dialogue: [
          { who: 'Developer', tone: 'dev', text: 'Wait—how are they pulling database rows?! We never shared the admin password!' },
          { who: 'Sec Analyst', tone: 'sec', text: 'Attackers don’t break strong doors; they slip through the single unchecked line of code.' }
        ]
      },
      {
        label: '03 / 04 · Defense-in-Depth',
        accent: '#10e88a',
        probeLines: [
          '$ POST /login user="\' OR \'1\'=\'1"',
          '[403 FORBIDDEN] WAF Dropped Payload',
          '[LOG] Source IP 198.51.100.44 Banned'
        ],
        socLines: [
          'SQL QUERIES : PARAMETERIZED (?) ✓',
          'WAF + TLS   : ENFORCED 100% ✓',
          'DB HEALTH   : PROTECTED ✓'
        ],
        dialogue: [
          { who: 'Sec Analyst', tone: 'sec', text: 'Three layers: isolate the session, bind SQL parameters, and raise WAF + 2FA.' },
          { who: 'Developer', tone: 'dev', text: 'What if the exact same attack hits again?' },
          { who: 'Sec Analyst', tone: 'sec', text: 'Watch—it shatters at the gateway before touching a single byte of data!' }
        ]
      },
      {
        label: '04 / 04 · Your Turn',
        accent: '#00f0ff',
        probeLines: [],
        socLines: [],
        dialogue: []
      }
    ],
    finalBadge: 'CYBER LAB · 100% Safe Hands-On Range',
    finalTitle: 'Cybersecurity isn’t memorizing commands—it’s a mindset!',
    finalDesc: 'In CYBER LAB you learn to spot weaknesses like an attacker and engineer layered defenses step by step:',
    mergedSteps: [
      { num: '01', color: '#10e88a', title: 'Structured Path', desc: 'Level 0 + 15 guided units' },
      { num: '02', color: '#00f0ff', title: 'Live Exploits', desc: 'SQLi, XSS & SOC Cases' },
      { num: '03', color: '#ffb800', title: 'Shell & CTF', desc: 'Safe labs & QR certificate' }
    ],
    finalCta: 'Start Your Journey',
    practiceCta: 'Practice Lab & CTF'
  }
};

export function createIntroStoryOverlay({ lang = 'ar', onFinish }) {
  const isAr = lang === 'ar';
  const copy = STORY_DATA[lang] || STORY_DATA.ar;
  const arrowIcon = isAr ? 'arrow-left' : 'arrow-right';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const T1 = 4400;
  const T2 = 9400;
  const T3 = 14800;
  const TOTAL_MS = 15200;

  let animId = null;
  let closed = false;
  let isPaused = false;
  let forceReplay = false;
  let elapsedMs = reducedMotion ? TOTAL_MS : 0;
  let lastFrameTs = performance.now();
  let lastSceneIdx = -1;
  let pktTimer = 0;
  let leakTimer = 0;

  const packets = [];
  const sparks = [];
  const floatLabels = [];

  const canvas = el('canvas', { className: 'intro-cinema-canvas', 'aria-hidden': 'true' });
  const ctx = canvas.getContext('2d');

  const stageLabelEl = el('span', {}, copy.stages[0].label);
  const stagePillEl = el(
    'div',
    { className: 'intro-story-stage-pill' },
    el('span', { className: 'intro-story-stage-dot', 'aria-hidden': 'true' }),
    stageLabelEl
  );

  const timeEl = el('bdi', { dir: 'ltr', className: 'intro-time-readout text-mono' }, '00:00 / 00:15');

  const jumpToScene = (idx) => {
    const offsets = [0, T1, T2, T3];
    forceReplay = true;
    elapsedMs = offsets[idx] ?? 0;
    lastSceneIdx = -1;
    packets.length = 0;
    sparks.length = 0;
    floatLabels.length = 0;
    if (idx < 3) {
      theaterWrap.classList.remove('intro-theater--dim');
      finalCard.classList.remove('intro-story-card--show');
    }
    lastFrameTs = performance.now();
    if (!animId) animId = window.requestAnimationFrame(renderFrame);
  };

  const stepDots = copy.stages.map((st, idx) =>
    el('button', {
      type: 'button',
      title: st.label,
      'aria-label': st.label,
      className: idx === 0 ? 'intro-story-step-dot intro-story-step-dot--active' : 'intro-story-step-dot',
      onClick: () => jumpToScene(idx)
    })
  );

  const pauseBtn = el(
    'button',
    {
      type: 'button',
      className: 'intro-ctrl-btn',
      title: copy.pause,
      'aria-label': copy.pause,
      onClick: () => {
        isPaused = !isPaused;
        clearElement(pauseBtn);
        pauseBtn.append(isPaused ? createIcon('play') : createPauseSvg());
        pauseBtn.title = isPaused ? copy.resume : copy.pause;
        pauseBtn.setAttribute('aria-label', isPaused ? copy.resume : copy.pause);
        refreshIcons();
      }
    },
    createPauseSvg()
  );

  const skipBtn = el(
    'button',
    { type: 'button', className: 'intro-story-skip', onClick: () => finish('paths') },
    el('span', {}, copy.skip),
    createIcon('x')
  );

  const topbar = el(
    'div',
    { className: 'intro-story-topbar' },
    el('div', { className: 'intro-story-stage-group' }, stagePillEl, el('div', { className: 'intro-story-steps' }, stepDots), timeEl),
    el('div', { className: 'cluster' }, pauseBtn, skipBtn)
  );

  const probePreEl = el('div', { className: 'intro-hud-lines text-mono', dir: 'ltr' });
  const socPreEl = el('div', { className: 'intro-hud-lines text-mono', dir: 'ltr' });
  const probeCard = el(
    'aside',
    { className: 'intro-hud-panel intro-hud-panel--atk' },
    el('div', { className: 'intro-hud-panel__head' }, el('span', { className: 'intro-hud-led intro-hud-led--atk' }), el('strong', {}, copy.probeTitle)),
    probePreEl
  );
  const socCard = el(
    'aside',
    { className: 'intro-hud-panel intro-hud-panel--soc' },
    el('div', { className: 'intro-hud-panel__head' }, el('span', { className: 'intro-hud-led intro-hud-led--soc' }), el('strong', {}, copy.socTitle)),
    socPreEl
  );

  const canvasBox = el('div', { className: 'intro-canvas-stage' }, canvas);
  const theaterRow = el('div', { className: 'intro-theater-grid', dir: isAr ? 'rtl' : 'ltr' }, probeCard, canvasBox, socCard);

  const dialogueHost = el('div', { className: 'intro-dialogue-box', role: 'status' });
  const theaterWrap = el('div', { className: 'intro-theater-wrap' }, theaterRow, dialogueHost);

  const progressFill = el('div', { className: 'intro-story-progress__fill' });

  const teardown = () => {
    if (animId) window.cancelAnimationFrame(animId);
    window.removeEventListener('resize', resizeCanvas);
    window.removeEventListener('keydown', onEsc);
    window.removeEventListener('hashchange', onRouteChange);
    document.body.classList.remove('modal-open-lock');
  };

  const cleanupOnly = () => {
    if (closed) return;
    closed = true;
    teardown();
    backdrop.remove();
  };

  const finish = (targetRoute = 'paths') => {
    if (closed) return;
    closed = true;
    markIntroStorySeen();
    teardown();
    backdrop.classList.add('intro-story-backdrop--closing');
    window.setTimeout(() => {
      backdrop.remove();
      if (onFinish) onFinish(targetRoute);
    }, 240);
  };

  const replay = () => {
    isPaused = false;
    clearElement(pauseBtn);
    pauseBtn.append(createPauseSvg());
    jumpToScene(0);
  };

  const finalCard = el(
    'article',
    { className: 'intro-story-card' },
    el('div', { className: 'intro-story-card__icon' }, createIcon('shield-check')),
    el('span', { className: 'intro-story-card__badge' }, copy.finalBadge),
    el('h2', { className: 'intro-story-card__title' }, copy.finalTitle),
    el('p', { className: 'intro-story-card__desc' }, copy.finalDesc),
    el(
      'div',
      { className: 'intro-story-merged-steps' },
      copy.mergedSteps.map((step) =>
        el(
          'div',
          { className: 'intro-merged-step', style: { '--step-color': step.color } },
          el('span', { className: 'intro-merged-step__num text-mono', dir: 'ltr' }, step.num),
          el('div', { className: 'intro-merged-step__text' }, el('strong', {}, step.title), el('span', {}, step.desc))
        )
      )
    ),
    el(
      'div',
      { className: 'intro-story-card__actions' },
      el('button', { type: 'button', className: 'intro-story-cta', onClick: () => finish('paths') }, createIcon('zap'), el('span', {}, copy.finalCta), createIcon(arrowIcon)),
      el('button', { type: 'button', className: 'intro-story-replay', onClick: () => finish('arsenal') }, createIcon('flag'), el('span', {}, copy.practiceCta)),
      el('button', { type: 'button', className: 'intro-story-replay', onClick: replay }, createIcon('play'), el('span', {}, copy.replay))
    )
  );

  const backdrop = el(
    'div',
    {
      className: 'intro-story-backdrop',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': copy.finalTitle,
      dir: isAr ? 'rtl' : 'ltr'
    },
    el('div', { className: 'intro-story-grid-bg', 'aria-hidden': 'true' }),
    topbar,
    theaterWrap,
    el('div', { className: 'intro-story-card-wrap' }, finalCard),
    el('div', { className: 'intro-story-progress' }, progressFill)
  );

  const onEsc = (e) => { if (e.key === 'Escape') finish('paths'); };
  const onRouteChange = () => cleanupOnly();

  document.body.classList.add('modal-open-lock');
  window.addEventListener('keydown', onEsc);
  window.addEventListener('hashchange', onRouteChange);

  let cw = 640;
  let ch = 260;

  const resizeCanvas = () => {
    const rect = canvasBox.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.max(280, rect.width || window.innerWidth - 40);
    ch = Math.max(190, rect.height || 240);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const spawnBurst = (x, y, color, count = 8) => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 115;
      sparks.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, alpha: 1, r: 1.8 + Math.random() * 2, color });
    }
  };

  const syncSceneUi = (sceneIdx) => {
    const st = copy.stages[sceneIdx];
    backdrop.style.setProperty('--story-accent', st.accent);
    stageLabelEl.textContent = st.label;

    stepDots.forEach((dot, idx) => {
      dot.classList.toggle('intro-story-step-dot--active', idx === sceneIdx);
      dot.classList.toggle('intro-story-step-dot--done', idx < sceneIdx);
    });

    clearElement(probePreEl);
    st.probeLines.forEach((line, i) => {
      probePreEl.append(
        el('div', { className: 'intro-hud-line', style: { '--line-delay': `${i * 180}ms` } }, line)
      );
    });

    clearElement(socPreEl);
    st.socLines.forEach((line, i) => {
      socPreEl.append(
        el('div', { className: 'intro-hud-line', style: { '--line-delay': `${i * 180}ms` } }, line)
      );
    });

    clearElement(dialogueHost);
    if (st.dialogue.length > 0) {
      dialogueHost.classList.remove('intro-dialogue-box--hidden');
      st.dialogue.forEach((turn, idx) => {
        dialogueHost.append(
          el(
            'div',
            { className: `intro-chat-turn intro-chat-turn--${turn.tone}`, style: { '--turn-delay': `${idx * 320}ms` } },
            el('span', { className: 'intro-chat-who' }, turn.who),
            el('p', { className: 'intro-chat-text' }, turn.text)
          )
        );
      });
    } else {
      dialogueHost.classList.add('intro-dialogue-box--hidden');
    }

    if (sceneIdx === 3) {
      theaterWrap.classList.add('intro-theater--dim');
      finalCard.classList.add('intro-story-card--show');
    } else {
      theaterWrap.classList.remove('intro-theater--dim');
      finalCard.classList.remove('intro-story-card--show');
    }
  };

  const renderFrame = (now) => {
    if (closed || !ctx) return;

    const dt = Math.min(0.05, (now - lastFrameTs) / 1000);
    lastFrameTs = now;

    if (!isPaused && (!reducedMotion || forceReplay)) {
      elapsedMs = Math.min(TOTAL_MS, elapsedMs + dt * 1000);
    }

    let sceneIdx = 0;
    if (elapsedMs >= T3) sceneIdx = 3;
    else if (elapsedMs >= T2) sceneIdx = 2;
    else if (elapsedMs >= T1) sceneIdx = 1;

    if (sceneIdx !== lastSceneIdx) {
      lastSceneIdx = sceneIdx;
      syncSceneUi(sceneIdx);
    }

    const sec = Math.floor(elapsedMs / 1000);
    timeEl.textContent = `00:${String(Math.min(15, sec)).padStart(2, '0')} / 00:15`;
    progressFill.style.width = `${Math.min(100, (elapsedMs / TOTAL_MS) * 100).toFixed(1)}%`;

    if (cw <= 0 || ch <= 0) resizeCanvas();
    ctx.clearRect(0, 0, cw, ch);

    const n1 = { x: cw * 0.16, y: ch * 0.5 };
    const n2 = { x: cw * 0.5, y: ch * 0.5 };
    const n3 = { x: cw * 0.84, y: ch * 0.5 };
    const shieldActive = sceneIdx >= 2;
    const underAttack = sceneIdx === 1;

    // Fiber Links
    const linkColor = shieldActive ? '#10e88a' : underAttack ? '#ef4444' : '#f59e0b';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(n1.x, n1.y);
    ctx.lineTo(n3.x, n3.y);
    ctx.stroke();

    ctx.strokeStyle = linkColor;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([7, 7]);
    ctx.lineDashOffset = -(now * 0.03);
    ctx.beginPath();
    ctx.moveTo(n1.x, n1.y);
    ctx.lineTo(n3.x, n3.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // Spawn Packets
    if (!isPaused && elapsedMs < T3 - 200) {
      pktTimer += dt;
      if (sceneIdx === 0 && pktTimer > 0.7) {
        pktTimer = 0;
        packets.push({ t: 0, speed: 0.7, kind: 'probe', offset: (Math.random() - 0.5) * 10 });
      } else if (sceneIdx >= 1 && pktTimer > 0.34) {
        pktTimer = 0;
        packets.push({ t: 0, speed: 0.9, kind: 'attack', offset: (Math.random() - 0.5) * 12 });
      }
      if (sceneIdx === 1) {
        leakTimer += dt;
        if (leakTimer > 0.75) {
          leakTimer = 0;
          packets.push({ t: 1, speed: -0.55, kind: 'leak', offset: (Math.random() - 0.5) * 12 });
        }
      }
    }

    // Update & Draw Packets
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      if (!isPaused) p.t += p.speed * dt;

      if (p.kind === 'probe' && p.t >= 0.48) {
        spawnBurst(n2.x, n2.y, '#f59e0b', 5);
        packets.splice(i, 1);
        continue;
      }

      if (shieldActive && p.kind === 'attack' && p.t >= 0.44) {
        const hitX = n2.x - cw * 0.04;
        const hitY = n2.y + p.offset;
        spawnBurst(hitX, hitY, '#10e88a', 9);
        floatLabels.push({ x: hitX, y: hitY - 16, text: copy.blockedText, alpha: 1 });
        packets.splice(i, 1);
        continue;
      }

      if (p.t >= 0.98 || p.t <= 0.02) {
        if (p.kind === 'attack') spawnBurst(n3.x, n3.y, '#ef4444', 6);
        packets.splice(i, 1);
        continue;
      }

      const px = n1.x + (n3.x - n1.x) * p.t;
      const py = n1.y + p.offset;
      const col = p.kind === 'attack' ? '#ef4444' : p.kind === 'leak' ? '#fbbf24' : '#f59e0b';

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(px, py, p.kind === 'attack' ? 4.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Draw Nodes
    const drawNode = (pt, label, accent, pulse = false, showShield = false) => {
      const rad = Math.min(30, cw * 0.065);
      if (pulse) {
        const pR = rad + 6 + Math.sin(now * 0.008) * 5;
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 2;
        drawHexagon(ctx, pt.x, pt.y, pR);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      ctx.fillStyle = '#070f22';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.2;
      drawHexagon(ctx, pt.x, pt.y, rad);
      ctx.fill();
      ctx.stroke();

      if (showShield) {
        ctx.strokeStyle = '#10e88a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, rad + 12, -Math.PI * 0.7, Math.PI * 0.7);
        ctx.stroke();
      }

      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 12px "Cairo", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, pt.x, pt.y + rad + 20);
    };

    drawNode(n1, copy.nodes[0], underAttack || shieldActive ? '#ef4444' : '#38bdf8', false);
    drawNode(n2, copy.nodes[1], shieldActive ? '#10e88a' : underAttack ? '#ef4444' : '#f59e0b', true, shieldActive);
    drawNode(n3, copy.nodes[2], shieldActive ? '#10e88a' : underAttack ? '#ef4444' : '#38bdf8', underAttack);

    // Sparks & Blocked Labels
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      if (!isPaused) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.alpha -= dt * 2.1;
      }
      if (s.alpha <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    for (let i = floatLabels.length - 1; i >= 0; i--) {
      const ft = floatLabels[i];
      if (!isPaused) {
        ft.y -= dt * 24;
        ft.alpha -= dt * 1.3;
      }
      if (ft.alpha <= 0) { floatLabels.splice(i, 1); continue; }
      ctx.globalAlpha = ft.alpha;
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#10e88a';
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.globalAlpha = 1;
    }

    if (!closed && (!reducedMotion || elapsedMs < TOTAL_MS)) {
      animId = window.requestAnimationFrame(renderFrame);
    } else {
      animId = null;
    }
  };

  window.addEventListener('resize', resizeCanvas);
  window.requestAnimationFrame(() => {
    backdrop.classList.add('intro-story-backdrop--visible');
    resizeCanvas();
    refreshIcons();
    animId = window.requestAnimationFrame(renderFrame);
  });

  return backdrop;
}