import { MOCK_ANALYST, JOURNEY_UNITS, loadJourneyState, markWelcomeSeen } from '../core/mockBlueprint.js';
import { el } from '../core/dom.js';
import { createIcon } from '../core/icons.js';
import { createStartAvatar3D } from '../components/CyberMap3DArt.js';
import { createBrandLogoSvg } from '../components/BrandLogo.js';
import { setArsenalInitialTab } from './ArsenalView.js';

export function createDashboardView({ lang, onNavigate }) {
  const isAr = lang === 'ar';
  const arrowIcon = isAr ? 'arrow-left' : 'arrow-right';
  const jState = loadJourneyState();
  const currentUnit = JOURNEY_UNITS.find((u) => u.num === jState.activeUnitNum) || JOURNEY_UNITS[0];

  const welcomeSteps = [
    { num: '01', color: '#10e88a', ar: { title: 'تعلّم بالتدريج', desc: '15 وحدة متصلة من البداية للنهاية' }, en: { title: 'Learn Step-by-Step', desc: '15 connected units from basics to SOC' } },
    { num: '02', color: '#00f0ff', ar: { title: 'افهم الثغرات', desc: 'شروحات عملية وأدوات فحص' }, en: { title: 'Understand Threats', desc: 'Practical guides & scanners' } },
    { num: '03', color: '#ffb800', ar: { title: 'طبّق بنفسك', desc: 'طرفية آمنة وتحديات CTF' }, en: { title: 'Practice Safely', desc: 'Terminal sandbox & mini CTFs' } }
  ];

  let isLaunching = false;
  let welcomePanel = null;

  const launchTo = (routeId, tabId = null) => {
    if (isLaunching) return;
    isLaunching = true;
    markWelcomeSeen();
    if (tabId) setArsenalInitialTab(tabId);
    welcomePanel?.classList.add('hub-welcome-panel--launching');
    window.setTimeout(() => onNavigate(routeId), 240);
  };

  welcomePanel = el(
    'section',
    { className: 'hub-welcome-panel hub-welcome-panel--greeting portal-enter-view' },
    el('div', { className: 'hub-welcome-sheen', 'aria-hidden': 'true' }),
    el(
      'div',
      { className: 'hub-welcome-head' },
      el(
        'div',
        { className: 'hub-brand-pill' },
        createBrandLogoSvg('hub-brand-pill__logo'),
        el('bdi', { dir: 'ltr', className: 'text-mono' }, 'CYBER LAB · SANDBOX')
      ),
      el('div', { className: 'hub-avatar-stage' }, el('div', { className: 'hub-welcome-avatar' }, createStartAvatar3D())),
      el('h2', { className: 'hub-welcome-title' }, isAr ? `مرحبًا بك يا ${MOCK_ANALYST.name.ar} في CYBER LAB` : `Welcome to CYBER LAB, ${MOCK_ANALYST.name.en}`),
      el('p', { className: 'hub-welcome-subtitle' }, isAr ? 'بيئة تدريب آمنة تساعدك على فهم أساسيات الأمن السيبراني والتطبيق العملي خطوة بخطوة.' : 'A safe browser range designed to help you learn and practice cybersecurity step by step.')
    ),
    el(
      'div',
      { className: 'hub-steps-row' },
      welcomeSteps.map((step, idx) =>
        el(
          'div',
          { className: 'hub-step-item hub-stagger', style: { '--step-color': step.color, '--stagger-delay': `${110 + idx * 90}ms` } },
          el('span', { className: 'hub-step-num text-mono', dir: 'ltr' }, step.num),
          el('div', { className: 'hub-step-text' }, el('strong', {}, step[lang].title), el('span', { className: 'text-caption' }, step[lang].desc))
        )
      )
    ),
    el(
      'div',
      { className: 'hub-cta-bar' },
      el('button', { type: 'button', className: 'hub-cta-primary', onClick: () => launchTo('paths') }, el('span', {}, isAr ? 'ابدأ رحلتك الآن' : 'Start Your Journey'), createIcon(arrowIcon)),
      el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--md hub-cta-secondary', onClick: () => launchTo('arsenal', 'attacks') }, createIcon('flag'), el('span', {}, isAr ? 'تصفح الميدان التطبيقي' : 'Explore Practice & CTF')),
      el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--md hub-cta-secondary', onClick: () => launchTo('terminal') }, createIcon('terminal'), el('span', {}, isAr ? 'محاكي الطرفية' : 'Terminal Lab'))
    ),
    el(
      'div',
      { className: 'hub-welcome-footnote' },
      createIcon('shield-check'),
      el('span', { className: 'text-caption' }, isAr ? `نقطة البداية: الوحدة ${currentUnit.num} (${currentUnit.ar.title})` : `Starting point: Unit ${currentUnit.num} (${currentUnit.en.title})`)
    )
  );

  return el('div', { className: 'app-workspace hub-workspace' }, welcomePanel);
}