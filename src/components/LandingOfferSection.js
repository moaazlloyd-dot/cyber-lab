import { el, svgEl } from '../core/dom.js';

const OFFER_STATS_MAP = {
  ar: [
    { id: 'units', value: 15, suffix: '', label: 'وحدة تعليمية', accent: '#10e88a' },
    { id: 'ctf', value: 5, suffix: '', labelParts: ['تحديات ', { ltr: 'CTF' }], accent: '#ffb800' },
    { id: 'attacks', value: 6, suffix: '', label: 'شروحات هجمات', accent: '#ff4d6d' },
    { id: 'cheatSheets', value: 4, suffix: '', label: 'ملخصات أوامر', accent: '#00f0ff' }
  ],
  en: [
    { id: 'units', value: 15, suffix: '', label: 'Learning Units', accent: '#10e88a' },
    { id: 'ctf', value: 5, suffix: '', labelParts: [{ ltr: 'CTF' }, ' Challenges'], accent: '#ffb800' },
    { id: 'attacks', value: 6, suffix: '', label: 'Attack Guides', accent: '#ff4d6d' },
    { id: 'cheatSheets', value: 4, suffix: '', label: 'Cheat Sheets', accent: '#00f0ff' }
  ]
};

const OFFER_CONTENT = {
  ar: {
    dir: 'rtl',
    kickerPrefix: 'ماذا يقدّم لك ',
    kickerBrand: 'CYBER LAB',
    kickerSuffix: '؟',
    title: 'كل ما تحتاجه لتتعلّم وتطبّق في مكان واحد',
    copyLabel: 'نسخ',
    copiedLabel: 'تم النسخ',
    xpTitleParts: ['مثال تقدّم ', { ltr: 'XP' }],
    cards: [
      {
        id: 'roadmap',
        modCode: '01 · المنهج التطبيقي',
        gridClass: 'offer-card--roadmap',
        accent: '#10e88a',
        accent2: '#00f0ff',
        softBg: 'rgba(16, 232, 138, 0.12)',
        label: 'مسار متدرج',
        titleParts: ['خريطة تعلّم من ', { ltr: '15' }, ' وحدة'],
        bodyParts: [
          'تبدأ من أساسيات ',
          { ltr: 'Linux' },
          ' والشبكات وصولًا لعمليات ',
          { ltr: 'SOC' },
          '، مع اختبار عملي لفتح كل مرحلة.'
        ],
        timeline: [
          { status: 'done', parts: ['الوحدة ', { ltr: '1' }, ' — أساسيات الأمان'] },
          { status: 'done', parts: ['الوحدة ', { ltr: '2' }, ' — الشبكات'] },
          { status: 'current', parts: ['الوحدة ', { ltr: '3' }, ' — نظام ', { ltr: 'Linux' }] },
          { status: 'locked', parts: ['الوحدة ', { ltr: '4' }, ' — البرمجة للأمن'] },
          { status: 'locked', parts: ['الوحدة ', { ltr: '15' }, ' — المشروع النهائي'] }
        ]
      },
      {
        id: 'attacks',
        modCode: '02 · تحليل الثغرات',
        gridClass: 'offer-card--attacks',
        accent: '#ff4d6d',
        accent2: '#ffb800',
        softBg: 'rgba(255, 77, 109, 0.12)',
        label: 'شرح وتطبيق',
        titleParts: ['فهم أشهر الهجمات وطرق الصد'],
        bodyParts: [
          'شرح واضح للتصيد و',
          { ltr: 'XSS' },
          ' و',
          { ltr: 'SQLi' },
          ' و',
          { ltr: 'DDoS' },
          ' مع أمثلة حية لكيفية الحماية.'
        ],
        chips: ['XSS', 'SQLi', 'DDoS', 'Phishing']
      },
      {
        id: 'cheatsheets',
        modCode: '03 · مرجع الأوامر',
        gridClass: 'offer-card--cheatsheets',
        accent: '#00f0ff',
        accent2: '#3b82f6',
        softBg: 'rgba(0, 240, 255, 0.12)',
        label: 'مرجع سريع',
        titleParts: ['ملخصات الأوامر (', { ltr: 'Cheat Sheets' }, ')'],
        bodyParts: [
          'أهم أوامر ',
          { ltr: 'Nmap' },
          ' و',
          { ltr: 'Linux' },
          ' والمنافذ في مكان واحد مع نسخ فوري وتجربتها في الطرفية.'
        ],
        terminal: {
          display: '$ nmap -sV 192.0.2.10',
          copyValue: 'nmap -sV 192.0.2.10'
        }
      },
      {
        id: 'ctf',
        modCode: '04 · التحديات العملية',
        gridClass: 'offer-card--ctf',
        accent: '#ffb800',
        accent2: '#a855f7',
        softBg: 'rgba(255, 184, 0, 0.12)',
        label: 'تحديات CTF',
        titleParts: ['ألغاز عملية في الويب والتشفير'],
        bodyParts: [
          'تحديات قصيرة وآمنة داخل المتصفح في فك الترميز وتحليل السجلات مع تلميحات متدرجة ونقاط ',
          { ltr: 'XP' },
          '.'
        ],
        tags: ['التشفير', 'الويب', 'السجلات', 'Linux'],
        xp: { current: 140, max: 350, litCells: 4, totalCells: 10 }
      }
    ]
  },
  en: {
    dir: 'ltr',
    kickerPrefix: 'WHAT DOES ',
    kickerBrand: 'CYBER LAB',
    kickerSuffix: ' OFFER?',
    title: 'Everything You Need to Learn & Practice in One Place',
    copyLabel: 'Copy',
    copiedLabel: 'Copied',
    xpTitleParts: ['Sample ', { ltr: 'XP' }, ' Progress'],
    cards: [
      {
        id: 'roadmap',
        modCode: '01 · CURRICULUM',
        gridClass: 'offer-card--roadmap',
        accent: '#10e88a',
        accent2: '#00f0ff',
        softBg: 'rgba(16, 232, 138, 0.12)',
        label: 'Guided Track',
        titleParts: [{ ltr: '15' }, '-Unit Learning Map'],
        bodyParts: [
          'Progress from ',
          { ltr: 'Linux' },
          ' & Networking to ',
          { ltr: 'SOC' },
          ' operations, with a quiz gate per unit.'
        ],
        timeline: [
          { status: 'done', parts: ['Unit 1 — Security Basics'] },
          { status: 'done', parts: ['Unit 2 — Networking'] },
          { status: 'current', parts: ['Unit 3 — Linux CLI'] },
          { status: 'locked', parts: ['Unit 4 — Automation'] },
          { status: 'locked', parts: ['Unit 15 — Final Project'] }
        ]
      },
      {
        id: 'attacks',
        modCode: '02 · THREAT GUIDE',
        gridClass: 'offer-card--attacks',
        accent: '#ff4d6d',
        accent2: '#ffb800',
        softBg: 'rgba(255, 77, 109, 0.12)',
        label: 'Attacks & Defense',
        titleParts: ['Top Cyber Attack Guides'],
        bodyParts: ['Clear breakdowns of ', { ltr: 'XSS' }, ', ', { ltr: 'SQLi' }, ', ', { ltr: 'DDoS' }, ' & Phishing plus real defenses.'],
        chips: ['XSS', 'SQLi', 'DDoS', 'Phishing']
      },
      {
        id: 'cheatsheets',
        modCode: '03 · QUICK REF',
        gridClass: 'offer-card--cheatsheets',
        accent: '#00f0ff',
        accent2: '#3b82f6',
        softBg: 'rgba(0, 240, 255, 0.12)',
        label: 'Cheat Sheets',
        titleParts: ['Quick ', { ltr: 'Cheat Sheets' }],
        bodyParts: ['Instant reference for ', { ltr: 'Nmap' }, ' and ', { ltr: 'Linux' }, ' commands with 1-click copy.'],
        terminal: {
          display: '$ nmap -sV 192.0.2.10',
          copyValue: 'nmap -sV 192.0.2.10'
        }
      },
      {
        id: 'ctf',
        modCode: '04 · HANDS-ON',
        gridClass: 'offer-card--ctf',
        accent: '#ffb800',
        accent2: '#a855f7',
        softBg: 'rgba(255, 184, 0, 0.12)',
        label: 'Mini CTFs',
        titleParts: ['Practical ', { ltr: 'CTF' }, ' Challenges'],
        bodyParts: ['Safe browser puzzles in crypto, web, and logs that award ', { ltr: 'XP' }, '.'],
        tags: ['Crypto', 'Web', 'Logs', 'Linux'],
        xp: { current: 140, max: 350, litCells: 4, totalCells: 10 }
      }
    ]
  }
};

