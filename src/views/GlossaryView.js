import { el, clearElement } from '../core/dom.js';
import { GLOSSARY_TERMS } from '../data/glossaryData.js';
import { getSession, recordLearningAction } from '../core/dataStore.js';
import { createIcon, refreshIcons } from '../core/icons.js';

const LEGACY_REVIEWED_KEY = 'cyber_lab_glossary_reviewed_v1';
const REVIEWED_PREFIX = 'cyber_lab_glossary_reviewed_v2_';
const REWARD_PREFIX = 'cyber_lab_glossary_xp_v1_';

const CAT_ACCENTS = {
  'أساسيات': '#10e88a',
  'هجمات': '#ff4d6d',
  'ويب': '#00f0ff',
  'شبكات': '#3b82f6',
  'تشفير': '#ffb800',
  'دفاع': '#34d399',
  'عمليات': '#a855f7'
};

const TERM_EXAMPLES = {
  cia: { ar: 'تفعيل 2FA + التشفير + النسخ الاحتياطي يغطي الثلاث ركائز معًا.', en: 'Enabling 2FA + encryption + regular backups covers all three pillars together.' },
  phishing: { ar: 'رابط مثل paypa1-alerts.example يستبدل حرف l برقم 1.', en: 'A link like paypa1-alerts.example swaps the letter "l" with the digit "1".' },
  sqli: { ar: "إدخال ' OR '1'='1 في خانة اسم المستخدم إذا لم يكن محميًا.", en: "Entering ' OR '1'='1 into an unprotected login field to bypass checks." },
  xss: { ar: 'كتابة <script> في تعليق وتنفيذه عند فتح الزوار للصفحة.', en: 'Submitting <script> in a comment that executes when other visitors view the page.' },
  firewall: { ar: 'قاعدة تمنع المنفذ 3306 عن الإنترنت وتسمح فقط بـ 443.', en: 'A rule blocking port 3306 from the public internet while allowing port 443.' },
  dns: { ar: 'تحويل google.com إلى عنوان IP يفهمه الراوتر والمتصفح.', en: 'Resolving google.com into an IP address understood by routers and browsers.' },
  port: { ar: 'المنفذ 22 لـ SSH، و80 لـ HTTP، و443 لـ HTTPS.', en: 'Port 22 serves SSH, port 80 serves HTTP, and port 443 serves HTTPS.' },
  tls: { ar: 'علامة القفل في المتصفح تؤكد أن الاتصال مشفر بينك وبين السيرفر.', en: 'The padlock indicator confirms traffic is encrypted between browser and server.' },
  hashing: { ar: 'بصمة SHA-256 تتغير كليًا لو عدّلت حرفًا واحدًا في الملف.', en: 'A SHA-256 digest changes completely if even a single character is modified.' },
  bruteforce: { ar: 'برنامج آلي يجرب 500 كلمة مرور شائعة في الدقيقة.', en: 'An automated bot testing 500 common passwords per minute against a login page.' },
  mfa: { ar: 'بعد كلمة السر، يطلب رمزًا مؤقتًا من تطبيق المصادقة على هاتفك.', en: 'After entering your password, a temporary code is required from an authenticator app.' },
  soc: { ar: 'فريق يتابع شاشات المراقبة 24/7 لالتقاط أي اختراق مبكرًا.', en: 'A 24/7 monitoring team watching security dashboards to catch intrusions early.' },
  siem: { ar: 'يجمع سجلات السيرفرات والجدار الناري في مكان واحد للربط والبحث.', en: 'Collects server and firewall logs in one central place for correlation and search.' },
  sandbox: { ar: 'تشغيل ملف مجهول داخل نظام وهمي معزول لا يتصل بشبكتك.', en: 'Opening an unknown binary inside an isolated VM disconnected from your real network.' },
  vpn: { ar: 'تشفير اتصالك بالكامل عند استخدام Wi-Fi في المطار أو المقهى.', en: 'Encrypting all device traffic while connected to airport or café public Wi-Fi.' },
  ioc: { ar: 'عنوان IP مشبوه أو بصمة ملف خبيث تُستخدم للبحث داخل السجلات.', en: 'A suspicious IP address or malware file hash used to search across system logs.' }
};

