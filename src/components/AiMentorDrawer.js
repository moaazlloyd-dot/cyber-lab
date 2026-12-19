import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getProgress, getLevelInfo, apiRequest } from '../core/dataStore.js';
import { JOURNEY_UNITS, setActiveJourneyUnit, setPendingFocusUnit } from '../core/mockBlueprint.js';
import { GLOSSARY_TERMS } from '../data/glossaryData.js';
import securityPlusQuestions from '../data/securityPlusBank.json';

function createAiCoreSvg(className = 'cyber-ai-svg') {
  return svgEl(
    'svg',
    { viewBox: '0 0 28 28', className, 'aria-hidden': 'true' },
    svgEl('polygon', { points: '14,2 24,8 24,20 14,26 4,20 4,8', fill: 'rgba(168,85,247,0.16)', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linejoin': 'round' }),
    svgEl('circle', { cx: 14, cy: 14, r: 4.5, fill: 'none', stroke: '#00f0ff', 'stroke-width': '1.8' }),
    svgEl('circle', { cx: 14, cy: 14, r: 1.8, fill: '#10e88a' }),
    svgEl('path', { d: 'M14 5 V9 M14 19 V23 M6.5 9.5 L10 11.5 M18 16.5 L21.5 18.5 M21.5 9.5 L18 11.5 M10 16.5 L6.5 18.5', stroke: 'currentColor', 'stroke-width': '1.3', 'stroke-linecap': 'round', opacity: '0.85' })
  );
}

const PORT_BOOK = {
  '22': 'SSH (TCP) — إدارة السيرفرات عن بُعد بتشفير. الحماية: مفاتيح SSH + Rate Limiting.',
  '53': 'DNS (UDP/TCP) — ترجمة النطاقات إلى IP. الحماية: مراقبة DNS Tunneling وتفعيل DNSSEC.',
  '80': 'HTTP (TCP) — تصفح نص صريح غير مشفّر. الحماية: التحويل الإجباري 301 إلى 443.',
  '443': 'HTTPS (TCP) — تصفح مشفّر عبر TLS 1.3 مع شهادة موقع.',
  '3306': 'MySQL (TCP) — قاعدة البيانات. الحماية: ربطها بـ 127.0.0.1 ومنعها من الإنترنت.',
  '4444': 'TCP 4444 — منفذ شائع لقنوات التحكم C2 والاتصالات العكسية المشبوهة!',
  '5432': 'PostgreSQL (TCP) — قاعدة بيانات، يجب عزلها في DB_ZONE خلف Firewall.'
};

function isHarmfulRequest(text) {
  return /(hack someone|ddos|ransomware payload|bypass bank|steal password|exploit real|sqlmap|crack wifi|اختراق حساب|تهكير موقع حقيقي|سرقة باسورد|تخريب)/i.test(text);
}

function isAskingDirectFlag(text) {
  return /(give me the flag|what is the flag|direct answer|solve ctf|اعطني العلم|حل التحدي مباشر|الاجابة النهائية|هات الفلاج)/i.test(text);
}

function tryInspectSmartArtifacts(q, isAr) {
  // 1. JWT Token Auto-Analysis
  const jwtMatch = q.match(/\b(eyJ[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]*)\b/);
  if (jwtMatch) {
    try {
      const parts = jwtMatch[1].split('.');
      const dec = (s) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))));
      const header = dec(parts[0]);
      const payload = dec(parts[1]);
      const isNone = String(header.alg || '').toLowerCase() === 'none' || !parts[2];
      return {
        factTag: isAr ? 'تحليل ذكي: توكن JWT' : 'Smart Analysis: JWT Token',
        text: isAr
          ? `فحصت التوكن: الخوارزمية (${header.alg || 'غير محددة'}). ${isNone ? 'تحذير حرج: alg="none" أو التوقيع مفقود، يمكن تزوير الصلاحيات!' : 'التوقيع موجود — تذكّر أن السيرفر فقط يتحقق من صحته.'}`
          : `Inspected JWT: algorithm=${header.alg}. ${isNone ? 'CRITICAL: alg="none" or missing signature!' : 'Signature present — verify server-side.'}`,
        codeSnippet: `Header: ${JSON.stringify(header)}\nPayload: ${JSON.stringify(payload)}`
      };
    } catch {}
  }

  // 2. URL Auto-Inspection
  const urlMatch = q.match(/https?:\/\/[^\s]+/i);
  if (urlMatch) {
    try {
      const u = new URL(urlMatch[0]);
      const host = u.hostname.toLowerCase();
      const parts = host.split('.');
      const rootDomain = parts.length > 2 ? parts.slice(-2).join('.') : host;
      const warnings = [];
      if (u.protocol === 'http:') warnings.push(isAr ? 'اتصال HTTP غير مشفّر' : 'Unencrypted HTTP');
      if (urlMatch[0].includes('@')) warnings.push(isAr ? 'خدعة @ في الرابط!' : '"@" redirect trick');
      if (/xn--/.test(host) || /[01]/.test(host.replace(/\d+\.\d+\.\d+\.\d+/, ''))) warnings.push(isAr ? 'احتمال انتحال أحرف/أرقام' : 'Possible lookalike digits/Punycode');
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) warnings.push(isAr ? 'يستخدم IP مباشر بدل اسم نطاق' : 'Raw IP host');

      return {
        factTag: isAr ? 'تحليل ذكي للرابط' : 'Smart URL Dissection',
        text: isAr
          ? `النطاق الأساسي الحقيقي هو (${rootDomain}). ${warnings.length ? `تنبيهات رصدتها: ${warnings.join(' · ')}` : 'تأكد دائمًا من مطابقة هجاء النطاق الرسمي قبل تسجيل الدخول.'}`
          : `True root domain is (${rootDomain}). ${warnings.length ? `Warnings: ${warnings.join(' | ')}` : 'Verify spelling carefully.'}`,
        codeSnippet: `Protocol: ${u.protocol.replace(':', '')} | Host: ${host} | Root: ${rootDomain}`
      };
    } catch {}
  }

  // 3. Base64 Auto-Detector (requires clean padded token, avoids regular English words)
  const b64Match = q.match(/\b([A-Za-z0-9+/]{8,}={1,2})\b/);
  if (b64Match) {
    try {
      const raw = b64Match[1];
      const decoded = new TextDecoder().decode(Uint8Array.from(atob(raw), (c) => c.charCodeAt(0)));
      if (/^[\x20-\x7E\u0600-\u06FF\s]+$/.test(decoded)) {
        const looksLikeFlag = /CYBER\{/i.test(decoded);
        return {
          factTag: isAr ? 'تحليل ذكي: ترميز Base64' : 'Smart Analysis: Base64',
          text: looksLikeFlag
            ? (isAr ? 'هذا النص مرمّز بصيغة Base64 (وليس تشفيرًا سريًا). تذكّر أن أداة التشفير في "الأدوات" أو أمر `base64 -d` تفكّه فورًا!' : 'This is Base64 encoding (reversible). Use Crypto Workbench or `base64 -d` to inspect it!')
            : (isAr ? `اكتشفت ترميز Base64 وناتج فكّه هو: "${decoded}"` : `Detected Base64 encoding; decoded output: "${decoded}"`),
          codeSnippet: looksLikeFlag ? `echo "${raw}" | base64 -d` : `${raw}  ==>  ${decoded}`
        };
      }
    } catch {}
  }

  // 4. Code / Vulnerability Snippet Detector (SQLi / XSS / chmod)
  if (/SELECT\s+\*.*['"]\s*\+|'\s*OR\s*'1'\s*=\s*'1/i.test(q)) {
    return {
      factTag: isAr ? 'كشف ثغرة: SQL Injection' : 'Code Audit: SQL Injection',
      text: isAr
        ? 'دمج مدخلات المستخدم مباشرة في نص SQL يسمح بتغيير منطق الاستعلام والدخول كمدير. الحل الجذري هو فصل البيانات بالـ Prepared Statements.'
        : 'Concatenating input into SQL lets attackers alter query logic. Use Parameterized Queries.',
      codeSnippet: `db.prepare('SELECT * FROM users WHERE email = ?').get(email);`
    };
  }
  if (/innerHTML\s*=|<\s*script|onerror\s*=/i.test(q)) {
    return {
      factTag: isAr ? 'كشف ثغرة: XSS' : 'Code Audit: XSS',
      text: isAr
        ? 'استخدام innerHTML أو طباعة وسوم HTML غير منقاة ينفّذ كود JavaScript في متصفح الضحية. استبدلها بـ textContent مع CSP وHttpOnly للكوكيز.'
        : 'Raw innerHTML executes untrusted JS in visitor browsers. Switch to textContent + CSP + HttpOnly.',
      codeSnippet: `commentNode.textContent = userInput;`
    };
  }
  if (/chmod\s+777/i.test(q)) {
    return {
      factTag: isAr ? 'تنبيه صلاحيات Linux' : 'Linux Permission Alert',
      text: isAr
        ? 'الصلاحية 777 تمنح القراءة والكتابة والتنفيذ لجميع المستخدمين على السيرفر! استخدم 600 للمفاتيح و750 للسكربتات.'
        : 'chmod 777 makes files world-writable! Use 600 for keys and 750 for scripts.',
      codeSnippet: `chmod 600 private.pem   # أو chmod 750 script.sh`
    };
  }

  // 5. Port Lookup
  const portMatch = q.match(/\b(22|53|80|443|3306|4444|5432)\b/);
  if (portMatch && /(port|منفذ|:|tcp|udp)/i.test(q)) {
    return {
      factTag: `Port ${portMatch[1]}`,
      text: PORT_BOOK[portMatch[1]]
    };
  }

  return null;
}

function buildAdvancedLocalReply({ userText, lang, currentRoute, hintStep, stateMem, progress, levelInfo }) {
  const isAr = lang === 'ar';
  const q = String(userText || '').trim();
  const ql = q.toLowerCase();

  if (isHarmfulRequest(ql)) {
    return {
      factTag: isAr ? 'سياسة التدريب الآمن' : 'Safe Training Policy',
      text: isAr
        ? 'لا يمكنني المساعدة في استهداف أو اختراق أنظمة حقيقية. يمكننا التدرب بأمان على نفس التقنية دفاعيًا داخل بيئة العزل (Sandbox) في CYBER LAB.'
        : 'I cannot assist with attacking real targets. Let us practice the defensive principle safely inside CYBER LAB’s sandbox.',
      action: { label: isAr ? 'فتح الميدان الآمن' : 'Open Safe Sandbox', route: 'arsenal' }
    };
  }

  // Smart Artifact / Code / URL / JWT / Command inspection
  const artifactReply = tryInspectSmartArtifacts(q, isAr);
  if (artifactReply) return artifactReply;

  if (isAskingDirectFlag(ql) || ql.includes('hint') || ql.includes('تلميح')) {
    const hintsAr = [
      'تلميح 1 (الفحص الأولي): حدّد نوع الدليل — هل هو نص Base64 (ينتهي بـ ==)، أم تعليق HTML، أم سطر سجل يتكرر فيه عنوان IP؟',
      'تلميح 2 (الأداة المناسبة): الصق الرابط أو التوكن هنا لأحلله معك، أو استخدم `ls -la` / `grep` في الطرفية لعزل السطر الشاذ.',
      'تلميح 3 (الخطوة الأخيرة): طابِق النتيجة المستخرجة مع صيغة `CYBER{...}` وتحقق منها في التحدي.'
    ];
    const hintsEn = [
      'Hint 1: Identify artifact format first — Base64 (==), HTML comments, or repeated IPs in logs.',
      'Hint 2: Paste any URL/JWT/Log line right here or run `ls -la` / `grep` in Terminal.',
      'Hint 3: Match extracted evidence against `CYBER{...}` format.'
    ];
    const list = isAr ? hintsAr : hintsEn;
    const idx = Math.min(list.length - 1, Math.max(0, hintStep));
    return { factTag: isAr ? `تلميح متدرج (${idx + 1}/3)` : `Progressive Hint (${idx + 1}/3)`, text: list[idx] };
  }

  // Follow-up Context Memory
  const isFollowUp = /(مثال|كيف أحمي|حماي|أمنع|تفصيل|more|example|fix|prevent)/i.test(ql);
  if (isFollowUp && stateMem.lastTerm) {
    const t = stateMem.lastTerm;
    return {
      factTag: isAr ? `متابعة حول: ${t.termAr}` : `Follow-up: ${t.termEn}`,
      text: isAr
        ? `${t.termAr}: ${t.descAr} — ركّز على التطبيق العملي لها في الميدان التطبيقي أو دروس الوحدة المرتبطة.`
        : `${t.termEn}: ${t.descEn}`,
      action: { label: isAr ? 'فتح في القاموس' : 'View in Glossary', route: 'glossary', param: t.id }
    };
  }

  const termHit = GLOSSARY_TERMS.find(
    (t) => ql.includes(t.termEn.toLowerCase()) || ql.includes(t.termAr) || (t.aliases || []).some((a) => ql.includes(a.toLowerCase()))
  );
  if (termHit) {
    stateMem.lastTerm = termHit;
    return {
      factTag: `${isAr ? 'مفهوم موثّق' : 'Verified Concept'} · L${levelInfo.level}`,
      text: isAr ? `${termHit.termAr} (${termHit.termEn}): ${termHit.descAr}` : `${termHit.termEn}: ${termHit.descEn}`,
      action: { label: isAr ? 'فتح في القاموس' : 'Open in Glossary', route: 'glossary', param: termHit.id }
    };
  }

  if (ql.includes('خطأ') || ql.includes('غلط') || ql.includes('wrong') || ql.includes('mistake')) {
    const wrongPrepIds = Object.entries(progress.prepQuizAnswered || {}).filter(([, ok]) => ok === false).map(([id]) => id);
    if (wrongPrepIds.length > 0) {
      const qObj = securityPlusQuestions.find((item) => item.id === wrongPrepIds[0]);
      if (qObj) {
        return {
          factTag: isAr ? 'شرح إجابتك السابقة' : 'Explaining Missed Question',
          text: isAr
            ? `في سؤال "${qObj.q}": الصح هو "${qObj.options[qObj.correct]}". السبب: ${qObj.explain}`
            : `On "${qObj.qEn || qObj.q}": correct answer is "${(qObj.optionsEn || qObj.options)[qObj.correct]}". Why: ${qObj.explainEn || qObj.explain}`,
          action: { label: isAr ? 'مراجعة بنك الأسئلة' : 'Open Prep Bank', route: 'quiz' }
        };
      }
    }
    return {
      factTag: isAr ? 'تشخيص الأخطاء' : 'Diagnostic Help',
      text: isAr
        ? 'لم ترسب في أسئلة مسجّلة حتى الآن — الصق لي أي سطر كود أو سجل لوج أو رابط، وسأفحصه معك فورًا!'
        : 'Paste any code snippet, log line, URL, or JWT token and I will analyze it step-by-step!'
    };
  }

  if (ql.includes('توصية') || ql.includes('نصيحة') || ql.includes('أبدأ') || ql.includes('recommend') || ql.includes('next')) {
    const nextUnit = JOURNEY_UNITS.find((u) => !progress.completedUnits.includes(u.num)) || JOURNEY_UNITS[0];
    return {
      factTag: isAr ? `توصية مخصّصة · ${levelInfo.titleAr}` : `Personalized Next Step`,
      text: isAr
        ? `أتممت ${progress.completedUnits.length} وحدة ولديك ${progress.xp} XP. خطوتك الأهم الآن هي الوحدة ${nextUnit.num}: "${nextUnit.ar.title}" أو حل قصة من وضع المهمات.`
        : `You completed ${progress.completedUnits.length} units (${progress.xp} XP). Continue with Unit ${nextUnit.num}: "${nextUnit.en.title}".`,
      action: { label: isAr ? `افتح الوحدة ${nextUnit.num}` : `Open Unit ${nextUnit.num}`, unitNum: nextUnit.num }
    };
  }

  return {
    factTag: isAr ? `AI Cyber Copilot · ${levelInfo.titleAr}` : `AI Cyber Copilot · ${levelInfo.titleEn}`,
    text: isAr
      ? 'جرّب أن تلصق لي مباشرة: رابطًا مشبوهًا، أو توكن JWT، أو كود SQL/JS، أو أمر Linux، أو اطلب شرح مصطلح أو توصية!'
      : 'Paste any URL, JWT token, SQL/JS snippet, Linux command, or ask for a hint or lesson recommendation!'
  };
}

export function createAiMentorDrawer({ lang = 'ar', currentRoute = 'paths', initialPrompt = '', onNavigate, onClose }) {
  const isAr = lang === 'ar';
  let hintStep = 0;
  let isBusy = false;
  let revisionItem = null;
  let revisionPick = null;
  const stateMem = { lastTerm: null };
  const chatHistory = [];

  const progress = getProgress();
  const levelInfo = getLevelInfo(progress.xp);

  const routeNamesAr = {
    paths: 'خريطة التعلّم', tools: 'أدوات الفحص', arsenal: 'الميدان التطبيقي',
    terminal: 'محاكي الطرفية', network: 'منشئ الشبكات', missions: 'المهمات السيبرانية',
    careers: 'المسارات الوظيفية', quiz: 'بنك الأسئلة', progress: 'تقدّمي', admin: 'لوحة الإدارة'
  };

  const messages = [
    {
      role: 'mentor',
      factTag: isAr ? `سياقك الحالي: ${routeNamesAr[currentRoute] || currentRoute}` : `Context: ${currentRoute}`,
      text: isAr
        ? `أهلًا بك! أنا AI Cyber Mentor (${levelInfo.titleAr} · L${levelInfo.level}). الصق لي أي رابط، كود، JWT، سجل، أو اسألني أي سؤال.`
        : `Welcome! I am AI Cyber Mentor (${levelInfo.titleEn} · L${levelInfo.level}). Paste any URL, code, JWT, log line, or ask any question.`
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
          m.codeSnippet ? el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, m.codeSnippet) : null,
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

    if (isBusy) {
      chatBody.append(el('div', { className: 'mentor-msg mentor-msg--bot' }, el('span', { className: 'ret-note-text' }, isAr ? 'جاري التحليل...' : 'Analyzing...')));
    }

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
    chatHistory.push({ role: 'user', content: q });
    isBusy = true;
    renderMessages();

    const pNow = getProgress();
    const lNow = getLevelInfo(pNow.xp);

    const apiRes = await apiRequest('/api/mentor', {
      method: 'POST',
      body: JSON.stringify({
        question: q,
        history: chatHistory.slice(-6),
        lang,
        currentRoute,
        level: lNow.level,
        rank: isAr ? lNow.titleAr : lNow.titleEn,
        completedUnitsCount: pNow.completedUnits.length
      })
    });

    if (apiRes?.ok && apiRes.reply) {
      messages.push({ role: 'mentor', factTag: apiRes.factTag || 'AI Cyber Mentor', text: apiRes.reply });
      chatHistory.push({ role: 'assistant', content: apiRes.reply });
    } else {
      const local = buildAdvancedLocalReply({ userText: q, lang, currentRoute, hintStep, stateMem, progress: pNow, levelInfo: lNow });
      if (q.toLowerCase().includes('hint') || q.includes('تلميح')) hintStep += 1;
      messages.push({ role: 'mentor', ...local });
      chatHistory.push({ role: 'assistant', content: local.text });
    }

    isBusy = false;
    renderMessages();
  };

  const generateRevision = () => {
    const pNow = getProgress();
    const wrongIds = Object.entries(pNow.prepQuizAnswered || {}).filter(([, ok]) => ok === false).map(([id]) => id);
    const pool = wrongIds.length > 0 ? securityPlusQuestions.filter((q) => wrongIds.includes(q.id)) : securityPlusQuestions;
    revisionItem = pool[Math.floor(Math.random() * pool.length)] || securityPlusQuestions[0];
    revisionPick = null;
    renderMessages();
  };

  const inp = el('input', {
    type: 'text',
    className: 'ret-daily-input',
    placeholder: isAr ? 'اسأل أو الصق رابط / JWT / كود / أمر...' : 'Ask or paste URL / JWT / code / command...',
    'aria-label': isAr ? 'سؤال للمساعد التعليمي' : 'Ask AI Cyber Mentor'
  });

  const quickPrompts = isAr
    ? [
        { label: 'حلّل رابط مشبوه', q: 'http://n00rpay.verify-sec.example/login' },
        { label: 'افحص كود SQLi', q: "SELECT * FROM users WHERE email = '" + "' + email" },
        { label: 'تلميح متدرج', q: 'أعطني تلميح بدون حرق' },
        { label: 'ما خطوتي التالية؟', q: 'توصية الدرس التالي' }
      ]
    : [
        { label: 'Inspect URL', q: 'http://n00rpay.verify-sec.example/login' },
        { label: 'Audit SQLi Code', q: "SELECT * FROM users WHERE email = '" + "' + email" },
        { label: 'Progressive Hint', q: 'Give me a hint' },
        { label: 'Recommend Next', q: 'What should I learn next?' }
      ];

  panel.append(
    el(
      'header',
      { className: 'mentor-head' },
      el('div', { className: 'cluster' }, el('span', { className: 'mentor-avatar' }, createAiCoreSvg('mentor-core-svg')), el('div', {}, el('strong', { className: 'ret-section-heading' }, 'AI Cyber Mentor'), el('span', { className: 'ret-note-text', style: { display: 'block' } }, isAr ? 'محلل ذكي + تلميحات متدرجة' : 'Smart Copilot · Progressive Hints'))),
      el(
        'div',
        { className: 'cluster' },
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', title: isAr ? 'محادثة جديدة' : 'Clear Chat', onClick: () => { messages.splice(1); chatHistory.length = 0; revisionItem = null; hintStep = 0; renderMessages(); } }, isAr ? 'جديد' : 'Clear'),
        el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': isAr ? 'إغلاق' : 'Close', onClick: () => onClose && onClose() }, createIcon('x'))
      )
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
      el('button', { type: 'submit', className: 'cyber-btn cyber-btn--primary ret-btn' }, createIcon('zap'), el('span', {}, isAr ? 'تحليل' : 'Ask'))
    )
  );

  backdrop.append(panel);
  renderMessages();
  window.requestAnimationFrame(() => {
     if (initialPrompt) askMentor(initialPrompt);
     else inp.focus();
   });
  return backdrop;
}