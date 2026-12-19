import { createLandingOfferSection } from '../components/LandingOfferSection.js';
import { createAuthModal } from '../components/AuthModal.js';
import { getCopy } from '../core/i18n.js';
import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getSession } from '../core/dataStore.js';
import { createCyberHexCore } from '../components/CyberHexCore.js';
import { createIntroStoryOverlay } from '../components/IntroStoryOverlay.js';
import { createBrandLogoSvg } from '../components/BrandLogo.js';

const HERO_COUNTERS = {
  ar: [
    { value: 15, suffix: '', label: 'وحدة تدريبية', color: '#10e88a' },
    { value: 100, suffix: '%', label: 'بيئة آمنة بالمتصفح', color: '#00f0ff' },
    { value: 75, suffix: '+', label: 'سؤال وتحدي تفاعلي', color: '#ffb800' }
  ],
  en: [
    { value: 15, suffix: '', label: 'Guided Units', color: '#10e88a' },
    { value: 100, suffix: '%', label: 'Browser Sandbox', color: '#00f0ff' },
    { value: 75, suffix: '+', label: 'Quizzes & Labs', color: '#ffb800' }
  ]
};

const WORKFLOW_STEPS = {
  ar: {
    tag: '01 · منهجية التعلم العالمية',
    title: 'كيف تتعلّم وتتقن الدفاع السيبراني في 3 خطوات؟',
    sub: 'منهج عملي مشابه لمنصات التدريب العالمية، مبسّط خطوة بخطوة للطلاب والمبتدئين.',
    steps: [
      {
        num: '01',
        icon: 'book-open',
        color: '#10e88a',
        title: 'تعلّم الأساسيات بوضوح',
        desc: '15 وحدة متسلسلة تبدأ من الصفر بشرح بصري ومصطلحات مترجمة تساعدك على فهم الصورة الكاملة.'
      },
      {
        num: '02',
        icon: 'terminal',
        color: '#00f0ff',
        title: 'طبّق داخل بيئة معزولة',
        desc: 'جرّب أوامر Linux وNmap، افحص الروابط المشبوهة، وحل تحديات CTF مباشرة من متصفحك بأمان تام.'
      },
      {
        num: '03',
        icon: 'award',
        color: '#a855f7',
        title: 'اختبر جاهزيتك وتخرّج',
        desc: 'اجتز الاختبارات المرحلية، اجمع النقاط والأوسمة في لوحة المتصدرين، واحصل على شهادة إتمام برمز تحقق.'
      }
    ]
  },
  en: {
    tag: '01 · TRAINING METHODOLOGY',
    title: 'How You Master Defensive Security in 3 Steps',
    sub: 'A hands-on progression modeled after top global cyber ranges, built cleanly for beginners.',
    steps: [
      {
        num: '01',
        icon: 'book-open',
        color: '#10e88a',
        title: 'Learn Core Concepts Clearly',
        desc: '15 structured units starting from scratch with visual diagrams and bilingual terminology.'
      },
      {
        num: '02',
        icon: 'terminal',
        color: '#00f0ff',
        title: 'Practice in a Safe Sandbox',
        desc: 'Run Linux & Nmap labs, inspect phishing links, and solve CTF puzzles safely inside your browser.'
      },
      {
        num: '03',
        icon: 'award',
        color: '#a855f7',
        title: 'Validate & Earn Certification',
        desc: 'Pass stage exams, climb the leaderboard with daily streaks, and earn a verifiable certificate.'
      }
    ]
  }
};

