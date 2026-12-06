import { el, clearElement } from '../core/dom.js';
import securityPlusQuestions from '../data/securityPlusBank.json';
import { getProgress, recordPrepAnswer } from '../core/dataStore.js';
import { createIcon, refreshIcons } from '../core/icons.js';

export function createPrepQuizView({ lang = 'ar' } = {}) {
  const isAr = lang === 'ar';
  let selectedDomainKey = 'all';
  let viewMode = 'step'; // 'step' | 'all'
  let qStepIdx = 0;
  const answers = new Map();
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
            el('span', {}, explainText)
          )
        : null
    );
  };

  const draw = () => {
    clearElement(root);
    const progress = getProgress();
    const savedMap = progress.prepQuizAnswered || {};
    const filtered = securityPlusQuestions.filter(
      (q) => selectedDomainKey === 'all' || q.domainKey === selectedDomainKey
    );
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
          el('p', { className: 'ret-body-text' }, isAr ? 'أسئلة تدريبية عملية مع شرح فوري ومؤشر جاهزية لكل مجال.' : 'Practical prep questions with instant explanations and domain readiness tracking.')
        ),
        el(
          'div',
          { className: 'cluster' },
          el('span', { className: 'cyber-badge cyber-badge--purple' }, isAr ? 'نتيجة الجلسة: ' : 'Session: ', el('bdi', { dir: 'ltr', className: 'ret-mono' }, `${correctCount} / ${answers.size}`)),
          el(
            'div',
            { className: 'p2-mode-switch' },
            el('button', { type: 'button', className: viewMode === 'step' ? 'p2-mode-btn p2-mode-btn--active' : 'p2-mode-btn', onClick: () => { viewMode = 'step'; draw(); } }, isAr ? 'سؤال بسؤال' : 'Step-by-Step'),
            el('button', { type: 'button', className: viewMode === 'all' ? 'p2-mode-btn p2-mode-btn--active' : 'p2-mode-btn', onClick: () => { viewMode = 'all'; draw(); } }, isAr ? 'عرض الكل' : 'Show All')
          )
        )
      ),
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
        answers.size > 0
          ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { answers.clear(); qStepIdx = 0; draw(); } }, isAr ? 'تصفير الجلسة' : 'Reset')
          : null
      ),
      viewMode === 'step' && filtered.length > 0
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
      ),
      el('p', { className: 'p2-quiz-disclaimer' }, isAr ? 'إخلاء مسؤولية: هذا بنك أسئلة تدريبي غير رسمي للمراجعة الذاتية فقط.' : 'Disclaimer: Unofficial practice bank for self-study only.')
    );
    refreshIcons();
  };

  draw();
  return root;
}