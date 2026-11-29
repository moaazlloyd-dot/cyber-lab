import {
  MOCK_ANALYST,
  JOURNEY_UNITS,
  MOCK_ACHIEVEMENTS,
  LESSON_STAGES,
  PILLARS,
  ROADMAP_PHASES_V2,
  BOSS_CHECKPOINTS,
  loadJourneyState,
  setActiveJourneyUnit,
  completeJourneyLesson,
  completeJourneyUnitExam,
  consumePendingFocusUnit,
  consumeFlowPulse
} from '../core/mockBlueprint.js';
import MODULE_QUIZZES from '../data/moduleQuizzes.json';
import { GLOSSARY_TERMS } from '../data/glossaryData.js';
import { UNIT_LESSON_CONTENT, LESSON_CONTENT_BY_ID } from '../data/lessonContent.js';
import { saveModuleQuizResult, completeBossCheckpoint } from '../core/dataStore.js';
import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { createStatusBadge, createComingSoonBadge } from '../components/StatusBadge.js';
import {
  createStartAvatar3D,
  createRoadmap3DNode,
  createLesson3DMonument
} from '../components/CyberMap3DArt.js';

const UNIT_TECH_META = {
  1: { ar: 'أساسيات الأمان', en: 'Security Basics' },
  2: { ar: 'الشبكات', en: 'Networking' },
  3: { ar: 'Linux', en: 'Linux CLI' },
  4: { ar: 'البرمجة', en: 'Automation' },
  5: { ar: 'الاختبار الأخلاقي', en: 'Ethical Hacking' },
  6: { ar: 'أمن الويب', en: 'Web Security' },
  7: { ar: 'التشفير', en: 'Cryptography' },
  8: { ar: 'تحليل البرمجيات', en: 'Malware Lab' },
  9: { ar: 'التحقيق الجنائي', en: 'Forensics' },
  10: { ar: 'المعايير والأطر', en: 'Frameworks' },
  11: { ar: 'حماية الشبكات', en: 'Network Defense' },
  12: { ar: 'عمليات SOC', en: 'SOC Ops' },
  13: { ar: 'صيد التهديدات', en: 'Threat Hunting' },
  14: { ar: 'التطبيق العملي', en: 'Projects' },
  15: { ar: 'المشروع النهائي', en: 'Capstone' }
};

const UNIT_GLOSSARY_MAP = {
  1: ['cia', 'mfa', 'phishing', 'bruteforce'],
  2: ['dns', 'port', 'firewall', 'tls', 'vpn'],
  3: ['sandbox', 'soc', 'hashing'],
  4: ['siem', 'ioc', 'bruteforce'],
  5: ['port', 'firewall', 'vpn', 'sandbox'],
  6: ['sqli', 'xss', 'tls', 'firewall'],
  7: ['hashing', 'tls', 'mfa'],
  8: ['sandbox', 'ioc', 'hashing'],
  9: ['hashing', 'ioc', 'siem'],
  10: ['soc', 'siem', 'ioc'],
  11: ['firewall', 'vpn', 'port', 'dns'],
  12: ['soc', 'siem', 'ioc', 'bruteforce'],
  13: ['ioc', 'siem', 'soc', 'mfa'],
  14: ['cia', 'tls', 'sqli', 'xss', 'mfa'],
  15: ['cia', 'phishing', 'sqli', 'soc', 'hashing']
};

const INFRA_SECTORS = [
  { id: 'core', code: 'Core & OS', icon: 'lock', color: '#10e88a', units: [1, 3, 4], ar: 'النواة والنظام', en: 'Core & OS' },
  { id: 'network', code: 'Networking', icon: 'network', color: '#3b82f6', units: [2, 5, 11], ar: 'الشبكة والمحيط', en: 'Network Edge' },
  { id: 'web', code: 'Web & TLS', icon: 'globe', color: '#00f0ff', units: [6, 7], ar: 'الويب والتشفير', en: 'Web & Crypto' },
  { id: 'dfir', code: 'Forensics', icon: 'search', color: '#a855f7', units: [8, 9, 10], ar: 'التحليل والجنايات', en: 'DFIR & Intel' },
  { id: 'soc', code: 'SOC Ops', icon: 'shield-check', color: '#fbbf24', units: [12, 13, 14, 15], ar: 'مركز العمليات', en: 'SOC & Defense' }
];

function syncSha256Hex(str) {
  const bytes = new TextEncoder().encode(str || '');
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(paddedLen - 4, bitLen >>> 0, false);
  dv.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  const rotr = (n, x) => (x >>> n) | (x << (32 - n));
  const W = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, W[i - 15]) ^ rotr(18, W[i - 15]) ^ (W[i - 15] >>> 3);
      const s1 = rotr(17, W[i - 2]) ^ rotr(19, W[i - 2]) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map((v) => v.toString(16).padStart(8, '0')).join('');
}

function getDefensePosture(completedCount, lang) {
  if (completedCount >= 12) return { label: lang === 'ar' ? 'جاهزية الشبكة: ممتازة' : 'Network Ready', color: '#10e88a' };
  if (completedCount >= 5) return { label: lang === 'ar' ? 'جاهزية الشبكة: متقدمة' : 'Defense Active', color: '#00f0ff' };
  return { label: lang === 'ar' ? 'جاهزية الشبكة: قيد البناء' : 'Building Defense', color: '#ffb800' };
}

function getPillarById(id) {
  return PILLARS.find((p) => p.id === id) || PILLARS[0];
}

function isAchievementUnlocked(ach, jState) {
  return jState.completedUnits.includes(ach.unlockUnit);
}

function triggerLockedEffect(btn) {
  btn.classList.remove('journey-node--shake');
  void btn.offsetWidth;
  btn.classList.add('journey-node--shake');
}

function createProgressRingSvg(pct) {
  const r = 22;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return svgEl(
    'svg',
    { viewBox: '0 0 56 56', className: 'roadmap-ring-svg', 'aria-hidden': 'true' },
    svgEl('circle', { cx: 28, cy: 28, r, fill: 'none', stroke: 'rgba(148,163,184,0.18)', 'stroke-width': 5 }),
    svgEl('circle', {
      cx: 28, cy: 28, r, fill: 'none', stroke: '#38bdf8', 'stroke-width': 5,
      'stroke-linecap': 'round', 'stroke-dasharray': circ.toFixed(1), 'stroke-dashoffset': offset.toFixed(1),
      transform: 'rotate(-90 28 28)'
    })
  );
}

const CYBER_DOMAINS = [
  { icon: 'network', color: '#00f0ff', ar: { title: 'الشبكات', desc: 'الحزم والجدار الناري' }, en: { title: 'Networks', desc: 'Packets & Firewalls' } },
  { icon: 'globe', color: '#10e88a', ar: { title: 'الويب', desc: 'حماية التطبيقات' }, en: { title: 'Web Sec', desc: 'App Hardening' } },
  { icon: 'lock', color: '#f59e0b', ar: { title: 'التشفير', desc: 'تأمين البيانات' }, en: { title: 'Crypto', desc: 'Data Protection' } },
  { icon: 'shield-alert', color: '#a855f7', ar: { title: 'SOC', desc: 'رصد الحوادث' }, en: { title: 'SOC', desc: 'Threat Triage' } }
];

function createCurvedConduit({ id, x1, x2, colorA, colorB, isLit, isFlowing, isCharging = false, isSurging = false }) {
  const pathD = `M ${x1} 3 C ${x1} 35, ${x2} 27, ${x2} 59`;
  const mobPathD = 'M 28 2 L 28 42';
  const gradId = `cgrad-${id}`;
  const mobGradId = `cmgrad-${id}`;

  const desktopSvg = svgEl(
    'svg',
    { viewBox: '0 0 1000 62', preserveAspectRatio: 'none', className: 'roadmap-conduit-svg roadmap-conduit-svg--desktop', 'aria-hidden': 'true' },
    svgEl(
      'defs',
      {},
      svgEl(
        'linearGradient',
        { id: gradId, x1: '0%', y1: '0%', x2: '0%', y2: '100%' },
        svgEl('stop', { offset: '0%', 'stop-color': colorA }),
        svgEl('stop', { offset: '42%', 'stop-color': colorB }),
        svgEl('stop', { offset: '100%', 'stop-color': colorB })
      )
    ),
    svgEl('path', { d: pathD, fill: 'none', stroke: 'rgba(15, 23, 42, 0.96)', 'stroke-width': '9', 'stroke-linecap': 'round' }),
    svgEl('path', { d: pathD, fill: 'none', stroke: 'rgba(100, 116, 139, 0.25)', 'stroke-width': '3', 'stroke-dasharray': isFlowing ? null : '7 7', 'stroke-linecap': 'round' }),
    isFlowing
      ? svgEl('path', { d: pathD, fill: 'none', stroke: colorB, 'stroke-width': isSurging ? '16' : '12', opacity: isSurging ? '0.35' : '0.22', 'stroke-linecap': 'round' })
      : null,
    isLit
      ? svgEl('path', {
          d: pathD,
          fill: 'none',
          stroke: isFlowing ? `url(#${gradId})` : colorA,
          opacity: isFlowing ? '1' : isCharging ? '0.6' : '0.8',
          'stroke-width': isFlowing ? '4.5' : '3',
          'stroke-linecap': 'round',
          className: isSurging ? 'roadmap-conduit-surge' : null
        })
      : null,
    isFlowing
      ? svgEl('path', {
          d: pathD,
          fill: 'none',
          stroke: colorB,
          'stroke-width': '4.2',
          'stroke-linecap': 'round',
          className: 'roadmap-conduit-pulse'
        })
      : null,
    isFlowing
      ? svgEl('path', {
          d: pathD,
          fill: 'none',
          stroke: '#ffffff',
          'stroke-width': '1.9',
          opacity: '0.88',
          'stroke-linecap': 'round',
          className: 'roadmap-conduit-pulse roadmap-conduit-pulse--fast'
        })
      : null,
    isFlowing
      ? svgEl(
          'g',
          { className: 'roadmap-conduit-orb' },
          svgEl('circle', { r: isSurging ? 9 : 7, fill: colorB, opacity: '0.45' }),
          svgEl('circle', { r: isSurging ? 4.2 : 3.2, fill: '#ffffff' }),
          svgEl('animateMotion', { dur: isSurging ? '0.9s' : '1.75s', repeatCount: 'indefinite', path: pathD })
        )
      : null,
    isFlowing
      ? svgEl(
          'g',
          { className: 'roadmap-conduit-orb' },
          svgEl('circle', { r: 5.5, fill: colorB, opacity: '0.4' }),
          svgEl('circle', { r: 2.5, fill: '#ffffff' }),
          svgEl('animateMotion', { dur: isSurging ? '0.9s' : '1.75s', begin: '-0.88s', repeatCount: 'indefinite', path: pathD })
        )
      : null,
    !isFlowing && isCharging
      ? svgEl(
          'g',
          { className: 'roadmap-conduit-orb' },
          svgEl('circle', { r: 4.5, fill: colorA, opacity: '0.55' }),
          svgEl('circle', { r: 2, fill: '#ffffff' }),
          svgEl('animateMotion', { dur: '2.4s', repeatCount: 'indefinite', path: pathD })
        )
      : null,
    svgEl('rect', { x: x1 - 12, y: 0, width: 24, height: 6, rx: 3, fill: isLit || isCharging ? colorA : '#1e293b', stroke: '#040812', 'stroke-width': 1 }),
    svgEl('rect', { x: x2 - 12, y: 56, width: 24, height: 6, rx: 3, fill: isFlowing ? colorB : '#1e293b', stroke: '#040812', 'stroke-width': 1 })
  );

  const mobileSvg = svgEl(
    'svg',
    { viewBox: '0 0 56 44', className: 'roadmap-conduit-svg roadmap-conduit-svg--mobile', 'aria-hidden': 'true' },
    svgEl(
      'defs',
      {},
      svgEl(
        'linearGradient',
        { id: mobGradId, x1: '0%', y1: '0%', x2: '0%', y2: '100%' },
        svgEl('stop', { offset: '0%', 'stop-color': colorA }),
        svgEl('stop', { offset: '50%', 'stop-color': colorB }),
        svgEl('stop', { offset: '100%', 'stop-color': colorB })
      )
    ),
    svgEl('path', { d: mobPathD, fill: 'none', stroke: 'rgba(15, 23, 42, 0.96)', 'stroke-width': '8', 'stroke-linecap': 'round' }),
    svgEl('path', { d: mobPathD, fill: 'none', stroke: 'rgba(100, 116, 139, 0.25)', 'stroke-width': '2.5', 'stroke-dasharray': isFlowing ? null : '5 5' }),
    isFlowing ? svgEl('path', { d: mobPathD, fill: 'none', stroke: colorB, 'stroke-width': '11', opacity: '0.24', 'stroke-linecap': 'round' }) : null,
    isLit
      ? svgEl('path', {
          d: mobPathD,
          fill: 'none',
          stroke: isFlowing ? `url(#${mobGradId})` : colorA,
          opacity: isFlowing ? '1' : '0.6',
          'stroke-width': isFlowing ? '4' : '2.8',
          'stroke-linecap': 'round',
          className: isSurging ? 'roadmap-conduit-surge' : null
        })
      : null,
    isFlowing
      ? svgEl('path', {
          d: mobPathD,
          fill: 'none',
          stroke: '#ffffff',
          'stroke-width': '2',
          opacity: '0.9',
          className: 'roadmap-conduit-pulse roadmap-conduit-pulse--fast'
        })
      : null,
    isFlowing
      ? svgEl(
          'g',
          { className: 'roadmap-conduit-orb' },
          svgEl('circle', { r: 6, fill: colorB, opacity: '0.45' }),
          svgEl('circle', { r: 2.8, fill: '#ffffff' }),
          svgEl('animateMotion', { dur: isSurging ? '0.8s' : '1.4s', repeatCount: 'indefinite', path: mobPathD })
        )
      : null,
    svgEl('rect', { x: 18, y: 0, width: 20, height: 5, rx: 2.5, fill: isLit || isCharging ? colorA : '#1e293b' }),
    svgEl('rect', { x: 18, y: 39, width: 20, height: 5, rx: 2.5, fill: isFlowing ? colorB : '#1e293b' })
  );

  return el('div', { className: isSurging ? 'roadmap-conduit-row roadmap-conduit-row--surge' : 'roadmap-conduit-row', 'aria-hidden': 'true' }, desktopSvg, mobileSvg);
}

