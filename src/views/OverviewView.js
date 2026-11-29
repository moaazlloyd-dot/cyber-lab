import { createLandingOfferSection } from '../components/LandingOfferSection.js';
import { getCopy } from '../core/i18n.js';
import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';

const CONSOLE_PREVIEWS = {
  ar: [
    {
      id: 'terminal', tab: 'الطرفية', accent: '#00f0ff', badge: 'SANDBOX SHELL · LIVE',
      code: `$ nmap -sV lab.internal\nPORT     STATE  SERVICE\n22/tcp   open   ssh OpenSSH 8.9\n443/tcp  open   https TLS 1.3\n8080/tcp open   http-proxy -> CYBER{PORT_8080}`,
      note: 'تدرّب على أوامر Linux وNmap في بيئة معزولة 100%.'
    },
    {
      id: 'glossary', tab: 'القاموس', accent: '#a855f7', badge: 'BILINGUAL · 16 TERMS',
      code: `TERM: CIA Triad (مثلث الأمان)\n[1] Confidentiality -> منع كشف البيانات\n[2] Integrity       -> منع التلاعب\n[3] Availability    -> ضمان عمل الخدمة`,
      note: 'ترجمة وشرح عملي لأهم المصطلحات الإنجليزية وسط الدروس.'
    },
    {
      id: 'careers', tab: 'المسارات', accent: '#10e88a', badge: 'CAREER · SOC ANALYST',
      code: `ROLE: SOC Analyst (محلل عمليات الأمن)\nSKILLS: SIEM Triage • Ports • Forensics\nUNITS: [01] -> [02] -> [03] -> [09] -> [12]`,
      note: 'اربط ما تتعلمه بالمسار الوظيفي المناسب في سوق العمل.'
    },
    {
      id: 'verify', tab: 'الشهادة', accent: '#ffb800', badge: 'CERT VERIFY · LOCAL',
      code: `HOLDER: متدرّب CYBER LAB\nTRACK:  15-Unit Defense Track\nCODE:   CL-2026-CYBR-9041 [VERIFIED]`,
      note: 'شهادة قابلة للطباعة مع رمز تحقق مخصص عند إنهاء المسار.'
    }
  ],
  en: [
    {
      id: 'terminal', tab: 'Terminal', accent: '#00f0ff', badge: 'SANDBOX SHELL · LIVE',
      code: `$ nmap -sV lab.internal\nPORT     STATE  SERVICE\n22/tcp   open   ssh OpenSSH 8.9\n443/tcp  open   https TLS 1.3\n8080/tcp open   http-proxy -> CYBER{PORT_8080}`,
      note: 'Practice Linux & Nmap commands in a 100% isolated browser shell.'
    },
    {
      id: 'glossary', tab: 'Glossary', accent: '#a855f7', badge: 'BILINGUAL · 16 TERMS',
      code: `TERM: CIA Triad\n[1] Confidentiality -> Prevent unauthorized access\n[2] Integrity       -> Prevent tampering\n[3] Availability    -> Ensure reliable uptime`,
      note: 'Bilingual cyber terms explained cleanly as you study.'
    },
    {
      id: 'careers', tab: 'Careers', accent: '#10e88a', badge: 'CAREER · SOC ANALYST',
      code: `ROLE: SOC Analyst\nSKILLS: SIEM Triage • Ports • Forensics\nUNITS: [01] -> [02] -> [03] -> [09] -> [12]`,
      note: 'Map your completed units directly to real cybersecurity roles.'
    },
    {
      id: 'verify', tab: 'Certificate', accent: '#ffb800', badge: 'CERT VERIFY · LOCAL',
      code: `HOLDER: CYBER LAB Trainee\nTRACK:  15-Unit Defense Track\nCODE:   CL-2026-CYBR-9041 [VERIFIED]`,
      note: 'Printable completion certificate with verification code.'
    }
  ]
};