const CONSOLE_PREVIEWS = {
  ar: [
    {
      id: 'terminal', tab: 'الطرفية', accent: '#00f0ff', badge: 'SANDBOX SHELL · 4 MISSIONS',
      code: `$ nmap -sV lab.internal\nPORT     STATE  SERVICE\n22/tcp   open   ssh OpenSSH 8.9\n443/tcp  open   https TLS 1.3\n8080/tcp open   http-proxy -> CYBER{PORT_8080}`,
      note: 'تدرّب على أوامر Linux وNmap وفحص الملفات في بيئة معزولة 100%.'
    },
    {
      id: 'tools', tab: 'الأدوات', accent: '#10e88a', badge: '6 TOOLS · 100% CLIENT-SIDE',
      code: `$ url-scan https://paypa1-secure.example/auth\n[RISK 90/100] Spoofed PayPal + Subdomain Trick\n[READY] Password SHA-256 · JWT · HTTP Headers · Audit`,
      note: '6 أدوات فحص مستقلة تعمل داخل متصفحك فورًا دون تشتيت.'
    },
    {
      id: 'glossary', tab: 'القاموس', accent: '#a855f7', badge: 'BILINGUAL · 16 TERMS',
      code: `TERM: CIA Triad (مثلث الأمان)\n[1] Confidentiality -> منع كشف البيانات\n[2] Integrity       -> منع التلاعب\n[3] Availability    -> ضمان عمل الخدمة`,
      note: 'ترجمة وشرح عملي لأهم المصطلحات الإنجليزية وسط الدروس.'
    },
    {
      id: 'careers', tab: 'المسارات', accent: '#3b82f6', badge: 'CAREER · SOC ANALYST',
      code: `ROLE: SOC Analyst (محلل عمليات الأمن)\nSKILLS: SIEM Triage • Ports • Forensics\nUNITS: [01] -> [02] -> [03] -> [09] -> [12]`,
      note: 'اربط ما تتعلمه بالمسار الوظيفي المناسب في سوق العمل.'
    },
    {
      id: 'verify', tab: 'الشهادة', accent: '#ffb800', badge: 'CERT VERIFY · PNG & PDF',
      code: `HOLDER: متدرّب CYBER LAB\nTRACK:  15-Unit Defense Track\nCODE:   CL-2026-CYBR-9041 [VERIFIED]`,
      note: 'شهادة قابلة للتحميل كصورة PNG أو الطباعة مع رمز تحقق وQR.'
    },
    {
      id: 'quiz', tab: 'الأسئلة', accent: '#ffb800', badge: 'PREP BANK · SECURITY+',
      code: `Q: ما أفضل دفاع ضد هجمات Brute Force؟\n[A] إلغاء HTTPS   [B] Rate Limit + MFA ✓\nEXPLAIN: تقييد المحاولات يوقف التخمين الآلي.`,
      note: 'اختبر جاهزيتك بمفاهيم Security+ مع شرح فوري لكل إجابة.'
    }
  ],
  en: [
    {
      id: 'terminal', tab: 'Terminal', accent: '#00f0ff', badge: 'SANDBOX SHELL · 4 MISSIONS',
      code: `$ nmap -sV lab.internal\nPORT     STATE  SERVICE\n22/tcp   open   ssh OpenSSH 8.9\n443/tcp  open   https TLS 1.3\n8080/tcp open   http-proxy -> CYBER{PORT_8080}`,
      note: 'Practice Linux, Nmap, and binary triage in a 100% isolated shell.'
    },
    {
      id: 'tools', tab: 'Tools', accent: '#10e88a', badge: '6 TOOLS · 100% CLIENT-SIDE',
      code: `$ url-scan https://paypa1-secure.example/auth\n[RISK 90/100] Spoofed PayPal + Subdomain Trick\n[READY] Password SHA-256 · JWT · HTTP Headers · Audit`,
      note: '6 standalone security tools running locally in your browser.'
    },
    {
      id: 'glossary', tab: 'Glossary', accent: '#a855f7', badge: 'BILINGUAL · 16 TERMS',
      code: `TERM: CIA Triad\n[1] Confidentiality -> Prevent unauthorized access\n[2] Integrity       -> Prevent tampering\n[3] Availability    -> Ensure reliable uptime`,
      note: 'Bilingual cyber terms explained cleanly as you study.'
    },
    {
      id: 'careers', tab: 'Careers', accent: '#3b82f6', badge: 'CAREER · SOC ANALYST',
      code: `ROLE: SOC Analyst\nSKILLS: SIEM Triage • Ports • Forensics\nUNITS: [01] -> [02] -> [03] -> [09] -> [12]`,
      note: 'Map your completed units directly to real cybersecurity roles.'
    },
    {
      id: 'verify', tab: 'Certificate', accent: '#ffb800', badge: 'CERT VERIFY · PNG & PDF',
      code: `HOLDER: CYBER LAB Trainee\nTRACK:  15-Unit Defense Track\nCODE:   CL-2026-CYBR-9041 [VERIFIED]`,
      note: 'Downloadable PNG or printable certificate with QR verification.'
    },
    {
      id: 'quiz', tab: 'Prep Bank', accent: '#ffb800', badge: 'PREP BANK · SECURITY+',
      code: `Q: Best defense against Brute Force login attacks?\n[A] Disable HTTPS   [B] Rate Limit + MFA ✓\nEXPLAIN: Rate limiting throttles automated guessing.`,
      note: 'Practice Security+ style questions with instant explanations.'
    }
  ]
};

