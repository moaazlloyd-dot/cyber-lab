import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { syncSha256Hex, grantUniqueReward, getProgress } from '../core/dataStore.js';
import { playClickFx, playSuccessFx } from '../core/soundFx.js';
import { fxSuccess, triggerElementShake } from '../core/microFx.js';

function shuffleList(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getDrillsPack(unitNum, isAr) {
  // 1) Foundations & CIA (Units 0, 1)
  if (unitNum <= 1) {
    return {
      matchTitle: isAr ? 'وصّل كل مفهوم بحمايته الصحيحة:' : 'Match each concept to its defense:',
      pairs: [
        { id: 'p1', left: isAr ? 'السرية (Confidentiality)' : 'Confidentiality', right: isAr ? 'تشفير TLS + 2FA' : 'TLS + 2FA' },
        { id: 'p2', left: isAr ? 'السلامة (Integrity)' : 'Integrity', right: isAr ? 'بصمة SHA-256' : 'SHA-256 Hash' },
        { id: 'p3', left: isAr ? 'التوافر (Availability)' : 'Availability', right: isAr ? 'نسخ احتياطي + WAF' : 'Backups + WAF' },
        { id: 'p4', left: isAr ? 'الرابط المزيف' : 'Phishing Link', right: isAr ? 'فحص النطاق الأساسي' : 'Check Root Domain' }
      ],
      builderTitle: isAr ? 'ركّب أجزاء الرابط الصحيح والآمن بالترتيب:' : 'Assemble the valid, encrypted URL in order:',
      builderTarget: ['https://', 'noorpay.example', '/login'],
      builderDistractors: ['http://', 'n00rpay'],
      tapTitle: isAr ? 'اضغط على الجزء المضلّل (المشبوه) في الرابط التالي:' : 'Tap the spoofed segment in this URL:',
      tapLtr: true,
      tapTokens: [
        { text: 'https://', bug: false },
        { text: 'n00rpay-verify.example', bug: true },
        { text: '/account', bug: false },
        { text: '/signin', bug: false }
      ],
      tapExplain: isAr ? 'أحسنت! استبدل المهاجم حرفي oo بأصفار 00 وأضاف -verify في النطاق الأساسي.' : 'Nice catch! Swapped "oo" for zeros "00" and added -verify.'
    };
  }

  // 2) Networking & Ports (Units 2, 5, 11)
  if (unitNum === 2 || unitNum === 5 || unitNum === 11) {
    return {
      matchTitle: isAr ? 'وصّل كل منفذ بالبروتوكول الخاص به:' : 'Match each port to its service:',
      pairs: [
        { id: 'p1', left: 'Port 22', right: isAr ? 'SSH (إدارة مشفّرة)' : 'SSH (Encrypted Shell)' },
        { id: 'p2', left: 'Port 53', right: isAr ? 'DNS (ترجمة النطاقات)' : 'DNS (Name Lookup)' },
        { id: 'p3', left: 'Port 443', right: isAr ? 'HTTPS (تصفح مشفّر)' : 'HTTPS (TLS Web)' },
        { id: 'p4', left: 'Port 3306', right: isAr ? 'MySQL (داخلي فقط)' : 'MySQL (Internal DB)' }
      ],
      builderTitle: isAr ? 'رتّب القطع لبناء أمر فحص الخدمات في Nmap:' : 'Build the Nmap service-scan command:',
      builderTarget: ['nmap', '-sV', 'lab.internal'],
      builderDistractors: ['chmod', '777'],
      tapTitle: isAr ? 'اضغط على قاعدة الجدار الناري الخطيرة التي يجب إغلاقها:' : 'Tap the dangerous Firewall rule that must be blocked:',
      tapLtr: true,
      tapTokens: [
        { text: 'ALLOW 443/tcp (HTTPS)', bug: false },
        { text: 'LIMIT 22/tcp (SSH)', bug: false },
        { text: 'ALLOW 3306/tcp (WAN -> DB!)', bug: true },
        { text: 'REDIRECT 80 -> 443', bug: false }
      ],
      tapExplain: isAr ? 'صح! فتح منفذ قاعدة البيانات 3306 للإنترنت العام (WAN) ثغرة حرجة.' : 'Right! Exposing MySQL 3306 to the public WAN is a critical risk.'
    };
  }

  // 3) Linux & Automation (Units 3, 4)
  if (unitNum === 3 || unitNum === 4) {
    return {
      matchTitle: isAr ? 'وصّل كل أمر Linux بوظيفته:' : 'Match each Linux command to its role:',
      pairs: [
        { id: 'p1', left: 'ls -la', right: isAr ? 'عرض الملفات المخفية' : 'Show hidden files' },
        { id: 'p2', left: 'chmod 600', right: isAr ? 'قراءة وكتابة للمالك فقط' : 'Owner read/write only' },
        { id: 'p3', left: 'grep', right: isAr ? 'البحث داخل السجلات' : 'Search inside logs' },
        { id: 'p4', left: 'ps aux', right: isAr ? 'عرض العمليات النشطة' : 'List active processes' }
      ],
      builderTitle: isAr ? 'رتّب القطع لبناء أمر البحث عن محاولات الدخول الفاشلة:' : 'Build the command to hunt FAILED logins:',
      builderTarget: ['grep', '"FAILED"', '/var/log/auth.log'],
      builderDistractors: ['chmod', '777'],
      tapTitle: isAr ? 'اضغط على السطر الخطر في سكربت التشغيل التالي:' : 'Tap the insecure line inside this deploy script:',
      tapLtr: true,
      tapTokens: [
        { text: '#!/bin/bash', bug: false },
        { text: 'mkdir -p /opt/keys', bug: false },
        { text: 'chmod 777 /opt/keys/private.pem', bug: true },
        { text: 'echo "Ready"', bug: false }
      ],
      tapExplain: isAr ? 'ممتاز! الصلاحية 777 تمنح الجميع حق قراءة وتعديل المفتاح الخاص؛ الصح هو 600.' : 'Spot on! chmod 777 exposes the private key to everyone; use 600.'
    };
  }

  // 4) Web Security & Cryptography (Units 6, 7)
  if (unitNum === 6 || unitNum === 7) {
    return {
      matchTitle: isAr ? 'وصّل كل ثغرة أو تقنية بالحل الصحيح:' : 'Match each vulnerability/concept to its fix:',
      pairs: [
        { id: 'p1', left: 'SQL Injection', right: 'Prepared Statements (?)' },
        { id: 'p2', left: 'XSS', right: 'textContent + CSP' },
        { id: 'p3', left: 'IDOR', right: isAr ? 'فحص المالك (403)' : 'Owner Check (403)' },
        { id: 'p4', left: 'Base64', right: isAr ? 'ترميز وليس تشفيرًا' : 'Encoding, not Crypto' }
      ],
      builderTitle: isAr ? 'ركّب استعلام SQL الآمن بالمعاملات (Parameterized):' : 'Build the safe Parameterized SQL query:',
      builderTarget: ['SELECT * FROM users', 'WHERE', 'email = ?'],
      builderDistractors: ["' OR '1'='1", '+ email'],
      tapTitle: isAr ? 'اضغط على السطر المصاب بثغرة XSS في الكود التالي:' : 'Tap the line vulnerable to DOM XSS:',
      tapLtr: true,
      tapTokens: [
        { text: 'const txt = req.body.comment;', bug: false },
        { text: 'const p = document.createElement("p");', bug: false },
        { text: 'p.innerHTML = txt;', bug: true },
        { text: 'box.appendChild(p);', bug: false }
      ],
      tapExplain: isAr ? 'رائع! innerHTML ينفّذ وسوم HTML/JS الضارة، بينما textContent يعرضها كنص آمن.' : 'Great! innerHTML executes injected HTML/JS; switch to textContent.'
    };
  }

  // 5) Malware, Forensics, SOC & Defense (Units 8–15)
  return {
    matchTitle: isAr ? 'وصّل كل أداة أو مفهوم بدوره في الدفاع والتحقيق:' : 'Match each DFIR/SOC tool to its role:',
    pairs: [
      { id: 'p1', left: 'SHA-256', right: isAr ? 'إثبات سلامة الدليل' : 'Prove evidence integrity' },
      { id: 'p2', left: 'EDR Isolate', right: isAr ? 'عزل الشبكة وحفظ RAM' : 'Isolate host & keep RAM' },
      { id: 'p3', left: 'SIEM', right: isAr ? 'ربط السجلات والتنبيهات' : 'Correlate logs & alerts' },
      { id: 'p4', left: 'Zero Trust', right: isAr ? 'تحقق مستمر وأقل صلاحية' : 'Verify always + Least Priv' }
    ],
    builderTitle: isAr ? 'رتّب القطع لبناء أمر تصفية عمليات SSH النشطة:' : 'Build the command to filter active SSH processes:',
    builderTarget: ['ps aux', '|', 'grep ssh'],
    builderDistractors: ['rm -rf', 'chmod 777'],
    tapTitle: isAr ? 'اضغط على الخطوة الخاطئة في الاستجابة لحادث نشط في الذاكرة:' : 'Tap the wrong IR step during an active RAM infection:',
    tapLtr: false,
    tapTokens: [
      { text: isAr ? '1. عزل الجهاز عبر EDR' : '1. Isolate via EDR', bug: false },
      { text: isAr ? '2. إطفاء الكهرباء فورًا (يمسح RAM)' : '2. Power off immediately (wipes RAM)', bug: true },
      { text: isAr ? '3. حفظ بصمة SHA-256' : '3. Record SHA-256 hash', bug: false },
      { text: isAr ? '4. إبطال جلسات الحساب' : '4. Revoke stolen tokens', bug: false }
    ],
    tapExplain: isAr ? 'تمام! إطفاء الجهاز فورًا يمسح الأدلة المتطايرة في الذاكرة (RAM) قبل فحصها.' : 'Correct! Pulling power wipes volatile RAM evidence before capture.'
  };
}

export function createLessonInteractiveDrills({ unitNum = 0, lessonId = '', lang = 'ar' } = {}) {
  const isAr = lang === 'ar';
  const pack = getDrillsPack(unitNum, isAr);
  const rewardId = lessonId || `u${unitNum}`;
  const ledgerKey = `drill:${rewardId}`;

  let activeTab = 'match'; // 'match' | 'builder' | 'tapbug'
  let combo = 0;

  // Match Pairs State (shuffled once on mount)
  const leftCards = shuffleList(pack.pairs.map((p) => ({ id: p.id, label: p.left })));
  const rightCards = shuffleList(pack.pairs.map((p) => ({ id: p.id, label: p.right })));
  let pickedLeft = null;
  let pickedRight = null;
  const matchedIds = new Set();
  let matchMsg = '';

  // Command Builder State
  const bankPool = shuffleList([
    ...pack.builderTarget.map((txt, i) => ({ uid: `t-${i}`, text: txt })),
    ...pack.builderDistractors.map((txt, i) => ({ uid: `d-${i}`, text: txt }))
  ]);
  const chosenTokens = [];
  let builderDone = false;
  let builderFeedback = null;

  // Tap the Bug State
  let tapPickedIdx = null;
  let tapDone = false;

  const root = el('section', { className: 'duo-drills-card' });

  const checkAllDrillsReward = (anchorEl) => {
    const allDone = matchedIds.size === pack.pairs.length && builderDone && tapDone;
    if (!allDone) return;
    const res = grantUniqueReward({
      sourceType: 'drill',
      sourceId: rewardId,
      xpGain: 20,
      titleAr: `إتمام التمارين التفاعلية للوحدة ${unitNum}`,
      titleEn: `Completed Interactive Drills (Unit ${unitNum})`,
      actionType: 'lesson'
    });
    if (res.granted) {
      fxSuccess(anchorEl, '+20 XP');
    } else {
      playSuccessFx();
    }
  };

  const draw = () => {
    clearElement(root);
    const matchDone = matchedIds.size === pack.pairs.length;
    const doneCount = (matchDone ? 1 : 0) + (builderDone ? 1 : 0) + (tapDone ? 1 : 0);
    const alreadyRewarded = (getProgress().rewardLedger || []).includes(ledgerKey) || doneCount === 3;

    const tabs = [
      { id: 'match', done: matchDone, label: isAr ? '1. وصّل الأزواج' : '1. Match Pairs' },
      { id: 'builder', done: builderDone, label: isAr ? '2. رتّب الأمر' : '2. Build Command' },
      { id: 'tapbug', done: tapDone, label: isAr ? '3. اكتشف الخطأ' : '3. Tap the Bug' }
    ];

    let bodyNode = null;

    if (activeTab === 'match') {
      const tryResolvePair = (btnRef) => {
        if (!pickedLeft || !pickedRight) {
          draw();
          return;
        }
        if (pickedLeft === pickedRight) {
          matchedIds.add(pickedLeft);
          pickedLeft = null;
          pickedRight = null;
          combo += 1;
          matchMsg = '';
          playSuccessFx();
          checkAllDrillsReward(btnRef);
          if (matchedIds.size === pack.pairs.length && !builderDone) {
            window.setTimeout(() => { activeTab = 'builder'; draw(); }, 650);
          }
        } else {
          combo = 0;
          pickedLeft = null;
          pickedRight = null;
          matchMsg = isAr ? 'ليست مطابقة — جرّب زوجًا آخر!' : 'Not a match — try another pair!';
          playClickFx();
          draw();
          window.requestAnimationFrame(() => triggerElementShake(root));
          return;
        }
        draw();
      };

      bodyNode = el(
        'div',
        { className: 'duo-drill-body' },
        el('strong', { className: 'duo-drill-prompt' }, pack.matchTitle),
        el(
          'div',
          { className: 'duo-match-grid' },
          el(
            'div',
            { className: 'duo-match-col' },
            leftCards.map((item) => {
              const isMatched = matchedIds.has(item.id);
              const isSel = pickedLeft === item.id;
              return el(
                'button',
                {
                  type: 'button',
                  disabled: isMatched,
                  className: isMatched ? 'duo-pair-btn duo-pair-btn--done' : isSel ? 'duo-pair-btn duo-pair-btn--sel' : 'duo-pair-btn',
                  onClick: (e) => {
                    pickedLeft = isSel ? null : item.id;
                    tryResolvePair(e.currentTarget);
                  }
                },
                el('bdi', {}, item.label)
              );
            })
          ),
          el(
            'div',
            { className: 'duo-match-col' },
            rightCards.map((item) => {
              const isMatched = matchedIds.has(item.id);
              const isSel = pickedRight === item.id;
              return el(
                'button',
                {
                  type: 'button',
                  disabled: isMatched,
                  className: isMatched ? 'duo-pair-btn duo-pair-btn--done' : isSel ? 'duo-pair-btn duo-pair-btn--sel' : 'duo-pair-btn',
                  onClick: (e) => {
                    pickedRight = isSel ? null : item.id;
                    tryResolvePair(e.currentTarget);
                  }
                },
                el('bdi', {}, item.label)
              );
            })
          )
        ),
        matchMsg ? el('p', { className: 'ctf-feedback ctf-feedback--err', role: 'status' }, matchMsg) : null,
        matchDone ? el('p', { className: 'ctf-feedback ctf-feedback--ok' }, isAr ? 'ممتاز! وصلت كل الأزواج بنجاح ✓' : 'Awesome! All pairs matched ✓') : null
      );
    } else if (activeTab === 'builder') {
      const usedSet = new Set(chosenTokens.map((t) => t.uid));

      bodyNode = el(
        'div',
        { className: 'duo-drill-body' },
        el('strong', { className: 'duo-drill-prompt' }, pack.builderTitle),
        el(
          'div',
          { className: builderDone ? 'duo-builder-tray duo-builder-tray--done' : 'duo-builder-tray', dir: 'ltr' },
          chosenTokens.length === 0
            ? el('span', { className: 'ret-note-text', dir: isAr ? 'rtl' : 'ltr' }, isAr ? 'اضغط على القطع بالأسفل لترتيبها هنا...' : 'Tap tokens below to assemble here...')
            : chosenTokens.map((tok, idx) =>
                el(
                  'button',
                  {
                    type: 'button',
                    disabled: builderDone,
                    className: 'duo-token-chip duo-token-chip--placed text-mono',
                    onClick: () => {
                      chosenTokens.splice(idx, 1);
                      builderFeedback = null;
                      playClickFx();
                      draw();
                    }
                  },
                  tok.text
                )
              )
        ),
        el(
          'div',
          { className: 'duo-word-bank', dir: 'ltr' },
          bankPool.map((tok) => {
            const isUsed = usedSet.has(tok.uid);
            return el(
              'button',
              {
                type: 'button',
                disabled: isUsed || builderDone,
                className: isUsed ? 'duo-token-chip duo-token-chip--used text-mono' : 'duo-token-chip text-mono',
                onClick: () => {
                  chosenTokens.push(tok);
                  builderFeedback = null;
                  playClickFx();
                  draw();
                }
              },
              tok.text
            );
          })
        ),
        el(
          'div',
          { className: 'cluster' },
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
              disabled: chosenTokens.length === 0 || builderDone,
              onClick: (e) => {
                const built = chosenTokens.map((t) => t.text).join(' ');
                const expected = pack.builderTarget.join(' ');
                if (built === expected) {
                  builderDone = true;
                  combo += 1;
                  builderFeedback = { ok: true, msg: isAr ? 'ترتيب سليم 100%! ✓' : 'Exact order! ✓' };
                  checkAllDrillsReward(e.currentTarget);
                  if (!tapDone) {
                    window.setTimeout(() => { activeTab = 'tapbug'; draw(); }, 700);
                  }
                  draw();
                } else {
                  combo = 0;
                  builderFeedback = { ok: false, msg: isAr ? `الترتيب غير دقيق (${pack.builderTarget.length} قطع مطلوبة بدون المشتّتات).` : 'Not quite — check token order and skip distractors.' };
                  playClickFx();
                  draw();
                  window.requestAnimationFrame(() => triggerElementShake(root));
                }
              }
            },
            createIcon('check'),
            el('span', {}, builderDone ? (isAr ? 'صحيح ✓' : 'Verified ✓') : (isAr ? 'تحقق من الترتيب' : 'Check Order'))
          ),
          !builderDone && chosenTokens.length > 0
            ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { chosenTokens.length = 0; builderFeedback = null; draw(); } }, isAr ? 'إفراغ' : 'Clear')
            : null
        ),
        builderFeedback ? el('p', { className: builderFeedback.ok ? 'ctf-feedback ctf-feedback--ok' : 'ctf-feedback ctf-feedback--err', role: 'status' }, builderFeedback.msg) : null
      );
    } else {
      bodyNode = el(
        'div',
        { className: 'duo-drill-body' },
        el('strong', { className: 'duo-drill-prompt' }, pack.tapTitle),
        el(
          'div',
          { className: 'duo-tapbug-box', dir: pack.tapLtr ? 'ltr' : (isAr ? 'rtl' : 'ltr') },
          pack.tapTokens.map((seg, idx) => {
            const isPicked = tapPickedIdx === idx;
            let cls = 'duo-bug-seg';
            if (pack.tapLtr) cls += ' text-mono';
            if (tapDone && seg.bug) cls += ' duo-bug-seg--hit';
            else if (isPicked && !seg.bug) cls += ' duo-bug-seg--miss';
            return el(
              'button',
              {
                type: 'button',
                disabled: tapDone,
                className: cls,
                onClick: (e) => {
                  tapPickedIdx = idx;
                  if (seg.bug) {
                    tapDone = true;
                    combo += 1;
                    checkAllDrillsReward(e.currentTarget);
                    draw();
                  } else {
                    combo = 0;
                    playClickFx();
                    draw();
                    window.requestAnimationFrame(() => triggerElementShake(e.currentTarget));
                  }
                }
              },
              seg.text
            );
          })
        ),
        tapPickedIdx !== null && !tapDone
          ? el('p', { className: 'ctf-feedback ctf-feedback--err', role: 'status' }, isAr ? 'هذا الجزء سليم — ابحث عن الجزء الخطر واضغط عليه.' : 'That part is safe — tap the risky segment.')
          : null,
        tapDone
          ? el('p', { className: 'ctf-feedback ctf-feedback--ok', role: 'status' }, pack.tapExplain)
          : null
      );
    }

    root.append(
      el(
        'div',
        { className: 'cyber-card__header' },
        el(
          'div',
          { className: 'cluster' },
          el('span', { className: 'cyber-badge cyber-badge--cyan' }, createIcon('zap'), el('span', {}, isAr ? `تمارين تفاعلية (${doneCount}/3)` : `Interactive Drills (${doneCount}/3)`)),
          combo >= 2
            ? el('span', { className: 'cyber-badge cyber-badge--amber duo-combo-pill' }, createIcon('flame'), el('bdi', { dir: 'ltr', className: 'text-mono' }, `${combo}x COMBO!`))
            : null
        ),
        el('span', { className: alreadyRewarded ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--purple' }, alreadyRewarded ? '+20 XP ✓' : '+20 XP')
      ),
      el(
        'div',
        { className: 'duo-drill-tabs', role: 'tablist' },
        tabs.map((t) =>
          el(
            'button',
            {
              type: 'button',
              role: 'tab',
              'aria-selected': String(activeTab === t.id),
              className: activeTab === t.id
                ? 'duo-drill-tab duo-drill-tab--active'
                : t.done
                  ? 'duo-drill-tab duo-drill-tab--done'
                  : 'duo-drill-tab',
              onClick: () => { activeTab = t.id; playClickFx(); draw(); }
            },
            t.done ? createIcon('check') : null,
            el('span', {}, t.label)
          )
        )
      ),
      bodyNode
    );
    refreshIcons();
  };

  draw();
  return root;
}