const TOOLKIT_CARDS = {
  ar: {
    tag: '02 · ماذا ستستخدم داخل المنصة؟',
    title: 'معاينة سريعة لأدوات التدريب المتكاملة',
    sub: 'اضغط على أي أداة بالأسفل لمعاينة مخرجاتها في الشاشة، وبعدها انزل لبدء التدريب.',
    items: [
      { previewIdx: 0, icon: 'terminal', color: '#00f0ff', count: 3, countSuffix: ' مهام', title: 'محاكي الطرفية الآمن', desc: 'تدريب عملي على أوامر Linux وNmap وفحص السجلات.' },
      { previewIdx: 1, icon: 'book-open', color: '#a855f7', count: 16, countSuffix: ' مصطلحًا', title: 'القاموس السيبراني الثنائي', desc: 'أهم مصطلحات المجال مشروحة بالعربية ومقابلها الإنجليزي.' },
      { previewIdx: 2, icon: 'shield-check', color: '#10e88a', count: 3, countSuffix: ' مسارات', title: 'خرائط المسارات المهنية', desc: 'تعرّف على وظائف SOC ومختبر الاختراق وأمن السحابة.' },
      { previewIdx: 0, icon: 'target', color: '#ffb800', count: 12, countSuffix: ' سؤالًا', title: 'بنك أسئلة التحضير للشهادات', desc: 'اختبر جاهزيتك بمفاهيم Security+ مع شرح لكل إجابة.' },
      { previewIdx: 2, icon: 'trophy', color: '#3b82f6', count: 8, countSuffix: ' مستويات', title: 'سلسلة الأيام ولوحة المتصدرين', desc: 'حافظ على نشاطك اليومي، اجمع الأوسمة، وتابع ترتيبك.' },
      { previewIdx: 3, icon: 'award', color: '#ff4d6d', count: 100, countSuffix: '%', title: 'شهادة إتمام مع رمز تحقق', desc: 'اطبع شهادة المسار أو تحقّق من رمز الشهادة عبر المنصة.' }
    ]
  },
  en: {
    tag: '02 · INSIDE THE PLATFORM',
    title: 'Quick Preview of Integrated Training Tools',
    sub: 'Click any tool card to preview its output on the console, then start training below.',
    items: [
      { previewIdx: 0, icon: 'terminal', color: '#00f0ff', count: 3, countSuffix: ' Labs', title: 'Safe Terminal Sandbox', desc: 'Practice Linux commands, Nmap scans, and log checks.' },
      { previewIdx: 1, icon: 'book-open', color: '#a855f7', count: 16, countSuffix: ' Terms', title: 'Bilingual Cyber Glossary', desc: 'Essential security concepts explained in Arabic & English.' },
      { previewIdx: 2, icon: 'shield-check', color: '#10e88a', count: 3, countSuffix: ' Tracks', title: 'Cyber Career Roadmaps', desc: 'Explore SOC Analyst, Pentester, and Cloud Security tracks.' },
      { previewIdx: 0, icon: 'target', color: '#ffb800', count: 12, countSuffix: ' Qs', title: 'Certification Prep Bank', desc: 'Practice Security+ style questions with explanations.' },
      { previewIdx: 2, icon: 'trophy', color: '#3b82f6', count: 8, countSuffix: ' Levels', title: 'Streaks & Leaderboard', desc: 'Keep your daily learning streak alive and earn badges.' },
      { previewIdx: 3, icon: 'award', color: '#ff4d6d', count: 100, countSuffix: '%', title: 'Printable Certificate & Verify', desc: 'Print your completion certificate or verify codes.' }
    ]
  }
};