function renderPathsPage(lang, onNavigate) {
  const arrowIcon = lang === 'ar' ? 'arrow-left' : 'arrow-right';
  const isRtl = lang === 'ar';
  const focusFromNav = consumePendingFocusUnit();
  const unitPulse = consumeFlowPulse('unit');

  let expandedUnitNum = focusFromNav || unitPulse?.toUnit || null;
  let focusedUnitNum = focusFromNav || unitPulse?.toUnit || null;
  let enteringUnitNum = null;
  let startModalOpen = false;
  let activeBossId = null;
  let bossAnswers = [];
  let bossSubmitted = false;
  let activeBodyModal = null;

  const unitElMap = new Map();
  const root = el('div', { className: 'app-workspace portal-enter-view', dir: isRtl ? 'rtl' : 'ltr' });

  const clearBodyModal = () => {
    if (activeBodyModal) {
      activeBodyModal.remove();
      activeBodyModal = null;
    }
  };

  const syncBodyModal = (modalEl) => {
    clearBodyModal();
    if (modalEl) {
      activeBodyModal = modalEl;
      document.body.append(modalEl);
      refreshIcons();
    }
  };

  const onRouteLeave = () => {
    if (!root.isConnected) {
      clearBodyModal();
      window.removeEventListener('hashchange', onRouteLeave);
      window.removeEventListener('keydown', onModalEsc);
    }
  };
  window.addEventListener('hashchange', onRouteLeave);

  const getUnitStatus = (unit, jState) => {
    if (jState.completedUnits.includes(unit.num)) return 'completed';
    if (jState.unlockedUnits.includes(unit.num)) {
      return jState.activeUnitNum === unit.num ? 'active' : 'unlocked';
    }
    return 'locked';
  };

  const enterUnitWithAnimation = (unitNum, lessonId = null) => {
    if (enteringUnitNum) return;
    clearBodyModal();
    enteringUnitNum = unitNum;
    setActiveJourneyUnit(unitNum, lessonId);
    draw();
    window.setTimeout(() => onNavigate(lessonId ? 'lesson' : 'course'), 280);
  };

  const scrollToUnit = (unitNum) => {
    expandedUnitNum = unitNum;
    focusedUnitNum = unitNum;
    draw();
    window.requestAnimationFrame(() => {
      unitElMap.get(unitNum)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => { if (focusedUnitNum === unitNum) focusedUnitNum = null; }, 1500);
    });
  };

  const onModalEsc = (e) => {
    if (e.key === 'Escape' && (startModalOpen || activeBossId)) {
      startModalOpen = false;
      activeBossId = null;
      window.removeEventListener('keydown', onModalEsc);
      draw();
    }
  };

  const renderStartIntroModal = (activeUnit) => {
    if (!startModalOpen) return null;
    return el(
      'div',
      {
        className: 'cyber-modal-backdrop', role: 'dialog', 'aria-modal': 'true', dir: isRtl ? 'rtl' : 'ltr',
        onClick: (e) => { if (e.target === e.currentTarget) { startModalOpen = false; window.removeEventListener('keydown', onModalEsc); draw(); } }
      },
      el(
        'div',
        { className: 'cyber-modal roadmap-start-modal' },
        el(
          'div',
          { className: 'cyber-modal__head' },
          el(
            'div',
            { className: 'cyber-card__title-group' },
            el('div', { className: 'roadmap-start-modal__avatar' }, createStartAvatar3D()),
            el('div', {}, el('span', { className: 'text-caption', style: { color: '#00f0ff' } }, isRtl ? 'دليل المسار' : 'Learning Guide'), el('h2', { className: 'text-heading-md' }, isRtl ? 'كيف تسير في الخريطة؟' : 'How the Roadmap Works'))
          ),
          el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': isRtl ? 'إغلاق' : 'Close', onClick: () => { startModalOpen = false; window.removeEventListener('keydown', onModalEsc); draw(); } }, createIcon('x'))
        ),
        el('div', { className: 'roadmap-start-modal__intro' }, el('p', { className: 'text-body' }, isRtl ? 'المسار طريق واحد متدرج من 15 وحدة تغطي أهم مجالات الأمن السيبراني. أكمل دروس كل وحدة ثم اجتز اختبارها ليتحرك المسار ويفتح لك الوحدة التالية.' : 'One continuous 15-unit path. Finish each unit and its quiz to light up the trail and unlock the next unit.')),
        el('div', { className: 'roadmap-start-modal__domains' }, CYBER_DOMAINS.map((dom) => el('div', { className: 'roadmap-domain-chip', style: { '--domain-color': dom.color } }, el('div', { className: 'roadmap-domain-chip__icon' }, createIcon(dom.icon)), el('div', { className: 'roadmap-domain-chip__text' }, el('strong', {}, dom[lang].title), el('span', { className: 'text-caption' }, dom[lang].desc))))),
        el(
          'div',
          { className: 'cyber-card__footer' },
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { startModalOpen = false; window.removeEventListener('keydown', onModalEsc); draw(); } }, el('span', {}, isRtl ? 'إغلاق' : 'Close')),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--md', onClick: () => { startModalOpen = false; window.removeEventListener('keydown', onModalEsc); enterUnitWithAnimation(activeUnit.num); } }, createIcon('zap'), el('span', {}, isRtl ? `ابدأ الوحدة ${activeUnit.num}` : `Start Unit ${activeUnit.num}`), createIcon(arrowIcon))
        )
      )
    );
  };

  const renderBossModal = () => {
    if (!activeBossId) return null;
    const boss = BOSS_CHECKPOINTS.find((b) => b.id === activeBossId);
    if (!boss) return null;

    const allAnswered = bossAnswers.length === boss.questions.length && bossAnswers.every((v) => v !== undefined);
    const score = boss.questions.reduce((acc, q, idx) => acc + (bossAnswers[idx] === q.correct ? 1 : 0), 0);
    const passMark = Math.ceil(boss.questions.length * 0.66);
    const passed = bossSubmitted && score >= passMark;

    return el(
      'div',
      {
        className: 'cyber-modal-backdrop', role: 'dialog', 'aria-modal': 'true', dir: isRtl ? 'rtl' : 'ltr',
        onClick: (e) => { if (e.target === e.currentTarget) { activeBossId = null; window.removeEventListener('keydown', onModalEsc); draw(); } }
      },
      el(
        'div',
        { className: 'cyber-modal p2-quiz-modal roadmap-boss-modal', dir: isRtl ? 'rtl' : 'ltr', style: { borderColor: boss.color } },
        el(
          'div',
          { className: 'cyber-modal__head' },
          el('div', { className: 'cyber-card__title-group' }, el('div', { className: 'cyber-card__icon', style: { color: boss.color, borderColor: boss.color } }, createIcon('trophy')), el('div', {}, el('h2', { className: 'text-heading-md' }, isRtl ? boss.titleAr : boss.titleEn), el('span', { className: 'text-caption' }, isRtl ? `النجاح من ${passMark}/${boss.questions.length} يمنحك ${boss.badgeAr} و+${boss.xp} XP` : `Pass ${passMark}/${boss.questions.length} for ${boss.badgeEn} & +${boss.xp} XP`))),
          el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': isRtl ? 'إغلاق' : 'Close', onClick: () => { activeBossId = null; window.removeEventListener('keydown', onModalEsc); draw(); } }, createIcon('x'))
        ),
        el(
          'div',
          { className: 'p2-quiz-scroll', dir: 'rtl' },
          boss.questions.map((qObj, qIdx) => {
            const chosen = bossAnswers[qIdx];
            return el(
              'div',
              { className: 'p2-quiz-q-block' },
              el('strong', { className: 'p2-quiz-q-title' }, `${qIdx + 1}. ${qObj.q}`),
              el(
                'div',
                { className: 'p2-quiz-options' },
                qObj.options.map((optText, oIdx) => {
                  let cls = 'p2-quiz-opt';
                  if (bossSubmitted) {
                    if (oIdx === qObj.correct) cls += ' p2-quiz-opt--correct';
                    else if (oIdx === chosen) cls += ' p2-quiz-opt--wrong';
                  } else if (oIdx === chosen) cls += ' p2-quiz-opt--selected';
                  return el('button', { type: 'button', className: cls, disabled: bossSubmitted, onClick: () => { bossAnswers[qIdx] = oIdx; draw(); } }, optText);
                })
              ),
              bossSubmitted ? el('p', { className: chosen === qObj.correct ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err' }, qObj.explain) : null
            );
          })
        ),
        bossSubmitted
          ? el(
              'div',
              { className: passed ? 'p2-quiz-summary p2-quiz-summary--ok' : 'p2-quiz-summary p2-quiz-summary--err' },
              el('strong', {}, isRtl ? (passed ? `اجتزت الاختبار بنجاح (${score}/${boss.questions.length}) وحصلت على ${boss.badgeAr} و+${boss.xp} XP.` : `حصلت على ${score}/${boss.questions.length}. تحتاج إلى ${passMark} إجابات صحيحة.`) : (passed ? `Passed (${score}/${boss.questions.length})! Earned ${boss.badgeEn} & +${boss.xp} XP.` : `Scored ${score}/${boss.questions.length}. Need ${passMark} to pass.`))
            )
          : null,
        el(
          'div',
          { className: 'cyber-card__footer' },
          el('span', { className: 'cyber-badge cyber-badge--amber' }, isRtl ? boss.badgeAr : boss.badgeEn),
          !bossSubmitted
            ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', disabled: !allAnswered, onClick: () => { bossSubmitted = true; if (score >= passMark) completeBossCheckpoint(boss.id, boss.titleAr, boss.badgeAr, boss.xp); draw(); } }, createIcon('check'), el('span', {}, isRtl ? 'اعتماد الإجابات' : 'Submit Answers'))
            : passed
              ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: () => { activeBossId = null; window.removeEventListener('keydown', onModalEsc); draw(); } }, el('span', {}, isRtl ? 'إتمام والمتابعة' : 'Continue'))
              : el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { bossAnswers = []; bossSubmitted = false; draw(); } }, el('span', {}, isRtl ? 'إعادة المحاولة' : 'Try Again'))
        )
      )
    );
  };

  const renderUnitNode = (unit, jState, indexAll) => {
    const status = getUnitStatus(unit, jState);
    const isCompleted = status === 'completed';
    const isActive = status === 'active' || status === 'unlocked';
    const isLocked = status === 'locked';
    const isExpanded = expandedUnitNum === unit.num;
    const isFocused = focusedUnitNum === unit.num;
    const isArrived = unitPulse?.toUnit === unit.num;
    const isSurging = enteringUnitNum === unit.num;
    const doneIds = jState.completedLessons[unit.num] || [];
    const totalTasks = unit.lessons.length + 1;
    const nextPendingLesson = unit.lessons.find((l) => !doneIds.includes(l.id)) || unit.lessons[0];

    const cardCls = ['roadmap-v-card', 'roadmap-v-card--3d', 'map-node-stagger'];
    if (isCompleted) cardCls.push('roadmap-v-card--completed');
    else if (isActive) cardCls.push('roadmap-v-card--active');
    else cardCls.push('roadmap-v-card--locked');
    if (isExpanded) cardCls.push('roadmap-v-card--expanded');
    if (isFocused) cardCls.push('roadmap-v-card--focused');
    if (isArrived) cardCls.push('roadmap-node--arrived');
    if (isSurging) cardCls.push('journey-node--entering');

    const pill = isCompleted
      ? el('span', { className: 'roadmap-pill roadmap-pill--done' }, el('span', {}, isRtl ? 'مكتملة' : 'Done'), createIcon('check'))
      : isActive
        ? el('span', { className: 'roadmap-pill roadmap-pill--active' }, el('span', {}, isRtl ? 'متاحة' : 'Open'), createIcon(isExpanded ? 'chevron-left' : arrowIcon))
        : el('span', { className: 'roadmap-pill roadmap-pill--locked' }, el('span', {}, isRtl ? 'مقفلة' : 'Locked'), createIcon('lock'));

    const allTasks = [
      ...unit.lessons.map((l, idx) => ({ id: l.id, title: l[lang].title, isExam: false, idx })),
      { id: unit.exam.id, title: isRtl ? `امتحان الوحدة ${unit.num}` : `Unit ${unit.num} Exam`, isExam: true, idx: unit.lessons.length }
    ];

    const stepSegs = el(
      'div',
      { className: 'roadmap-node-segs', 'aria-hidden': 'true' },
      allTasks.map((task, idx) => {
        const lit = doneIds.includes(task.id);
        const isCurrentStep = !lit && !isLocked && (idx === 0 || doneIds.includes(allTasks[idx - 1].id));
        return el('span', { className: lit ? 'roadmap-node-seg roadmap-node-seg--lit' : isCurrentStep ? 'roadmap-node-seg roadmap-node-seg--next' : 'roadmap-node-seg' });
      })
    );

    const accordionNode = isExpanded
      ? el(
          'div',
          { className: 'roadmap-accordion' },
          el(
            'div',
            { className: 'roadmap-accordion__list' },
            allTasks.map((task, tIdx) => {
              const taskDone = doneIds.includes(task.id);
              const prevTaskDone = tIdx === 0 || doneIds.includes(allTasks[tIdx - 1].id);
              const taskOpen = !isLocked && (taskDone || prevTaskDone);
              const statusLabel = taskDone ? (isRtl ? 'مكتمل' : 'Done') : taskOpen ? (isRtl ? 'متاح الآن' : 'Available') : isRtl ? 'مقفل' : 'Locked';

              return el(
                'button',
                {
                  type: 'button',
                  className: taskDone ? 'roadmap-lesson-row roadmap-lesson-row--done' : taskOpen ? 'roadmap-lesson-row roadmap-lesson-row--open' : 'roadmap-lesson-row roadmap-lesson-row--locked',
                  disabled: !taskOpen,
                  onClick: (e) => {
                    e.stopPropagation();
                    if (!taskOpen) return;
                    enterUnitWithAnimation(unit.num, task.isExam ? null : task.id);
                  }
                },
                createIcon(taskDone ? 'check' : taskOpen ? 'play' : 'lock'),
                el('span', { className: 'roadmap-lesson-row__title' }, `${tIdx + 1}. ${task.title}`),
                el('span', { className: 'roadmap-lesson-row__status' }, statusLabel)
              );
            })
          ),
          el(
            'div',
            { className: 'roadmap-accordion__foot' },
            !isLocked
              ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: (e) => { e.stopPropagation(); enterUnitWithAnimation(unit.num); } }, createIcon('zap'), el('span', {}, isCompleted ? (isRtl ? 'مراجعة الوحدة' : 'Review Unit') : isRtl ? 'دخول الوحدة' : 'Open Unit'))
              : el('span', { className: 'text-caption', style: { color: 'var(--text-muted)' } }, isRtl ? `أكمل الوحدة ${unit.num - 1} أولًا لفتح هذه الوحدة` : `Complete Unit ${unit.num - 1} first`)
          )
        )
      : null;

    const unitMetaLabel = UNIT_TECH_META[unit.num]?.[lang] || (isRtl ? `الوحدة ${unit.num}` : `Unit ${unit.code}`);

    const cardArticle = el(
      'article',
      { className: cardCls.join(' '), style: { '--node-accent': unit.accent, '--stagger-delay': `${Math.min(indexAll, 6) * 35}ms` } },
      el('span', { className: 'roadmap-bracket roadmap-bracket--tl', 'aria-hidden': 'true' }),
      el('span', { className: 'roadmap-bracket roadmap-bracket--br', 'aria-hidden': 'true' }),
      el(
        'button',
        {
          type: 'button',
          className: 'roadmap-v-card__trigger',
          'aria-expanded': isExpanded ? 'true' : 'false',
          onClick: () => {
            if (isLocked) triggerLockedEffect(cardArticle);
            expandedUnitNum = isExpanded ? null : unit.num;
            draw();
          }
        },
        el(
          'div',
          { className: isActive ? 'holo-stage-3d holo-stage-3d--active' : 'holo-stage-3d' },
          el('div', { className: 'holo-3d-wrap' }, createRoadmap3DNode(unit.num, unit.accent, status)),
          isCompleted ? el('span', { className: 'roadmap-check-dot', 'aria-hidden': 'true' }, createIcon('check')) : null
        ),
        el(
          'div',
          { className: 'roadmap-v-card__body' },
          el('div', { className: 'roadmap-v-card__top' }, el('div', { className: 'roadmap-v-card__meta-pair' }, el('span', { className: 'roadmap-node-led', 'aria-hidden': 'true' }), el('span', { className: 'roadmap-unit-num' }, unitMetaLabel)), pill),
          el('strong', { className: 'roadmap-v-card__title' }, `${unit.num}. ${unit[lang].title}`),
          el('p', { className: 'roadmap-v-card__desc' }, unit[lang].subtitle),
          stepSegs,
          el(
            'div',
            { className: 'roadmap-v-card__foot' },
            el('span', { className: 'text-mono text-caption', dir: 'ltr' }, `${doneIds.length}/${totalTasks} · +${unit.xp} XP`),
            isActive && !isCompleted
              ? el(
                  'span',
                  {
                    className: 'roadmap-direct-cta',
                    role: 'button',
                    tabIndex: 0,
                    onClick: (e) => {
                      e.stopPropagation();
                      enterUnitWithAnimation(unit.num, nextPendingLesson.id);
                    },
                    onKeydown: (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        enterUnitWithAnimation(unit.num, nextPendingLesson.id);
                      }
                    }
                  },
                  isRtl ? 'ابدأ الدرس ←' : 'Start Lesson →'
                )
              : el('span', { className: 'roadmap-expand-cue' }, isExpanded ? (isRtl ? 'إخفاء' : 'Hide') : isRtl ? 'معاينة الدروس' : 'Preview')
          )
        )
      ),
      accordionNode
    );

    unitElMap.set(unit.num, cardArticle);

    const isSideA = unit.num % 2 === 1;
    const scenarioBrief = UNIT_LESSON_CONTENT[unit.num];
    const sideTelemetry = el(
      'div',
      { className: 'roadmap-side-telemetry', 'aria-hidden': 'true' },
      el(
        'div',
        { className: 'roadmap-side-telemetry__head' },
        el('span', { className: 'roadmap-side-telemetry__dot' }),
        el('span', { className: 'roadmap-side-telemetry__code' }, isRtl ? `سيناريو الوحدة ${unit.num}` : `Unit ${unit.num} Scenario`)
      ),
      el(
        'span',
        { className: 'text-caption roadmap-side-telemetry__desc' },
        scenarioBrief ? (isRtl ? scenarioBrief.scenarioAr : scenarioBrief.scenarioEn) : unit[lang].desc
      )
    );

    return el(
      'div',
      { className: isSideA ? 'roadmap-topo-row roadmap-topo-row--a' : 'roadmap-topo-row roadmap-topo-row--b', style: { '--node-accent': unit.accent } },
      el('div', { className: 'roadmap-topo-slot roadmap-topo-slot--card' }, cardArticle),
      el('div', { className: 'roadmap-topo-slot roadmap-topo-slot--echo' }, sideTelemetry)
    );
  };

  const renderBossCard = (phase, jState) => {
    const boss = BOSS_CHECKPOINTS.find((b) => b.id === phase.bossId);
    if (!boss) return null;

    const completedInPhase = boss.requiredUnits.filter((n) => jState.completedUnits.includes(n)).length;
    const isUnlocked = completedInPhase === boss.requiredUnits.length;
    const isCleared = (jState.completedBosses || []).includes(boss.id);

    const cls = ['roadmap-boss-card'];
    if (isCleared) cls.push('roadmap-boss-card--solved');
    else if (isUnlocked) cls.push('roadmap-boss-card--ready');
    else cls.push('roadmap-boss-card--locked');

    return el(
      'button',
      {
        type: 'button',
        className: cls.join(' '),
        style: { '--boss-color': boss.color },
        onClick: (e) => {
          if (!isUnlocked && !isCleared) { triggerLockedEffect(e.currentTarget); return; }
          activeBossId = boss.id;
          bossAnswers = [];
          bossSubmitted = false;
          window.removeEventListener('keydown', onModalEsc);
          window.addEventListener('keydown', onModalEsc);
          draw();
        }
      },
      el('div', { className: 'roadmap-boss-card__icon' }, createIcon(isCleared ? 'shield-check' : 'shield-alert')),
      el(
        'div',
        { className: 'roadmap-boss-card__body' },
        el(
          'div',
          { className: 'cluster' },
          createStatusBadge({ label: isRtl ? `اختبار المرحلة ${Number(phase.num)}` : `Stage ${phase.num} Exam`, variant: isCleared ? 'success' : 'amber' }),
          createStatusBadge({ label: isRtl ? boss.badgeAr : boss.badgeEn, variant: 'purple', icon: 'award' }),
          createStatusBadge({ label: `+${boss.xp} XP`, variant: 'cyan', icon: 'zap' })
        ),
        el('strong', { className: 'roadmap-boss-card__title' }, isRtl ? boss.titleAr : boss.titleEn),
        el('p', { className: 'text-caption' }, isRtl ? boss.descAr : boss.descEn)
      ),
      el(
        'span',
        { className: isCleared ? 'roadmap-pill roadmap-pill--done' : isUnlocked ? 'roadmap-pill roadmap-pill--active' : 'roadmap-pill roadmap-pill--locked' },
        el('span', {}, isCleared ? (isRtl ? 'تم الاجتياز' : 'Passed') : isUnlocked ? (isRtl ? 'ابدأ الاختبار' : 'Start Exam') : isRtl ? `مقفل (${completedInPhase}/${boss.requiredUnits.length})` : `Locked (${completedInPhase}/${boss.requiredUnits.length})`),
        createIcon(isCleared ? 'check' : isUnlocked ? arrowIcon : 'lock')
      )
    );
  };

  const draw = () => {
    clearElement(root);
    unitElMap.clear();
    const jState = loadJourneyState();
    const completedCount = jState.completedUnits.length;
    const totalPct = Math.round((completedCount / JOURNEY_UNITS.length) * 100);
    const activeUnit = JOURNEY_UNITS.find((u) => u.num === jState.activeUnitNum) || JOURNEY_UNITS[0];
    const posture = getDefensePosture(completedCount, lang);

    const infraGrid = el(
      'section',
      { className: 'cyber-infra-grid', 'aria-label': isRtl ? 'مجالات التعلّم' : 'Learning Sectors' },
      INFRA_SECTORS.map((sec) => {
        const secDone = sec.units.filter((u) => jState.completedUnits.includes(u)).length;
        const secPct = Math.round((secDone / sec.units.length) * 100);
        const secSecured = secDone === sec.units.length;
        const targetUnit = sec.units.find((u) => !jState.completedUnits.includes(u)) || sec.units[0];

        return el(
          'button',
          {
            type: 'button',
            className: secSecured ? 'cyber-sector-card cyber-sector-card--done' : 'cyber-sector-card',
            style: { '--sec-color': sec.color },
            onClick: () => scrollToUnit(targetUnit)
          },
          el('div', { className: 'cyber-sector-card__top' }, el('span', { className: 'cyber-sector-card__icon' }, createIcon(sec.icon)), el('bdi', { dir: 'ltr', className: 'text-mono cyber-sector-card__code' }, sec.code), el('span', { className: 'cyber-sector-card__count text-mono', dir: 'ltr' }, `${secDone}/${sec.units.length}`)),
          el('strong', { className: 'cyber-sector-card__title' }, isRtl ? sec.ar : sec.en),
          el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${secPct}%`, background: sec.color } }))
        );
      })
    );

    const postureBar = el(
      'div',
      { className: 'cyber-posture-strip', style: { '--posture-color': posture.color } },
      el('div', { className: 'cyber-posture-strip__info' }, el('span', { className: 'landing-status-dot', style: { background: posture.color, boxShadow: `0 0 10px ${posture.color}` }, 'aria-hidden': 'true' }), el('strong', { className: 'cyber-posture-code', style: { fontSize: '0.84rem' } }, posture.label)),
      el(
        'div',
        { className: 'cyber-posture-leds', role: 'group', 'aria-label': isRtl ? 'الانتقال السريع للوحدات' : 'Quick Unit Nodes' },
        JOURNEY_UNITS.map((u) => {
          const done = jState.completedUnits.includes(u.num);
          const open = jState.unlockedUnits.includes(u.num);
          return el('button', { type: 'button', className: done ? 'cyber-posture-led cyber-posture-led--done' : open ? 'cyber-posture-led cyber-posture-led--open' : 'cyber-posture-led', title: `${u.num}. ${u[lang].title}`, 'aria-label': `${u.num}. ${u[lang].title}`, onClick: () => scrollToUnit(u.num) });
        })
      )
    );

    const colX = (isSideA) => (isRtl ? (isSideA ? 750 : 250) : (isSideA ? 250 : 750));

    const unifiedStream = [];
    ROADMAP_PHASES_V2.forEach((phase, pIdx) => {
      const phaseUnits = JOURNEY_UNITS.filter((u) => u.num >= phase.range[0] && u.num <= phase.range[1]);
      const doneInPhase = phaseUnits.filter((u) => jState.completedUnits.includes(u.num)).length;
      const prevPhaseLastUnit = phase.range[0] - 1;
      const firstUnit = phaseUnits[0];
      const firstUnitX = colX(firstUnit.num % 2 === 1);

      if (pIdx > 0) {
        const prevDone = jState.completedUnits.includes(prevPhaseLastUnit);
        const firstUnlocked = jState.unlockedUnits.includes(firstUnit.num);
        unifiedStream.push(
          createCurvedConduit({
            id: `stage-in-${phase.num}`,
            x1: 500, x2: firstUnitX,
            colorA: phase.color, colorB: firstUnit.accent,
            isLit: prevDone || firstUnlocked,
            isFlowing: prevDone || firstUnlocked,
            isSurging: unitPulse?.fromUnit === prevPhaseLastUnit
          })
        );
      }

      unifiedStream.push(
        el(
          'div',
          { className: 'roadmap-stage-divider', style: { '--phase-color': phase.color } },
          el('span', { className: 'roadmap-stage-divider__badge text-mono', dir: 'ltr' }, phase.num),
          el('strong', { className: 'roadmap-stage-divider__title' }, isRtl ? phase.ar : phase.en),
          el('span', { className: 'roadmap-stage-divider__count text-mono', dir: 'ltr' }, `${doneInPhase}/${phaseUnits.length}`)
        )
      );

      phaseUnits.forEach((u, idx) => {
        unifiedStream.push(renderUnitNode(u, jState, u.num - 1));
        const nextU = phaseUnits[idx + 1];
        const x1 = colX(u.num % 2 === 1);
        const isCurrentDone = jState.completedUnits.includes(u.num);
        const hasPartialLessons = (jState.completedLessons[u.num] || []).length > 0;
        const isJustSurged = unitPulse?.fromUnit === u.num;

        if (nextU) {
          const x2 = colX(nextU.num % 2 === 1);
          const isNextUnlocked = jState.unlockedUnits.includes(nextU.num);
          const activeWire = isCurrentDone || isNextUnlocked;
          unifiedStream.push(
            createCurvedConduit({
              id: `${u.num}-${nextU.num}`,
              x1, x2, colorA: u.accent, colorB: nextU.accent,
              isLit: activeWire || hasPartialLessons,
              isFlowing: activeWire,
              isCharging: !activeWire && hasPartialLessons,
              isSurging: isJustSurged
            })
          );
        } else {
          const boss = BOSS_CHECKPOINTS.find((b) => b.id === phase.bossId);
          unifiedStream.push(
            createCurvedConduit({
              id: `${u.num}-boss`,
              x1, x2: 500, colorA: u.accent, colorB: boss?.color || '#fbbf24',
              isLit: isCurrentDone || hasPartialLessons,
              isFlowing: isCurrentDone,
              isCharging: !isCurrentDone && hasPartialLessons,
              isSurging: isJustSurged
            })
          );
        }
      });

      unifiedStream.push(renderBossCard(phase, jState));
    });

    root.append(
      el(
        'header',
        { className: 'roadmap-top-bar' },
        el(
          'div',
          { className: 'roadmap-top-bar__title-wrap' },
          el('div', { className: 'roadmap-top-emblem' }, createIcon('shield')),
          el(
            'div',
            { className: 'roadmap-top-text' },
            el('h2', { className: 'roadmap-top-heading' }, isRtl ? [el('span', {}, 'خريطة '), el('span', { className: 'roadmap-heading-accent' }, 'تعلّم الأمن السيبراني')] : [el('span', {}, 'Cybersecurity '), el('span', { className: 'roadmap-heading-accent' }, 'Learning Path')]),
            el('p', { className: 'roadmap-top-sub' }, isRtl ? 'مسار واحد متصل من 15 وحدة و3 اختبارات مرحلية' : 'One continuous 15-unit path with 3 stage milestones')
          )
        ),
        el(
          'div',
          { className: 'roadmap-stats-group' },
          el('div', { className: 'roadmap-stat-box' }, el('div', { className: 'roadmap-ring-wrap' }, createProgressRingSvg(totalPct), el('span', { className: 'roadmap-ring-pct text-mono', dir: 'ltr' }, `${totalPct}%`)), el('div', { className: 'roadmap-stat-meta' }, el('span', { className: 'text-caption' }, isRtl ? 'التقدّم' : 'Progress'), el('strong', { className: 'text-mono', dir: 'ltr' }, `${totalPct}%`))),
          el('div', { className: 'roadmap-stat-box' }, el('div', { className: 'roadmap-stat-icon roadmap-stat-icon--cyan' }, createIcon('book-open')), el('div', { className: 'roadmap-stat-meta' }, el('span', { className: 'text-caption' }, isRtl ? 'الوحدات' : 'Units'), el('strong', { className: 'text-mono', dir: 'ltr' }, `${completedCount} / 15`))),
          el('div', { className: 'roadmap-stat-box' }, el('div', { className: 'roadmap-stat-icon roadmap-stat-icon--gold' }, createIcon('star')), el('div', { className: 'roadmap-stat-meta' }, el('span', { className: 'text-caption' }, 'XP'), el('strong', { className: 'text-mono', dir: 'ltr' }, jState.xp.toLocaleString()))),
          el(
            'div',
            { className: 'roadmap-quick-actions' },
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm roadmap-resume-btn', onClick: () => scrollToUnit(activeUnit.num) }, createIcon('target'), el('span', {}, isRtl ? 'واصل من حيث توقفت' : 'Resume')),
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { startModalOpen = true; window.removeEventListener('keydown', onModalEsc); window.addEventListener('keydown', onModalEsc); draw(); } }, createIcon('info'), el('span', {}, isRtl ? 'الدليل' : 'Guide'))
          )
        )
      ),
      postureBar,
      infraGrid,
      el('section', { className: 'roadmap-unified-board roadmap-v-board--curved' }, unifiedStream)
    );

    syncBodyModal(renderStartIntroModal(activeUnit) || renderBossModal());
    refreshIcons();
  };

  draw();

  if (focusFromNav || unitPulse?.toUnit) {
    window.requestAnimationFrame(() => {
      unitElMap.get(focusFromNav || unitPulse.toUnit)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  return root;
}

function renderCoursePage(lang, onNavigate) {
  const isRtl = lang === 'ar';
  const arrowIcon = isRtl ? 'arrow-left' : 'arrow-right';
  const backArrow = isRtl ? 'arrow-right' : 'arrow-left';
  const lessonPulse = consumeFlowPulse('lesson');

  let examModalOpen = false;
  let enteringLessonId = null;
  let quizAnswers = [];
  let quizSubmitted = false;
  let activeExamModal = null;

  const root = el('div', { className: 'app-workspace portal-enter-view', dir: isRtl ? 'rtl' : 'ltr' });

  const clearExamModal = () => {
    if (activeExamModal) {
      activeExamModal.remove();
      activeExamModal = null;
    }
  };

  const syncExamModal = (modalEl) => {
    clearExamModal();
    if (modalEl) {
      activeExamModal = modalEl;
      document.body.append(modalEl);
      refreshIcons();
    }
  };

  const onRouteLeave = () => {
    if (!root.isConnected) {
      clearExamModal();
      window.removeEventListener('hashchange', onRouteLeave);
      window.removeEventListener('keydown', onExamEsc);
    }
  };
  window.addEventListener('hashchange', onRouteLeave);

  const onExamEsc = (e) => {
    if (e.key === 'Escape' && examModalOpen) {
      examModalOpen = false;
      window.removeEventListener('keydown', onExamEsc);
      draw();
    }
  };

  const openExamModal = () => {
    quizAnswers = [];
    quizSubmitted = false;
    examModalOpen = true;
    window.removeEventListener('keydown', onExamEsc);
    window.addEventListener('keydown', onExamEsc);
    draw();
  };

  const closeExamModal = () => {
    examModalOpen = false;
    window.removeEventListener('keydown', onExamEsc);
    draw();
  };

  const openLessonWithAnimation = (unitNum, lessonId) => {
    if (enteringLessonId) return;
    clearExamModal();
    enteringLessonId = lessonId;
    setActiveJourneyUnit(unitNum, lessonId);
    draw();
    window.setTimeout(() => onNavigate('lesson'), 280);
  };

  const renderExamModal = (unit) => {
    if (!examModalOpen) return null;
    const questions = MODULE_QUIZZES[String(unit.num)] || MODULE_QUIZZES['1'] || [];
    const nextUnit = JOURNEY_UNITS.find((u) => u.num === unit.num + 1);
    const allAnswered = quizAnswers.length === questions.length && quizAnswers.every((v) => v !== undefined);
    const score = questions.reduce((acc, q, i) => acc + (quizAnswers[i] === q.correct ? 1 : 0), 0);
    const passMark = Math.ceil(questions.length * 0.6);
    const passed = quizSubmitted && score >= passMark;

    return el(
      'div',
      {
        className: 'cyber-modal-backdrop', role: 'dialog', 'aria-modal': 'true', dir: isRtl ? 'rtl' : 'ltr',
        onClick: (e) => { if (e.target === e.currentTarget) closeExamModal(); }
      },
      el(
        'div',
        { className: 'cyber-modal p2-quiz-modal', dir: isRtl ? 'rtl' : 'ltr' },
        el(
          'div',
          { className: 'cyber-modal__head' },
          el('div', { className: 'cyber-card__title-group' }, el('div', { className: 'cyber-card__icon' }, createIcon('award')), el('div', {}, el('h2', { className: 'text-heading-md' }, isRtl ? `امتحان الوحدة ${unit.num}: ${unit.ar.title}` : `Unit ${unit.num} Exam: ${unit.en.title}`), el('span', { className: 'text-caption' }, isRtl ? `أجب عن ${questions.length} أسئلة (النجاح من ${passMark}/${questions.length})` : `Answer ${questions.length} questions (Pass ${passMark}/${questions.length})`))),
          el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': isRtl ? 'إغلاق' : 'Close', onClick: closeExamModal }, createIcon('x'))
        ),
        el(
          'div',
          { className: 'p2-quiz-scroll', dir: 'rtl' },
          questions.map((qObj, qIdx) => {
            const chosen = quizAnswers[qIdx];
            return el(
              'div',
              { className: 'p2-quiz-q-block' },
              el('strong', { className: 'p2-quiz-q-title' }, `${qIdx + 1}. ${qObj.q}`),
              el(
                'div',
                { className: 'p2-quiz-options' },
                qObj.options.map((optText, oIdx) => {
                  let cls = 'p2-quiz-opt';
                  if (quizSubmitted) {
                    if (oIdx === qObj.correct) cls += ' p2-quiz-opt--correct';
                    else if (oIdx === chosen) cls += ' p2-quiz-opt--wrong';
                  } else if (oIdx === chosen) cls += ' p2-quiz-opt--selected';
                  return el('button', { type: 'button', className: cls, disabled: quizSubmitted, onClick: () => { quizAnswers[qIdx] = oIdx; draw(); } }, optText);
                })
              ),
              quizSubmitted ? el('p', { className: chosen === qObj.correct ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err' }, qObj.explain) : null
            );
          })
        ),
        quizSubmitted
          ? el(
              'div',
              { className: passed ? 'p2-quiz-summary p2-quiz-summary--ok' : 'p2-quiz-summary p2-quiz-summary--err' },
              el('strong', {}, isRtl ? (passed ? `اجتزت الامتحان (${score}/${questions.length}) وحصلت على +${unit.exam.xp} XP — تم فتح الوحدة التالية.` : `حصلت على ${score}/${questions.length}. تحتاج إلى ${passMark} إجابات صحيحة.`) : (passed ? `Passed (${score}/${questions.length})! +${unit.exam.xp} XP — Next unit unlocked.` : `Scored ${score}/${questions.length}. Need ${passMark} to pass.`))
            )
          : null,
        el(
          'div',
          { className: 'cyber-card__footer' },
          el('span', { className: 'text-caption' }, `+${unit.exam.xp} XP`),
          !quizSubmitted
            ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', disabled: !allAnswered, onClick: () => { quizSubmitted = true; const finalPass = score >= passMark; saveModuleQuizResult(unit.num, score, questions.length, finalPass); if (finalPass) completeJourneyUnitExam(unit.num, unit.exam.xp); draw(); } }, createIcon('check'), el('span', {}, isRtl ? 'تصحيح الإجابات' : 'Submit Answers'))
            : passed
              ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: () => { closeExamModal(); onNavigate('paths'); } }, el('span', {}, nextUnit ? (isRtl ? `الانتقال إلى الوحدة ${nextUnit.num}` : `Go to Unit ${nextUnit.num}`) : (isRtl ? 'العودة للخريطة' : 'Back to Map')), createIcon(arrowIcon))
              : el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { quizAnswers = []; quizSubmitted = false; draw(); } }, el('span', {}, isRtl ? 'إعادة المحاولة' : 'Try Again'))
        )
      )
    );
  };

  const draw = () => {
    clearElement(root);
    const jState = loadJourneyState();
    const unit = JOURNEY_UNITS.find((u) => u.num === jState.activeUnitNum) || JOURNEY_UNITS[0];
    const doneIds = jState.completedLessons[unit.num] || [];
    const lessonsDoneCount = unit.lessons.filter((l) => doneIds.includes(l.id)).length;
    const examPassed = doneIds.includes(unit.exam.id);
    const examUnlocked = lessonsDoneCount >= unit.lessons.length || examPassed;
    const unitPct = Math.round(((lessonsDoneCount + (examPassed ? 1 : 0)) / (unit.lessons.length + 1)) * 100);

    const trailNodes = [];
    unit.lessons.forEach((lesson, idx) => {
      const p = getPillarById(lesson.pillar);
      const isDone = doneIds.includes(lesson.id);
      const prevDone = idx === 0 || doneIds.includes(unit.lessons[idx - 1].id);
      const isLocked = !prevDone && !isDone;
      const isEntering = enteringLessonId === lesson.id;
      const justFinishedThis = lessonPulse?.unitNum === unit.num && lessonPulse?.lessonId === lesson.id;
      const justArrivedHere = idx > 0 && lessonPulse?.unitNum === unit.num && lessonPulse?.lessonId === unit.lessons[idx - 1].id;

      const nodeCls = ['lesson-map-node', 'map-node-stagger'];
      if (isDone) nodeCls.push('lesson-map-node--done');
      else if (isLocked) nodeCls.push('lesson-map-node--locked');
      else nodeCls.push('lesson-map-node--ready');
      if (justArrivedHere) nodeCls.push('lesson-node--arrived');
      if (isEntering) nodeCls.push('journey-node--entering');

      trailNodes.push(
        el(
          'button',
          {
            type: 'button', className: nodeCls.join(' '), 'aria-disabled': isLocked ? 'true' : null,
            style: { '--lesson-color': p.color, '--stagger-delay': `${idx * 75}ms` },
            onClick: (e) => { if (isLocked) { triggerLockedEffect(e.currentTarget); return; } openLessonWithAnimation(unit.num, lesson.id); }
          },
          el('div', { className: 'holo-stage-3d holo-stage-3d--lesson' }, el('div', { className: 'holo-3d-wrap' }, createLesson3DMonument(lesson.shape, p.color, isLocked))),
          el(
            'div',
            { className: 'lesson-map-node__card' },
            el('div', { className: 'journey-node__head' }, el('span', { className: 'text-mono text-caption', dir: 'ltr', style: { color: isLocked ? '#64748b' : p.color, fontWeight: 700 } }, `0${idx + 1}`), el('span', { className: 'pillar-tag', style: { '--pillar-color': isLocked ? '#64748b' : p.color } }, createIcon(p.icon), el('span', {}, p[lang].title))),
            el('strong', { className: 'lesson-map-node__title' }, lesson[lang].title),
            el(
              'div',
              { className: 'cluster' },
              createStatusBadge({ label: lang === 'en' && lesson.durationEn ? lesson.durationEn : lesson.duration, variant: 'neutral', icon: 'clock' }),
              isDone ? createStatusBadge({ label: isRtl ? 'مكتمل' : 'Done', variant: 'success' }) : isLocked ? createStatusBadge({ label: isRtl ? 'مقفل' : 'Locked', variant: 'neutral', icon: 'lock' }) : createStatusBadge({ label: isRtl ? 'ابدأ' : 'Start', variant: 'cyan', dot: true })
            )
          )
        )
      );

      const bridgeCls = [
        'lesson-trail-bridge',
        isDone ? 'lesson-trail-bridge--lit' : '',
        justFinishedThis ? 'lesson-trail-bridge--surge' : ''
      ].filter(Boolean).join(' ');
      trailNodes.push(el('div', { className: bridgeCls, style: { '--bridge-color': p.color }, 'aria-hidden': 'true' }));
    });

    const arrivedExam = lessonPulse?.unitNum === unit.num && lessonPulse?.lessonId === unit.lessons[unit.lessons.length - 1]?.id;
    const examCls = [
      'lesson-map-node',
      'lesson-map-node--exam',
      examPassed ? 'lesson-map-node--done' : examUnlocked ? 'lesson-map-node--ready' : 'lesson-map-node--locked',
      arrivedExam ? 'lesson-node--arrived' : ''
    ].filter(Boolean).join(' ');

    trailNodes.push(
      el(
        'button',
        {
          type: 'button', className: examCls, 'aria-disabled': !examUnlocked ? 'true' : null, style: { '--lesson-color': '#ffb800' },
          onClick: (e) => { if (!examUnlocked) { triggerLockedEffect(e.currentTarget); return; } openExamModal(); }
        },
        el('div', { className: 'holo-stage-3d holo-stage-3d--lesson' }, el('div', { className: 'holo-3d-wrap' }, createLesson3DMonument('exam', '#ffb800', !examUnlocked))),
        el(
          'div',
          { className: 'lesson-map-node__card' },
          el('div', { className: 'journey-node__head' }, el('span', { className: 'text-mono text-caption', dir: 'ltr', style: { color: examUnlocked ? '#ffb800' : '#64748b', fontWeight: 700 } }, 'EXAM'), createStatusBadge({ label: `+${unit.exam.xp} XP`, variant: examUnlocked ? 'amber' : 'neutral', icon: 'zap' })),
          el('strong', { className: 'lesson-map-node__title' }, isRtl ? `امتحان الوحدة ${unit.num}` : `Unit ${unit.num} Exam`),
          el('div', { className: 'cluster' }, examPassed ? createStatusBadge({ label: isRtl ? 'تم الاجتياز' : 'Passed', variant: 'success' }) : examUnlocked ? createStatusBadge({ label: isRtl ? 'ابدأ الامتحان' : 'Take Exam', variant: 'amber', dot: true }) : createStatusBadge({ label: isRtl ? 'مقفل' : 'Locked', variant: 'neutral', icon: 'lock' }))
        )
      )
    );

    const unitMeta = UNIT_TECH_META[unit.num]?.[lang] || (isRtl ? `الوحدة ${unit.num}` : `Unit ${unit.num}`);
    root.append(
      el(
        'section',
        { className: 'unit-map-hero cyber-card', style: { '--unit-accent': unit.accent } },
        el('div', { className: 'cyber-card__header' }, el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => onNavigate('paths') }, createIcon(backArrow), el('span', {}, isRtl ? 'العودة للخريطة' : 'Back to Map')), el('div', { className: 'cluster' }, createStatusBadge({ label: `${unitMeta} · ${unitPct}%`, variant: examPassed ? 'success' : 'cyan', dot: true }), createStatusBadge({ label: `+${unit.xp} XP`, variant: 'purple', icon: 'zap' }))),
        el('div', { className: 'unit-map-hero__main' }, el('div', { className: 'unit-hero-title-wrap' }, el('div', { className: 'unit-hero-book' }, createRoadmap3DNode(unit.num, unit.accent, examPassed ? 'completed' : 'active')), el('div', { className: 'unit-hero-text' }, el('h2', { className: 'text-display' }, `${unit.num}. ${unit[lang].title}`), el('p', { className: 'text-body' }, unit[lang].subtitle))), el('div', { className: 'unit-map-hero__meter' }, el('span', { className: 'text-mono text-caption', dir: 'ltr' }, `${lessonsDoneCount + (examPassed ? 1 : 0)} / ${unit.lessons.length + 1}`), el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${unitPct}%`, background: unit.accent } }))))
      ),
      el(
        'section',
        { className: 'unit-trail-board' },
        el('div', { className: 'unit-inner-map__head' }, el('span', { className: 'text-caption', style: { color: unit.accent, fontWeight: 700 } }, isRtl ? `دروس الوحدة ${unit.num}` : `Unit ${unit.num} Lessons`), el('p', { className: 'text-caption' }, isRtl ? 'أنهِ كل درس ليتحرك المسار ويفتح لك الدرس التالي حتى الامتحان' : 'Complete each lesson to advance along the trail')),
        el('div', { className: 'lesson-trail-grid' }, trailNodes)
      )
    );

    syncExamModal(renderExamModal(unit));
    refreshIcons();
  };

  draw();
  return root;
}