export function createLessonPredictionBox({ lessonId, richLesson, lang = 'ar' }) {
  const isAr = lang === 'ar';
  const hook = richLesson?.intro?.hook || (isAr ? 'توقّع الخطوة الأمنية الأصح قبل قراءة التفاصيل:' : 'Predict the right security principle first:');
  const quiz = richLesson?.lessonQuiz?.[0];
  if (!quiz) return null;

  let picked = null;
  const box = el('div', { className: 'lesson-predict-card' });

  const render = () => {
    clearElement(box);
    const opts = isAr ? (quiz.options || []) : (quiz.optionsEn || quiz.options || []);
    const hasPicked = picked !== null;
    const ok = picked === quiz.correct;

    box.append(
      el('div', { className: 'cyber-card__header' }, el('span', { className: 'cyber-badge cyber-badge--amber' }, createIcon('lightbulb'), el('span', {}, isAr ? 'تحدي سريع: توقّع قبل ما تقرأ' : 'Quick Prediction Challenge'))),
      el('strong', { className: 'p2-quiz-q-title' }, quiz.q || hook),
      el(
        'div',
        { className: 'sq-options-grid' },
        opts.slice(0, 3).map((opt, idx) => {
          let cls = 'sq-option-card';
          let ico = null;
          if (hasPicked) {
            if (idx === quiz.correct) { cls += ' sq-option-card--correct'; ico = createIcon('check'); }
            else if (idx === picked) { cls += ' sq-option-card--wrong'; ico = createIcon('x'); }
            else cls += ' sq-option-card--dim';
          }
          return el(
            'button',
            {
              type: 'button',
              className: cls,
              disabled: hasPicked,
              onClick: () => {
                picked = idx;
                if (idx === quiz.correct) playSuccessFx();
                else playClickFx();
                render();
              }
            },
            el('span', { className: 'sq-opt-letter text-mono', dir: 'ltr' }, String.fromCharCode(65 + idx)),
            el('span', { className: 'sq-opt-text' }, opt),
            el('span', { className: 'sq-opt-indicator', 'aria-hidden': 'true' }, ico)
          );
        })
      ),
      hasPicked
        ? el('p', { className: ok ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err', role: 'status' }, quiz.explain)
        : null
    );
    refreshIcons();
  };

  render();
  return box;
}

export function createLessonVisualLab({ type = 'cia', unitNum = 1, lang = 'ar' }) {
  const isAr = lang === 'ar';
  const host = el('div', { className: 'p2-inline-lab lesson-visual-lab' });

  let stepIdx = 0;
  let httpsOn = true;
  let ciaAttack = 0;
  let ciaShieldOn = false;
  let activePort = '443';
  let sqlPatched = false;
  let hashText = 'CYBER-LAB-2026';
  let chmodBits = { o: 7, g: 5, a: 0 };
  let killStage = 0;

  const draw = () => {
    clearElement(host);

    if (type === 'clientserver') {
      const stages = isAr
        ? ['1. جهازك يرسل الطلب', '2. DNS يترجم الاسم لـ IP', httpsOn ? '3. نفق TLS المشفر يحمي البيانات ✓' : '3. اتصال HTTP مكشوف للسرقة!']
        : ['1. Client initiates request', '2. DNS resolves domain to IP', httpsOn ? '3. Encrypted TLS protects payload ✓' : '3. Plaintext HTTP exposed!'];

      const svgDiagram = svgEl(
        'svg',
        { viewBox: '0 0 360 110', className: 'lesson-vis-svg', 'aria-hidden': 'true' },
        svgEl('line', { x1: 50, y1: 54, x2: 310, y2: 54, stroke: httpsOn ? '#10e88a' : '#ff4d6d', 'stroke-width': 3, 'stroke-dasharray': '7 5', className: 'mission-svg-flow' }),
        ...[
          { x: 50, label: 'CLIENT' },
          { x: 180, label: stepIdx >= 1 ? 'DNS :53' : 'ROUTE' },
          { x: 310, label: httpsOn ? 'HTTPS :443' : 'HTTP :80' }
        ].map((n, i) => {
          const lit = i <= stepIdx;
          const col = lit ? (httpsOn ? '#10e88a' : '#ff4d6d') : '#334155';
          return svgEl(
            'g',
            {},
            svgEl('circle', { cx: n.x, cy: 54, r: 22, fill: '#050b18', stroke: col, 'stroke-width': 2.5 }),
            svgEl('text', { x: n.x, y: 58, fill: '#f8fafc', 'font-size': 9, 'font-weight': 800, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace' }, n.label)
          );
        })
      );

      host.append(
        el('strong', {}, isAr ? 'محاكي رحلة الطلب على الإنترنت:' : 'Live Request Journey Simulator:'),
        svgDiagram,
        el(
          'div',
          { className: 'lab-btn-pair' },
          el('button', { type: 'button', className: httpsOn ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--danger cyber-btn--sm', onClick: () => { playClickFx(); httpsOn = !httpsOn; draw(); } }, createIcon(httpsOn ? 'lock' : 'unlock'), el('span', {}, httpsOn ? 'HTTPS ✓' : 'HTTP')),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { playClickFx(); stepIdx = (stepIdx + 1) % 3; draw(); } }, el('span', {}, isAr ? 'التالي ▶' : 'Next ▶'))
        ),
        el('p', { className: httpsOn ? 'ctf-feedback ctf-feedback--ok' : 'ctf-feedback ctf-feedback--err' }, stages[stepIdx])
      );
      refreshIcons();
      return;
    }

    if (type === 'cia' || type === 'threats' || type === 'account') {
      const scenarios = isAr
        ? [
            { name: 'السرية', bad: 'المهاجم قرأ كلمات المرور غير المشفرة!', fix: 'درع السرية مفعّل: التشفير TLS + 2FA أوقفا التسريب ✓' },
            { name: 'السلامة', bad: 'المهاجم عدّل مبلغ الفاتورة من 50 إلى 5000!', fix: 'درع السلامة مفعّل: بصمة SHA-256 كشفت التلاعب فورًا ✓' },
            { name: 'التوافر', bad: 'هجوم DDoS أسقط الخادم وتوقفت الخدمة!', fix: 'درع التوافر مفعّل: WAF + CDN + النسخ الاحتياطي أبقوا النظام يعمل ✓' }
          ]
        : [
            { name: 'Confidentiality', bad: 'Plaintext credentials exposed!', fix: 'TLS + 2FA Shield Active ✓' },
            { name: 'Integrity', bad: 'Invoice values altered in transit!', fix: 'SHA-256 Digest Verified ✓' },
            { name: 'Availability', bad: 'Server knocked offline!', fix: 'WAF + Backups Active ✓' }
          ];
      const cur = scenarios[ciaAttack] || scenarios[0];

      host.append(
        el('div', { className: 'cyber-card__header' }, el('strong', {}, isAr ? 'مفاعل مثلث الأمان (CIA):' : 'CIA Triad Reactor:'), el('button', { type: 'button', className: ciaShieldOn ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--danger cyber-btn--sm', onClick: () => { if (!ciaShieldOn) playSuccessFx(); else playClickFx(); ciaShieldOn = !ciaShieldOn; draw(); } }, createIcon(ciaShieldOn ? 'shield-check' : 'shield-alert'), el('span', {}, ciaShieldOn ? (isAr ? 'الدرع مفعّل' : 'Shield On') : (isAr ? 'تفعيل الدرع' : 'Enable Shield')))),
        el('div', { className: 'lab-btn-grid-3' }, scenarios.map((sc, i) => el('button', { type: 'button', className: i === ciaAttack ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { playClickFx(); ciaAttack = i; draw(); } }, sc.name))),
        el('div', { className: ciaShieldOn ? 'calm-sim-screen calm-sim-screen--defense' : 'calm-sim-screen calm-sim-screen--attack' }, el('p', { className: 'calm-sim-outcome' }, ciaShieldOn ? cur.fix : cur.bad))
      );
      refreshIcons();
      return;
    }

    if (type === 'ports') {
      const ports = {
        '443': { safe: true, ar: 'المنفذ 443 (HTTPS): مسموح للزوار — الاتصال مشفر بالكامل بـ TLS 1.3.', en: 'Port 443 (HTTPS): Allowed — encrypted TLS 1.3 traffic.' },
        '22': { safe: true, ar: 'المنفذ 22 (SSH): مسموح للإدارة فقط بمفاتيح SSH وتقييد المحاولات.', en: 'Port 22 (SSH): Admin-only with SSH keys & rate limit.' },
        '80': { safe: false, ar: 'المنفذ 80 (HTTP): غير مشفر! يُحوَّل إجباريًا إلى 443.', en: 'Port 80 (HTTP): Plaintext! Redirect to 443.' },
        '3306': { safe: false, ar: 'المنفذ 3306 (MySQL): مرفوض خارجيًا! قاعدة البيانات للداخل فقط.', en: 'Port 3306 (MySQL): Dropped externally! Internal only.' }
      };
      const pInfo = ports[activePort] || ports['443'];

      host.append(
        el('strong', {}, isAr ? 'اختبر بوابة الجدار الناري لكل منفذ:' : 'Test Firewall Gatekeeper by Port:'),
        el('div', { className: 'lab-btn-grid-4' }, Object.keys(ports).map((p) => el('button', { type: 'button', className: activePort === p ? 'cyber-btn cyber-btn--secondary cyber-btn--sm text-mono' : 'cyber-btn cyber-btn--ghost cyber-btn--sm text-mono', onClick: () => { playClickFx(); activePort = p; draw(); } }, `:${p}`))),
        el('div', { className: pInfo.safe ? 'calm-sim-screen calm-sim-screen--defense' : 'calm-sim-screen calm-sim-screen--attack' }, el('p', { className: 'calm-sim-outcome' }, isAr ? pInfo.ar : pInfo.en))
      );
      refreshIcons();
      return;
    }

    if (type === 'chmod') {
      const roles = isAr
        ? [{ key: 'o', label: 'المالك' }, { key: 'g', label: 'المجموعة' }, { key: 'a', label: 'الآخرون' }]
        : [{ key: 'o', label: 'Owner' }, { key: 'g', label: 'Group' }, { key: 'a', label: 'Others' }];
      const bits = [{ val: 4, sym: 'r (4)' }, { val: 2, sym: 'w (2)' }, { val: 1, sym: 'x (1)' }];
      const code = `${chmodBits.o}${chmodBits.g}${chmodBits.a}`;
      const risky = (chmodBits.a & 2) !== 0;

      host.append(
        el('div', { className: 'cyber-card__header' }, el('strong', {}, isAr ? 'حاسبة صلاحيات Linux' : 'chmod Matrix'), el('bdi', { dir: 'ltr', className: risky ? 'cyber-badge cyber-badge--danger text-mono' : 'cyber-badge cyber-badge--success text-mono' }, `chmod ${code}`)),
        el('div', { className: 'p2-chmod-grid' }, roles.map((r) => el('div', { className: 'p2-chmod-col' }, el('span', { className: 'text-caption', style: { fontWeight: 800 } }, r.label), el('div', { className: 'lab-btn-grid-3' }, bits.map((b) => { const on = (chmodBits[r.key] & b.val) !== 0; return el('button', { type: 'button', className: on ? 'cyber-btn cyber-btn--primary cyber-btn--sm text-mono' : 'cyber-btn cyber-btn--ghost cyber-btn--sm text-mono', onClick: () => { playClickFx(); chmodBits[r.key] = on ? chmodBits[r.key] & ~b.val : chmodBits[r.key] | b.val; draw(); } }, b.sym); }))))),
        el('p', { className: risky ? 'ctf-feedback ctf-feedback--err' : 'ctf-feedback ctf-feedback--ok' }, risky ? (isAr ? 'خطر! منحت الغرباء صلاحية الكتابة.' : 'Risk! Others can write.') : (isAr ? 'صلاحية آمنة ✓' : 'Safe permissions ✓'))
      );
      refreshIcons();
      return;
    }

    if (type === 'hash') {
      const d1 = syncSha256Hex(hashText);
      const d2 = syncSha256Hex(`${hashText}!`);
      host.append(
        el('strong', {}, isAr ? 'تجربة بصمة SHA-256:' : 'Live SHA-256 Hash:'),
        el('input', { type: 'text', className: 'ret-daily-input ret-mono', dir: 'ltr', value: hashText, onInput: (e) => { hashText = e.target.value; draw(); } }),
        el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, `Input 1 ("${hashText}"):\n${d1}\n\nInput 2 ("${hashText}!"):\n${d2}`)
      );
      refreshIcons();
      return;
    }

    if (type === 'sqlxss') {
      host.append(
        el('div', { className: 'cyber-card__header' }, el('strong', {}, isAr ? 'محاكي الحقن والترقيع:' : 'SQLi vs Patch:'), el('button', { type: 'button', className: sqlPatched ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--danger cyber-btn--sm', onClick: () => { if (!sqlPatched) playSuccessFx(); else playClickFx(); sqlPatched = !sqlPatched; draw(); } }, sqlPatched ? (isAr ? 'محمي ✓' : 'Patched ✓') : (isAr ? 'مصاب' : 'Vulnerable'))),
        el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, sqlPatched ? `SELECT * FROM users WHERE email = ?;  // Safe ✓` : `SELECT * FROM users WHERE email = '' OR '1'='1'; -- BYPASSED!`)
      );
      refreshIcons();
      return;
    }

    const chain = isAr
      ? [
          { title: '1. الدخول', atk: 'رسالة تصيد أو ثغرة ويب مكشوفة.', def: 'تفعيل MFA + تحديث التطبيقات.' },
          { title: '2. التنفيذ', atk: 'سكربت خفي أو زرع مهمة Cron.', def: 'مراقبة العمليات (EDR) وتقييد الصلاحيات.' },
          { title: '3. التوسع', atk: 'القفز من جهاز الموظف لقاعدة البيانات.', def: 'تقسيم الشبكة (DMZ/DB) ومنع المنافذ.' },
          { title: '4. الاحتواء', atk: 'محاولة تهريب البيانات أو التشفير.', def: 'عزل الشبكة + فحص SHA-256 + استعادة النسخة.' }
        ]
      : [
          { title: '1. Access', atk: 'Phishing lure or unpatched app.', def: 'Enforce MFA + patch endpoints.' },
          { title: '2. Exec', atk: 'Encoded script or hidden cron drop.', def: 'Monitor EDR process trees.' },
          { title: '3. Pivot', atk: 'Moving laterally to database.', def: 'Network segmentation & ACLs.' },
          { title: '4. Contain', atk: 'Data exfiltration attempt.', def: 'EDR isolation + clean restore.' }
        ];
    const cStep = chain[killStage] || chain[0];

    host.append(
      el('strong', {}, isAr ? `سلسلة الهجوم والدفاع (الوحدة ${unitNum}):` : `Kill-Chain & Defense (Unit ${unitNum}):`),
      el('div', { className: 'lab-btn-grid-4' }, chain.map((st, idx) => el('button', { type: 'button', className: idx === killStage ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { playClickFx(); killStage = idx; draw(); } }, st.title))),
      el('div', { className: 'p2-vs-grid' }, el('div', { className: 'calm-vs-box calm-vs-box--attack' }, el('strong', { className: 'calm-vs-title' }, isAr ? 'الهجوم' : 'Attack'), el('p', { className: 'ret-note-text' }, cStep.atk)), el('div', { className: 'calm-vs-box calm-vs-box--defense' }, el('strong', { className: 'calm-vs-title' }, isAr ? 'الدفاع' : 'Defense'), el('p', { className: 'ret-note-text' }, cStep.def)))
    );
    refreshIcons();
  };

  draw();
  return host;
}