function renderMixedParts(parts) {
  return parts.map((part) =>
    typeof part === 'string'
      ? part
      : el('bdi', { dir: 'ltr', className: 'offer-latin' }, part.ltr)
  );
}

function createInlineSvg(type) {
  switch (type) {
    case 'check':
      return svgEl(
        'svg',
        { viewBox: '0 0 16 16', className: 'offer-svg-icon', 'aria-hidden': 'true' },
        svgEl('path', {
          d: 'M3.2 8.4 L6.4 11.6 L12.8 4.4',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '2.2',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round'
        })
      );
    case 'lock':
      return svgEl(
        'svg',
        { viewBox: '0 0 16 16', className: 'offer-svg-icon', 'aria-hidden': 'true' },
        svgEl('rect', { x: 3.2, y: 7.2, width: 9.6, height: 6.8, rx: 1.8, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5' }),
        svgEl('path', { d: 'M5.3 7.2 V5.2 A2.7 2.7 0 0 1 10.7 5.2 V7.2', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round' })
      );
    case 'copy':
    default:
      return svgEl(
        'svg',
        { viewBox: '0 0 16 16', className: 'offer-svg-icon', 'aria-hidden': 'true' },
        svgEl('rect', { x: 5.5, y: 5.5, width: 8, height: 8, rx: 1.5, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5' }),
        svgEl('path', { d: 'M3.5 10.5 H2.8 A1.3 1.3 0 0 1 1.5 9.2 V2.8 A1.3 1.3 0 0 1 2.8 1.5 H9.2 A1.3 1.3 0 0 1 10.5 2.8 V3.5', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round' })
      );
  }
}

function renderCardContent(card, cfg) {
  const nodes = [
    el(
      'div',
      { className: 'offer-card__bar' },
      el('span', { className: 'offer-card__bar-code' }, card.modCode),
      el('span', { className: 'offer-card__led', 'aria-hidden': 'true' })
    ),
    el('span', { className: 'offer-card__label' }, card.label),
    el('h3', { className: 'offer-card__title' }, renderMixedParts(card.titleParts)),
    el('p', { className: 'offer-card__text' }, renderMixedParts(card.bodyParts))
  ];

  if (card.timeline) {
    nodes.push(
      el(
        'ol',
        { className: 'offer-timeline', 'aria-label': 'مسار الوحدات' },
        card.timeline.map((step) =>
          el(
            'li',
            { className: `offer-timeline__item offer-timeline__item--${step.status}` },
            el(
              'span',
              { className: 'offer-timeline__marker', 'aria-hidden': 'true' },
              step.status === 'done' ? createInlineSvg('check') : step.status === 'locked' ? createInlineSvg('lock') : null
            ),
            el('span', { className: 'offer-timeline__label' }, renderMixedParts(step.parts))
          )
        )
      )
    );
  }

  if (card.chips) {
    nodes.push(
      el('div', { className: 'offer-chips-row' }, card.chips.map((chip) => el('bdi', { dir: 'ltr', className: 'offer-chip-red' }, chip)))
    );
  }

  if (card.terminal) {
    let resetTimer = null;
    const labelSpan = el('span', {}, cfg.copyLabel);
    const iconSlot = el('span', { className: 'offer-copy-icon' }, createInlineSvg('copy'));
    const copyBtn = el(
      'button',
      {
        type: 'button',
        className: 'offer-copy-btn',
        'aria-label': 'Copy command: ' + card.terminal.copyValue,
        onClick: async () => {
          try {
            if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(card.terminal.copyValue);
          } catch {}
          labelSpan.textContent = cfg.copiedLabel;
          iconSlot.replaceChildren(createInlineSvg('check'));
          copyBtn.classList.add('offer-copy-btn--copied');
          if (resetTimer) window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(() => {
            labelSpan.textContent = cfg.copyLabel;
            iconSlot.replaceChildren(createInlineSvg('copy'));
            copyBtn.classList.remove('offer-copy-btn--copied');
          }, 1800);
        }
      },
      iconSlot,
      labelSpan
    );

    nodes.push(el('div', { className: 'offer-terminal' }, el('code', { dir: 'ltr', className: 'offer-terminal__code' }, card.terminal.display), copyBtn));
  }

  if (card.tags) {
    const cells = Array.from({ length: card.xp.totalCells }, (_, i) =>
      el('span', { className: i < card.xp.litCells ? 'offer-xp-seg offer-xp-seg--lit' : 'offer-xp-seg', 'aria-hidden': 'true' })
    );

    nodes.push(
      el(
        'div',
        { className: 'offer-ctf-bottom' },
        el(
          'div',
          { className: 'offer-ctf-tags' },
          card.tags.map((tag, idx) => [
            el('span', { className: 'offer-ctf-tag' }, tag),
            idx < card.tags.length - 1 ? el('span', { className: 'offer-ctf-sep', 'aria-hidden': 'true' }, '·') : null
          ])
        ),
        el(
          'div',
          { className: 'offer-xp-box' },
          el('div', { className: 'offer-xp-box__head' }, el('span', { className: 'offer-xp-box__title' }, renderMixedParts(cfg.xpTitleParts)), el('bdi', { dir: 'ltr', className: 'offer-xp-box__nums' }, `${card.xp.current} / ${card.xp.max} XP`)),
          el('div', { className: 'offer-xp-segments', role: 'progressbar', 'aria-label': 'XP progress preview', 'aria-valuemin': '0', 'aria-valuemax': String(card.xp.max), 'aria-valuenow': String(card.xp.current) }, cells)
        )
      )
    );
  }

  return nodes;
}

export function createLandingOfferSection({ lang = 'ar' } = {}) {
  const cfg = OFFER_CONTENT[lang] || OFFER_CONTENT.ar;
  const stats = OFFER_STATS_MAP[lang] || OFFER_STATS_MAP.ar;

  return el(
    'section',
    { className: 'offer-section', dir: cfg.dir, 'aria-labelledby': 'offer-section-heading' },
    el(
      'header',
      { className: 'offer-header reveal-on-scroll', 'data-reveal': '1' },
      el('p', { className: 'offer-kicker' }, cfg.kickerPrefix, el('bdi', { dir: 'ltr', className: 'offer-latin' }, cfg.kickerBrand), cfg.kickerSuffix),
      el('h2', { id: 'offer-section-heading', className: 'offer-heading' }, cfg.title)
    ),
    el(
      'div',
      { className: 'offer-stats-console reveal-on-scroll', 'data-reveal': '1' },
      stats.map((stat, idx) =>
        el(
          'div',
          { className: 'offer-stat-cell', style: { '--stat-accent': stat.accent } },
          el('bdi', { dir: 'ltr', className: 'offer-stat__num', 'data-countup': String(stat.value), 'data-suffix': stat.suffix || '', 'data-duration': String(950 + idx * 140) }, '0'),
          el('span', { className: 'offer-stat__label' }, stat.labelParts ? renderMixedParts(stat.labelParts) : stat.label)
        )
      )
    ),
    el(
      'div',
      { className: 'offer-bento' },
      cfg.cards.map((card, idx) =>
        el(
          'article',
          {
            className: `offer-card ${card.gridClass} reveal-on-scroll`,
            'data-reveal': '1',
            style: { '--offer-accent': card.accent, '--offer-accent-2': card.accent2, '--offer-soft': card.softBg, '--reveal-delay': `${idx * 90}ms` }
          },
          renderCardContent(card, cfg)
        )
      )
    )
  );
}