function renderLessonPage(lang, onNavigate) {
  const isRtl = lang === 'ar';
  let stageIdx = 0;
  let activeTooltipId = null;
  let chmodBits = { o: 7, g: 5, a: 0 };
  let activeCiaIdx = 0;
  let activeThreatIdx = 0;
  let threatDefenseOn = false;
  let demoPwd = 'Ahmed123';
  let demo2FA = false;
  let demoReused = true;
  let activePort = '443';
  let sqlPatched = false;
  let logFilter = 'ALL';
  let hashInputText = 'CYBER-EVIDENCE-2026';
  let quickQuizPick = null;
  const lessonQuizAnswers = new Map();

  const prevArrow = isRtl ? 'chevron-right' : 'chevron-left';
  const nextArrow = isRtl ? 'chevron-left' : 'chevron-right';
  const backArrow = isRtl ? 'arrow-right' : 'arrow-left';
  const root = el('div', { className: 'app-workspace portal-enter-view', dir: isRtl ? 'rtl' : 'ltr' });

  const jState = loadJourneyState();
  const activeUnit = JOURNEY_UNITS.find((u) => u.num === jState.activeUnitNum) || JOURNEY_UNITS[0];
  const lessonIdx = Math.max(0, activeUnit.lessons.findIndex((l) => l.id === jState.activeLessonId));
  const activeLesson = activeUnit.lessons[lessonIdx] || activeUnit.lessons[0];
  const nextLessonInUnit = activeUnit.lessons[lessonIdx + 1] || null;
  const activePillar = getPillarById(activeLesson.pillar);
  const doneInUnit = jState.completedLessons[activeUnit.num] || [];

  const mappedTermIds = UNIT_GLOSSARY_MAP[activeUnit.num] || [];
  const mappedTerms = mappedTermIds
    .map((id) => GLOSSARY_TERMS.find((t) => t.id === id))
    .filter(Boolean);
  const lessonGlossaryTerms = mappedTerms.length > 0 ? mappedTerms : GLOSSARY_TERMS.slice(0, 6);

  const richLesson = isRtl ? LESSON_CONTENT_BY_ID[activeLesson.id] || null : null;
  const unitData = UNIT_LESSON_CONTENT[activeUnit.num] || UNIT_LESSON_CONTENT[1];
  const unitQuestions = MODULE_QUIZZES[String(activeUnit.num)] || MODULE_QUIZZES['1'] || [];
  const quickQ = unitQuestions[lessonIdx % Math.max(1, unitQuestions.length)];

  const renderInteractiveMiniLab = () => {
    const type = richLesson?.interactiveType || unitData.interactiveType;

    if (type === 'threats') {
      const threats = [
        {
          id: 'phishing',
          title: 'التصيد (Phishing)',
          surface: 'البريد الإلكتروني / رسائل واتساب',
          attack: 'المهاجم يبعث رابط paypa1.example ويخوّفك إن حسابك هيتقفل خلال ساعة.',
          defense: 'افحص اسم النطاق حرفًا بحرف + فعّل المصادقة الثنائية 2FA لوقف الدخول حتى لو اتسرقت الكلمة.'
        },
        {
          id: 'malware',
          title: 'البرمجيات الخبيثة (Malware)',
          surface: 'مرفقات مجهولة / كراكات برامج',
          attack: 'برنامج مقرصن يزرع أداة تجسس أو تشفير فدية (Ransomware) في الخلفية.',
          defense: 'التحميل من المصادر الرسمية فقط + فحص الملفات المشبوهة في Sandbox + نسخ احتياطي.'
        },
        {
          id: 'bruteforce',
          title: 'التخمين الآلي (Brute Force)',
          surface: 'صفحة تسجيل الدخول',
          attack: 'بوت يجرب 500 كلمة سر شائعة في الدقيقة مثل 123456 وadmin123.',
          defense: 'كلمة مرور 12+ حرف + حظر بعد 5 محاولات (Rate Limiting) + 2FA.'
        },
        {
          id: 'ddos',
          title: 'تعطيل الخدمة (DDoS)',
          surface: 'خادم الموقع على الإنترنت',
          attack: 'إغراق الخادم بملايين الطلبات الوهمية لتعطيله ومنع الزوار الحقيقيين (خطأ 503).',
          defense: 'جدار حماية التطبيقات WAF + شبكة توزيع المحتوى CDN لتصفية الطلبات الآلية.'
        }
      ];
      const cur = threats[activeThreatIdx] || threats[0];

      return el(
        'div',
        { className: 'p2-inline-lab' },
        el(
          'div',
          { className: 'cyber-card__header' },
          el('strong', {}, 'مستكشف التهديدات وأسطح الهجوم:'),
          el(
            'button',
            {
              type: 'button',
              className: threatDefenseOn ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--danger cyber-btn--sm',
              onClick: () => { threatDefenseOn = !threatDefenseOn; draw(); }
            },
            createIcon(threatDefenseOn ? 'shield-check' : 'shield-alert'),
            el('span', {}, threatDefenseOn ? 'الحماية مُفعّلة ✓' : 'وضع بدون حماية')
          )
        ),
        el(
          'div',
          { className: 'cluster' },
          threats.map((item, idx) =>
            el(
              'button',
              {
                type: 'button',
                className: idx === activeThreatIdx ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                onClick: () => { activeThreatIdx = idx; draw(); }
              },
              item.title
            )
          )
        ),
        el(
          'div',
          { className: threatDefenseOn ? 'calm-sim-screen calm-sim-screen--defense' : 'calm-sim-screen calm-sim-screen--attack' },
          el('span', { className: 'text-caption' }, `سطح الهجوم المستهدف: ${cur.surface}`),
          el('p', { className: 'calm-sim-outcome' }, threatDefenseOn ? `الدفاع الناجح: ${cur.defense}` : `كيف يقع الاختراق: ${cur.attack}`)
        )
      );
    }

    if (type === 'account') {
      const presets = ['123456', 'Ahmed123', 'Blue-Mango-River-74!'];
      const resultSlot = el('div', {});

      const updateAccountLab = () => {
        clearElement(resultSlot);
        const isLong = demoPwd.length >= 12;
        const isStrong = isLong && /[A-Z]/.test(demoPwd) && /[a-z]/.test(demoPwd) && /\d/.test(demoPwd);
        const breachedOnSiteA = !isStrong || demoReused;
        const breachedOnGmail = (demoReused || !isStrong) && !demo2FA;

        resultSlot.append(
          el(
            'div',
            { className: breachedOnGmail ? 'calm-sim-screen calm-sim-screen--attack' : 'calm-sim-screen calm-sim-screen--defense' },
            el('strong', {}, `طول الكلمة: ${demoPwd.length} خانة — ${isStrong ? 'قوية ومناسبة' : 'قصيرة أو يسهل تخمينها'}`),
            el(
              'p',
              { className: 'calm-sim-outcome' },
              breachedOnGmail
                ? demoReused
                  ? 'نتيجة المحاكاة: تسرب موقع قديم كشف كلمتك، ولأنك مكررها وبدون 2FA قدر المهاجم يدخل بريدك الرئيسي!'
                  : 'نتيجة المحاكاة: كلمة المرور قصيرة وسهلة التخمين ولا توجد مصادقة ثنائية 2FA، فالحساب معرض للاختراق.'
                : breachedOnSiteA
                  ? 'نتيجة المحاكاة: حتى لو تسرب موقع صغير، بريدك الرئيسي محمي لأن كلمته مختلفة و2FA مفعّل!'
                  : 'نتيجة المحاكاة: أمان ممتاز! عبارة سرية طويلة + كلمة فريدة + تطبيق 2FA.'
            )
          )
        );
      };

      const pwdInput = el('input', {
        type: 'text',
        className: 'ret-daily-input ret-mono',
        dir: 'ltr',
        value: demoPwd,
        'aria-label': 'تجربة كلمة مرور',
        onInput: (e) => {
          demoPwd = e.target.value;
          updateAccountLab();
        }
      });

      updateAccountLab();

      return el(
        'div',
        { className: 'p2-inline-lab' },
        el('strong', {}, 'مختبر أمان الحسابات (جرّب تأثير الكلمة + التكرار + 2FA):'),
        el(
          'div',
          { className: 'cluster' },
          presets.map((p) =>
            el(
              'button',
              {
                type: 'button',
                className: demoPwd === p ? 'cyber-btn cyber-btn--secondary cyber-btn--sm ret-mono' : 'cyber-btn cyber-btn--ghost cyber-btn--sm ret-mono',
                dir: 'ltr',
                onClick: () => {
                  demoPwd = p;
                  pwdInput.value = p;
                  draw();
                }
              },
              p
            )
          )
        ),
        pwdInput,
        el(
          'div',
          { className: 'cluster' },
          el(
            'button',
            {
              type: 'button',
              className: demoReused ? 'cyber-btn cyber-btn--danger cyber-btn--sm' : 'cyber-btn cyber-btn--primary cyber-btn--sm',
              onClick: () => { demoReused = !demoReused; draw(); }
            },
            demoReused ? 'نفس الكلمة في كل المواقع (خطر!)' : 'كلمة فريدة لكل موقع ✓'
          ),
          el(
            'button',
            {
              type: 'button',
              className: demo2FA ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
              onClick: () => { demo2FA = !demo2FA; draw(); }
            },
            demo2FA ? 'تطبيق المصادقة 2FA مفعّل ✓' : 'تفعيل تطبيق المصادقة 2FA'
          )
        ),
        resultSlot
      );
    }

    if (type === 'chmod') {
      const roles = isRtl
        ? [{ key: 'o', label: 'المالك (Owner)' }, { key: 'g', label: 'المجموعة (Group)' }, { key: 'a', label: 'الآخرون (Others)' }]
        : [{ key: 'o', label: 'Owner' }, { key: 'g', label: 'Group' }, { key: 'a', label: 'Others' }];
      const bits = isRtl
        ? [{ val: 4, sym: 'r', name: 'قراءة (4)' }, { val: 2, sym: 'w', name: 'كتابة (2)' }, { val: 1, sym: 'x', name: 'تنفيذ (1)' }]
        : [{ val: 4, sym: 'r', name: 'Read (4)' }, { val: 2, sym: 'w', name: 'Write (2)' }, { val: 1, sym: 'x', name: 'Exec (1)' }];
      const codeNum = `${chmodBits.o}${chmodBits.g}${chmodBits.a}`;
      const rwxStr = roles.map((r) => bits.map((b) => (chmodBits[r.key] & b.val ? b.sym : '-')).join('')).join('');
      const isRisky = (chmodBits.a & 2) !== 0;

      return el(
        'div',
        { className: 'p2-inline-lab' },
        el('div', { className: 'cyber-card__header' }, el('strong', {}, isRtl ? 'مختبر حساب صلاحيات chmod' : 'Interactive chmod Calculator'), el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, `chmod ${codeNum} (-${rwxStr})`)),
        el('div', { className: 'p2-chmod-grid' }, roles.map((r) => el('div', { className: 'p2-chmod-col' }, el('span', { className: 'text-caption', style: { fontWeight: 700 } }, r.label), el('div', { className: 'cluster' }, bits.map((b) => { const on = (chmodBits[r.key] & b.val) !== 0; return el('button', { type: 'button', className: on ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { chmodBits[r.key] = on ? chmodBits[r.key] & ~b.val : chmodBits[r.key] | b.val; draw(); } }, b.name); }))))),
        el('p', { className: isRisky ? 'ctf-feedback ctf-feedback--err' : 'ctf-feedback ctf-feedback--ok' }, isRisky ? (isRtl ? 'تحذير: السماح للآخرين (Others) بالكتابة يعرض الملف للتعديل.' : 'Warning: Write access for Others is unsafe!') : (isRtl ? 'صلاحية متزنة وفق مبدأ أقل صلاحية.' : 'Safe least-privilege permission.'))
      );
    }

    if (type === 'cia') {
      const items = isRtl
        ? [
            { title: 'السرية (Confidentiality)', attack: 'سرقة ملفات العملاء غير المشفرة أو التجسس على Wi-Fi عام.', fix: 'التشفير (HTTPS / AES) + الصلاحيات المحدودة + 2FA.' },
            { title: 'السلامة (Integrity)', attack: 'تعديل مبلغ فاتورة مالية أو استبدال ملف تحميل بنسخة مزيفة.', fix: 'التحقق من الصلاحيات + بصمة SHA-256 + التوقيع الرقمي.' },
            { title: 'التوافر (Availability)', attack: 'تعطيل الموقع بهجوم إغراق DDoS أو قفل الملفات ببرمجية فدية.', fix: 'WAF + CDN + نسخ احتياطي دوري (Backups).' }
          ]
        : [
            { title: 'Confidentiality', attack: 'Unencrypted customer files leaked.', fix: 'Encryption + Access Control + 2FA.' },
            { title: 'Integrity', attack: 'Invoice values altered in transit.', fix: 'Signatures + SHA-256 hashing.' },
            { title: 'Availability', attack: 'Server taken offline via DDoS.', fix: 'WAF + CDN + Backups.' }
          ];
      const cur = items[activeCiaIdx] || items[0];
      return el(
        'div',
        { className: 'p2-inline-lab' },
        el('strong', {}, isRtl ? 'جرّب أثر كل ركن من مثلث الأمان:' : 'Explore each CIA Triad pillar:'),
        el('div', { className: 'cluster' }, items.map((it, idx) => el('button', { type: 'button', className: idx === activeCiaIdx ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { activeCiaIdx = idx; draw(); } }, it.title))),
        el('p', { className: 'text-caption' }, el('strong', { style: { color: '#fda4af' } }, isRtl ? 'الخطر عند انهياره: ' : 'Risk: '), cur.attack),
        el('p', { className: 'text-caption' }, el('strong', { style: { color: '#6ee7b7' } }, isRtl ? 'كيف نحميه: ' : 'Control: '), cur.fix)
      );
    }

    if (type === 'ports') {
      const ports = isRtl
        ? {
            '22': 'SSH (TCP) — إدارة السيرفرات عن بُعد بتشفير. يُؤمّن بمفاتيح SSH.',
            '80': 'HTTP (TCP) — تصفح نص صريح غير مشفر، ويجب تحويله إلى 443.',
            '443': 'HTTPS (TCP) — اتصال مشفر عبر TLS 1.3 مع شهادة موقع موثقة.',
            '3306': 'MySQL (TCP) — منفذ قاعدة البيانات؛ يُقيّد بالشبكة الداخلية فقط.'
          }
        : {
            '22': 'SSH (TCP) — Encrypted remote shell. Secure with SSH keys.',
            '80': 'HTTP (TCP) — Plaintext web traffic. Always redirect to 443.',
            '443': 'HTTPS (TCP) — TLS 1.3 encrypted web traffic.',
            '3306': 'MySQL (TCP) — Database port. Keep bound to internal host only.'
          };
      return el(
        'div',
        { className: 'p2-inline-lab' },
        el('strong', {}, isRtl ? 'فاحص المنافذ السريع:' : 'Quick Port Inspector:'),
        el('div', { className: 'cluster' }, Object.keys(ports).map((p) => el('button', { type: 'button', className: activePort === p ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { activePort = p; draw(); } }, `Port ${p}`))),
        el('p', { className: 'text-body', style: { color: 'var(--text-primary)' } }, ports[activePort])
      );
    }

    if (type === 'sqlxss') {
      return el(
        'div',
        { className: 'p2-inline-lab' },
        el('div', { className: 'cyber-card__header' }, el('strong', {}, isRtl ? 'مقارنة الكود المصاب بالمحمي' : 'Vulnerable vs Patched Code'), el('button', { type: 'button', className: sqlPatched ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--danger cyber-btn--sm', onClick: () => { sqlPatched = !sqlPatched; draw(); } }, sqlPatched ? (isRtl ? 'الوضع المحمي (Prepared)' : 'Patched (Prepared)') : (isRtl ? 'الكود المصاب' : 'Vulnerable'))),
        el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, sqlPatched ? "const stmt = db.prepare('SELECT * FROM users WHERE email = ?');\nstmt.get(userInput);" : "const q = \"SELECT * FROM users WHERE email='\" + userInput + \"'\";\n// Unsafe: ' OR '1'='1 bypasses auth")
      );
    }

    if (type === 'hash') {
      const digest = syncSha256Hex(hashInputText);
      const b64 = (() => {
        try { return window.btoa(unescape(encodeURIComponent(hashInputText))); } catch { return ''; }
      })();
      const outEl = el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, `Base64 (Reversible): ${b64 || '—'}\nSHA-256 (One-Way):   ${digest}`);
      const inp = el('input', {
        type: 'text', className: 'ret-daily-input ret-mono', dir: 'ltr', value: hashInputText,
        'aria-label': isRtl ? 'نص لتجربة التجزئة' : 'Hash input text',
        onInput: (e) => {
          hashInputText = e.target.value;
          const nextDigest = syncSha256Hex(hashInputText);
          let nextB64 = '';
          try { nextB64 = window.btoa(unescape(encodeURIComponent(hashInputText))); } catch {}
          outEl.textContent = `Base64 (Reversible): ${nextB64 || '—'}\nSHA-256 (One-Way):   ${nextDigest}`;
        }
      });

      return el(
        'div',
        { className: 'p2-inline-lab' },
        el('div', { className: 'cyber-card__header' }, el('strong', {}, isRtl ? 'مقارنة الترميز Base64 وبصمة SHA-256' : 'Base64 Encoding vs SHA-256 Hash'), el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { hashInputText = hashInputText === 'CYBER-EVIDENCE-2026' ? 'cyber-evidence-2026' : 'CYBER-EVIDENCE-2026'; draw(); } }, isRtl ? 'تبديل حالة الأحرف' : 'Flip Case')),
        inp,
        outEl,
        el('p', { className: 'text-caption' }, isRtl ? 'لاحظ كيف يتغير ناتج SHA-256 بالكامل عند تغيير حرف واحد، بينما يمكن عكس Base64 بسهولة.' : 'Notice how changing a single character changes the entire SHA-256 digest, while Base64 is reversible.')
      );
    }

    const logLines = [
      { sev: 'OK', text: '203.0.113.5   | LOGIN_OK     | user=sara' },
      { sev: 'FAILED', text: '198.51.100.44 | LOGIN_FAIL   | attempts=420 (Brute Force)' },
      { sev: 'CRITICAL', text: '198.51.100.44 | LATERAL_EXEC | isolated_by_edr' }
    ];
    const shownLogs = logLines.filter((l) => logFilter === 'ALL' || l.sev === logFilter);

    return el(
      'div',
      { className: 'p2-inline-lab' },
      el('div', { className: 'cyber-card__header' }, el('strong', {}, isRtl ? 'تصفية السجلات' : 'Log Filter'), el('div', { className: 'cluster' }, ['ALL', 'FAILED', 'CRITICAL'].map((f) => el('button', { type: 'button', className: logFilter === f ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { logFilter = f; draw(); } }, f)))),
      el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, shownLogs.map((l) => l.text).join('\n'))
    );
  };

  const renderTooltipChip = (term) => {
    const isOpen = activeTooltipId === term.id;
    return el(
      'button',
      { type: 'button', className: isOpen ? 'p2-tip-trigger p2-tip-trigger--open' : 'p2-tip-trigger', 'aria-expanded': isOpen ? 'true' : 'false', onClick: () => { activeTooltipId = isOpen ? null : term.id; draw(); } },
      isRtl ? [term.termAr, ' (', el('bdi', { dir: 'ltr', className: 'ret-mono' }, term.termEn), ')'] : term.termEn
    );
  };

  const renderStageShell = (stage) => {
    if (stage.id === 'complete') {
      return el(
        'div',
        { className: 'lesson-complete-box' },
        el('div', { className: 'lesson-complete-burst' }, createIcon('shield-check')),
        el('h2', { className: 'text-display' }, isRtl ? 'أحسنت! أتممت الدرس' : 'Lesson Complete'),
        el('p', { className: 'text-body' }, isRtl ? `أنهيت "${activeLesson.ar.title}" وحصلت على +${activeLesson.xp} XP.` : `Completed "${activeLesson.en.title}" (+${activeLesson.xp} XP).`),
        el(
          'div',
          { className: 'cluster', style: { justifyContent: 'center' } },
          nextLessonInUnit
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--primary cyber-btn--md',
                  onClick: () => {
                    completeJourneyLesson(activeUnit.num, activeLesson.id, activeLesson.xp);
                    setActiveJourneyUnit(activeUnit.num, nextLessonInUnit.id);
                    onNavigate('lesson');
                  }
                },
                el('span', {}, isRtl ? `الدرس التالي: ${nextLessonInUnit.ar.title}` : `Next: ${nextLessonInUnit.en.title}`),
                createIcon(isRtl ? 'arrow-left' : 'arrow-right')
              )
            : null,
          el(
            'button',
            {
              type: 'button',
              className: nextLessonInUnit ? 'cyber-btn cyber-btn--secondary cyber-btn--md' : 'cyber-btn cyber-btn--primary cyber-btn--md',
              onClick: () => {
                completeJourneyLesson(activeUnit.num, activeLesson.id, activeLesson.xp);
                onNavigate('course');
              }
            },
            createIcon('check'),
            el('span', {}, isRtl ? 'اعتماد الدرس والعودة للوحدة' : 'Complete & Return')
          )
        )
      );
    }

    const activeTerm = lessonGlossaryTerms.find((t) => t.id === activeTooltipId) || null;
    const pts = isRtl ? unitData.pointsAr : unitData.pointsEn;
    const scenario = isRtl ? unitData.scenarioAr : unitData.scenarioEn;

    let stageSpecificBody = null;

    if (stage.id === 'intro') {
      if (richLesson?.intro) {
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el(
            'div',
            { className: 'p2-lesson-stage-card__head' },
            el('div', { className: 'cyber-card__title-group' }, createIcon('sparkles'), el('strong', {}, 'لماذا ندرس هذا الموضوع؟')),
            createStatusBadge({ label: richLesson.tag, variant: 'amber' })
          ),
          el('div', { className: 'lesson-hook-box' }, el('strong', {}, richLesson.intro.hook)),
          el(
            'div',
            { className: 'lesson-story-box' },
            el('div', { className: 'lesson-story-box__title' }, createIcon('book-open'), el('strong', {}, 'موقف من الواقع')),
            el('p', { className: 'lesson-prose' }, richLesson.intro.story)
          ),
          el(
            'div',
            { className: 'lesson-goals-box' },
            el('strong', { className: 'lesson-subhead' }, 'ماذا ستتعلّم في هذا الدرس؟'),
            el('ul', { className: 'attack-defense-list lesson-rich-list' }, richLesson.intro.objectives.map((obj) => el('li', {}, obj)))
          ),
          el(
            'div',
            { className: 'p2-lesson-objectives' },
            activeUnit.lessons.map((lItem, lIdx) => {
              const isDoneItem = doneInUnit.includes(lItem.id);
              const isCurrentItem = lItem.id === activeLesson.id;
              const cls = isDoneItem ? 'p2-lesson-obj-item p2-lesson-obj-item--done' : isCurrentItem ? 'p2-lesson-obj-item p2-lesson-obj-item--current' : 'p2-lesson-obj-item';
              return el('div', { className: cls }, createIcon(isDoneItem ? 'check' : isCurrentItem ? 'play' : 'lock'), el('span', {}, `${lIdx + 1}. ${lItem[lang].title}`));
            })
          )
        );
      } else {
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el('div', { className: 'p2-lesson-stage-card__head' }, el('div', { className: 'cyber-card__title-group' }, createIcon('shield-alert'), el('strong', {}, isRtl ? 'مثال واقعي' : 'Real Scenario')), createStatusBadge({ label: isRtl ? unitData.tag : activeUnit.en.subtitle, variant: 'amber' })),
          el('p', { className: 'text-body', style: { color: 'var(--text-primary)' } }, scenario),
          el('div', { className: 'p2-lesson-objectives' }, activeUnit.lessons.map((lItem, lIdx) => {
            const isDoneItem = doneInUnit.includes(lItem.id);
            const isCurrentItem = lItem.id === activeLesson.id;
            const cls = isDoneItem ? 'p2-lesson-obj-item p2-lesson-obj-item--done' : isCurrentItem ? 'p2-lesson-obj-item p2-lesson-obj-item--current' : 'p2-lesson-obj-item';
            return el('div', { className: cls }, createIcon(isDoneItem ? 'check' : isCurrentItem ? 'play' : 'lock'), el('span', {}, `${lIdx + 1}. ${lItem[lang].title}`));
          }))
        );
      }
    } else if (stage.id === 'theory') {
      if (richLesson?.theory) {
        const th = richLesson.theory;
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el(
            'div',
            { className: 'p2-lesson-stage-card__head' },
            el('div', { className: 'cyber-card__title-group' }, createIcon(activePillar.icon), el('strong', {}, 'الشرح المبسط خطوة بخطوة')),
            createStatusBadge({ label: `+${activeLesson.xp} XP`, variant: 'purple', icon: 'zap' })
          ),
          el(
            'div',
            { className: 'lesson-analogy-card' },
            el('div', { className: 'lesson-analogy-card__head' }, createIcon('lightbulb'), el('strong', {}, th.analogyTitle)),
            el('p', { className: 'lesson-prose' }, th.analogyText)
          ),
          el(
            'div',
            { className: 'lesson-concepts-stack' },
            th.concepts.map((c) =>
              el(
                'article',
                { className: 'lesson-concept-card', style: { '--concept-accent': c.accent || '#00f0ff' } },
                el('div', { className: 'lesson-concept-card__head' }, el('strong', { className: 'lesson-concept-card__title' }, c.title), el('bdi', { dir: 'ltr', className: 'ret-mono lesson-concept-card__code' }, c.code)),
                el('p', { className: 'lesson-prose' }, c.explain),
                el('div', { className: 'lesson-concept-example' }, el('strong', {}, 'مثال يوضح الفكرة: '), c.example),
                el('div', { className: 'lesson-concept-defense' }, createIcon('shield-check'), el('span', {}, c.defense))
              )
            )
          ),
          th.mistakes?.length
            ? el(
                'div',
                { className: 'lesson-mistakes-wrap' },
                el('strong', { className: 'lesson-subhead' }, 'أخطاء شائعة انتبه منها:'),
                th.mistakes.map((m) =>
                  el(
                    'div',
                    { className: 'lesson-mistake-card' },
                    el('p', { className: 'lesson-mistake-wrong' }, `✗ الشائع خطأً: ${m.wrong}`),
                    el('p', { className: 'lesson-mistake-right' }, `✓ الفهم الصحيح: ${m.right}`)
                  )
                )
              )
            : null,
          el('strong', { className: 'lesson-subhead' }, th.snippetTitle || 'الخلاصة التقنية:'),
          el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, th.snippet)
        );
      } else {
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el('div', { className: 'p2-lesson-stage-card__head' }, el('div', { className: 'cyber-card__title-group' }, createIcon(activePillar.icon), el('strong', {}, isRtl ? 'النقاط الأساسية' : 'Key Points')), createStatusBadge({ label: `+${activeLesson.xp} XP`, variant: 'purple', icon: 'zap' })),
          el('ul', { className: 'attack-defense-list', style: { fontSize: '0.94rem', color: 'var(--text-primary)', gap: '0.45rem' } }, pts.map((pt) => el('li', {}, pt))),
          el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, unitData.snippet)
        );
      }
    } else if (stage.id === 'visualize') {
      stageSpecificBody = el(
        'div',
        { className: 'p2-lesson-stage-card' },
        richLesson?.visualizeIntro ? el('p', { className: 'lesson-prose' }, richLesson.visualizeIntro) : null,
        renderInteractiveMiniLab(),
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', style: { alignSelf: 'flex-start' }, onClick: () => onNavigate('network') }, createIcon('network'), el('span', {}, isRtl ? 'فتح محاكي الشبكة' : 'Open Network Simulator'))
      );
    } else if (stage.id === 'practice') {
      if (richLesson?.practice) {
        const pr = richLesson.practice;
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el('strong', { className: 'lesson-subhead' }, 'خطوات التطبيق العملي:'),
          el('p', { className: 'lesson-prose' }, pr.intro),
          el('ol', { className: 'lesson-checklist' }, pr.steps.map((st, i) => el('li', { className: 'lesson-check-step' }, el('span', { className: 'lesson-check-num text-mono' }, `0${i + 1}`), el('span', { className: 'lesson-prose' }, st)))),
          el('strong', { className: 'lesson-subhead' }, 'جرّب هذا الأمر في محاكي الطرفية:'),
          el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, `$ ${pr.cmd}`),
          el('p', { className: 'ret-note-text' }, pr.cmdExplain),
          el(
            'div',
            { className: 'cluster' },
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: () => onNavigate('terminal') }, createIcon('terminal'), el('span', {}, 'فتح محاكي الطرفية')),
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => onNavigate('arsenal') }, createIcon('flag'), el('span', {}, 'الذهاب للميدان التطبيقي'))
          )
        );
      } else {
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el('strong', {}, isRtl ? 'تطبيق عملي في الطرفية:' : 'Terminal Practice:'),
          el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, `$ ${unitData.practiceCmd}`),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', style: { alignSelf: 'flex-start' }, onClick: () => onNavigate('terminal') }, createIcon('terminal'), el('span', {}, isRtl ? 'فتح محاكي الطرفية' : 'Open Terminal Lab'))
        );
      }
    } else if (stage.id === 'quiz') {
      if (richLesson?.lessonQuiz?.length) {
        const lqs = richLesson.lessonQuiz;
        const answeredCount = lqs.filter((_, i) => lessonQuizAnswers.has(i)).length;
        const rightCount = lqs.filter((q, i) => lessonQuizAnswers.get(i) === q.correct).length;

        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card', dir: 'rtl' },
          el(
            'div',
            { className: 'cyber-card__header' },
            el('strong', {}, 'اختبر فهمك للدرس (أسئلة خاصة بالدرس وليست مكررة من الامتحان):'),
            el('span', { className: 'cyber-badge cyber-badge--cyan' }, `النتيجة: ${rightCount}/${answeredCount || lqs.length}`)
          ),
          el(
            'div',
            { className: 'p2-quiz-scroll' },
            lqs.map((qObj, qIdx) => {
              const picked = lessonQuizAnswers.get(qIdx);
              const hasPicked = picked !== undefined;
              const isRight = picked === qObj.correct;

              return el(
                'div',
                { className: 'p2-quiz-q-block' },
                el('strong', { className: 'p2-quiz-q-title' }, `${qIdx + 1}. ${qObj.q}`),
                el(
                  'div',
                  { className: 'p2-quiz-options' },
                  qObj.options.map((opt, oIdx) => {
                    let cls = 'p2-quiz-opt';
                    if (hasPicked) {
                      if (oIdx === qObj.correct) cls += ' p2-quiz-opt--correct';
                      else if (oIdx === picked) cls += ' p2-quiz-opt--wrong';
                    }
                    return el(
                      'button',
                      {
                        type: 'button',
                        className: cls,
                        disabled: hasPicked,
                        onClick: () => {
                          lessonQuizAnswers.set(qIdx, oIdx);
                          draw();
                        }
                      },
                      opt
                    );
                  })
                ),
                hasPicked
                  ? el(
                      'p',
                      { className: isRight ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err', role: 'status' },
                      el('strong', {}, isRight ? 'أحسنت! ' : 'انتبه: '),
                      qObj.explain
                    )
                  : null
              );
            })
          )
        );
      } else if (quickQ) {
        const answered = quickQuizPick !== null;
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card', dir: 'rtl' },
          el('strong', {}, isRtl ? 'سؤال مراجعة سريع:' : 'Quick Check:'),
          el('p', { className: 'p2-quiz-q-title' }, quickQ.q),
          el(
            'div',
            { className: 'p2-quiz-options' },
            quickQ.options.map((opt, idx) => {
              let cls = 'p2-quiz-opt';
              if (answered) {
                if (idx === quickQ.correct) cls += ' p2-quiz-opt--correct';
                else if (idx === quickQuizPick) cls += ' p2-quiz-opt--wrong';
              }
              return el('button', { type: 'button', className: cls, disabled: answered, onClick: () => { quickQuizPick = idx; draw(); } }, opt);
            })
          ),
          answered ? el('p', { className: quickQuizPick === quickQ.correct ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err' }, quickQ.explain) : null
        );
      }
    } else {
      if (richLesson?.summary) {
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el('strong', { className: 'lesson-subhead' }, 'الخلاصة الذهبية للدرس:'),
          el('ul', { className: 'attack-defense-list lesson-rich-list' }, richLesson.summary.takeaways.map((tk) => el('li', {}, tk))),
          el(
            'div',
            { className: 'lesson-tip-box' },
            el('div', { className: 'lesson-analogy-card__head' }, createIcon('target'), el('strong', {}, 'نصيحة للامتحانات وسوق العمل')),
            el('p', { className: 'lesson-prose' }, richLesson.summary.examTip)
          ),
          el('p', { className: 'text-caption' }, 'اضغط "التالي" لاعتماد الدرس والحصول على نقاط الخبرة.')
        );
      } else {
        stageSpecificBody = el(
          'div',
          { className: 'p2-lesson-stage-card' },
          el('strong', {}, isRtl ? 'ملخص الدرس:' : 'Summary:'),
          el('ul', { className: 'attack-defense-list', style: { fontSize: '0.92rem', color: 'var(--text-primary)' } }, pts.map((pt) => el('li', {}, pt))),
          el('p', { className: 'text-caption' }, isRtl ? 'اضغط "التالي" لإتمام الدرس وحفظ النقاط.' : 'Click Next to complete.')
        );
      }
    }

    return el(
      'div',
      { className: 'lesson-slot-shell' },
      createStatusBadge({ label: `${activeUnit[lang].title} • ${stage[lang]} (${stageIdx + 1}/7)`, variant: 'cyan' }),
      el('h2', { className: 'text-display' }, `${activeLesson[lang].title} — ${stage[lang]}`),
      el(
        'div',
        { className: 'p2-lesson-glossary-bar' },
        el('span', { className: 'ret-note-text' }, isRtl ? 'مصطلحات مرتبطة بالدرس (اضغط للشرح):' : 'Related terms:'),
        el('div', { className: 'cluster' }, lessonGlossaryTerms.map(renderTooltipChip)),
        activeTerm ? el('div', { className: 'p2-tip-panel', role: 'status', dir: 'rtl' }, el('strong', {}, `${activeTerm.termAr} (${activeTerm.termEn}): `), el('span', {}, activeTerm.descAr || activeTerm.shortAr)) : null
      ),
      stageSpecificBody
    );
  };

  const draw = () => {
    clearElement(root);
    const currentStage = LESSON_STAGES[stageIdx];
    root.append(
      el(
        'div',
        { className: 'cluster', style: { justifyContent: 'space-between' } },
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => onNavigate('course') }, createIcon(backArrow), el('span', {}, isRtl ? `الوحدة ${activeUnit.num}` : `Unit ${activeUnit.num}`)),
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { completeJourneyLesson(activeUnit.num, activeLesson.id, activeLesson.xp); onNavigate('course'); } }, createIcon('check'), el('span', {}, isRtl ? 'إنهاء الدرس' : 'Finish Lesson'))
      ),
      el('span', { className: 'p2-lesson-swipe-hint' }, isRtl ? `المرحلة ${stageIdx + 1} من 7` : `Stage ${stageIdx + 1} of 7`),
      el(
        'nav',
        { className: 'lesson-stage-tracker', 'aria-label': 'Lesson Stages' },
        LESSON_STAGES.map((st, idx) => {
          const cls = idx < stageIdx ? 'stage-pill stage-pill--done' : idx === stageIdx ? 'stage-pill stage-pill--active' : 'stage-pill';
          return el('button', { type: 'button', className: cls, onClick: () => { stageIdx = idx; draw(); } }, el('span', { className: 'stage-pill__num text-mono', dir: 'ltr' }, idx < stageIdx ? '•' : `0${idx + 1}`), el('span', {}, st[lang]));
        })
      ),
      el(
        'article',
        { className: 'lesson-reading-card' },
        renderStageShell(currentStage),
        el(
          'footer',
          { className: 'lesson-nav-foot' },
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', disabled: stageIdx === 0, onClick: () => { if (stageIdx > 0) { stageIdx--; draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); } } }, createIcon(prevArrow), el('span', {}, isRtl ? 'السابق' : 'Previous')),
          el('span', { className: 'text-mono text-caption', dir: 'ltr' }, `${stageIdx + 1} / ${LESSON_STAGES.length}`),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', disabled: stageIdx === LESSON_STAGES.length - 1, onClick: () => { if (stageIdx < LESSON_STAGES.length - 1) { stageIdx++; draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); } } }, el('span', {}, isRtl ? 'التالي' : 'Next'), createIcon(nextArrow))
        )
      )
    );
    refreshIcons();
  };

  draw();
  return root;
}

