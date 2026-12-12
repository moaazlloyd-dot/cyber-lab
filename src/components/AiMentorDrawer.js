import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getProgress, getLevelInfo, apiRequest } from '../core/dataStore.js';
import { JOURNEY_UNITS, setActiveJourneyUnit, setPendingFocusUnit } from '../core/mockBlueprint.js';
import { GLOSSARY_TERMS } from '../data/glossaryData.js';
import securityPlusQuestions from '../data/securityPlusBank.json';

function isHarmfulRequest(text) {
  const s = String(text || '').toLowerCase();
  return /(hack someone|ddos|ransomware payload|bypass bank|steal password|exploit real|sqlmap|crack wifi|اختراق حساب|تهكير موقع حقيقي|سرقة باسورد|تخريب)/i.test(s);
}

function isAskingDirectFlag(text) {
  const s = String(text || '').toLowerCase();
  return /(give me the flag|what is the flag|direct answer|solve ctf|اعطني العلم|حل التحدي مباشر|الاجابة النهائية|هات الفلاج)/i.test(s);
}

function buildLocalMentorReply({ userText, lang, currentRoute, hintStep, progress, levelInfo }) {
  const isAr = lang === 'ar';
  const q = String(userText || '').trim();
  const ql = q.toLowerCase();

  // 1. Ethical Guardrail
  if (isHarmfulRequest(ql)) {
    return {
      factTag: isAr ? 'سياسة الاستخدام الآمن' : 'Safety Policy',
      text: isAr
        ? 'لا يمكنني المساعدة في استهداف أو اختراق أنظمة حقيقية أو غير مصرح بها. يمكننا التدرب بأمان على نفس المفهوم دفاعيًا أو داخل بيئة العزل (Sandbox) في CYBER LAB.'
        : 'I cannot assist with attacking or exploiting real unauthorized targets. We can safely explore the defensive mechanics inside CYBER LAB’s isolated sandbox.',
      action: { label: isAr ? 'فتح الميدان الآمن' : 'Open Safe Sandbox', route: 'arsenal' }
    };
  }

  // 2. Anti-Spoiler Progressive Hints
  if (isAskingDirectFlag(ql) || ql.includes('hint') || ql.includes('تلميح')) {
    const hintsAr = [
      'تلميح 1 (بداية): حدّد أولًا نوع الأداة أو البيانات أمامك — هل هي ترميز نصي (مثل Base64 ينتهي بـ ==)، أم تعليق HTML، أم سطر سجل فيه IP متكرر؟',
      'تلميح 2 (طريقة الفحص): جرّب استخدام أداة "التشفير و JWT" أو أمر `grep` / `ls -la` في الطرفية لعزل السطر الشاذ قبل التخمين.',
      'تلميح 3 (التحقق): قارن النتيجة بصيغة العلم المطلوبة `CYBER{...}`؛ إذا احتجت مراجعة المفهوم الأساسي، افتح الدرس المرتبط بالتحدي.'
    ];
    const hintsEn = [
      'Hint 1 (Approach): Identify the artifact format first — Base64 padding (==), HTML comments, or repeated failed IPs in logs.',
      'Hint 2 (Inspect): Use the local Crypto/JWT workbench or Terminal `grep` / `ls -la` to isolate the anomalous line.',
      'Hint 3 (Verify): Match your extracted token against the `CYBER{...}` format without skipping the reasoning step.'
    ];
    const list = isAr ? hintsAr : hintsEn;
    const idx = Math.min(list.length - 1, Math.max(0, hintStep));
    return {
      factTag: isAr ? `تلميح متدرج (${idx + 1}/3 — بدون حرق الحل)` : `Progressive Hint (${idx + 1}/3 — No Spoiler)`,
      text: list[idx]
    };
  }

  // 3. Glossary / Concept Explainer adapted to learner level
  const termHit = GLOSSARY_TERMS.find(
    (t) =>
      ql.includes(t.termEn.toLowerCase()) ||
      ql.includes(t.termAr) ||
      (t.aliases || []).some((a) => ql.includes(a.toLowerCase()))
  );
  if (termHit) {
    const basicNote = levelInfo.level <= 2
      ? (isAr ? ` (شرح مبسّط لمستوى ${levelInfo.titleAr})` : ` (Simplified for ${levelInfo.titleEn})`)
      : '';
    return {
      factTag: `${isAr ? 'مفهوم موثّق' : 'Verified Concept'}${basicNote}`,
      text: isAr
        ? `${termHit.termAr} (${termHit.termEn}): ${termHit.descAr}`
        : `${termHit.termEn}: ${termHit.descEn}`,
      action: { label: isAr ? 'عرض في القاموس' : 'Open in Glossary', route: 'glossary', param: termHit.id }
    };
  }

  // 4. Explain Incorrect Assessment / Quiz Mistakes
  if (ql.includes('خطأ') || ql.includes('غلط') || ql.includes('wrong') || ql.includes('mistake') || ql.includes('سجل') || ql.includes('log')) {
    const wrongPrepIds = Object.entries(progress.prepQuizAnswered || {})
      .filter(([, ok]) => ok === false)
      .map(([id]) => id);
    if (wrongPrepIds.length > 0) {
      const qObj = securityPlusQuestions.find((item) => item.id === wrongPrepIds[0]);
      if (qObj) {
        return {
          factTag: isAr ? 'مراجعة إجابتك السابقة' : 'Reviewing Missed Question',
          text: isAr
            ? `في سؤال "${qObj.q}": الإجابة الصحيحة هي "${qObj.options[qObj.correct]}". السبب: ${qObj.explain}`
            : `On "${qObj.qEn || qObj.q}": the right answer is "${(qObj.optionsEn || qObj.options)[qObj.correct]}". Why: ${qObj.explainEn || qObj.explain}`,
          action: { label: isAr ? 'فتح بنك الأسئلة' : 'Practice Prep Bank', route: 'quiz' }
        };
      }
    }
    return {
      factTag: isAr ? 'تحليل الأخطاء والسجلات' : 'Log & Mistake Guidance',
      text: isAr
        ? 'عند تحليل أي خطأ أو سجل (Log): افصل أولًا بين "العَرَض" (مثل HTTP 500 أو فشل دخول) وبين "السبب الجذري" (مثل غياب Prepared Statements أو عدم وجود Rate Limiting). الصق لي السطر الذي حيرك وسأفككه معك خطوة بخطوة.'
        : 'When reviewing logs or wrong quiz answers, separate the symptom (e.g., HTTP 500) from the root cause (e.g., string-concatenated SQL). Paste any log line or concept and we will break it down step-by-step.'
    };
  }

  // 5. Personalized Lesson Recommendation based on Progress
  if (ql.includes('توصية') || ql.includes('نصيحة') || ql.includes('أبدأ') || ql.includes('recommend') || ql.includes('next')) {
    const nextUnit = JOURNEY_UNITS.find((u) => !progress.completedUnits.includes(u.num)) || JOURNEY_UNITS[0];
    const weakestQuiz = Object.entries(progress.moduleQuizScores || {})
      .sort((a, b) => ((a[1].score / Math.max(1, a[1].total)) - (b[1].score / Math.max(1, b[1].total))))[0];

    if (weakestQuiz && weakestQuiz[1].score < weakestQuiz[1].total) {
      const uNum = Number(weakestQuiz[0]);
      const weakUnit = JOURNEY_UNITS.find((u) => u.num === uNum);
      if (weakUnit) {
        return {
          factTag: isAr ? 'توصية مبنية على نتائجك الفعلية' : 'Personalized Recommendation',
          text: isAr
            ? `مستواك الحالي (${levelInfo.titleAr}). أنصحك بمراجعة الوحدة ${uNum} (${weakUnit.ar.title}) لأن درجتك فيها كانت ${weakestQuiz[1].score}/${weakestQuiz[1].total}، أو متابعة وحدتك الحالية: الوحدة ${nextUnit.num}.`
            : `Current Rank: ${levelInfo.titleEn}. Review Unit ${uNum} (${weakUnit.en.title}, scored ${weakestQuiz[1].score}/${weakestQuiz[1].total}) or continue Unit ${nextUnit.num}.`,
          action: { label: isAr ? `الانتقال للوحدة ${uNum}` : `Jump to Unit ${uNum}`, unitNum: uNum }
        };
      }
    }

    return {
      factTag: isAr ? 'خطوتك المقترحة الآن' : 'Recommended Next Step',
      text: isAr
        ? `بناءً على تقدّمك (${progress.completedUnits.length} وحدات منجزة · ${progress.xp} XP)، أنسب خطوة تالية هي متابعة الوحدة ${nextUnit.num}: "${nextUnit[lang].title}".`
        : `Based on your progress (${progress.completedUnits.length} units done · ${progress.xp} XP), continue with Unit ${nextUnit.num}: "${nextUnit[lang].title}".`,
      action: { label: isAr ? `افتح الوحدة ${nextUnit.num}` : `Open Unit ${nextUnit.num}`, unitNum: nextUnit.num }
    };
  }

  // 6. Context-Aware Default Reply
  const routeTipsAr = {
    terminal: 'أنت في محاكي الطرفية: تذكّر استخدام `ls -la` للملفات المخفية و`grep` لتصفية السجلات.',
    network: 'أنت في منشئ الشبكات: تأكد من مرور الترافيك عبر الـ Firewall ومنع الاتصال المباشر بـ DB_ZONE.',
    arsenal: 'أنت في الميدان التطبيقي: اسألني عن أي هجمة أو اطلب تلميحًا متدرجًا لأي تحدي CTF.',
    tools: 'أنت في أدوات الفحص: تذكّر أن تقرأ النطاق الأساسي قبل أول / دائمًا.',
    paths: 'أنت في خريطة التعلّم: يمكنك سؤالي عن أي مفهوم قبل دخول امتحان الوحدة.'
  };

  return {
    factTag: isAr ? `مرشد CYBER LAB · مستوى ${levelInfo.level}` : `CYBER LAB Mentor · L${levelInfo.level}`,
    text: isAr
      ? `${routeTipsAr[currentRoute] || 'أنا هنا لمساعدتك!'} اسألني عن أي مصطلح (مثل SQLi أو XSS أو DNS أو SHA-256)، أو اطلب "توصية" أو "تمرين مراجعة" أو "تلميح".`
      : 'Ask me to explain any security concept (SQLi, XSS, DNS, TLS), review missed questions, give a progressive hint, or recommend your next lesson.'
  };
}