function setupScrollRevealAndCounters(container) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealEls = Array.from(container.querySelectorAll('[data-reveal]'));
  const counterEls = Array.from(container.querySelectorAll('[data-countup]'));

  const setFinalCounter = (node) => {
    const target = Number(node.dataset.countup || 0);
    node.textContent = `${node.dataset.prefix || ''}${target}${node.dataset.suffix || ''}`;
  };

  if (prefersReduced || typeof IntersectionObserver === 'undefined') {
    revealEls.forEach((node) => node.classList.add('is-revealed'));
    counterEls.forEach(setFinalCounter);
    return;
  }

  const activeFrames = new WeakMap();
  const runCountUp = (node) => {
    const prevId = activeFrames.get(node);
    if (prevId) window.cancelAnimationFrame(prevId);
    const target = Number(node.dataset.countup || 0);
    const prefix = node.dataset.prefix || '';
    const suffix = node.dataset.suffix || '';
    const duration = Number(node.dataset.duration || 950);
    const start = performance.now();

    node.classList.remove('is-counting');
    void node.offsetWidth;
    node.classList.add('is-counting');

    const step = (now) => {
      if (!node.isConnected) return;
      const t = Math.min(1, (now - start) / duration);
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      node.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
      if (t < 1) activeFrames.set(node, window.requestAnimationFrame(step));
      else node.textContent = `${prefix}${target}${suffix}`;
    };

    node.textContent = `${prefix}0${suffix}`;
    activeFrames.set(node, window.requestAnimationFrame(step));
  };

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.04, rootMargin: '0px 0px 30px 0px' }
  );
  revealEls.forEach((node) => revealObserver.observe(node));

  const seenState = new WeakMap();
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const wasVisible = seenState.get(entry.target) || false;
        if (entry.isIntersecting && !wasVisible) {
          seenState.set(entry.target, true);
          runCountUp(entry.target);
        } else if (!entry.isIntersecting && wasVisible) {
          seenState.set(entry.target, false);
          entry.target.textContent = `${entry.target.dataset.prefix || ''}0${entry.target.dataset.suffix || ''}`;
        }
      });
    },
    { threshold: 0.1 }
  );
  counterEls.forEach((node) => counterObserver.observe(node));

  const onCleanup = () => {
    if (!container.isConnected) {
      revealObserver.disconnect();
      counterObserver.disconnect();
      window.removeEventListener('hashchange', onCleanup);
    }
  };
  window.addEventListener('hashchange', onCleanup);
}