function renderNetworkLabPage(lang, onNavigate) {
  const isRtl = lang === 'ar';
  let protocol = 'HTTPS';
  let firewallMode = 'ALLOW_443';
  const root = el('div', { className: 'app-workspace portal-enter-view', dir: isRtl ? 'rtl' : 'ltr' });

  const draw = () => {
    clearElement(root);
    const isSecure = protocol === 'HTTPS';
    const isBlocked = firewallMode === 'BLOCK_ALL';
    const trackColor = isBlocked ? '#ff4d6d' : isSecure ? '#10e88a' : '#ffb800';
    const nodes = [
      { name: 'CLIENT', sub: '192.0.2.14', icon: 'terminal' },
      { name: 'DNS', sub: 'PORT 53', icon: 'globe' },
      { name: 'FIREWALL', sub: firewallMode, icon: 'shield' },
      { name: 'SERVER', sub: isSecure ? 'HTTPS :443' : 'HTTP :80', icon: isSecure ? 'lock' : 'unlock' }
    ];
    const pipe = [];
    nodes.forEach((n, idx) => {
      pipe.push(el('div', { className: 'net-node-card', style: { '--net-color': trackColor } }, createIcon(n.icon), el('strong', { className: 'net-node-card__title' }, n.name), el('span', { className: 'net-node-card__sub text-mono', dir: 'ltr' }, n.sub)));
      if (idx < nodes.length - 1) pipe.push(el('div', { className: isBlocked ? 'net-link-track net-link-track--paused' : 'net-link-track', style: { '--net-color': trackColor } }));
    });

    root.append(
      el(
        'section',
        { className: 'cyber-card' },
        el('div', { className: 'cyber-card__header' }, el('div', {}, el('h2', { className: 'text-heading-md' }, isRtl ? 'محاكي الشبكة البصري' : 'Visual Network Simulator'), el('p', { className: 'text-caption' }, isRtl ? 'توضيح مسار الاتصال وقواعد الجدار الناري.' : 'Packet flow & firewall rules.')), el('button', { type: 'button', className: 'cyber-btn ret-btn-outline', onClick: () => onNavigate('terminal') }, createIcon('terminal'), el('span', {}, isRtl ? 'فتح محاكي الطرفية' : 'Open Terminal Lab'))),
        el('div', { className: 'net-controls-row' }, el('div', { className: 'cluster' }, el('button', { type: 'button', className: protocol === 'HTTP' ? 'cyber-btn cyber-btn--danger cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { protocol = 'HTTP'; draw(); } }, 'HTTP (80)'), el('button', { type: 'button', className: protocol === 'HTTPS' ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { protocol = 'HTTPS'; draw(); } }, 'HTTPS (443)')), el('div', { className: 'cluster' }, el('button', { type: 'button', className: firewallMode === 'ALLOW_443' ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { firewallMode = 'ALLOW_443'; draw(); } }, isRtl ? 'السماح لـ 443' : 'Allow 443'), el('button', { type: 'button', className: firewallMode === 'BLOCK_ALL' ? 'cyber-btn cyber-btn--danger cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { firewallMode = 'BLOCK_ALL'; draw(); } }, isRtl ? 'حظر الاتصال' : 'Drop Traffic'))),
        el('div', { className: 'net-pipeline' }, pipe)
      )
    );
    refreshIcons();
  };

  draw();
  return root;
}

