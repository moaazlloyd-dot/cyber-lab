import { el, clearElement } from '../core/dom.js';
import securityPlusQuestions from '../data/securityPlusBank.json';

export function createPracticeBankView() {
  let selectedDomain = 'الكل';
  const answers = new Map();
  const root = el('div', { className: 'app-workspace ret-workspace portal-enter-view', dir: 'rtl' });

  const domains = ['الكل', ...Array.from(new Set(securityPlusQuestions.map((q) => q.domain)))];

  const draw = () => {
    clearElement(root);
    const filtered = securityPlusQuestions.filter((q) => selectedDomain === 'الكل' || q.domain === selectedDomain);
    let correctCount = 0;
    answers.forEach((choiceIdx, qId) => {
      const qObj = securityPlusQuestions.find((item) => item.id === qId);
      const cIdx = qObj ? (qObj.correct ?? qObj.correctIndex) : -1;
      if (qObj && cIdx === choiceIdx) correctCount++;
    });

    root.append(
      el(
        'header',
        { className: 'cyber-card' },
        el(
          'div',
          { className: 'cyber-card__header' },
          el('h2', { className: 'ret-page-title' }, 'بنك الأسئلة التدريبي (بأسلوب ', el('bdi', { dir: 'ltr', className: 'ret-mono' }, 'Security+'), ')'),
          el('span', { className: 'cyber-badge cyber-badge--purple' }, 'النتيجة: ', el('bdi', { dir: 'ltr', className: 'ret-mono' }, `${correctCount} / ${answers.size}`))
        ),
        el('p', { className: 'ret-trust-banner' }, 'إخلاء مسؤولية: هذا بنك أسئلة تدريبي غير رسمي للممارسة والمراجعة فقط، وليس اختبار شهادة معتمدًا.'),
        el(
          'div',
          { className: 'p2-domain-chips' },
          domains.map((dom) =>
            el(
              'button',
              {
                type: 'button',
                className: selectedDomain === dom ? 'cyber-btn cyber-btn--primary ret-btn' : 'cyber-btn ret-btn-outline',
                onClick: () => {
                  selectedDomain = dom;
                  draw();
                }
              },
              dom
            )
          ),
          answers.size > 0
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn ret-btn-outline',
                  onClick: () => {
                    answers.clear();
                    draw();
                  }
                },
                'تصفير الإجابات'
              )
            : null
        )
      ),
      el(
        'section',
        { className: 'p2-prep-list' },
        filtered.map((q, idx) => {
          const picked = answers.get(q.id);
          const hasAnswered = picked !== undefined;
          const correctIdx = q.correct ?? q.correctIndex;
          const qText = q.q || q.question;
          const explainText = q.explain || q.explanation;
          const isOk = picked === correctIdx;

          return el(
            'article',
            { className: 'cyber-card' },
            el(
              'div',
              { className: 'cyber-card__header' },
              el('span', { className: 'cyber-badge cyber-badge--cyan' }, q.domain),
              el('bdi', { dir: 'ltr', className: 'ret-note-text ret-mono' }, `#${idx + 1}`)
            ),
            el('p', { className: 'p2-quiz-q-title' }, qText),
            el(
              'div',
              { className: 'p2-quiz-options' },
              q.options.map((optText, optIdx) => {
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
                  el('strong', {}, isOk ? 'إجابة صحيحة: ' : 'إجابة غير صحيحة: '),
                  el('span', {}, explainText)
                )
              : null
          );
        })
      )
    );
  };

  draw();
  return root;
}