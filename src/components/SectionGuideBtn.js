import { el, svgEl } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';

const SECTION_GUIDES = {
  editor: {
    color: '#22d3ee',
    ar: {
      title: 'إيه هو محرر الأكواد التفاعلي؟',
      summary: 'مكان آمن تمامًا تكتب فيه أكواد JavaScript و HTML و Python وتجربها، وفيه فاحص ذكي بيكتشف الأخطاء الأمنية جوه الكود قبل ما ينزل للمستخدمين.',
      steps: [
        'اختار نموذج جاهز من فوق (زي "ثغرة SQLi" أو "ثغرة XSS") لو مش عارف تبدأ بإيه.',
        'اضغط "تشغيل الكود" عشان تشوف النتيجة في الشاشة اللي على الشمال.',
        'افتح تبويب "فحص الأمان (SAST)" عشان تشوف إيه السطور الخطرة وإزاي تصلحها.'
      ],
      example: 'جرّب تكتب innerHTML في الكود وشوف إزاي الفاحص هينبّهك فورًا لثغرة XSS ويقترح textContent!'
    },
    en: {
      title: 'What is the Interactive Code Editor?',
      summary: 'An isolated browser playground to run JavaScript & HTML safely while an automatic security scanner (SAST) catches dangerous coding patterns.',
      steps: [
        'Pick a ready template at the top (like SQLi or XSS Sample).',
        'Click Run Code to see console output or safe HTML preview.',
        'Switch to Security Scan (SAST) to see risky lines and how to patch them.'
      ],
      example: 'Try using innerHTML in your snippet and watch the scanner flag DOM XSS immediately!'
    }
  },
  terminal: {
    color: '#10e88a',
    ar: {
      title: 'إيه هو محاكي الطرفية الآمن؟',
      summary: 'شاشة أوامر Linux وهمية ومعزولة 100% جوه المتصفح، بتعلّمك إزاي تتعامل مع السيرفرات وتفتّش في الملفات والسجلات بأمان تام على جهازك.',
      steps: [
        'اختار مهمة من الـ 4 مهام فوق (ابدأ بالمهمة 01: الملف المخفي).',
        'اضغط على زرار التشغيل (▶) جنب أي خطوة أو اكتب الأمر بنفسك تحت (زي ls -la).',
        'أول ما يظهر العلم CYBER{...} اضغط عليه واعمل "تحقق" عشان تاخد نقاط XP.'
      ],
      example: 'أمر ls -la بيعرض الملفات المخفية، وأمر grep بيبحث جوه السجلات عن أي اختراق.'
    },
    en: {
      title: 'What is the Terminal Sandbox?',
      summary: 'A 100% isolated browser Linux shell where you practice server commands, log hunting, and port scans safely.',
      steps: [
        'Pick any of the 4 guided missions at the top.',
        'Tap ▶ next to a step or type commands directly (e.g., ls -la).',
        'Tap the extracted CYBER{...} flag pill and verify it for XP.'
      ],
      example: 'Use ls -la for hidden files, and grep to filter security logs.'
    }
  },
  arsenal: {
    color: '#a78bfa',
    ar: {
      title: 'إيه هو الميدان التطبيقي؟',
      summary: 'هنا بتطبّق كل اللي ذاكرته عمليًا: هتجرب الهجمات وإزاي تصدها، تحل قضايا تحقيق جنائي وعمليات SOC، وتلعب تحديات CTF بأمان.',
      steps: [
        'ابدأ بـ "موسوعة الهجمات" عشان تفهم الفكرة، وبعدها "مختبر الثغرات الحي" تجرب فيه SQLi و XSS.',
        'جرب "غرفة عمليات SOC" وتدريب الفدية (60 ثانية) كأنك محلل أمن حقيقي.',
        'حل تحديات الـ CTF أو استخدم ملخصات الأوامر الجاهزة للنسخ.'
      ],
      example: 'تقدر تنسخ أي أمر من Cheat Sheets وتجربه بضغطة واحدة في الطرفية.'
    },
    en: {
      title: 'What is Practice Lab & CTF?',
      summary: 'Hands-on cyber range to test attacks & patches, triage SOC incidents, investigate forensics, and solve CTF challenges.',
      steps: [
        'Start with Attack Guides and Live Exploit Sandbox (SQLi/XSS/IDOR).',
        'Try SOC Incident cases and the 60-second Ransomware drill.',
        'Solve CTF puzzles or copy commands from Cheat Sheets.'
      ],
      example: 'Click any command in Cheat Sheets to preview or run it directly in Terminal.'
    }
  },
  network: {
    color: '#38bdf8',
    ar: {
      title: 'إيه هو منشئ الشبكات ومحاكي الحزم؟',
      summary: 'لوحة بتبني فيها شبكة شركة كاملة بالسحب والإفلات (راوتر، جدار حماية، سويتش، سيرفر) وتختبر هل قاعدة البيانات محمية ولا مكشوفة.',
      steps: [
        'اضغط على أي جهاز في الخريطة لتغيير منطقته (DMZ أو LAN أو Isolated DB).',
        'استخدم "توصيل جهازين" لربط السيرفرات خلف جدار الحماية (Firewall Strict).',
        'اضغط "فحص وتقييم الشبكة" عشان تتأكد إن درجة الأمان 100%.'
      ],
      example: 'القاعدة الذهبية: الويب يكون في DMZ، وقاعدة البيانات في DB معزولة تمامًا عن الراوتر!'
    },
    en: {
      title: 'What is the Network Builder & Simulator?',
      summary: 'An interactive topology canvas where you wire routers, firewalls, switches, and servers and audit segmentation rules.',
      steps: [
        'Click any device on the map to configure its Zone or Firewall policy.',
        'Use Wire Devices to place servers safely behind a Strict Firewall.',
        'Click Evaluate Design to verify a 100% secure architecture.'
      ],
      example: 'Keep Web Apps in DMZ and isolate Databases behind a Strict Firewall.'
    }
  },
  tools: {
    color: '#00f0ff',
    ar: {
      title: 'إيه هي أدوات الفحص والأمان؟',
      summary: '6 أدوات عملية بتشتغل محليًا 100% في متصفحك: فحص الروابط المشبوهة، كشف التصيد، كلمات المرور، التشفير وJWT، ترويسات المواقع، وأمانك الشخصي.',
      steps: [
        'اختار الأداة اللي محتاجها من البطاقات اللي قدامك.',
        'جرّب الأمثلة الجاهزة جوه كل أداة أو حط رابط/صورة/كلمة سر تجريبية من عندك.',
        'التحليل بيتم لحظيًا على جهازك بدون إرسال أي بيانات لخوادم خارجية.'
      ],
      example: 'في فاحص الروابط، حط أي رابط مشبوه وهيطلعلك النطاق الحقيقي ودرجة الخطر فورًا.'
    },
    en: {
      title: 'What is the Security Tools Hub?',
      summary: '6 standalone browser utilities: URL Scanner, Phishing Lab, Password & SHA-256, Crypto/JWT/Exif, HTTP Headers, and Personal Audit.',
      steps: [
        'Pick any tool card to open its focused workspace.',
        'Use built-in presets or test your own sample inputs.',
        'Everything runs 100% locally inside your browser.'
      ],
      example: 'Paste any URL in the URL Scanner to spot lookalike domains instantly.'
    }
  }
};

function createQuestionSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'sec-help-svg', 'aria-hidden': 'true' },
    svgEl('path', {
      d: 'M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2.3',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }),
    svgEl('circle', { cx: 12, cy: 17.5, r: 1.3, fill: 'currentColor' })
  );
}

export function createSectionGuideBtn({ sectionId = 'editor', lang = 'ar' } = {}) {
  const isAr = lang === 'ar';
  const data = SECTION_GUIDES[sectionId] || SECTION_GUIDES.editor;
  const info = data[lang] || data.ar;

  const openGuideModal = (e) => {
    e.stopPropagation();
    const prevEl = document.activeElement;

    const close = () => {
      window.removeEventListener('keydown', onEsc);
      window.removeEventListener('hashchange', close);
      document.body.classList.remove('modal-open-lock');
      backdrop.remove();
      prevEl?.focus?.();
    };

    const onEsc = (ev) => {
      if (ev.key === 'Escape') close();
    };

    const backdrop = el(
      'div',
      {
        className: 'cyber-modal-backdrop',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': info.title,
        dir: isAr ? 'rtl' : 'ltr',
        onClick: (ev) => { if (ev.target === backdrop) close(); }
      },
      el(
        'div',
        { className: 'cyber-modal sec-guide-modal', style: { '--sg-c': data.color } },
        el(
          'div',
          { className: 'cyber-modal__head' },
          el(
            'div',
            { className: 'cyber-card__title-group' },
            el('div', { className: 'cyber-card__icon', style: { color: data.color, borderColor: data.color } }, createQuestionSvg()),
            el('h3', { className: 'text-heading-md' }, info.title)
          ),
          el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': isAr ? 'إغلاق' : 'Close', onClick: close }, createIcon('x'))
        ),
        el('p', { className: 'ret-body-text', style: { color: 'var(--text-primary)' } }, info.summary),
        el(
          'ol',
          { className: 'sec-guide-steps' },
          info.steps.map((st, idx) =>
            el(
              'li',
              { className: 'sec-guide-step' },
              el('span', { className: 'sec-guide-num text-mono', dir: 'ltr' }, `0${idx + 1}`),
              el('span', {}, st)
            )
          )
        ),
        el(
          'div',
          { className: 'sec-guide-example' },
          createIcon('lightbulb'),
          el('span', {}, info.example)
        ),
        el(
          'div',
          { className: 'cyber-card__footer' },
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
              onClick: () => {
                close();
                window.dispatchEvent(
                  new CustomEvent('cyberlab:open-mentor', {
                    detail: { prompt: isAr ? `اشرح لي باختصار كيف أستفيد من قسم: ${info.title}` : `Briefly explain how to use: ${info.title}` }
                  })
                );
              }
            },
            createIcon('sparkles'),
            el('span', {}, isAr ? 'اسأل AI Mentor' : 'Ask AI Mentor')
          ),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: close }, isAr ? 'فهمت ✓' : 'Got it ✓')
        )
      )
    );

    document.body.classList.add('modal-open-lock');
    document.body.append(backdrop);
    refreshIcons();
    window.addEventListener('keydown', onEsc);
    window.addEventListener('hashchange', close);
  };

  return el(
    'button',
    {
      type: 'button',
      className: 'sec-help-dot-btn',
      style: { '--sg-c': data.color },
      title: isAr ? 'شرح هذا القسم' : 'What does this section do?',
      'aria-label': isAr ? 'شرح هذا القسم' : 'What does this section do?',
      onClick: openGuideModal
    },
    createQuestionSvg()
  );
}