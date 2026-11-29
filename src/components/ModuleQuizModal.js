import { el, svgEl, clearElement } from '../core/dom.js';
import moduleQuizzes from '../data/moduleQuizzes.json';

function closeSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 16 16', className: 'ret-svg', 'aria-hidden': 'true' },
    svgEl('path', {
      d: 'M4 4 L12 12 M12 4 L4 12',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linecap': 'round'
    })
  );
}

export function createModuleQuizModal({ unit, nextUnit, onClose, onPass }) {
  const unitsSource = moduleQuizzes.units || moduleQuizzes;
  const questions = unitsSource[String(unit.num)] || unitsSource['1'] || [];
  const passPercent = moduleQuizzes.passPercent || 60;

  let qIndex = 0;
  let selectedOption = null;
  let score = 0;
  let finished = false;

  const backdrop = el('div', {
    className: 'cyber-modal-backdrop',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'quiz-gate-title',
    dir: 'rtl'
  });

  const onEsc = (e) => {
    if (e.key === 'Escape') handleClose();
  };
  window.addEventListener('keydown', onEsc);

  const handleClose = () => {
    window.removeEventListener('keydown', onEsc);
    backdrop.remove();
    if (onClose) onClose();
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) handleClose();
  });

  const render = () => {
    clearElement(backdrop);

    if (finished || questions.length === 0) {
      const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
      const passed = pct >= passPercent;

      backdrop.append(
        el(
          'div',
          { className: 'cyber-modal p2-quiz-modal' },
          el(
            'div',
            { className: 'cyber-modal__head' },
            el(
              'div',
              {},
              el('span', { className: passed ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--amber' }, passed ? 'ناجح' : 'حاول مجددًا'),
              el('h2', { id: 'quiz-gate-title', className: 'ret-section-heading', style: { marginTop: '0.4rem' } }, `نتيجة امتحان الوحدة ${unit.num}`)
            ),
            el(
              'button',
              { type: 'button', className: 'cmd-icon-btn', 'aria-label': 'إغلاق الاختبار', onClick: handleClose },
              closeSvg()
            )
          ),
          el(
            'div',
            { className: passed ? 'p2-quiz-summary p2-quiz-summary--ok' : 'p2-quiz-summary p2-quiz-summary--err' },
            el('bdi', { dir: 'ltr', className: 'ret-mono', style: { display: 'block', marginBottom: '0.35rem', fontWeight: 800 } }, `${score} / ${questions.length} (${pct}%)`),
            el(
              'p',
              { className: 'ret-body-text' },
              passed
                ? `ممتاز! حققت نسبة النجاح المطلوبة (${passPercent}%+) ويمكنك الآن فتح الوحدة التالية.`
                : `تحتاج إلى ${passPercent}% على الأقل لاجتياز بوابة الوحدة وفتح المرحلة التالية.`
            )
          ),
          el(
            'div',
            { className: 'cyber-card__footer' },
            el('button', { type: 'button', className: 'cyber-btn ret-btn-outline', onClick: handleClose }, 'إغلاق'),
            passed
              ? el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn cyber-btn--primary ret-btn',
                    onClick: () => {
                      window.removeEventListener('keydown', onEsc);
                      backdrop.remove();
                      if (onPass) onPass();
                    }
                  },
                  nextUnit ? `اعتماد النجاح وفتح الوحدة ${nextUnit.num}` : 'اعتماد إنهاء المسار الكامل'
                )
              : el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn cyber-btn--primary ret-btn',
                    onClick: () => {
                      qIndex = 0;
                      selectedOption = null;
                      score = 0;
                      finished = false;
                      render();
                    }
                  },
                  'إعادة المحاولة'
                )
          )
        )
      );
      return;
    }

    const q = questions[qIndex];
    const qText = q.q || q.question;
    const correctIdx = q.correct ?? q.correctIndex;
    const explainText = q.explain || q.explanation;
    const answered = selectedOption !== null;
    const isCorrect = selectedOption === correctIdx;

    backdrop.append(
      el(
        'div',
        { className: 'cyber-modal p2-quiz-modal' },
        el(
          'div',
          { className: 'cyber-modal__head' },
          el(
            'div',
            {},
            el('span', { className: 'cyber-badge cyber-badge--cyan' }, 'السؤال ', el('bdi', { dir: 'ltr', className: 'ret-mono' }, `${qIndex + 1} / ${questions.length}`)),
            el('h2', { id: 'quiz-gate-title', className: 'ret-section-heading', style: { marginTop: '0.4rem' } }, `امتحان الوحدة ${unit.num}: ${unit.ar.title}`)
          ),
          el(
            'button',
            { type: 'button', className: 'cmd-icon-btn', 'aria-label': 'إغلاق الاختبار', onClick: handleClose },
            closeSvg()
          )
        ),
        el('p', { className: 'p2-quiz-q-title' }, qText),
        el(
          'div',
          { className: 'p2-quiz-options', role: 'group', 'aria-label': 'خيارات الإجابة' },
          q.options.map((optText, idx) => {
            let cls = 'p2-quiz-opt';
            if (answered) {
              if (idx === correctIdx) cls += ' p2-quiz-opt--correct';
              else if (idx === selectedOption) cls += ' p2-quiz-opt--wrong';
            }
            return el(
              'button',
              {
                type: 'button',
                className: cls,
                disabled: answered,
                onClick: () => {
                  selectedOption = idx;
                  if (idx === correctIdx) score++;
                  render();
                }
              },
              `${String.fromCharCode(65 + idx)}. ${optText}`
            );
          })
        ),
        answered
          ? el(
              'div',
              { className: isCorrect ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err', role: 'status' },
              el('strong', {}, isCorrect ? 'إجابة صحيحة: ' : 'إجابة غير صحيحة: '),
              el('span', {}, explainText)
            )
          : null,
        el(
          'div',
          { className: 'cyber-card__footer' },
          el('span', { className: 'ret-note-text' }, 'شرط الاجتياز: ', el('bdi', { dir: 'ltr', className: 'ret-mono' }, `${passPercent}%`), ' (+', el('bdi', { dir: 'ltr', className: 'ret-mono' }, `${unit.exam.xp} XP`), ')'),
          answered
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--primary ret-btn',
                  onClick: () => {
                    if (qIndex < questions.length - 1) {
                      qIndex++;
                      selectedOption = null;
                    } else {
                      finished = true;
                    }
                    render();
                  }
                },
                qIndex < questions.length - 1 ? 'السؤال التالي' : 'عرض النتيجة'
              )
            : null
        )
      )
    );
  };

  render();
  return backdrop;
}