const LANDING_ECOSYSTEM = {
  ar: {
    tag: '03 · معاينة أدوات المختبر',
    title: 'بيئة تدريب متكاملة داخل متصفحك',
    sub: 'اضغط على أي بطاقة بالأسفل لمعاينة مخرجات الأداة على الكونسول، وعند الجاهزية اضغط "ابدأ التدريب الآن".',
    items: [
      { previewIdx: 0, icon: 'terminal', color: '#00f0ff', count: 4, countSuffix: ' مهام', title: 'محاكي الطرفية الآمن', desc: 'تدريب موجّه على Linux وNmap والسجلات وفحص الملفات.' },
      { previewIdx: 1, icon: 'shield-check', color: '#10e88a', count: 6, countSuffix: ' أدوات', title: 'أدوات الفحص المستقلة', desc: 'فاحص الروابط، تحليل التصيد، كلمات المرور، JWT، وHTTP.' },
      { previewIdx: 2, icon: 'book-open', color: '#a855f7', count: 16, countSuffix: ' مصطلحًا', title: 'القاموس السيبراني الثنائي', desc: 'أهم مصطلحات المجال مشروحة بالعربية ومقابلها الإنجليزي.' },
      { previewIdx: 3, icon: 'layers', color: '#3b82f6', count: 3, countSuffix: ' مسارات', title: 'خرائط المسارات المهنية', desc: 'تعرّف على وظائف SOC ومختبر الاختراق وأمن السحابة.' },
      { previewIdx: 5, icon: 'target', color: '#ffb800', count: 12, countSuffix: ' سؤالًا', title: 'بنك أسئلة التحضير للشهادات', desc: 'اختبر جاهزيتك بمفاهيم Security+ مع شرح لكل إجابة.' },
      { previewIdx: 4, icon: 'award', color: '#ff4d6d', count: 100, countSuffix: '%', title: 'شهادة PNG/PDF مع رمز تحقق', desc: 'احفظ شهادتك كصورة أو اطبعها وتحقّق منها عبر رمز QR.' }
    ]
  },
  en: {
    tag: '03 · PLATFORM TOOLKIT',
    title: 'An All-in-One Cyber Sandbox in Your Browser',
    sub: 'Click any tool below to preview it inside the console, then launch training when ready.',
    items: [
      { previewIdx: 0, icon: 'terminal', color: '#00f0ff', count: 4, countSuffix: ' Labs', title: 'Safe Terminal Sandbox', desc: 'Guided Linux, Nmap, log hunting & binary triage.' },
      { previewIdx: 1, icon: 'shield-check', color: '#10e88a', count: 6, countSuffix: ' Tools', title: 'Standalone Security Tools', desc: 'URL scanner, phishing, passwords, JWT, headers & audit.' },
      { previewIdx: 2, icon: 'book-open', color: '#a855f7', count: 16, countSuffix: ' Terms', title: 'Bilingual Cyber Glossary', desc: 'Essential security concepts explained in Arabic & English.' },
      { previewIdx: 3, icon: 'layers', color: '#3b82f6', count: 3, countSuffix: ' Tracks', title: 'Cyber Career Roadmaps', desc: 'Explore SOC Analyst, Pentester, and Cloud Security tracks.' },
      { previewIdx: 5, icon: 'target', color: '#ffb800', count: 12, countSuffix: ' Qs', title: 'Certification Prep Bank', desc: 'Practice Security+ style questions with explanations.' },
      { previewIdx: 4, icon: 'award', color: '#ff4d6d', count: 100, countSuffix: '%', title: 'PNG/PDF Certificate & Verify', desc: 'Download as PNG, print, or verify via QR code.' }
    ]
  }
};

