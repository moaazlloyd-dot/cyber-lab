import { el, svgEl, clearElement } from '../core/dom.js';
import securityPlusQuestions from '../data/securityPlusBank.json';
import { getProgress, recordPrepAnswer, resetPrepQuizProgress } from '../core/dataStore.js';
import { setPendingFocusUnit } from '../core/mockBlueprint.js';
import { createIcon, refreshIcons } from '../core/icons.js';

const DOMAIN_REVIEW_UNIT = {
  threats: { unitNum: 1, ar: 'الوحدة 1 و 6 (التهديدات والويب)', en: 'Units 1 & 6 (Threats & Web)' },
  network: { unitNum: 2, ar: 'الوحدة 2 و 11 (الشبكات)', en: 'Units 2 & 11 (Networking)' },
  crypto: { unitNum: 7, ar: 'الوحدة 7 (التشفير والتجزئة)', en: 'Unit 7 (Cryptography)' },
  soc: { unitNum: 12, ar: 'الوحدة 12 (عمليات SOC)', en: 'Unit 12 (SOC Operations)' }
};

const REQUIRED_PRACTICE_COUNT = 3;

function formatTimer(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function createScoreDonutSvg(pct, color) {
  const r = 34;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return svgEl(
    'svg',
    { viewBox: '0 0 84 84', className: 'sq-donut-svg', 'aria-hidden': 'true' },
    svgEl('circle', { cx: 42, cy: 42, r, fill: 'none', stroke: 'rgba(148,163,184,0.18)', 'stroke-width': 6.5 }),
    svgEl('circle', {
      cx: 42, cy: 42, r, fill: 'none', stroke: color, 'stroke-width': 6.5,
      'stroke-linecap': 'round', 'stroke-dasharray': circ.toFixed(1), 'stroke-dashoffset': offset.toFixed(1),
      transform: 'rotate(-90 42 42)'
    })
  );
}

export function createPrepQuizView({ lang = 'ar', onNavigate } = {}) {
  const isAr = lang === 'ar';
  let selectedDomainKey = 'all';
  let viewMode = 'step'; // 'step' | 'all' | 'mock'
  let qStepIdx = 0;
  const syncAnswersFromProgress = () => {
    const p = getProgress();
    const choices = p.prepQuizChoices || {};
    const answered = p.prepQuizAnswered || {};
    const map = new Map();
    for (const q of securityPlusQuestions) {
      if (Number.isInteger(choices[q.id])) {
        map.set(q.id, choices[q.id]);
      } else if (q.id in answered) {
        const cIdx = q.correct ?? q.correctIndex;
        map.set(q.id, answered[q.id] ? cIdx : -1);
      }
    }
    return map;
  };
  let answers = syncAnswersFromProgress();

  let mockStatus = 'idle'; // 'idle' | 'running' | 'finished'
  let mockIdx = 0;
  let mockSecondsLeft = 600;
  let mockTimer = null;
  let rulesAccepted = false;
  let timerBadgeRef = null;
  const mockAnswers = new Map();
  const mockFlagged = new Set();

  const root = el('div', { className: 'app-workspace p2-workspace sq-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });

  const domains = [
    { key: 'all', ar: 'كل المجالات', en: 'All Domains', color: '#22d3ee' },
    { key: 'threats', ar: 'التهديدات والهجمات', en: 'Threats & Attacks', color: '#fb7185' },
    { key: 'network', ar: 'أمن الشبكات', en: 'Network Security', color: '#38bdf8' },
    { key: 'crypto', ar: 'التشفير', en: 'Cryptography', color: '#fbbf24' },
    { key: 'soc', ar: 'العمليات والـ SOC', en: 'SOC & Operations', color: '#a78bfa' }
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
        const pickedIdx = mockAnswers.get(q.id);
        const cIdx = q.correct ?? q.correctIndex;
        recordPrepAnswer(q.id, pickedIdx === cIdx, pickedIdx);
      }
    });
    answers = syncAnswersFromProgress();
    draw();
  };

  const startMockExam = () => {
    stopMockTimer();
    mockAnswers.clear();
    mockFlagged.clear();
    mockIdx = 0;
    mockSecondsLeft = 600;
    mockStatus = 'running';
    mockTimer = window.setInterval(() => {
      if (!root.isConnected || mockStatus !== 'running') {
        stopMockTimer();
        return;
      }
      mockSecondsLeft -= 1;
      if (timerBadgeRef) {
        timerBadgeRef.textContent = formatTimer(Math.max(0, mockSecondsLeft));
        if (mockSecondsLeft <= 60) {
          timerBadgeRef.className = 'cyber-badge cyber-badge--danger text-mono';
        }
      }
      if (mockSecondsLeft <= 0) {
        finishMockExam();
      }
    }, 1000);
    draw();
  };

  const onRouteChangeCleanup = () => {
    if (!root.isConnected) {
      stopMockTimer();
      window.removeEventListener('hashchange', onRouteChangeCleanup);
    }
  };
  window.addEventListener('hashchange', onRouteChangeCleanup);

  const renderSeniorOptionList = ({ opts, pickedIdx, correctIdx, revealResult, disabled, onPick }) =>
    el(
      'div',
      { className: 'sq-options-grid' },
      opts.map((optText, optIdx) => {
        const letter = String.fromCharCode(65 + optIdx);
        let stateClass = 'sq-option-card';
        let stateIcon = null;

        if (revealResult) {
          if (optIdx === correctIdx) {
            stateClass += ' sq-option-card--correct';
            stateIcon = createIcon('check');
          } else if (optIdx === pickedIdx) {
            stateClass += ' sq-option-card--wrong';
            stateIcon = createIcon('x');
          } else {
            stateClass += ' sq-option-card--dim';
          }
        } else if (optIdx === pickedIdx) {
          stateClass += ' sq-option-card--selected';
          stateIcon = createIcon('check');
        }

        return el(
          'button',
          {
            type: 'button',
            className: stateClass,
            disabled,
            onClick: () => onPick && onPick(optIdx)
          },
          el('span', { className: 'sq-opt-letter text-mono', dir: 'ltr' }, letter),
          el('span', { className: 'sq-opt-text' }, optText),
          el('span', { className: 'sq-opt-indicator', 'aria-hidden': 'true' }, stateIcon)
        );
      })
    );

  const renderQuestionCard = (q, idx, total) => {
    const picked = answers.get(q.id);
    const hasAnswered = picked !== undefined;
    const correctIdx = q.correct ?? q.correctIndex;
    const qText = isAr ? (q.q || q.question) : (q.qEn || q.q);
    const opts = isAr ? q.options : (q.optionsEn || q.options);
    const explainText = isAr ? (q.explain || q.explanation) : (q.explainEn || q.explain);
    const domainMeta = domains.find((d) => d.key === q.domainKey) || domains[0];
    const domainText = isAr ? q.domain : (q.domainEn || q.domain);
    const isOk = picked === correctIdx;

    return el(
      'article',
      { className: 'cyber-card sq-question-card', style: { '--sq-dom-c': domainMeta.color } },
      el(
        'div',
        { className: 'sq-q-head' },
        el(
          'div',
          { className: 'cluster' },
          el('span', { className: 'sq-domain-pill' }, el('i', { className: 'sq-dom-dot', 'aria-hidden': 'true' }), el('span', {}, domainText)),
          el('span', { className: 'cyber-badge cyber-badge--purple text-mono', dir: 'ltr' }, '+15 XP')
        ),
        el('bdi', { dir: 'ltr', className: 'sq-q-counter text-mono' }, `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`)
      ),
      el('h3', { className: 'sq-q-title' }, qText),
      renderSeniorOptionList({
        opts,
        pickedIdx: picked,
        correctIdx,
        revealResult: hasAnswered,
        disabled: hasAnswered,
        onPick: (optIdx) => {
          answers.set(q.id, optIdx);
          recordPrepAnswer(q.id, optIdx === correctIdx, optIdx);
          draw();
        }
      }),
      hasAnswered
        ? el(
            'div',
            { className: isOk ? 'sq-explain-card sq-explain-card--ok' : 'sq-explain-card sq-explain-card--err', role: 'status' },
            el(
              'div',
              { className: 'sq-explain-head' },
              el('div', { className: 'cluster' }, createIcon(isOk ? 'shield-check' : 'shield-alert'), el('strong', {}, isOk ? (isAr ? 'إجابة صحيحة — ممتاز!' : 'Correct Answer!') : (isAr ? 'إجابة تحتاج مراجعة' : 'Needs Review'))),
              isOk ? el('span', { className: 'cyber-badge cyber-badge--success text-mono', dir: 'ltr' }, '+15 XP') : null
            ),
            el('p', { className: 'sq-explain-body' }, explainText),
            !isOk
              ? el(
                  'div',
                  { className: 'cluster' },
                  el(
                    'button',
                    {
                      type: 'button',
                      className: 'cyber-btn cyber-btn--secondary cyber-btn--sm',
                      onClick: () => {
                        window.dispatchEvent(
                          new CustomEvent('cyberlab:open-mentor', {
                            detail: { prompt: `${isAr ? 'اشرح لي خطئي في هذا السؤال:' : 'Explain why I missed this:'} ${qText}` }
                          })
                        );
                      }
                    },
                    createIcon('sparkles'),
                    el('span', {}, isAr ? 'اسأل AI Mentor عن خطئي' : 'Ask AI Mentor Why')
                  )
                )
              : null
          )
        : null
    );
  };

  const renderMockSection = (progress) => {
    const total = securityPlusQuestions.length;
    const savedAnsweredCount = Object.keys(progress.prepQuizAnswered || {}).length;
    const prereqMet = savedAnsweredCount >= REQUIRED_PRACTICE_COUNT || (progress.completedUnits || []).length >= 2;
    const canEnterExam = prereqMet && rulesAccepted;

    if (mockStatus === 'idle') {
      const rulesList = isAr
        ? [
            { icon: 'target', title: `الاختبار التمهيدي (${Math.min(REQUIRED_PRACTICE_COUNT, savedAnsweredCount)}/${REQUIRED_PRACTICE_COUNT})`, desc: prereqMet ? 'مكتمل ✓ — مؤهّل لدخول الامتحان.' : `حل ${REQUIRED_PRACTICE_COUNT - savedAnsweredCount} أسئلة في التدريب الموجّه أولًا لفتح الامتحان.`, ok: prereqMet },
            { icon: 'clock', title: 'الوقت والأسئلة', desc: `${total} سؤالًا متعدد الاختيارات في 10 دقائق فقط.`, ok: true },
            { icon: 'lock', title: 'نظام التصحيح', desc: 'تُخفى الإجابات والتفسيرات طوال الامتحان وتظهر بعد التسليم فقط (النجاح من 70%).', ok: true }
          ]
        : [
            { icon: 'target', title: `Practice Gate (${Math.min(REQUIRED_PRACTICE_COUNT, savedAnsweredCount)}/${REQUIRED_PRACTICE_COUNT})`, desc: prereqMet ? 'Cleared ✓ — Eligible to start.' : `Complete ${REQUIRED_PRACTICE_COUNT - savedAnsweredCount} more practice questions first.`, ok: prereqMet },
            { icon: 'clock', title: 'Timing & Format', desc: `${total} MCQs inside a 10-minute timer.`, ok: true },
            { icon: 'lock', title: 'Grading Policy', desc: 'Explanations remain locked until submission (70% pass score).', ok: true }
          ];

      const agreeCheckbox = el('input', {
        type: 'checkbox',
        className: 'sq-checkbox',
        checked: rulesAccepted,
        disabled: !prereqMet,
        onChange: (e) => {
          rulesAccepted = e.target.checked;
          draw();
        }
      });

      return el(
        'section',
        { className: 'cyber-card sq-gate-card' },
        el(
          'div',
          { className: 'sq-gate-head' },
          el('div', { className: 'cyber-card__icon', style: { width: '48px', height: '48px' } }, createIcon(prereqMet ? 'shield-check' : 'lock')),
          el(
            'div',
            {},
            el('span', { className: prereqMet ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--amber' }, prereqMet ? (isAr ? 'بوابة الامتحان مفتوحة ✓' : 'Gate Unlocked ✓') : (isAr ? 'يتطلب شرط التأهيل أولًا' : 'Prerequisite Required')),
            el('h3', { className: 'ret-page-title', style: { marginTop: '0.3rem' } }, isAr ? 'قواعد وشروط الامتحان التجريبي' : 'Mock Exam Rules & Readiness Gate')
          )
        ),
        el(
          'div',
          { className: 'sq-rules-grid' },
          rulesList.map((r) =>
            el(
              'div',
              { className: r.ok ? 'sq-rule-item sq-rule-item--ok' : 'sq-rule-item sq-rule-item--lock' },
              el('span', { className: 'sq-rule-ico' }, createIcon(r.icon)),
              el('div', { className: 'sq-rule-text' }, el('strong', {}, r.title), el('span', { className: 'ret-note-text' }, r.desc))
            )
          )
        ),
        el(
          'label',
          { className: prereqMet ? 'sq-agree-box' : 'sq-agree-box sq-agree-box--disabled' },
          agreeCheckbox,
          el('span', {}, isAr ? 'أقرّ باطلاعي على قواعد الامتحان، والالتزام بالوقت المحدد دون إظهار الإجابات أثناء الحل.' : 'I understand the timed exam rules and that answers remain hidden until final submission.')
        ),
        el(
          'div',
          { className: 'sq-gate-actions' },
          !prereqMet
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--secondary ret-btn',
                  onClick: () => { viewMode = 'step'; draw(); }
                },
                createIcon('book-open'),
                el('span', {}, isAr ? 'الانتقال للتدريب الموجّه لإكمال الشرط' : 'Go Complete Practice Gate')
              )
            : null,
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--primary ret-btn',
              disabled: !canEnterExam,
              onClick: startMockExam
            },
            createIcon('play'),
            el('span', {}, isAr ? 'دخول قاعة الامتحان الآن (10د)' : 'Enter Exam Room Now (10m)')
          )
        )
      );
    }

    if (mockStatus === 'running') {
      const safeMockIdx = Math.min(mockIdx, total - 1);
      const q = securityPlusQuestions[safeMockIdx];
      const picked = mockAnswers.get(q.id);
      const isFlagged = mockFlagged.has(q.id);
      const qText = isAr ? (q.q || q.question) : (q.qEn || q.q);
      const opts = isAr ? q.options : (q.optionsEn || q.options);
      const domainText = isAr ? q.domain : (q.domainEn || q.domain);

      timerBadgeRef = el(
        'bdi',
        { dir: 'ltr', className: mockSecondsLeft <= 60 ? 'cyber-badge cyber-badge--danger text-mono' : 'cyber-badge cyber-badge--amber text-mono' },
        formatTimer(Math.max(0, mockSecondsLeft))
      );

      return el(
        'div',
        { className: 'sq-exam-shell' },
        el(
          'div',
          { className: 'cyber-card sq-exam-topbar' },
          el('div', { className: 'cluster' }, createIcon('clock'), el('strong', {}, isAr ? 'الوقت المتبقي:' : 'Time Left:'), timerBadgeRef, el('span', { className: 'cyber-badge cyber-badge--cyan text-mono', dir: 'ltr' }, `${mockAnswers.size}/${total}`)),
          el(
            'div',
            { className: 'cluster' },
            el(
              'button',
              {
                type: 'button',
                className: isFlagged ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                onClick: () => {
                  if (isFlagged) mockFlagged.delete(q.id);
                  else mockFlagged.add(q.id);
                  draw();
                }
              },
              createIcon('flag'),
              el('span', {}, isFlagged ? (isAr ? 'مُحدّد للمراجعة ✓' : 'Flagged ✓') : (isAr ? 'تحديد للمراجعة' : 'Flag for Review'))
            ),
            el(
              'button',
              { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: finishMockExam },
              createIcon('check'),
              el('span', {}, isAr ? 'تسليم وإنهاء الامتحان' : 'Submit Exam')
            )
          )
        ),
        el(
          'div',
          { className: 'sq-palette', role: 'navigation', 'aria-label': isAr ? 'خريطة أسئلة الامتحان' : 'Exam Question Palette' },
          securityPlusQuestions.map((item, idx) => {
            const ans = mockAnswers.has(item.id);
            const flg = mockFlagged.has(item.id);
            const cur = idx === safeMockIdx;
            const cls = [
              'sq-pal-dot',
              'text-mono',
              cur ? 'sq-pal-dot--cur' : '',
              ans ? 'sq-pal-dot--ans' : '',
              flg ? 'sq-pal-dot--flag' : ''
            ].filter(Boolean).join(' ');
            return el('button', { type: 'button', className: cls, onClick: () => { mockIdx = idx; draw(); } }, flg ? `${idx + 1}⚑` : String(idx + 1));
          })
        ),
        el(
          'article',
          { className: 'cyber-card sq-question-card' },
          el('div', { className: 'sq-q-head' }, el('span', { className: 'sq-domain-pill' }, domainText), el('bdi', { dir: 'ltr', className: 'sq-q-counter text-mono' }, `${String(safeMockIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`)),
          el('h3', { className: 'sq-q-title' }, qText),
          renderSeniorOptionList({
            opts,
            pickedIdx: picked,
            correctIdx: -1,
            revealResult: false,
            disabled: false,
            onPick: (optIdx) => { mockAnswers.set(q.id, optIdx); draw(); }
          }),
          el(
            'div',
            { className: 'cyber-card__footer' },
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', disabled: safeMockIdx === 0, onClick: () => { mockIdx = Math.max(0, safeMockIdx - 1); draw(); } }, createIcon(prevChevron), el('span', {}, isAr ? 'السابق' : 'Previous')),
            safeMockIdx < total - 1
              ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: () => { mockIdx = Math.min(total - 1, safeMockIdx + 1); draw(); } }, el('span', {}, isAr ? 'السؤال التالي' : 'Next Question'), createIcon(nextChevron))
              : el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: finishMockExam }, createIcon('check'), el('span', {}, isAr ? 'إنهاء وتسليم الامتحان' : 'Finish & Submit'))
          )
        )
      );
    }

    // mockStatus === 'finished'
    const score = securityPlusQuestions.reduce((acc, q) => acc + (mockAnswers.get(q.id) === (q.correct ?? q.correctIndex) ? 1 : 0), 0);
    const pct = Math.round((score / total) * 100);
    const passed = pct >= 70;
    const scoreColor = passed ? '#10e88a' : '#fbbf24';

    const domainResults = domains.slice(1).map((dom) => {
      const qs = securityPlusQuestions.filter((q) => q.domainKey === dom.key);
      const ok = qs.filter((q) => mockAnswers.get(q.id) === (q.correct ?? q.correctIndex)).length;
      return { ...dom, ok, total: qs.length, pct: Math.round((ok / Math.max(1, qs.length)) * 100) };
    });
    const weakDomains = domainResults.filter((d) => d.pct < 70);

    return el(
      'section',
      { className: 'p2-prep-list' },
      el(
        'article',
        { className: 'cyber-card sq-result-hero', style: { '--sq-res-c': scoreColor } },
        el(
          'div',
          { className: 'sq-result-top' },
          el('div', { className: 'audit-ring-box' }, createScoreDonutSvg(pct, scoreColor), el('bdi', { dir: 'ltr', className: 'audit-ring-num text-mono', style: { color: scoreColor } }, `${pct}%`)),
          el(
            'div',
            { className: 'sq-result-meta' },
            el('span', { className: passed ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--amber' }, passed ? (isAr ? 'ناجح ومجتاز (PASS ✓)' : 'PASSED ✓') : (isAr ? 'تحتاج مراجعة (<70%)' : 'NEEDS REVIEW')),
            el('h3', { className: 'ret-page-title' }, passed ? (isAr ? `نتيجة رائعة: ${score} من ${total}` : `Great Score: ${score} / ${total}`) : (isAr ? `حققت ${score} من ${total}` : `Scored ${score} / ${total}`)),
            el('p', { className: 'ret-note-text' }, isAr ? 'راجع تفصيل أدائك حسب كل مجال بالأدنى، أو اضغط على أي سؤال لمراجعة التفسير.' : 'Review your domain breakdown and full question explanations below.')
          ),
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
              { className: 'sq-explain-card sq-explain-card--err' },
              el('strong', {}, isAr ? 'خطة مراجعة مقترحة:' : 'Recommended Review:'),
              el(
                'div',
                { className: 'cluster' },
                weakDomains.map((wd) => {
                  const rec = DOMAIN_REVIEW_UNIT[wd.key];
                  return el(
                    'button',
                    {
                      type: 'button',
                      className: 'cyber-btn cyber-btn--secondary cyber-btn--sm',
                      onClick: () => { setPendingFocusUnit(rec.unitNum); onNavigate('paths'); }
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
          { className: 'cyber-card sq-question-card' },
          el('div', { className: 'sq-q-head' }, el('span', { className: isOk ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--danger' }, isOk ? (isAr ? 'إجابة صحيحة ✓' : 'Correct ✓') : (isAr ? 'تحتاج مراجعة ✗' : 'Missed ✗')), el('bdi', { dir: 'ltr', className: 'sq-q-counter text-mono' }, `${String(idx + 1).padStart(2, '0')}/${total}`)),
          el('h4', { className: 'sq-q-title' }, qText),
          renderSeniorOptionList({ opts, pickedIdx: picked, correctIdx, revealResult: true, disabled: true }),
          el('div', { className: isOk ? 'sq-explain-card sq-explain-card--ok' : 'sq-explain-card sq-explain-card--err' }, el('p', { className: 'sq-explain-body' }, explainText))
        );
      })
    );
  };

  const draw = () => {
    clearElement(root);
    const progress = getProgress();
    const savedMap = progress.prepQuizAnswered || {};
    const totalSavedDone = Object.keys(savedMap).length;
    const totalSavedCorrect = Object.values(savedMap).filter(Boolean).length;
    const globalAccPct = totalSavedDone ? Math.round((totalSavedCorrect / totalSavedDone) * 100) : 0;

    const missedIds = new Set(Object.entries(savedMap).filter(([, ok]) => ok === false).map(([id]) => id));
    const filtered = securityPlusQuestions.filter((q) => {
      if (selectedDomainKey === 'missed') return missedIds.has(q.id);
      return selectedDomainKey === 'all' || q.domainKey === selectedDomainKey;
    });
    const safeIdx = Math.min(qStepIdx, Math.max(0, filtered.length - 1));
    const gateUnlocked = totalSavedDone >= REQUIRED_PRACTICE_COUNT || (progress.completedUnits || []).length >= 2;

    root.append(
      // Senior Telemetry Header
      el(
        'header',
        { className: 'cyber-card sq-top-header' },
        el(
          'div',
          { className: 'sq-top-info' },
          el(
            'div',
            { className: 'cluster' },
            el('span', { className: 'cyber-badge cyber-badge--cyan text-mono', dir: 'ltr' }, 'SECURITY+ BANK'),
            el('span', { className: 'cyber-badge cyber-badge--success text-mono', dir: 'ltr' }, `${totalSavedCorrect}/${securityPlusQuestions.length} (${globalAccPct}%)`),
            totalSavedDone > 0 && viewMode !== 'mock'
              ? el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                    onClick: () => {
                      resetPrepQuizProgress();
                      answers = new Map();
                      qStepIdx = 0;
                      draw();
                    }
                  },
                  createIcon('x'),
                  el('span', {}, isAr ? 'إعادة التدريب' : 'Reset Practice')
                )
              : null
          ),
          el('h2', { className: 'ret-page-title' }, isAr ? 'بنك الأسئلة والاختبار التفاعلي' : 'Certification Prep Bank & Mock Exam'),
          el('p', { className: 'ret-note-text' }, isAr ? 'تدرّب على الأسئلة حسب المجال، وافتح بوابة الامتحان التجريبي الموقوت بعد إتمام شرط التأهيل.' : 'Practice by domain with instant feedback, then clear the readiness gate to enter the timed exam.')
        ),
        el(
          'div',
          { className: 'p2-mode-switch', role: 'tablist' },
          el('button', { type: 'button', role: 'tab', 'aria-selected': String(viewMode === 'step'), className: viewMode === 'step' ? 'p2-mode-btn p2-mode-btn--active' : 'p2-mode-btn', onClick: () => { stopMockTimer(); viewMode = 'step'; draw(); } }, isAr ? 'تدريب موجّه' : 'Guided Drill'),
          el('button', { type: 'button', role: 'tab', 'aria-selected': String(viewMode === 'all'), className: viewMode === 'all' ? 'p2-mode-btn p2-mode-btn--active' : 'p2-mode-btn', onClick: () => { stopMockTimer(); viewMode = 'all'; draw(); } }, isAr ? 'عرض الكل' : 'All Questions'),
          el(
            'button',
            {
              type: 'button',
              role: 'tab',
              'aria-selected': String(viewMode === 'mock'),
              className: viewMode === 'mock' ? 'p2-mode-btn p2-mode-btn--active' : 'p2-mode-btn',
              onClick: () => { viewMode = 'mock'; draw(); }
            },
            createIcon(gateUnlocked ? 'clock' : 'lock'),
            el('span', {}, isAr ? 'الامتحان التجريبي (10د)' : 'Timed Exam (10m)')
          )
        )
      ),

      ...(viewMode !== 'mock'
        ? [
            // Chic Domain Selector Strip
            el(
              'div',
              { className: 'sq-domain-strip', role: 'tablist' },
              domains.map((dom) => {
                const qs = dom.key === 'all' ? securityPlusQuestions : securityPlusQuestions.filter((q) => q.domainKey === dom.key);
                const ok = qs.filter((q) => savedMap[q.id] === true).length;
                const active = selectedDomainKey === dom.key;
                return el(
                  'button',
                  {
                    type: 'button',
                    role: 'tab',
                    'aria-selected': String(active),
                    className: active ? 'sq-domain-chip sq-domain-chip--active' : 'sq-domain-chip',
                    style: { '--sq-dom-c': dom.color },
                    onClick: () => { selectedDomainKey = dom.key; qStepIdx = 0; draw(); }
                  },
                  el('i', { className: 'sq-dom-dot', 'aria-hidden': 'true' }),
                  el('span', {}, isAr ? dom.ar : dom.en),
                  el('bdi', { dir: 'ltr', className: 'sq-dom-count text-mono' }, `${ok}/${qs.length}`)
                );
              }),
              el(
                'button',
                {
                  type: 'button',
                  className: selectedDomainKey === 'missed' ? 'sq-domain-chip sq-domain-chip--active' : 'sq-domain-chip',
                  style: { '--sq-dom-c': '#fb7185' },
                  onClick: () => { selectedDomainKey = 'missed'; qStepIdx = 0; draw(); }
                },
                createIcon('target'),
                el('span', {}, isAr ? 'أخطائي' : 'Missed'),
                el('bdi', { dir: 'ltr', className: 'sq-dom-count text-mono' }, String(missedIds.size))
              )
            )
          ]
        : []),

      viewMode === 'mock'
        ? renderMockSection(progress)
        : filtered.length === 0
          ? el(
              'section',
              { className: 'cyber-card', style: { alignItems: 'center', textAlign: 'center', paddingBlock: '2rem' } },
              createIcon('shield-check'),
              el('strong', { className: 'ret-section-heading' }, isAr ? 'لا توجد أخطاء مسجّلة للمراجعة!' : 'Zero Missed Questions!'),
              el('p', { className: 'ret-note-text' }, isAr ? 'أحسنت — كل الأسئلة التي أجبت عنها صحيحة أو لم تبدأ بعد.' : 'All attempted questions are correct.')
            )
          : viewMode === 'step'
            ? el(
                'section',
                { className: 'sq-exam-shell' },
                el(
                  'div',
                  { className: 'sq-palette', role: 'navigation', 'aria-label': isAr ? 'أرقام الأسئلة' : 'Question Palette' },
                  filtered.map((qItem, idx) => {
                    const ans = answers.get(qItem.id);
                    const cIdx = qItem.correct ?? qItem.correctIndex;
                    const cls = [
                      'sq-pal-dot',
                      'text-mono',
                      idx === safeIdx ? 'sq-pal-dot--cur' : '',
                      ans !== undefined ? (ans === cIdx ? 'sq-pal-dot--ok' : 'sq-pal-dot--err') : ''
                    ].filter(Boolean).join(' ');
                    return el('button', { type: 'button', className: cls, onClick: () => { qStepIdx = idx; draw(); } }, String(idx + 1));
                  })
                ),
                renderQuestionCard(filtered[safeIdx], safeIdx, filtered.length),
                el(
                  'div',
                  { className: 'p2-flashcard-foot' },
                  el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', disabled: safeIdx === 0, onClick: () => { qStepIdx = Math.max(0, safeIdx - 1); draw(); } }, createIcon(prevChevron), el('span', {}, isAr ? 'السؤال السابق' : 'Previous')),
                  el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', disabled: safeIdx >= filtered.length - 1, onClick: () => { qStepIdx = Math.min(filtered.length - 1, safeIdx + 1); draw(); } }, el('span', {}, isAr ? 'السؤال التالي' : 'Next'), createIcon(nextChevron))
                )
              )
            : el('section', { className: 'p2-prep-list' }, filtered.map((q, idx) => renderQuestionCard(q, idx, filtered.length)))
    );

    refreshIcons();
  };

  draw();
  return root;
}