function getScopedKey(prefix) {
  const sess = getSession();
  return `${prefix}${sess?.id || 'guest'}`;
}

function loadReviewedSet() {
  try {
    const key = getScopedKey(REVIEWED_PREFIX);
    const raw = window.localStorage.getItem(key) || window.localStorage.getItem(LEGACY_REVIEWED_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function saveReviewedSet(setObj) {
  try {
    window.localStorage.setItem(getScopedKey(REVIEWED_PREFIX), JSON.stringify(Array.from(setObj)));
  } catch {}
}

function checkGlossaryMilestones(reviewedCount) {
  try {
    const rKey = getScopedKey(REWARD_PREFIX);
    const raw = window.localStorage.getItem(rKey);
    const state = raw ? JSON.parse(raw) : { half: false, full: false };
    if (reviewedCount >= 8 && !state.half) {
      state.half = true;
      window.localStorage.setItem(rKey, JSON.stringify(state));
      recordLearningAction({
        type: 'lesson',
        titleAr: 'مراجعة نصف مصطلحات القاموس السيبراني',
        titleEn: 'Reviewed 50% of Cyber Glossary Terms',
        xpGain: 20
      });
    }
    if (reviewedCount >= GLOSSARY_TERMS.length && !state.full) {
      state.full = true;
      window.localStorage.setItem(rKey, JSON.stringify(state));
      recordLearningAction({
        type: 'lesson',
        titleAr: 'إتمام مراجعة كل مصطلحات القاموس السيبراني',
        titleEn: 'Mastered All Cyber Glossary Terms',
        xpGain: 30
      });
    }
  } catch {}
}

export function createGlossaryView({ lang = 'ar', initialTermId = '' } = {}) {
  const isAr = lang === 'ar';
  const root = el('div', { className: 'app-workspace p2-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });
  const hasValidTarget = GLOSSARY_TERMS.some((t) => t.id === initialTermId);
  let highlightedId = hasValidTarget ? initialTermId : '';
  let query = '';
  let activeCatKey = 'all';
  let mode = 'browse';
  let cardIdx = 0;
  let cardFlipped = false;
  const reviewed = loadReviewedSet();
  let highlightedNode = null;

  const categories = [
    { key: 'all', ar: 'الكل', en: 'All' },
    { key: 'أساسيات', ar: 'أساسيات', en: 'Basics' },
    { key: 'هجمات', ar: 'هجمات', en: 'Attacks' },
    { key: 'ويب', ar: 'ويب', en: 'Web' },
    { key: 'شبكات', ar: 'شبكات', en: 'Networking' },
    { key: 'تشفير', ar: 'تشفير', en: 'Crypto' },
    { key: 'دفاع', ar: 'دفاع', en: 'Defense' },
    { key: 'عمليات', ar: 'عمليات', en: 'Operations' }
  ];

  const catsContainer = el('div', { className: 'cluster p2-glossary-cats' });
  const headerProgressSlot = el('span', { className: 'cyber-badge cyber-badge--success' });
  const modeTabsSlot = el('div', { className: 'p2-mode-switch' });
  const bodyHost = el('div', {});

  const prevChevron = isAr ? 'chevron-right' : 'chevron-left';
  const nextChevron = isAr ? 'chevron-left' : 'chevron-right';

  const updateProgressBadge = () => {
    headerProgressSlot.textContent = isAr
      ? `راجعت ${reviewed.size} من ${GLOSSARY_TERMS.length}`
      : `Reviewed ${reviewed.size} / ${GLOSSARY_TERMS.length}`;
  };

  const renderModeTabs = () => {
    clearElement(modeTabsSlot);
    modeTabsSlot.append(
      el('button', { type: 'button', className: mode === 'browse' ? 'p2-mode-btn p2-mode-btn--active' : 'p2-mode-btn', onClick: () => { mode = 'browse'; renderModeTabs(); renderBody(); } }, isAr ? 'تصفح المصطلحات' : 'Browse Terms'),
      el('button', { type: 'button', className: mode === 'flashcard' ? 'p2-mode-btn p2-mode-btn--active' : 'p2-mode-btn', onClick: () => { mode = 'flashcard'; cardIdx = 0; cardFlipped = false; renderModeTabs(); renderBody(); } }, isAr ? 'بطاقات المراجعة' : 'Flashcards')
    );
  };

  const renderCats = () => {
    clearElement(catsContainer);
    categories.forEach((cat) => {
      catsContainer.append(
        el(
          'button',
          {
            type: 'button',
            className: activeCatKey === cat.key ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
            onClick: () => { activeCatKey = cat.key; highlightedId = ''; cardIdx = 0; cardFlipped = false; renderCats(); renderBody(); }
          },
          isAr ? cat.ar : cat.en
        )
      );
    });
  };

  const getFiltered = () => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      const catOk = activeCatKey === 'all' || item.category === activeCatKey;
      const textOk =
        !q ||
        item.termAr.toLowerCase().includes(q) ||
        item.termEn.toLowerCase().includes(q) ||
        item.shortAr.toLowerCase().includes(q) ||
        item.descAr.toLowerCase().includes(q) ||
        (item.shortEn || '').toLowerCase().includes(q) ||
        (item.descEn || '').toLowerCase().includes(q);
      return catOk && textOk;
    });
  };

  const toggleTermReviewed = (termId) => {
    if (reviewed.has(termId)) reviewed.delete(termId);
    else reviewed.add(termId);
    saveReviewedSet(reviewed);
    checkGlossaryMilestones(reviewed.size);
    updateProgressBadge();
  };

  const renderBody = () => {
    clearElement(bodyHost);
    highlightedNode = null;
    const filtered = getFiltered();

    if (filtered.length === 0) {
      bodyHost.append(el('div', { className: 'cyber-card' }, el('p', { className: 'ret-body-text' }, isAr ? 'لا توجد مصطلحات مطابقة لبحثك.' : 'No matching terms found.')));
      return;
    }

    if (mode === 'flashcard') {
      const safeIdx = cardIdx % filtered.length;
      const item = filtered[safeIdx];
      const isReviewed = reviewed.has(item.id);
      const exText = TERM_EXAMPLES[item.id]?.[lang];
      const pct = Math.round(((safeIdx + 1) / filtered.length) * 100);
      const accent = CAT_ACCENTS[item.category] || '#a855f7';

      bodyHost.append(
        el(
          'section',
          { className: 'cyber-card p2-flashcard-box' },
          el('div', { className: 'cyber-card__header' }, el('span', { className: 'cyber-badge cyber-badge--purple', style: { color: accent, borderColor: accent } }, isAr ? item.category : item.categoryEn), el('span', { className: 'ret-note-text' }, isAr ? `بطاقة ${safeIdx + 1} من ${filtered.length}` : `Card ${safeIdx + 1} of ${filtered.length}`)),
          el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${pct}%`, background: accent } })),
          el(
            'div',
            { className: 'p2-flashcard-stage' },
            el('bdi', { dir: 'ltr', className: 'ret-mono p2-flashcard-en' }, item.termEn),
            el('h3', { className: 'p2-flashcard-ar' }, isAr ? item.termAr : item.termEn),
            cardFlipped
              ? el('div', { className: 'p2-flashcard-answer' }, el('p', { className: 'p2-glossary-short' }, isAr ? item.shortAr : item.shortEn), el('p', { className: 'ret-note-text' }, isAr ? item.descAr : item.descEn), exText ? el('div', { className: 'p2-glossary-example' }, el('strong', {}, isAr ? 'مثال عملي: ' : 'Example: '), exText) : null)
              : el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--md', onClick: () => { cardFlipped = true; renderBody(); } }, createIcon('eye'), el('span', {}, isAr ? 'إظهار المعنى والمثال' : 'Reveal Meaning & Example'))
          ),
          el(
            'div',
            { className: 'p2-flashcard-foot' },
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { cardIdx = (safeIdx - 1 + filtered.length) % filtered.length; cardFlipped = false; renderBody(); } }, createIcon(prevChevron), el('span', {}, isAr ? 'السابق' : 'Previous')),
            el(
              'button',
              {
                type: 'button',
                className: isReviewed ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--primary cyber-btn--sm',
                onClick: () => {
                  toggleTermReviewed(item.id);
                  if (!isReviewed) { cardIdx = (safeIdx + 1) % filtered.length; cardFlipped = false; }
                  renderBody();
                }
              },
              createIcon('check'),
              el('span', {}, isReviewed ? (isAr ? 'تمت المراجعة ✓' : 'Reviewed ✓') : (isAr ? 'فهمته — التالي' : 'Got It — Next'))
            ),
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { cardIdx = (safeIdx + 1) % filtered.length; cardFlipped = false; renderBody(); } }, el('span', {}, isAr ? 'التالي' : 'Next'), createIcon(nextChevron))
          )
        )
      );
      refreshIcons();
      return;
    }

    bodyHost.append(
      el(
        'section',
        { className: 'p2-glossary-grid' },
        filtered.map((item) => {
          const isReviewed = reviewed.has(item.id);
          const isHighlighted = highlightedId === item.id;
          const exText = TERM_EXAMPLES[item.id]?.[lang];
          const accent = CAT_ACCENTS[item.category] || '#a855f7';
          const cardCls = [
            'cyber-card',
            'p2-glossary-card',
            isReviewed ? 'p2-glossary-card--done' : '',
            isHighlighted ? 'glossary-card--highlighted' : ''
          ].filter(Boolean).join(' ');

          const cardEl = el(
            'article',
            {
              className: cardCls,
              style: { '--cat-accent': accent }
            },
            el(
              'div',
              { className: 'cyber-card__header' },
              el('span', { className: 'cyber-badge cyber-badge--neutral', style: { color: accent, borderColor: `color-mix(in srgb, ${accent} 40%, transparent)` } }, isAr ? item.category : item.categoryEn),
              el('bdi', { dir: 'ltr', className: 'ret-mono p2-glossary-en' }, isAr ? item.termEn : item.termAr)
            ),
            el('h3', { className: 'ret-section-heading' }, isAr ? item.termAr : item.termEn),
            el('p', { className: 'p2-glossary-short' }, isAr ? item.shortAr : item.shortEn),
            el('p', { className: 'ret-note-text' }, isAr ? item.descAr : item.descEn),
            exText ? el('div', { className: 'p2-glossary-example' }, el('strong', {}, isAr ? 'مثال: ' : 'Example: '), exText) : null,
            el(
              'div',
              { className: 'p2-glossary-card__foot' },
              el(
                'button',
                {
                  type: 'button',
                  className: isReviewed ? 'p2-reviewed-pill p2-reviewed-pill--on' : 'p2-reviewed-pill',
                  onClick: () => {
                    toggleTermReviewed(item.id);
                    renderBody();
                  }
                },
                createIcon('check'),
                el('span', {}, isReviewed ? (isAr ? 'تم الفهم' : 'Understood') : (isAr ? 'علّم كمفهوم' : 'Mark Understood'))
              )
            )
          );
          if (isHighlighted) highlightedNode = cardEl;
          return cardEl;
        })
      )
    );
    refreshIcons();
    if (highlightedNode) {
      window.requestAnimationFrame(() => {
        highlightedNode?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  };

  const searchInput = el('input', {
    type: 'search',
    className: 'ret-daily-input',
    'aria-label': isAr ? 'ابحث في المصطلحات' : 'Search glossary terms',
    placeholder: isAr ? 'ابحث بالعربي أو الإنجليزي (مثال: XSS أو جدار الحماية)...' : 'Search terms (e.g., XSS, Firewall, Hashing)...',
    value: query,
    onInput: (e) => { query = e.target.value; highlightedId = ''; cardIdx = 0; renderBody(); }
  });

  updateProgressBadge();
  renderModeTabs();
  renderCats();
  renderBody();

  root.append(
    el(
      'header',
      { className: 'cyber-card p2-header-bar' },
      el('div', {}, el('h2', { className: 'ret-page-title' }, isAr ? 'قاموس المصطلحات الأمنية' : 'Cybersecurity Glossary'), el('p', { className: 'ret-body-text' }, isAr ? 'كل مصطلح مشروح ببساطة مع مثال عملي، وبطاقات مراجعة، ومكافآت XP (+50 XP إجمالًا).' : 'Core security terms explained clearly with examples, flashcards & +50 XP milestones.')),
      el('div', { className: 'cluster' }, headerProgressSlot, modeTabsSlot)
    ),
    el('section', { className: 'cyber-card' }, searchInput, catsContainer),
    bodyHost
  );

  return root;
}