const LANDING_FAQ = {
  ar: {
    tag: '04 · أسئلة شائعة',
    title: 'كل ما يهمك قبل أن تبدأ',
    items: [
      {
        q: 'هل أحتاج لخبرة برمجية مسبقة أو جهاز بمواصفات عالية؟',
        a: 'لا إطلاقًا. المسار مصمم للمبتدئين من الصفر، وكل المختبرات والطرفية تعمل داخل متصفحك مباشرة دون تثبيت أي برامج ثقيلة.'
      },
      {
        q: 'هل محاكي الطرفية وفحص الروابط آمن على جهازي؟',
        a: 'نعم 100%. كل الأوامر والسيناريوهات تعمل في بيئة محاكاة معزولة (Sandbox) داخل المتصفح ولا تتصل بأي أهداف حقيقية خارجية.'
      },
      {
        q: 'كيف يتم حفظ تقدّمي واسمي على الشهادة؟',
        a: 'يُحفظ تقدّمك تلقائيًا على جهازك حتى كضيف، ويمكنك تسجيل الدخول باسمك وبريدك في أي وقت ليظهر اسمك على الشهادة ولوحة المتصدرين.'
      },
      {
        q: 'هل أستطيع الانتقال بين الدروس والتحديات بحرية؟',
        a: 'تتدرّج الوحدات الـ 15 خطوة بخطوة لضمان الفهم المتين، وبمجرد دخولك عبر زر "ابدأ التدريب" يمكنك تجربة أدوات الفحص والميدان التطبيقي والطرفية والقاموس بحرية.'
      }
    ]
  },
  en: {
    tag: '04 · FAQ',
    title: 'Everything You Need to Know Before Starting',
    items: [
      {
        q: 'Do I need prior coding experience or powerful hardware?',
        a: 'Not at all. The track starts from zero and all simulations run cleanly in your browser with no heavy installs.'
      },
      {
        q: 'Is the Terminal Sandbox safe to use on my device?',
        a: '100% safe. Every command and target is isolated inside a browser-only simulation and never executes on your real OS.'
      },
      {
        q: 'How is my progress and certificate name saved?',
        a: 'Progress saves locally right away as a guest, and you can sign in anytime to display your name on certificates and the leaderboard.'
      },
      {
        q: 'How does the learning path progress?',
        a: 'Units unlock step-by-step after passing each short unit quiz, while Security Tools, Practice Lab, Terminal, and Glossary remain open inside.'
      }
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
    const duration = Number(node.dataset.duration || 1050);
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

export function createLandingView({ lang, onToggleLang, onEnterRoute }) {
  const t = getCopy(lang);
  const isAr = lang === 'ar';
  const arrowIcon = isAr ? 'arrow-left' : 'arrow-right';
  const heroCounters = HERO_COUNTERS[lang] || HERO_COUNTERS.ar;
  const workflowCopy = WORKFLOW_STEPS[lang] || WORKFLOW_STEPS.ar;
  const ecoCopy = LANDING_ECOSYSTEM[lang] || LANDING_ECOSYSTEM.ar;
  const previews = CONSOLE_PREVIEWS[lang] || CONSOLE_PREVIEWS.ar;
  const faqCopy = LANDING_FAQ[lang] || LANDING_FAQ.ar;
  const session = getSession();

  let activePreviewIdx = 0;
  let activeRailIdx = 0;
  let openFaqIdx = 0;
  let activeAuthModal = null;
  let miniUrlUnsafe = true;
  let miniSqliPatched = false;

  const scrollToId = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleStartTraining = () => {
    onEnterRoute('paths');
  };

  const openIntroStory = () => {
    try {
      const overlay = createIntroStoryOverlay({
        lang,
        onFinish: (targetRoute = 'paths') => onEnterRoute(targetRoute || 'paths')
      });
      document.body.append(overlay);
      refreshIcons();
    } catch (err) {
      console.error('Intro failed:', err);
      onEnterRoute('paths');
    }
  };

  const hudTitleEl = el('strong', { className: 'hud-bar__title' }, t.landing.hudMainTitle);
  const hudDescEl = el('span', { className: 'hud-bar__desc' }, t.landing.heroHint);

  const handleHoverModule = (routeId) => {
    if (!routeId) {
      hudTitleEl.textContent = t.landing.hudMainTitle;
      hudDescEl.textContent = t.landing.heroHint;
      return;
    }
    const info = t.routes[routeId];
    if (info) {
      hudTitleEl.textContent = info.title;
      hudDescEl.textContent = info.desc;
    }
  };

  const cleanupAuthModal = () => {
    if (activeAuthModal) {
      activeAuthModal.remove();
      activeAuthModal = null;
    }
    document.body.classList.remove('modal-open-lock');
    window.removeEventListener('hashchange', cleanupAuthModal);
  };

  const openAuthModal = () => {
    cleanupAuthModal();
    window.addEventListener('hashchange', cleanupAuthModal);
    activeAuthModal = createAuthModal({
      lang,
      initialMode: 'login',
      onClose: cleanupAuthModal,
      onSuccess: () => {
        cleanupAuthModal();
        onEnterRoute('paths');
      }
    });
    document.body.append(activeAuthModal);
    refreshIcons();
  };

  const header = el(
    'header',
    { className: 'cyber-bridge-header' },
    el('div', { className: 'cyber-bridge-rail', 'aria-hidden': 'true' }),
    el(
      'nav',
      { className: 'cyber-bridge-nav', 'aria-label': 'Landing Navigation' },
      el(
        'div',
        { className: 'cyber-bridge-wing' },
        el('div', { className: 'cyber-bar__logo-wrap' }, createBrandLogoSvg('cyber-bar__logo-svg')),
        el(
          'div',
          { className: 'cyber-bridge-brand-text' },
          el('span', { className: 'landing-brand__headline' }, t.landing.navHeadline),
          el('span', { className: 'landing-brand__title text-gradient text-mono', dir: 'ltr' }, t.brand)
        )
      ),
      el(
        'div',
        { className: 'cyber-bridge-tabs' },
        el('button', { type: 'button', className: 'cyber-bridge-tab', onClick: () => scrollToId('how-it-works') }, createIcon('layers'), el('span', {}, isAr ? 'كيف تتعلّم؟' : 'How It Works')),
        el('button', { type: 'button', className: 'cyber-bridge-tab', onClick: () => scrollToId('landing-offer') }, createIcon('sparkles'), el('span', {}, isAr ? 'المزايا' : 'Curriculum')),
        el('button', { type: 'button', className: 'cyber-bridge-tab', onClick: () => scrollToId('platform-showcase') }, createIcon('terminal'), el('span', {}, isAr ? 'الأدوات' : 'Tools')),
        el('button', { type: 'button', className: 'cyber-bridge-tab', onClick: () => scrollToId('landing-faq') }, createIcon('info'), el('span', {}, isAr ? 'الأسئلة' : 'FAQ'))
      ),
      el(
        'div',
        { className: 'cyber-bridge-wing' },
        el('button', { type: 'button', className: 'cyber-lang-pill text-mono', onClick: onToggleLang }, createIcon('languages'), el('span', {}, t.switchLang)),
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-launch-blade',
            onClick: session.isGuest ? openAuthModal : () => onEnterRoute('paths')
          },
          createIcon(session.isGuest ? 'log-in' : 'user'),
          el('span', {}, session.isGuest ? t.landing.navLaunch : session.displayName)
        )
      )
    )
  );

  const introCol = el(
    'div',
    { className: 'hero-intro-col' },
    el('div', { className: 'hero-intro-badge' }, el('span', { className: 'landing-status-dot', 'aria-hidden': 'true' }), el('span', {}, t.landing.heroBadge)),
    el('div', { className: 'hero-intro-heading-wrap' }, el('span', { className: 'hero-motto-gradient' }, t.landing.heroMotto), el('h1', { className: 'hero-main-title' }, t.landing.heroTitle)),
    el('p', { className: 'hero-main-desc' }, t.landing.heroDesc),
    el(
      'div',
      { className: 'hero-cta-group' },
      el(
        'button',
        {
          type: 'button',
          className: 'cyber-chamfer-btn cyber-chamfer-btn--primary',
          onClick: handleStartTraining
        },
        createIcon('zap'),
        el('span', {}, t.landing.ctaStart),
        createIcon(arrowIcon)
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'cyber-chamfer-btn cyber-chamfer-btn--outline',
          onClick: openIntroStory
        },
        createIcon('play'),
        el('span', {}, isAr ? 'شاهد القصة التعريفية' : 'Watch Quick Story')
      )
    ),
    el(
      'div',
      { className: 'hero-metrics-strip', 'aria-label': isAr ? 'أرقام المنصة' : 'Platform Metrics' },
      heroCounters.map((m, idx) =>
        el(
          'div',
          { className: 'hero-metric-pill', style: { '--metric-accent': m.color } },
          el('strong', { className: 'hero-metric-pill__num text-mono', dir: 'ltr', 'data-countup': String(m.value), 'data-suffix': m.suffix, 'data-duration': String(900 + idx * 180) }, '0'),
          el('span', { className: 'hero-metric-pill__label' }, m.label)
        )
      )
    )
  );

  const globeCore = createCyberHexCore({
    lang,
    onSelectModule: onEnterRoute,
    onHoverModule: handleHoverModule
  });
  const mainStage = el('main', { className: 'command-room-main' }, el('div', { className: 'command-room-split' }, introCol, globeCore));

  const footerHud = el(
    'footer',
    { className: 'landing-hud-footer' },
    el(
      'div',
      { className: 'landing-hud-panel' },
      el(
        'div',
        { className: 'landing-hud-panel__top' },
        el('div', { className: 'landing-hud-status' }, el('span', { className: 'landing-status-dot', 'aria-hidden': 'true' }), el('span', { style: { color: 'var(--color-success-500)', fontWeight: 700, fontSize: '0.84rem' } }, `${t.landing.hudStatusLabel} ${t.landing.hudStatusValue}`)),
        hudTitleEl,
        hudDescEl
      ),
      el(
        'div',
        { className: 'landing-hud-counters' },
        el('button', { type: 'button', className: 'hud-counter-chip hud-counter-chip--btn', onClick: () => scrollToId('landing-offer') }, createIcon('sparkles'), el('span', { className: 'text-caption', style: { color: 'inherit' } }, t.landing.hudChipAudience)),
        el('span', { className: 'hud-counter-chip' }, createIcon('layers'), el('span', { className: 'text-caption', style: { color: 'inherit' } }, t.landing.hudChipUnits)),
        el('span', { className: 'hud-counter-chip' }, createIcon('shield-check'), el('span', { className: 'text-caption', style: { color: 'inherit' } }, t.landing.hudSafeLabel))
      )
    )
  );

  const heroFold = el('div', { className: 'landing-hero-fold' }, header, mainStage, footerHud);

  const consoleHost = el('div', { className: 'landing-console reveal-on-scroll', 'data-reveal': '1' });
  const railHost = el('div', { className: 'landing-rail-list' });
  const faqHost = el('div', { className: 'landing-faq-list' });

  const renderShowcase = () => {
    clearElement(consoleHost);
    clearElement(railHost);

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
                onClick: () => { activePreviewIdx = idx; renderShowcase(); }
              },
              p.tab
            )
          )
        )
      ),
      el(
        'div',
        { className: 'landing-console__body' },
        active.id === 'tools'
          ? el(
              'div',
              { className: 'landing-console-live' },
              el(
                'div',
                { className: 'cluster' },
                el(
                  'button',
                  {
                    type: 'button',
                    className: miniUrlUnsafe ? 'cyber-btn cyber-btn--danger cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                    onClick: () => { miniUrlUnsafe = true; renderShowcase(); }
                  },
                  isAr ? 'جرب رابط منتحل' : 'Test Spoofed URL'
                ),
                el(
                  'button',
                  {
                    type: 'button',
                    className: !miniUrlUnsafe ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                    onClick: () => { miniUrlUnsafe = false; renderShowcase(); }
                  },
                  isAr ? 'جرب رابط سليم' : 'Test Safe URL'
                )
              ),
              el(
                'pre',
                { className: 'landing-console__pre text-mono', dir: 'ltr' },
                miniUrlUnsafe
                  ? `$ url-scan https://n00rpay-secure.example/auth\n[RISK 90/100] Spoofed "00" replacing "oo"!\n[VERDICT] Phishing Lookalike Detected ✗`
                  : `$ url-scan https://noorpay.example/login\n[RISK 0/100] Valid HTTPS + Root: noorpay.example\n[VERDICT] Domain Clean ✓`
              )
            )
          : active.id === 'terminal'
            ? el(
                'div',
                { className: 'landing-console-live' },
                el(
                  'div',
                  { className: 'cluster' },
                  el(
                    'button',
                    {
                      type: 'button',
                      className: !miniSqliPatched ? 'cyber-btn cyber-btn--danger cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                      onClick: () => { miniSqliPatched = false; renderShowcase(); }
                    },
                    isAr ? 'تشغيل هجوم SQLi' : 'Run SQLi Attack'
                  ),
                  el(
                    'button',
                    {
                      type: 'button',
                      className: miniSqliPatched ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--secondary cyber-btn--sm',
                      onClick: () => { miniSqliPatched = true; renderShowcase(); }
                    },
                    isAr ? 'تفعيل الحماية (?)' : 'Enable Prepared (?)'
                  )
                ),
                el(
                  'pre',
                  { className: 'landing-console__pre text-mono', dir: 'ltr' },
                  miniSqliPatched
                    ? `db.prepare("SELECT * FROM users WHERE email = ?")\nInput: "' OR '1'='1" -> Treated as plain text\n[STATUS 403] SQL Injection Neutralized ✓`
                    : `SQL: "SELECT * FROM users WHERE email='" + input + "'"\nInput: "' OR '1'='1" -> Evaluates to TRUE!\n[ALERT 200] Auth Bypassed as ADMIN ✗`
                )
              )
            : el('pre', { className: 'landing-console__pre text-mono', dir: 'ltr' }, active.code),
        el(
          'div',
          { className: 'landing-console__foot' },
          el('p', { className: 'text-caption' }, active.note),
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--secondary cyber-btn--sm',
              onClick: () => onEnterRoute(active.id === 'verify' ? 'certificate' : active.id)
            },
            el('span', {}, isAr ? 'افتح الأداة كاملة' : 'Open Full Tool'),
            createIcon(arrowIcon)
          )
        )
      )
    );

    ecoCopy.items.forEach((item, idx) => {
      const isSelected = idx === activeRailIdx;
      railHost.append(
        el(
          'button',
          {
            type: 'button',
            className: isSelected ? 'landing-rail-item landing-rail-item--active is-revealed' : 'landing-rail-item is-revealed',
            style: { '--eco-accent': item.color },
            onClick: () => {
              activeRailIdx = idx;
              activePreviewIdx = item.previewIdx;
              renderShowcase();
            }
          },
          el('div', { className: 'landing-rail-item__icon' }, createIcon(item.icon)),
          el('div', { className: 'landing-rail-item__text' }, el('strong', {}, item.title), el('span', { className: 'text-caption' }, item.desc)),
          el('span', { className: 'landing-rail-item__stat text-mono', dir: 'ltr' }, `${item.count}${item.countSuffix}`)
        )
      );
    });

    refreshIcons();
  };

  const renderFaq = () => {
    clearElement(faqHost);
    faqCopy.items.forEach((item, idx) => {
      const isOpen = openFaqIdx === idx;
      faqHost.append(
        el(
          'article',
          { className: isOpen ? 'landing-faq-item landing-faq-item--open' : 'landing-faq-item' },
          el(
            'button',
            {
              type: 'button',
              className: 'landing-faq-trigger',
              'aria-expanded': isOpen ? 'true' : 'false',
              onClick: () => { openFaqIdx = isOpen ? -1 : idx; renderFaq(); }
            },
            el('span', { className: 'landing-faq-q' }, item.q),
            el('span', { className: 'landing-faq-chevron' }, createIcon('chevron-left'))
          ),
          isOpen
            ? el('div', { className: 'landing-faq-panel' }, el('p', { className: 'text-body' }, item.a))
            : null
        )
      );
    });
    refreshIcons();
  };

  renderShowcase();
  renderFaq();

  const landingSections = el(
    'section',
    { className: 'landing-sections-wrap' },
    el(
      'div',
      { id: 'how-it-works', className: 'landing-section-block' },
      el(
        'div',
        { className: 'landing-section-head reveal-on-scroll', 'data-reveal': '1' },
        el('span', { className: 'landing-section-kicker text-mono', dir: 'ltr', style: { color: '#10e88a' } }, workflowCopy.tag),
        el('h2', { className: 'landing-section-title' }, workflowCopy.title),
        el('p', { className: 'text-body' }, workflowCopy.sub)
      ),
      el(
        'div',
        { className: 'landing-steps-grid' },
        workflowCopy.steps.map((st, idx) =>
          el(
            'article',
            {
              className: 'landing-step-card reveal-on-scroll',
              'data-reveal': '1',
              style: { '--step-accent': st.color, '--reveal-delay': `${idx * 85}ms` }
            },
            el(
              'div',
              { className: 'landing-step-card__head' },
              el('span', { className: 'landing-step-card__num text-mono', dir: 'ltr' }, st.num),
              el('div', { className: 'landing-step-card__icon' }, createIcon(st.icon))
            ),
            el('h3', { className: 'landing-step-card__title' }, st.title),
            el('p', { className: 'text-body' }, st.desc)
          )
        )
      )
    ),
    el('div', { id: 'landing-offer' }, createLandingOfferSection({ lang })),
    el(
      'div',
      { id: 'platform-showcase', className: 'landing-section-block' },
      el(
        'div',
        { className: 'landing-section-head reveal-on-scroll', 'data-reveal': '1' },
        el('span', { className: 'landing-section-kicker text-mono', dir: 'ltr', style: { color: '#a855f7' } }, ecoCopy.tag),
        el('h2', { className: 'landing-section-title' }, ecoCopy.title),
        el('p', { className: 'text-body' }, ecoCopy.sub)
      ),
      el('div', { className: 'landing-showcase' }, consoleHost, railHost)
    ),
    el(
      'div',
      { id: 'landing-faq', className: 'landing-section-block' },
      el(
        'div',
        { className: 'landing-section-head reveal-on-scroll', 'data-reveal': '1' },
        el('span', { className: 'landing-section-kicker text-mono', dir: 'ltr', style: { color: '#00f0ff' } }, faqCopy.tag),
        el('h2', { className: 'landing-section-title' }, faqCopy.title)
      ),
      faqHost
    ),
    el(
      'div',
      { className: 'landing-bottom-cta reveal-on-scroll', 'data-reveal': '1' },
      el('div', { className: 'landing-bottom-cta__text' }, el('h3', {}, t.landing.bottomCtaTitle), el('p', { className: 'text-caption' }, t.landing.bottomCtaSub)),
      el(
        'div',
        { className: 'cluster' },
        session.isGuest
          ? el(
              'button',
              { type: 'button', className: 'cyber-chamfer-btn cyber-chamfer-btn--outline', onClick: openAuthModal },
              createIcon('log-in'),
              el('span', {}, t.landing.navLaunch)
            )
          : null,
        el(
          'button',
          { type: 'button', className: 'cyber-chamfer-btn cyber-chamfer-btn--primary', onClick: handleStartTraining },
          createIcon('zap'),
          el('span', {}, t.landing.bottomCtaBtn),
          createIcon(arrowIcon)
        )
      )
    ),
    el(
      'footer',
      { className: 'landing-page-footer' },
      el(
        'div',
        { className: 'landing-page-footer__brand' },
        el('span', { className: 'text-mono text-gradient', dir: 'ltr', style: { fontWeight: 800 } }, t.brand),
        el('span', { className: 'text-caption' }, isAr ? 'بيئة تدريب سيبراني آمنة 100% للطلاب والأفراد' : '100% Safe Browser Cybersecurity Sandbox')
      ),
      el(
        'div',
        { className: 'landing-page-footer__links' },
        el('button', { type: 'button', className: 'landing-footer-link', onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) }, isAr ? 'الأعلى ↑' : 'Top ↑'),
        el('button', { type: 'button', className: 'landing-footer-link', onClick: () => scrollToId('how-it-works') }, isAr ? 'كيف تتعلّم؟' : 'How It Works'),
        el('button', { type: 'button', className: 'landing-footer-link', onClick: () => scrollToId('landing-offer') }, isAr ? 'المزايا' : 'Curriculum'),
        el('button', { type: 'button', className: 'landing-footer-link', onClick: () => scrollToId('landing-faq') }, isAr ? 'الأسئلة الشائعة' : 'FAQ')
      )
    )
  );

  const pageEl = el('div', { className: 'landing-page' }, heroFold, landingSections);
  window.requestAnimationFrame(() => { if (pageEl.isConnected) setupScrollRevealAndCounters(pageEl); });
  return pageEl;
}