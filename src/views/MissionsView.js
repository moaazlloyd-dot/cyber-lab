import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getMissionsCatalog } from '../core/missionsData.js';
import { getProgress, getSession, saveProgress, grantUniqueReward } from '../core/dataStore.js';
import { createBrandLogoSvg } from '../components/BrandLogo.js';

export function createMissionsView({ lang = 'ar', onNavigate } = {}) {
  const isAr = lang === 'ar';
  const nextArrow = isAr ? 'arrow-left' : 'arrow-right';
  const missions = getMissionsCatalog(false);
  let activeId = missions[0]?.id || 'mission-001';
  let stepIdx = 0;
  let pickedIdx = null;
  const scoreMap = new Map();
  let completedScreen = false;
  let showCert = false;

  const root = el('div', { className: 'app-workspace p2-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });

  const selectMission = (id) => {
    activeId = id;
    stepIdx = 0;
    pickedIdx = null;
    completedScreen = false;
    showCert = false;
    scoreMap.delete(id);
    draw();
  };

  const draw = () => {
    clearElement(root);
    const progress = getProgress();
    const session = getSession();
    const solvedIds = progress.completedMissions || [];
    const mission = missions.find((m) => m.id === activeId) || missions[0];
    const mInfo = mission[lang] || mission.ar;
    const isMissionDone = solvedIds.includes(mission.id);
    const holderName = session.isGuest ? (isAr ? 'متدرّب CYBER LAB' : 'CYBER LAB Trainee') : session.displayName;

    const missionCards = el(
      'div',
      { className: 'soc-case-grid' },
      missions.map((m) => {
        const info = m[lang] || m.ar;
        const done = solvedIds.includes(m.id);
        const active = m.id === mission.id;
        return el(
          'button',
          {
            type: 'button',
            className: active ? 'soc-case-card soc-case-card--active' : 'soc-case-card',
            onClick: () => selectMission(m.id)
          },
          el('div', { className: 'soc-case-card__top' }, el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, m.code), el('span', { className: done ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--amber' }, done ? (isAr ? 'مُنجزة ✓' : 'Completed ✓') : `+${m.xp} XP`)),
          el('strong', { className: 'soc-case-card__title' }, info.title),
          el('span', { className: 'ret-note-text' }, info.subtitle)
        );
      })
    );

    let mainPanel = null;
    if (completedScreen) {
      const rightCount = scoreMap.get(mission.id) || mission.steps.length;
      const pct = Math.round((rightCount / mission.steps.length) * 100);
      mainPanel = el(
        'section',
        { className: 'cyber-card soc-closure-card' },
        el('div', { className: 'soc-closure-head' }, el('div', { className: 'soc-closure-icon' }, createIcon('award')), el('div', {}, el('span', { className: 'cyber-badge cyber-badge--success' }, `${mission.code} · ${isAr ? 'مكتملة' : 'COMPLETED'}`), el('h3', { className: 'ret-page-title', style: { marginTop: '0.3rem' } }, mInfo.title)), el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--purple text-mono' }, `${pct}% · +${mission.xp} XP`)),
        el('p', { className: 'ret-body-text' }, isAr ? 'أتممت جميع مراحل التحقيق والاحتواء في هذه المهمة بنجاح.' : 'You completed all investigation and containment steps for this mission.'),
        el(
          'div',
          { className: 'cluster' },
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary ret-btn', onClick: () => { showCert = !showCert; draw(); } }, createIcon('award'), el('span', {}, showCert ? (isAr ? 'إخفاء شهادة المهمة' : 'Hide Mission Certificate') : (isAr ? 'عرض شهادة المهمة' : 'View Mission Certificate'))),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost ret-btn', onClick: () => selectMission(mission.id) }, createIcon('play'), el('span', {}, isAr ? 'إعادة المهمة' : 'Replay Mission'))
        ),
        showCert
          ? el(
              'article',
              { className: 'ret-cert-paper', style: { marginTop: '0.5rem' } },
              el('div', { className: 'ret-cert-border', 'aria-hidden': 'true' }),
              createBrandLogoSvg('ret-cert-logo'),
              el('bdi', { dir: 'ltr', className: 'ret-mono ret-cert-brand' }, `CYBER LAB // ${mission.code}`),
              el('h3', { className: 'ret-cert-title' }, mInfo.certTitle),
              el('p', { className: 'ret-cert-holder' }, holderName),
              el('p', { className: 'ret-note-text' }, new Date().toISOString().slice(0, 10)),
              el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => window.print() }, isAr ? 'طباعة / حفظ PDF' : 'Print / Save PDF')
            )
          : null
      );
    } else {
      const step = mission.steps[stepIdx] || mission.steps[0];
      const hasPicked = pickedIdx !== null;
      const isCorrect = pickedIdx === step.correct;
      const opts = isAr ? step.optionsAr : step.optionsEn;

      mainPanel = el(
        'div',
        { className: 'soc-layout' },
        el(
          'section',
          { className: 'cyber-card soc-evidence-card' },
          el('div', { className: 'cyber-card__header' }, el('span', { className: 'cyber-badge cyber-badge--cyan' }, mInfo.subtitle), isMissionDone ? el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? 'مُنجزة ✓' : 'Done ✓') : null),
          el('p', { className: 'ret-body-text' }, mInfo.story),
          el('strong', { className: 'ret-section-heading' }, isAr ? 'الأدلة التفاعلية للمهمة:' : 'Mission Evidence Logs:'),
          el(
            'div',
            { className: 'soc-logs-stack', dir: 'ltr' },
            mission.evidence.map((ev) =>
              el('div', { className: `soc-log-line soc-log-line--${ev.sev.toLowerCase()} text-mono` }, el('span', { className: 'soc-log-tag' }, ev.sev), el('span', { className: 'soc-log-msg' }, ev.line))
            )
          )
        ),
        el(
          'section',
          { className: 'cyber-card soc-decision-card' },
          el('div', { className: 'cyber-card__header' }, el('span', { className: 'cyber-badge cyber-badge--purple' }, isAr ? step.titleAr : step.titleEn), el('bdi', { dir: 'ltr', className: 'ret-note-text text-mono' }, `${stepIdx + 1} / ${mission.steps.length}`)),
          el('p', { className: 'p2-quiz-q-title' }, isAr ? step.promptAr : step.promptEn),
          el('div', { className: 'p2-quiz-options', style: { gridTemplateColumns: '1fr' } }, opts.map((opt, idx) => {
            let cls = 'p2-quiz-opt';
            if (hasPicked) {
              if (idx === step.correct) cls += ' p2-quiz-opt--correct';
              else if (idx === pickedIdx) cls += ' p2-quiz-opt--wrong';
            }
            return el('button', { type: 'button', className: cls, disabled: hasPicked, onClick: () => { pickedIdx = idx; if (idx === step.correct) scoreMap.set(mission.id, (scoreMap.get(mission.id) || 0) + 1); draw(); } }, opt);
          })),
          hasPicked
            ? el('div', { className: isCorrect ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err' }, isCorrect ? (isAr ? 'قرار سليم! تابع للمرحلة التالية.' : 'Correct decision! Proceed to next step.') : (isAr ? 'ملاحظة: راجع الأدلة بدقة؛ الخيار الصحيح موضح بالأخضر.' : 'Note: Check the evidence carefully — correct choice is highlighted.'))
            : null,
          hasPicked
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--primary ret-btn',
                  style: { alignSelf: 'flex-end' },
                  onClick: () => {
                    if (stepIdx < mission.steps.length - 1) {
                      stepIdx += 1;
                      pickedIdx = null;
                      draw();
                    } else {
                      completedScreen = true;
                      const p = getProgress();
                      if (!p.completedMissions.includes(mission.id)) {
                        p.completedMissions.push(mission.id);
                        saveProgress(p);
                      }
                      grantUniqueReward({
                        sourceType: 'mission',
                        sourceId: mission.id,
                        actionType: 'ctf',
                        titleAr: `إتمام ${mission.code}: ${mission.ar.title}`,
                        titleEn: `Completed ${mission.code}`,
                        xpGain: mission.xp
                      });
                      draw();
                    }
                  }
                },
                el('span', {}, stepIdx < mission.steps.length - 1 ? (isAr ? 'الخطوة التالية' : 'Next Objective') : (isAr ? 'إرسال التقرير النهائي' : 'Submit Final Report')),
                createIcon(nextArrow)
              )
            : null
        )
      );
    }

    root.append(
      el(
        'header',
        { className: 'cyber-card p2-header-bar' },
        el('div', {}, el('span', { className: 'cyber-badge cyber-badge--amber' }, 'CYBER MISSION MODE'), el('h2', { className: 'ret-page-title', style: { marginTop: '0.3rem' } }, isAr ? 'وضع المهمات السيبرانية القصصي' : 'Scenario-Based Cyber Missions'), el('p', { className: 'ret-body-text' }, isAr ? 'عِش سيناريوهات حقيقية خطوة بخطوة واحصل على شهادة إتمام لكل مهمة.' : 'Investigate step-by-step security scenarios and earn mission completion certificates.')),
        onNavigate
          ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => onNavigate('arsenal') }, el('span', {}, isAr ? 'الميدان التطبيقي' : 'Practice Lab'))
          : null
      ),
      missionCards,
      mainPanel
    );
    refreshIcons();
  };

  draw();
  return root;
}