function renderAchievementsPage(lang) {
  const isRtl = lang === 'ar';
  const jState = loadJourneyState();
  const unlockedCount = MOCK_ACHIEVEMENTS.filter((a) => isAchievementUnlocked(a, jState)).length;

  return el(
    'div',
    { className: 'app-workspace portal-enter-view', dir: isRtl ? 'rtl' : 'ltr' },
    el(
      'section',
      { className: 'cyber-card' },
      el('div', { className: 'cyber-card__header' }, el('h2', { className: 'text-heading-md' }, isRtl ? 'الإنجازات والأوسمة' : 'Achievements'), createStatusBadge({ label: `${unlockedCount} / ${MOCK_ACHIEVEMENTS.length}`, variant: 'purple', icon: 'award' })),
      el(
        'div',
        { className: 'achievements-grid' },
        MOCK_ACHIEVEMENTS.map((ach) => {
          const info = ach[lang];
          const unlocked = isAchievementUnlocked(ach, jState);
          return el(
            'article',
            { className: unlocked ? 'achievement-card achievement-card--unlocked' : 'achievement-card achievement-card--locked' },
            el('div', { className: 'cyber-card__header' }, el('div', { className: 'achievement-card__icon' }, createIcon(ach.icon)), info.comingSoon ? createComingSoonBadge(lang) : createStatusBadge({ label: `+${ach.xp} XP`, variant: unlocked ? 'purple' : 'neutral' })),
            el('h3', { className: 'text-heading-md' }, info.title),
            el('p', { className: 'text-caption' }, info.desc)
          );
        })
      )
    )
  );
}

