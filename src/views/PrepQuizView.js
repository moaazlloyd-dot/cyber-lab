import { el, clearElement } from '../core/dom.js';
import securityPlusQuestions from '../data/securityPlusBank.json';
import { getProgress, recordPrepAnswer } from '../core/dataStore.js';
import { setPendingFocusUnit } from '../core/mockBlueprint.js';
import { createIcon, refreshIcons } from '../core/icons.js';

const DOMAIN_REVIEW_UNIT = {
  threats: { unitNum: 1, ar: 'الوحدة 1 و 6 (التهديدات والويب)', en: 'Units 1 & 6 (Threats & Web)' },
  network: { unitNum: 2, ar: 'الوحدة 2 و 11 (الشبكات)', en: 'Units 2 & 11 (Networking)' },
  crypto: { unitNum: 7, ar: 'الوحدة 7 (التشفير والتجزئة)', en: 'Unit 7 (Cryptography)' },
  soc: { unitNum: 12, ar: 'الوحدة 12 (عمليات SOC)', en: 'Unit 12 (SOC Operations)' }
};

function formatTimer(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function createPrepQuizView({ lang = 'ar', onNavigate } = {}) {
  const isAr = lang === 'ar';
  let selectedDomainKey = 'all';
  let viewMode = 'step'; // 'step' | 'all' | 'mock'
  let qStepIdx = 0;
  const answers = new Map();

  let mockStatus = 'idle'; // 'idle' | 'running' | 'finished'
  let mockSecondsLeft = 600;
  let mockTimer = null;
  const mockAnswers = new Map();

  const root = el('div', { className: 'app-workspace p2-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });

  const domains = [
    { key: 'all', ar: 'الكل', en: 'All', color: 'var(--color-cyan-400)' },
    { key: 'threats', ar: 'التهديدات والهجمات', en: 'Threats & Attacks', color: '#ff4d6d' },
    { key: 'network', ar: 'أمن الشبكات', en: 'Network Security', color: '#00f0ff' },
    { key: 'crypto', ar: 'التشفير', en: 'Cryptography', color: '#ffb800' },
    { key: 'soc', ar: 'العمليات والـ SOC', en: 'SOC & Operations', color: '#a855f7' }
  ];

  const prevChevron = isAr ? 'chevron-right' : 'chevron-left';
  const nextChevron = isAr ? 'chevron-left' : 'chevron-right';

  const stopMockTimer = () => {
    if (mockTimer) {
      window.clearInterval(mockTimer);
      mockTimer = null;
    }
  };

  const finishMockExam = () => {
    stopMockTimer();
    mockStatus = 'finished';
    securityPlusQuestions.forEach((q) => {
      if (mockAnswers.has(q.id)) {
        const cIdx = q.correct ?? q.correctIndex;
        recordPrepAnswer(q.id, mockAnswers.get(q.id) === cIdx);
      }
    });
    draw();
  };

  const startMockExam = () => {
    stopMockTimer();
    mockAnswers.clear();
    mockSecondsLeft = 600;
    mockStatus = 'running';
    draw();
  };

  const renderQuestionCard = (q, idx, total) => {
    const picked = answers.get(q.id);
    const hasAnswered = picked !== undefined;
    const correctIdx = q.correct ?? q.correctIndex;
    const qText = isAr ? (q.q || q.question) : (q.qEn || q.q);
    const opts = isAr ? q.options : (q.optionsEn || q.options);
    const explainText = isAr ? (q.explain || q.explanation) : (q.explainEn || q.explain);
    const domainText = isAr ? q.domain : (q.domainEn || q.domain);
    const isOk = picked === correctIdx;

    return el(
      'article',
      { className: 'cyber-card p2-prep-card' },
      el(
        'div',
        { className: 'cyber-card__header' },
        el('span', { className: 'cyber-badge cyber-badge--cyan' }, domainText),
        el('bdi', { dir: 'ltr', className: 'ret-note-text ret-mono' }, `${idx + 1} / ${total}`)
      ),
      el('p', { className: 'p2-quiz-q-title' }, qText),
      el(
        'div',
        { className: 'p2-quiz-options' },
        opts.map((optText, optIdx) => {
          let cls = 'p2-quiz-opt';
          if (hasAnswered) {
            if (optIdx === correctIdx) cls += ' p2-quiz-opt--correct';
            else if (optIdx === picked) cls += ' p2-quiz-opt--wrong';
          }
          return el(
            'button',
            {
              type: 'button',
              className: cls,
              disabled: hasAnswered,
              onClick: () => {
                answers.set(q.id, optIdx);
                recordPrepAnswer(q.id, optIdx === correctIdx);
                draw();
              }
            },
            `${String.fromCharCode(65 + optIdx)}. ${optText}`
          );
        })
      ),
      hasAnswered
        ? el(
            'div',
            { className: isOk ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err', role: 'status' },
            el('strong', {}, isOk ? (isAr ? 'إجابة صحيحة (+15 XP لأول حل): ' : 'Correct (+15 XP first solve): ') : (isAr ? 'إجابة غير صحيحة: ' : 'Incorrect: ')),
            el('span', {}, explainText),
            !isOk
              ? el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn cyber-btn--secondary cyber-btn--sm',
                    style: { marginTop: '0.55rem' },
                    onClick: () => {
                      window.dispatchEvent(
                        new CustomEvent('cyberlab:open-mentor', {
                          detail: {
                            prompt: `${isAr ? 'اشرح لي خطئي في هذا السؤال:' : 'Explain why I missed this:'} ${qText}`
                          }
                        })
                      );
                    }
                  },
                  createIcon('sparkles'),
                  el('span', {}, isAr ? 'اسأل AI Mentor عن خطئي' : 'Ask AI Mentor Why')
                )
              : null
          )
        : null
    );
  };

  const renderMockSection = () => {
    const total = securityPlusQuestions.length;

    if (mockStatus === 'idle') {
      return el(
        'section',
        { className: 'cyber-card', style: { alignItems: 'center', textAlign: 'center', paddingBlock: '2rem', gap: '0.9rem' } },
        el('div', { className: 'cyber-card__icon', style: { width: '52px', height: '52px' } }, createIcon('clock')),
        el('h3', { className: 'ret-section-heading' }, isAr ? `محاكاة الامتحان التجريبي (${total} سؤالًا · 10 دقائق)` : `Timed Practice Exam (${total} Questions · 10 Min)`),
        el('p', { className: 'ret-body-text', style: { maxWidth: '52ch' } }, isAr ? 'اختبر نفسك في ظروف امتحان حقيقية: لن تظهر الإجابات إلا بعد التسليم، وبعدها تحصل على تقييم مفصل وتوجيه للوحدات التي تحتاج مراجعة.' : 'Simulate real exam conditions: answers stay hidden until submission, followed by a domain weakness breakdown.'),
        el(
          'button',
          { type: 'button', className: 'cyber-btn cyber-btn--primary ret-btn', onClick: startMockExam },
          createIcon('play'),
          el('span', {}, isAr ? 'بدء الامتحان التجريبي الآن' : 'Start Timed Exam Now')
        )
      );
    }

    if (mockStatus === 'running') {
      const timerBadge = el('bdi', { dir: 'ltr', className: mockSecondsLeft <= 60 ? 'cyber-badge cyber-badge--danger text-mono' : 'cyber-badge cyber-badge--amber text-mono' }, formatTimer(mockSecondsLeft));
      stopMockTimer();
      mockTimer = window.setInterval(() => {
        if (!root.isConnected || mockStatus !== 'running') {
          stopMockTimer();
          return;
        }
        mockSecondsLeft -= 1;
        timerBadge.textContent = formatTimer(Math.max(0, mockSecondsLeft));
        if (mockSecondsLeft <= 60) timerBadge.className = 'cyber-badge cyber-badge--danger text-mono';
        if (mockSecondsLeft <= 0) {
          finishMockExam();
        }
      }, 1000);

      return el(
        'section',
        { className: 'p2-prep-list' },
        el(
          'div',
          { className: 'cyber-card', style: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' } },
          el('div', { className: 'cluster' }, createIcon('clock'), el('strong', {}, isAr ? 'الوقت المتبقي:' : 'Time Remaining:'), timerBadge),
          el(
            'div',
            { className: 'cluster' },
            el('span', { className: 'ret-note-text' }, isAr ? `أجبت ${mockAnswers.size} من ${total}` : `Answered ${mockAnswers.size}/${total}`),
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: finishMockExam }, createIcon('check'), el('span', {}, isAr ? 'تسليم وتصحيح الامتحان' : 'Submit & Grade'))
          )
        ),
        securityPlusQuestions.map((q, idx) => {
          const picked = mockAnswers.get(q.id);
          const qText = isAr ? (q.q || q.question) : (q.qEn || q.q);
          const opts = isAr ? q.options : (q.optionsEn || q.options);
          const domainText = isAr ? q.domain : (q.domainEn || q.domain);
          return el(
            'article',
            { className: 'cyber-card p2-prep-card' },
            el('div', { className: 'cyber-card__header' }, el('span', { className: 'cyber-badge cyber-badge--cyan' }, domainText), el('bdi', { dir: 'ltr', className: 'ret-note-text ret-mono' }, `${idx + 1} / ${total}`)),
            el('p', { className: 'p2-quiz-q-title' }, qText),
            el(
              'div',
              { className: 'p2-quiz-options' },
              opts.map((optText, optIdx) =>
                el(
                  'button',
                  {
                    type: 'button',
                    className: picked === optIdx ? 'p2-quiz-opt p2-quiz-opt--selected' : 'p2-quiz-opt',
                    onClick: () => { mockAnswers.set(q.id, optIdx); draw(); }
                  },
                  `${String.fromCharCode(65 + optIdx)}. ${optText}`
                )
              )
            )
          );
        }),
        el(
          'div',
          { className: 'cyber-card', style: { alignItems: 'center' } },
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary ret-btn', onClick: finishMockExam }, createIcon('check'), el('span', {}, isAr ? 'إنهاء وتسليم الامتحان الآن' : 'Finish & Submit Exam'))
        )
      );
    }

    // mockStatus === 'finished'
    const score = securityPlusQuestions.reduce((acc, q) => {
      const cIdx = q.correct ?? q.correctIndex;
      return acc + (mockAnswers.get(q.id) === cIdx ? 1 : 0);
    }, 0);
    const pct = Math.round((score / total) * 100);
    const passed = pct >= 70;

    const domainResults = domains.slice(1).map((dom) => {
      const qs = securityPlusQuestions.filter((q) => q.domainKey === dom.key);
      const ok = qs.filter((q) => mockAnswers.get(q.id) === (q.correct ?? q.correctIndex)).length;
      const dPct = Math.round((ok / Math.max(1, qs.length)) * 100);
      return { ...dom, ok, total: qs.length, pct: dPct };
    });
    const weakDomains = domainResults.filter((d) => d.pct < 70);

    return el(
      'section',
      { className: 'p2-prep-list' },
      el(
        'article',
        { className: 'cyber-card', style: { borderTop: `3px solid ${passed ? 'var(--color-green-500)' : 'var(--color-amber-400)'}` } },
        el(
          'div',
          { className: 'cyber-card__header' },
          el('div', {}, el('h3', { className: 'ret-page-title' }, passed ? (isAr ? `ممتاز! اجتزت المحاكاة بنسبة ${pct}%` : `Great! Passed with ${pct}%`) : (isAr ? `نتيجتك ${pct}% — تحتاج لمراجعة سريعة` : `Scored ${pct}% — Quick Review Suggested`)), el('p', { className: 'ret-note-text' }, isAr ? `أجبت ${score} إجابة صحيحة من أصل ${total} سؤال` : `${score} correct out of ${total} questions`)),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: startMockExam }, createIcon('play'), el('span', {}, isAr ? 'إعادة الامتحان' : 'Retake Exam'))
        ),
        el(
          'div',
          { className: 'p2-domain-stats-grid' },
          domainResults.map((st) =>
            el(
              'div',
              { className: 'p2-domain-stat-item' },
              el('div', { className: 'p2-domain-stat-item__head' }, el('span', {}, isAr ? st.ar : st.en), el('bdi', { dir: 'ltr', className: 'ret-mono' }, `${st.ok}/${st.total} (${st.pct}%)`)),
              el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${st.pct}%`, background: st.color } }))
            )
          )
        ),
        weakDomains.length > 0 && onNavigate
          ? el(
              'div',
              { className: 'p2-quiz-summary p2-quiz-summary--err' },
              el('strong', {}, isAr ? 'خطة مراجعة مقترحة لنقاط الضعف:' : 'Recommended Review Plan:'),
              el(
                'div',
                { className: 'cluster', style: { marginTop: '0.5rem' } },
                weakDomains.map((wd) => {
                  const rec = DOMAIN_REVIEW_UNIT[wd.key];
                  return el(
                    'button',
                    {
                      type: 'button',
                      className: 'cyber-btn cyber-btn--secondary cyber-btn--sm',
                      onClick: () => {
                        setPendingFocusUnit(rec.unitNum);
                        onNavigate('paths');
                      }
                    },
                    createIcon('book-open'),
                    el('span', {}, isAr ? `راجع ${rec.ar}` : `Review ${rec.en}`)
                  );
                })
              )
            )
          : null
      ),
      securityPlusQuestions.map((q, idx) => {
        const picked = mockAnswers.get(q.id);
        const correctIdx = q.correct ?? q.correctIndex;
        const isOk = picked === correctIdx;
        const qText = isAr ? (q.q || q.question) : (q.qEn || q.q);
        const opts = isAr ? q.options : (q.optionsEn || q.options);
        const explainText = isAr ? (q.explain || q.explanation) : (q.explainEn || q.explain);
        return el(
          'article',
          { className: 'cyber-card p2-prep-card' },
          el('div', { className: 'cyber-card__header' }, el('span', { className: isOk ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--danger' }, isOk ? (isAr ? 'صحيحة ✓' : 'Correct ✓') : (isAr ? 'تحتاج مراجعة' : 'Missed')), el('bdi', { dir: 'ltr', className: 'ret-note-text ret-mono' }, `${idx + 1}/${total}`)),
          el('p', { className: 'p2-quiz-q-title' }, qText),
          el(
            'div',
            { className: 'p2-quiz-options' },
            opts.map((optText, optIdx) => {
              let cls = 'p2-quiz-opt';
              if (optIdx === correctIdx) cls += ' p2-quiz-opt--correct';
              else if (optIdx === picked) cls += ' p2-quiz-opt--wrong';
              return el('button', { type: 'button', className: cls, disabled: true }, `${String.fromCharCode(65 + optIdx)}. ${optText}`);
            })
          ),
          el('p', { className: isOk ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err' }, explainText)
        );
      })
    );
  };

  const draw = () => {
    clearElement(root);
    const progress = getProgress();
    const savedMap = progress.prepQuizAnswered || {};
    const missedIds = new Set(
      Object.entries(savedMap)
        .filter(([, ok]) => ok === false)
        .map(([id]) => id)
    );
    const filtered = securityPlusQuestions.filter((q) => {
      if (selectedDomainKey === 'missed') return missedIds.has(q.id);
      return selectedDomainKey === 'all' || q.domainKey === selectedDomainKey;
    });
    const safeIdx = Math.min(qStepIdx, Math.max(0, filtered.length - 1));

    let correctCount = 0;
    answers.forEach((choiceIdx, qId) => {
      const qObj = securityPlusQuestions.find((item) => item.id === qId);
      const cIdx = qObj ? (qObj.correct ?? qObj.correctIndex) : -1;
      if (qObj && cIdx === choiceIdx) correctCount++;
    });

    const stepPct = filtered.length > 0 ? Math.round(((safeIdx + 1) / filtered.length) * 100) : 0;

    const domainStats = domains.slice(1).map((dom) => {
      const qs = securityPlusQuestions.filter((q) => q.domainKey === dom.key);
      const ok = qs.filter((q) => savedMap[q.id] === true).length;
      return { label: isAr ? dom.ar : dom.en, ok, total: qs.length, color: dom.color };
    });

    root.append(
      el(
        'header',
        { className: 'cyber-card p2-header-bar' },
        el(
          'div',
          {},
          el('h2', { className: 'ret-page-title' }, isAr ? 'بنك الأسئلة التدريبي (' : 'Certification Prep Bank (', el('bdi', { dir: 'ltr', className: 'ret-mono' }, 'Security+'), ')'),
          el('p', { className: 'ret-body-text' }, isAr ? 'أسئلة تدريبية عملية مع شرح فوري وامتحان تجريبي بوقت.' : 'Practical prep questions with instant explanations & a timed mock exam.')
        ),
        el(
          'div',
          { className: 'cluster' },
          el('span', { className: 'cyber-badge cyber-badge--purple' }, isAr ? 'نتيجة الجلسة: ' : 'Session: ', el('bdi', { dir: 'ltr', className: 'ret-mono' }, `${correctCount} / ${answers.size}`)),
          el(
            'div',
            { className: 'p2-mode-switch' },
            el('button', { type: 'button', className: viewMode === 'step' ? 'p2-mode-btn p2-mode-btn--active' : 'p2-mode-btn', onClick: () => { stopMockTimer(); viewMode = 'step'; draw(); } }, isAr ? 'سؤال بسؤال' : 'Step-by-Step'),
            el('button', { type: 'button', className: viewMode === 'all' ? 'p2-mode-btn p2-mode-btn--active' : 'p2-mode-btn', onClick: () => { stopMockTimer(); viewMode = 'all'; draw(); } }, isAr ? 'عرض الكل' : 'Show All'),
            el('button', { type: 'button', className: viewMode === 'mock' ? 'p2-mode-btn p2-mode-btn--active' : 'p2-mode-btn', onClick: () => { viewMode = 'mock'; draw(); } }, isAr ? 'امتحان بوقت (10د)' : 'Timed Exam (10m)')
          )
        )
      ),
      ...(viewMode !== 'mock'
        ? [
            el(
              'div',
              { className: 'p2-domain-chips' },
              domains.map((dom) =>
                el(
                  'button',
                  {
                    type: 'button',
                    className: selectedDomainKey === dom.key ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                    onClick: () => { selectedDomainKey = dom.key; qStepIdx = 0; draw(); }
                  },
                  isAr ? dom.ar : dom.en
                )
              ),
              el(
                'button',
                {
                  type: 'button',
                  className: selectedDomainKey === 'missed' ? 'cyber-btn cyber-btn--danger cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                  onClick: () => { selectedDomainKey = 'missed'; qStepIdx = 0; draw(); }
                },
                createIcon('target'),
                el('span', {}, isAr ? `مراجعة أخطائي (${missedIds.size})` : `Review Missed (${missedIds.size})`)
              ),
              answers.size > 0
                ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { answers.clear(); qStepIdx = 0; draw(); } }, isAr ? 'تصفير الجلسة' : 'Reset')
                : null
            )
          ]
        : []),
      viewMode === 'mock'
        ? renderMockSection()
        : filtered.length === 0
          ? el(
              'section',
              { className: 'cyber-card', style: { alignItems: 'center', textAlign: 'center', paddingBlock: '2rem' } },
              createIcon('shield-check'),
              el('strong', { className: 'ret-section-heading' }, isAr ? 'لا توجد أخطاء مسجلة للمراجعة!' : 'No missed questions to review!'),
              el('p', { className: 'ret-note-text' }, isAr ? 'أحسنت — كل الأسئلة التي جربتها حتى الآن صحيحة أو لم تبدأ بعد.' : 'Great job — zero missed questions pending.')
            )
          : viewMode === 'step'
            ? el(
                'section',
                { className: 'p2-prep-stepper' },
                el(
                  'div',
                  { className: 'p2-prep-progress-bar' },
                  el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${stepPct}%`, background: 'var(--color-cyan-400)' } }))
                ),
                renderQuestionCard(filtered[safeIdx], safeIdx, filtered.length),
                el(
                  'div',
                  { className: 'p2-flashcard-foot' },
                  el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', disabled: safeIdx === 0, onClick: () => { qStepIdx = Math.max(0, safeIdx - 1); draw(); } }, createIcon(prevChevron), el('span', {}, isAr ? 'السابق' : 'Previous')),
                  el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', disabled: safeIdx >= filtered.length - 1, onClick: () => { qStepIdx = Math.min(filtered.length - 1, safeIdx + 1); draw(); } }, el('span', {}, isAr ? 'السؤال التالي' : 'Next'), createIcon(nextChevron))
                )
              )
            : el('section', { className: 'p2-prep-list' }, filtered.map((q, idx) => renderQuestionCard(q, idx, filtered.length))),
      el(
        'section',
        { className: 'cyber-card' },
        el('h3', { className: 'ret-section-heading' }, isAr ? 'مستواك حسب كل مجال' : 'Domain Readiness Breakdown'),
        el(
          'div',
          { className: 'p2-domain-stats-grid' },
          domainStats.map((st) =>
            el(
              'div',
              { className: 'p2-domain-stat-item' },
              el('div', { className: 'p2-domain-stat-item__head' }, el('span', {}, st.label), el('bdi', { dir: 'ltr', className: 'ret-mono' }, `${st.ok}/${st.total}`)),
              el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${Math.round((st.ok / st.total) * 100)}%`, background: st.color } }))
            )
          )
        )
      )
    );
    refreshIcons();
  };

  draw();
  return root;
}