export function createOverviewView({ lang, onToggleLang, onNavigate }) {
  const t = getCopy(lang);
  const isAr = lang === 'ar';
  const backArrow = isAr ? 'arrow-right' : 'arrow-left';
  const ecoCopy = TOOLKIT_CARDS[lang] || TOOLKIT_CARDS.ar;
  const previews = CONSOLE_PREVIEWS[lang] || CONSOLE_PREVIEWS.ar;

  let activePreviewIdx = 0;

  const header = el(
    'header',
    { className: 'cyber-bridge-header' },
    el('div', { className: 'cyber-bridge-rail', 'aria-hidden': 'true' }),
    el(
      'nav',
      { className: 'cyber-bridge-nav', 'aria-label': 'Overview Navigation' },
      el(
        'div',
        { className: 'cyber-bridge-wing' },
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-lang-pill',
            onClick: () => onNavigate('landing')
          },
          createIcon(backArrow),
          el('span', {}, isAr ? 'الكوكب' : 'Globe')
        ),
        el(
          'div',
          { className: 'cyber-bridge-brand-text' },
          el('span', { className: 'landing-brand__headline' }, t.landing.navHeadline),
          el('span', { className: 'landing-brand__title text-gradient text-mono', dir: 'ltr' }, t.brand)
        )
      ),
      el(
        'div',
        { className: 'cyber-bridge-wing' },
        el(
          'button',
          { type: 'button', className: 'cyber-lang-pill text-mono', onClick: onToggleLang },
          createIcon('languages'),
          el('span', {}, t.switchLang)
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-launch-blade',
            onClick: () => onNavigate('dashboard')
          },
          createIcon('zap'),
          el('span', {}, t.landing.ctaStart)
        )
      )
    )
  );

  const consoleHost = el('div', { className: 'landing-console reveal-on-scroll', 'data-reveal': '1' });

  const renderConsole = () => {
    clearElement(consoleHost);
    const active = previews[activePreviewIdx] || previews[0];
    consoleHost.style.setProperty('--console-accent', active.accent);

    consoleHost.append(
      el(
        'div',
        { className: 'landing-console__bar' },
        el(
          'div',
          { className: 'landing-console__dots', 'aria-hidden': 'true' },
          el('span', { className: 'landing-console__dot', style: { background: '#ff4d6d' } }),
          el('span', { className: 'landing-console__dot', style: { background: '#ffb800' } }),
          el('span', { className: 'landing-console__dot', style: { background: '#10e88a' } }),
          el('bdi', { dir: 'ltr', className: 'landing-console__badge text-mono' }, active.badge)
        ),
        el(
          'div',
          { className: 'landing-console__tabs', role: 'tablist' },
          previews.map((p, idx) =>
            el(
              'button',
              {
                type: 'button',
                role: 'tab',
                'aria-selected': idx === activePreviewIdx ? 'true' : 'false',
                className: idx === activePreviewIdx ? 'landing-console__tab landing-console__tab--active' : 'landing-console__tab',
                onClick: () => { activePreviewIdx = idx; renderConsole(); }
              },
              p.tab
            )
          )
        )
      ),
      el(
        'div',
        { className: 'landing-console__body' },
        el('pre', { className: 'landing-console__pre text-mono', dir: 'ltr' }, active.code),
        el(
          'div',
          { className: 'landing-console__foot' },
          el('p', { className: 'text-caption' }, active.note),
          el('span', { className: 'cyber-badge cyber-badge--cyan' }, isAr ? 'معاينة قبل البدء' : 'Pre-Training Preview')
        )
      )
    );
    refreshIcons();
  };

  renderConsole();

  const sections = el(
    'section',
    { id: 'landing-offer', className: 'landing-sections-wrap', style: { marginTop: '1.75rem' } },
    createLandingOfferSection({ lang }),
    el(
      'div',
      { className: 'landing-section-block' },
      el(
        'div',
        { className: 'landing-section-head reveal-on-scroll', 'data-reveal': '1' },
        el('span', { className: 'landing-section-kicker text-mono', dir: 'ltr', style: { color: '#a855f7' } }, ecoCopy.tag),
        el('h2', { className: 'landing-section-title' }, ecoCopy.title),
        el('p', { className: 'text-body' }, ecoCopy.sub)
      ),
      el(
        'div',
        { className: 'landing-showcase' },
        consoleHost,
        el(
          'div',
          { className: 'landing-rail-list' },
          ecoCopy.items.map((item, idx) =>
            el(
              'button',
              {
                type: 'button',
                className: 'landing-rail-item reveal-on-scroll',
                'data-reveal': '1',
                style: { '--eco-accent': item.color, '--reveal-delay': `${idx * 65}ms` },
                onClick: () => {
                  activePreviewIdx = item.previewIdx;
                  renderConsole();
                }
              },
              el('div', { className: 'landing-rail-item__icon' }, createIcon(item.icon)),
              el(
                'div',
                { className: 'landing-rail-item__text' },
                el('strong', {}, item.title),
                el('span', { className: 'text-caption' }, item.desc)
              ),
              el(
                'span',
                {
                  className: 'landing-rail-item__stat text-mono',
                  dir: 'ltr',
                  'data-countup': String(item.count),
                  'data-suffix': item.countSuffix,
                  'data-duration': String(900 + idx * 90)
                },
                '0'
              )
            )
          )
        )
      )
    ),
    el(
      'div',
      { className: 'landing-bottom-cta reveal-on-scroll', 'data-reveal': '1' },
      el(
        'div',
        { className: 'landing-bottom-cta__text' },
        el('h3', {}, t.landing.bottomCtaTitle),
        el('p', { className: 'text-caption' }, t.landing.bottomCtaSub)
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'cyber-chamfer-btn cyber-chamfer-btn--primary',
          onClick: () => onNavigate('dashboard')
        },
        createIcon('zap'),
        el('span', {}, t.landing.bottomCtaBtn)
      )
    ),
    el(
      'footer',
      { className: 'landing-page-footer' },
      el(
        'div',
        { className: 'landing-page-footer__brand' },
        el('span', { className: 'text-mono text-gradient', dir: 'ltr', style: { fontWeight: 800 } }, t.brand),
        el(
          'span',
          { className: 'text-caption' },
          isAr ? 'بيئة تدريب سيبراني آمنة 100% للطلاب والأفراد' : '100% Safe Browser Cybersecurity Sandbox'
        )
      ),
      el(
        'button',
        { type: 'button', className: 'landing-footer-link', onClick: () => onNavigate('landing') },
        isAr ? 'العودة لصفحة الكوكب' : 'Back to Globe'
      )
    )
  );

  const pageEl = el('div', { className: 'landing-page portal-enter-view' }, header, sections);
  window.requestAnimationFrame(() => { if (pageEl.isConnected) setupScrollRevealAndCounters(pageEl); });
  return pageEl;
}