function renderProfilePage(lang) {
  const isRtl = lang === 'ar';
  const jState = loadJourneyState();
  const doneTotal = jState.completedUnits.length;
  const pct = Math.round((doneTotal / JOURNEY_UNITS.length) * 100);
  const skills = [{ pillar: PILLARS[0], pct }, { pillar: PILLARS[1], pct }, { pillar: PILLARS[2], pct }, { pillar: PILLARS[3], pct }];

  return el(
    'div',
    { className: 'app-workspace portal-enter-view', dir: isRtl ? 'rtl' : 'ltr' },
    el('section', { className: 'profile-hero cyber-card' }, el('div', { className: 'profile-avatar' }, createIcon('user')), el('div', { className: 'profile-meta' }, el('div', { className: 'cluster' }, el('h2', { className: 'text-display' }, MOCK_ANALYST.name[lang]), createStatusBadge({ label: MOCK_ANALYST.rank[lang], variant: 'amber', icon: 'award' })), el('span', { className: 'text-mono text-caption', dir: 'ltr' }, `${MOCK_ANALYST.handle} • Level ${Math.max(...jState.unlockedUnits, 1)}/15`), el('div', { className: 'cluster', style: { marginTop: '0.35rem' } }, createStatusBadge({ label: `${jState.xp} XP`, variant: 'purple', icon: 'zap' }), createStatusBadge({ label: `${MOCK_ANALYST.streakDays}d`, variant: 'amber', icon: 'flame' })))),
    el(
      'div',
      { className: 'profile-grid' },
      el('section', { className: 'cyber-card' }, el('h3', { className: 'text-heading-md' }, isRtl ? 'توزيع المهارات' : 'Skill Breakdown'), el('div', { className: 'profile-skills-list' }, skills.map((s) => el('div', { className: 'profile-skill-row' }, el('div', { className: 'profile-skill-row__head' }, el('span', { style: { color: s.pillar.color, fontWeight: 700 } }, s.pillar[lang].title), el('span', { className: 'text-mono text-caption', dir: 'ltr' }, `${s.pct}%`)), el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${s.pct}%`, background: s.pillar.color } })))))),
      el('section', { className: 'cyber-card' }, el('div', { className: 'cyber-card__header' }, el('h3', { className: 'text-heading-md' }, isRtl ? 'حالة الحساب' : 'Account Status'), createComingSoonBadge(lang)), el('p', { className: 'text-caption' }, isRtl ? 'المزامنة السحابية قريبًا.' : 'Cloud sync coming soon.'))
    )
  );
}

export function createPageShellView({ lang, routeId, onNavigate }) {
  switch (routeId) {
    case 'paths':
      return renderPathsPage(lang, onNavigate);
    case 'course':
      return renderCoursePage(lang, onNavigate);
    case 'lesson':
      return renderLessonPage(lang, onNavigate);
    case 'network':
      return renderNetworkLabPage(lang, onNavigate);
    case 'achievements':
      return renderAchievementsPage(lang);
    case 'profile':
      return renderProfilePage(lang);
    default:
      return renderPathsPage(lang, onNavigate);
  }
}