export function createAiMentorDrawer({ lang = 'ar', currentRoute = 'paths', onNavigate, onClose }) {
  const isAr = lang === 'ar';
  let hintStep = 0;
  let isBusy = false;
  let revisionItem = null;
  let revisionPick = null;

  const progress = getProgress();
  const levelInfo = getLevelInfo(progress.xp);

  const messages = [
    {
      role: 'mentor',
      factTag: isAr ? 'مرشد آمن · بدون حرق حلول' : 'Safe Tutor · Progressive Hints',
      text: isAr
        ? `أهلًا بك في AI Cyber Mentor! مستواك الحالي: ${levelInfo.titleAr} (L${levelInfo.level}). اسألني لشرح أي مفهوم، تحليل سجل، أو طلب تلميح متدرج.`
        : `Welcome to AI Cyber Mentor! Current Rank: ${levelInfo.titleEn} (L${levelInfo.level}). Ask for concept explanations, log help, or progressive hints.`
    }
  ];

  const backdrop = el('div', {
    className: 'mentor-backdrop',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': 'AI Cyber Mentor',
    dir: isAr ? 'rtl' : 'ltr',
    onClick: (e) => { if (e.target === backdrop && onClose) onClose(); }
  });

  const panel = el('aside', { className: 'mentor-drawer' });
  const chatBody = el('div', { className: 'mentor-chat-body' });

  const renderMessages = () => {
    clearElement(chatBody);
    messages.forEach((m) => {
      chatBody.append(
        el(
          'div',
          { className: m.role === 'user' ? 'mentor-msg mentor-msg--user' : 'mentor-msg mentor-msg--bot' },
          m.factTag ? el('span', { className: 'mentor-fact-pill' }, m.factTag) : null,
          el('p', { className: 'mentor-msg-text' }, m.text),
          m.action
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--secondary cyber-btn--sm',
                  onClick: () => {
                    if (Number.isFinite(m.action.unitNum)) {
                      setActiveJourneyUnit(m.action.unitNum);
                      setPendingFocusUnit(m.action.unitNum);
                      if (onClose) onClose();
                      onNavigate('paths');
                    } else if (m.action.route) {
                      if (onClose) onClose();
                      onNavigate(m.action.route, m.action.param || '');
                    }
                  }
                },
                createIcon('zap'),
                el('span', {}, m.action.label)
              )
            : null
        )
      );
    });

    if (revisionItem) {
      const opts = isAr ? revisionItem.options : (revisionItem.optionsEn || revisionItem.options);
      const correctIdx = revisionItem.correct ?? revisionItem.correctIndex;
      const answered = revisionPick !== null;
      chatBody.append(
        el(
          'div',
          { className: 'mentor-revision-box' },
          el('span', { className: 'cyber-badge cyber-badge--purple' }, isAr ? 'تمرين مراجعة مخصّص لك' : 'Personalized Revision Exercise'),
          el('strong', { className: 'mentor-rev-q' }, isAr ? revisionItem.q : (revisionItem.qEn || revisionItem.q)),
          el(
            'div',
            { className: 'p2-quiz-options', style: { gridTemplateColumns: '1fr' } },
            opts.map((opt, idx) => {
              let cls = 'p2-quiz-opt';
              if (answered) {
                if (idx === correctIdx) cls += ' p2-quiz-opt--correct';
                else if (idx === revisionPick) cls += ' p2-quiz-opt--wrong';
              }
              return el('button', { type: 'button', className: cls, disabled: answered, onClick: () => { revisionPick = idx; renderMessages(); } }, opt);
            })
          ),
          answered
            ? el('p', { className: revisionPick === correctIdx ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err' }, isAr ? revisionItem.explain : (revisionItem.explainEn || revisionItem.explain))
            : null
        )
      );
    }

    chatBody.scrollTop = chatBody.scrollHeight;
    refreshIcons();
  };

  const askMentor = async (rawQuestion) => {
    const q = String(rawQuestion || '').trim();
    if (!q || isBusy) return;
    messages.push({ role: 'user', text: q });
    isBusy = true;
    renderMessages();

    const pNow = getProgress();
    const lNow = getLevelInfo(pNow.xp);

    // Optional secure backend AI proxy (API key stays in server env)
    const apiRes = await apiRequest('/api/mentor', {
      method: 'POST',
      body: JSON.stringify({
        question: q,
        lang,
        currentRoute,
        level: lNow.level,
        rank: isAr ? lNow.titleAr : lNow.titleEn,
        completedUnitsCount: pNow.completedUnits.length
      })
    });

    if (apiRes?.ok && apiRes.reply) {
      messages.push({ role: 'mentor', factTag: apiRes.factTag || (isAr ? 'تحليل AI آمن' : 'AI Mentor'), text: apiRes.reply });
    } else {
      const local = buildLocalMentorReply({ userText: q, lang, currentRoute, hintStep, progress: pNow, levelInfo: lNow });
      if (q.toLowerCase().includes('hint') || q.includes('تلميح')) hintStep += 1;
      messages.push({ role: 'mentor', ...local });
    }

    isBusy = false;
    renderMessages();
  };

  const generateRevision = () => {
    const pNow = getProgress();
    const wrongIds = Object.entries(pNow.prepQuizAnswered || {}).filter(([, ok]) => ok === false).map(([id]) => id);
    const pool = wrongIds.length > 0
      ? securityPlusQuestions.filter((q) => wrongIds.includes(q.id))
      : securityPlusQuestions;
    revisionItem = pool[Math.floor(Math.random() * pool.length)] || securityPlusQuestions[0];
    revisionPick = null;
    renderMessages();
  };

  const inp = el('input', {
    type: 'text',
    className: 'ret-daily-input',
    placeholder: isAr ? 'اسأل عن مفهوم أو الصق سطر سجل...' : 'Ask a question or paste a log line...',
    'aria-label': isAr ? 'سؤال للمساعد التعليمي' : 'Ask AI Cyber Mentor'
  });

  const quickPrompts = isAr
    ? [
        { label: 'اشرح SQLi ببساطة', q: 'اشرح SQL Injection' },
        { label: 'أعطني تلميحًا', q: 'أعطني تلميح بدون حرق' },
        { label: 'ما خطوتي التالية؟', q: 'توصية الدرس التالي' },
        { label: 'شرح أخطائي', q: 'اشرح لي خطأ التقييم السابق' }
      ]
    : [
        { label: 'Explain SQLi', q: 'Explain SQL Injection' },
        { label: 'Progressive Hint', q: 'Give me a hint' },
        { label: 'Recommend Next', q: 'What should I learn next?' },
        { label: 'Review Mistakes', q: 'Explain my wrong assessment answer' }
      ];

  panel.append(
    el(
      'header',
      { className: 'mentor-head' },
      el('div', { className: 'cluster' }, el('span', { className: 'mentor-avatar' }, createIcon('sparkles')), el('div', {}, el('strong', { className: 'ret-section-heading' }, 'AI Cyber Mentor'), el('span', { className: 'ret-note-text', style: { display: 'block' } }, isAr ? 'تدريب دفاعي آمن · بدون حرق حلول' : 'Safe Tutor · Progressive Hints'))),
      el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': isAr ? 'إغلاق' : 'Close', onClick: () => onClose && onClose() }, createIcon('x'))
    ),
    el(
      'div',
      { className: 'mentor-quick-row' },
      quickPrompts.map((qp) => el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => askMentor(qp.q) }, qp.label)),
      el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: generateRevision }, createIcon('target'), el('span', {}, isAr ? 'تمرين مراجعة' : 'Revision Drill'))
    ),
    chatBody,
    el(
      'form',
      {
        className: 'mentor-input-form',
        onSubmit: (e) => {
          e.preventDefault();
          const val = inp.value;
          inp.value = '';
          askMentor(val);
        }
      },
      inp,
      el('button', { type: 'submit', className: 'cyber-btn cyber-btn--primary ret-btn' }, createIcon('zap'), el('span', {}, isAr ? 'اسأل' : 'Ask'))
    )
  );

  backdrop.append(panel);
  renderMessages();
  window.requestAnimationFrame(() => inp.focus());
  return backdrop;
}