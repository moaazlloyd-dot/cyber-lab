import { el, clearElement } from '../core/dom.js';
import SECURITY_PLUS_BANK from '../data/securityPlusBank.json';
import { getProgress, recordPrepAnswer } from '../core/dataStore.js';
import { createIcon, refreshIcons } from '../core/icons.js';

export function createPrepQuizView({ lang = 'ar' } = {}) {
  const isAr = lang === 'ar';
  const root = el('div', { className: 'app-workspace p2-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });
  let selectedDomainKey = 'all';
  let viewMode = 'step'; // 'step' | 'all'
  let qStepIdx = 0;
  const sessionChoices = new Map();

  const domains = [
    { key: 'all', ar: 'الكل', en: 'All' },
    { key: 'threats', ar: 'التهديدات والهجمات', en: 'Threats & Attacks' },
    { key: 'network', ar: 'أمن الشبكات', en: 'Network Security' },
    { key: 'crypto', ar: 'التشفير', en: 'Cryptography' },
    { key: 'soc', ar: 'العمليات والـ SOC', en: 'SOC & Operations' }
  ];

  const prevChevron = isAr ? 'chevron-right' : 'chevron-left';
  const nextChevron = isAr ? 'chevron-left' : 'chevron-right';

  const renderQuestionCard = (qItem, idx, total, onAfterPick) => {
    const picked = sessionChoices.get(qItem.id);
    const hasPicked = picked !== undefined;
    const isRight = picked === qItem.correct;
    const options = isAr ? qItem.options : (qItem.optionsEn || qItem.options);
    const questionText = isAr ? qItem.q : (qItem.qEn || qItem.q);
    const explainText = isAr ? qItem.explain : (qItem.explainEn || qItem.explain);
    const domainLabel = isAr ? qItem.domain : (qItem.domainEn || qItem.domain);

    return el(
      'article',
      { className: 'cyber-card p2-prep-card' },
      el(
        'div',
        { className: 'cyber-card__header' },
        el('span', { className: 'cyber-badge cyber-badge--purple' }, domainLabel),
        el('span', { className: 'ret-note-text' }, isAr ? `سؤال ${idx + 1} من ${total}` : `Question ${idx + 1} of ${total}`)
      ),
      el('h3', { className: 'p2-quiz-q-title' }, questionText),
      el(
        'div',
        { className: 'p2-quiz-options' },
        options.map((opt, oIdx) => {
          let cls = 'p2-quiz-opt';
          if (hasPicked) {
            if (oIdx === qItem.correct) cls += ' p2-quiz-opt--correct';
            else if (oIdx === picked) cls += ' p2-quiz-opt--wrong';
          }
          return el(
            'button',
            {
              type: 'button',
              className: cls,
              disabled: hasPicked,
              onClick: () => {
                sessionChoices.set(qItem.id, oIdx);
                recordPrepAnswer(qItem.id, oIdx === qItem.correct);
                onAfterPick();
              }
            },
            opt
          );
        })
      ),
      hasPicked
        ? el(
            'div',
            { className: isRight ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err', role: 'status' },
            el('strong', {}, isRight ? (isAr ? 'إجابة صحيحة (+15 XP لأول حل): ' : 'Correct (+15 XP first solve): ') : (isAr ? 'إجابة غير صحيحة: ' : 'Incorrect: ')),
            el('span', {}, explainText)
          )
        : null
    );
  };

  const draw = () => {
    clearElement(root);
    const progress = getProgress();
    const answeredMap = progress.prepQuizAnswered || {};
    const totalCorrect = Object.values(answeredMap).filter(Boolean).length;
    const totalAnswered = Object.keys(answeredMap).length;

    const filtered = SECURITY_PLUS_BANK.filter(
      (item) => selectedDomainKey === 'all' || item.domainKey === selectedDomainKey
    );
    const safeIdx = Math.min(qStepIdx, Math.max(0, filtered.length - 1));
    const sessionAnsweredCount = filtered.filter((q) => sessionChoices.has(q.id)).length;
    const sessionCorrectCount = filtered.filter((q) => sessionChoices.get(q.id) === q.correct).length;
    const stepPct = filtered.length > 0 ? Math.round(((safeIdx + 1) / filtered.length) * 100) : 0;

    const domainStats = domains.slice(1).map((dom) => {
      const qs = SECURITY_PLUS_BANK.filter((q) => q.domainKey === dom.key);
      const ok = qs.filter((q) => answeredMap[q.id] === true).length;
      return { label: isAr ? dom.ar : dom.en, ok, total: qs.length };
    });

    const mainSection =
      viewMode === 'step' && filtered.length > 0
        ? el(
            'section',
            { className: 'p2-prep-stepper' },
            el(
              'div',
              { className: 'p2-prep-progress-bar' },
              el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${stepPct}%`, background: 'var(--color-cyan-400)' } })),
              el('span', { className: 'ret-note-text' }, isAr ? `نتيجة هذه الجلسة: ${sessionCorrectCount} من ${sessionAnsweredCount}` : `Session score: ${sessionCorrectCount} / ${sessionAnsweredCount}`)
            ),
            renderQuestionCard(filtered[safeIdx], safeIdx, filtered.length, draw),
            el(
              'div',
              { className: 'p2-flashcard-foot' },
              el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                  disabled: safeIdx === 0,
                  onClick: () => { qStepIdx = Math.max(0, safeIdx - 1); draw(); }
                },
                createIcon(prevChevron),
                el('span', {}, isAr ? 'السؤال السابق' : 'Previous')
              ),
              el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                  onClick: () => { sessionChoices.clear(); qStepIdx = 0; draw(); }
                },
                isAr ? 'إعادة الجلسة' : 'Reset Session'
              ),
              el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
                  disabled: safeIdx >= filtered.length - 1,
                  onClick: () => { qStepIdx = Math.min(filtered.length - 1, safeIdx + 1); draw(); }
                },
                el('span', {}, isAr ? 'السؤال التالي' : 'Next Question'),
                createIcon(nextChevron)
              )
            )
          )
        : el(
            'div',
            { className: 'p2-prep-list' },
            filtered.map((qItem, idx) => renderQuestionCard(qItem, idx, filtered.length, draw))
          );

    root.append(
      el(
        'header',
        { className: 'cyber-card p2-header-bar' },
        el(
          'div',
          {},
          el('h2', { className: 'ret-page-title' }, isAr ? 'بنك أسئلة المراجعة للشهادات' : 'Certification Prep Question Bank'),
          el('p', { className: 'ret-body-text' }, isAr ? 'تدرّب على مفاهيم مستوى Security+ سؤالًا بسؤال مع توضيح سبب كل إجابة.' : 'Practice Security+ level concepts question-by-question with full explanations.')
        ),
        el(
          'div',
          { className: 'cluster' },
          el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? `إجمالي الصحيح: ${totalCorrect}/${totalAnswered || SECURITY_PLUS_BANK.length}` : `Total Correct: ${totalCorrect}/${totalAnswered || SECURITY_PLUS_BANK.length}`),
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
        )
      ),
      mainSection,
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
              el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${Math.round((st.ok / st.total) * 100)}%` } }))
            )
          )
        )
      ),
      el('p', { className: 'p2-quiz-disclaimer' }, isAr ? 'ملاحظة: هذه الأسئلة للتدريب والمراجعة الذاتية وليست اختبار شهادة رسميًا.' : 'Note: Practice questions for self-study only, not an official certification exam.')
    );

    refreshIcons();
  };

  draw();
  return root;
}