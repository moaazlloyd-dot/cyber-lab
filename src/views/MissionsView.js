import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getMissionsCatalog } from '../core/missionsData.js';
import { getProgress, getSession, saveProgress, grantUniqueReward } from '../core/dataStore.js';
import { createBrandLogoSvg } from '../components/BrandLogo.js';

export function createMissionsView({ lang = 'ar', initialMissionId = '', onNavigate } = {}) {
  const isAr = lang === 'ar';
  const nextArrow = isAr ? 'arrow-left' : 'arrow-right';
  const backArrow = isAr ? 'arrow-right' : 'arrow-left';

  const missions = getMissionsCatalog(false);
  let activeId = missions.some((m) => m.id === initialMissionId) ? initialMissionId : '';
  let stepIdx = 0;
  let pickedIdx = null;
  let inspectedLogIdx = null;
  const scoreMap = new Map();
  let completedScreen = false;
  let showCert = false;

  const root = el('div', { className: 'app-workspace p2-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });

  const openMissionRoom = (id) => {
    if (onNavigate) {
      onNavigate('missions', id || '');
      return;
    }
    activeId = id || '';
    stepIdx = 0;
    pickedIdx = null;
    inspectedLogIdx = null;
    completedScreen = false;
    showCert = false;
    draw();
  };

  // =========================================================================
  // Screen 1: Clean Mission / Machine Selector Hub (#/missions)
  // =========================================================================
  const renderMissionHub = (progress) => {
    const solvedIds = progress.completedMissions || [];
    const doneCount = missions.filter((m) => solvedIds.includes(m.id)).length;
    const totalXp = missions.reduce((sum, m) => sum + (m.xp || 0), 0);
    const pct = Math.round((doneCount / Math.max(1, missions.length)) * 100);

    return el(
      'div',
      { className: 'mission-hub-wrap' },
      el(
        'header',
        { className: 'cyber-card cyber-tech-card mission-hub-hero' },
        el('span', { className: 'tech-corner tech-corner--tl', 'aria-hidden': 'true' }),
        el('span', { className: 'tech-corner tech-corner--tr', 'aria-hidden': 'true' }),
        el('span', { className: 'tech-corner tech-corner--bl', 'aria-hidden': 'true' }),
        el('span', { className: 'tech-corner tech-corner--br', 'aria-hidden': 'true' }),
        el('span', { className: 'tech-electric-rail', 'aria-hidden': 'true' }),
        el(
          'div',
          { className: 'cyber-card__header' },
          el(
            'div',
            {},
            el(
              'div',
              { className: 'cluster' },
              el('span', { className: 'tech-live-pill' }, el('i', { className: 'tech-led', 'aria-hidden': 'true' }), el('span', { className: 'text-mono', dir: 'ltr' }, 'CYBER RANGE // MACHINES ONLINE')),
              el('span', { className: 'cyber-badge cyber-badge--purple' }, isAr ? `${doneCount}/${missions.length} مكتملة · ${totalXp} XP` : `${doneCount}/${missions.length} Cleared · ${totalXp} XP`)
            ),
            el('h2', { className: 'ret-page-title', style: { marginTop: '0.45rem' } }, isAr ? 'غرفة المهمات والماشينز السيبرانية' : 'Cyber Missions & Target Machines'),
            el('p', { className: 'ret-body-text' }, isAr ? 'اختر أي مهمة أو جهاز بالأسفل لتفتحه في غرفة تحقيق مستقلة بالكامل بدون تشتيت.' : 'Select any machine or scenario below to launch its dedicated investigation room.')
          ),
          onNavigate
            ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => onNavigate('arsenal') }, createIcon(backArrow), el('span', {}, isAr ? 'الميدان التطبيقي' : 'Practice Lab'))
            : null
        ),
        el('div', { className: 'tech-power-track', 'aria-hidden': 'true' }, el('div', { className: 'tech-power-fill', style: { width: `${Math.max(5, pct)}%` } }))
      ),

      el(
        'section',
        { className: 'mission-pods-grid', 'aria-label': isAr ? 'قائمة المهمات' : 'Missions List' },
        missions.map((m, idx) => {
          const mInfo = m[lang] || m.ar;
          const isDone = solvedIds.includes(m.id);
          const diffTone = m.difficulty === 'hard' || m.difficulty === 'expert' ? 'danger' : 'amber';
          const diffText = m.difficulty === 'hard' ? (isAr ? 'صعب' : 'Hard') : m.difficulty === 'expert' ? (isAr ? 'خبير' : 'Expert') : (isAr ? 'متوسط' : 'Medium');
          const accent = isDone ? '#10e88a' : m.difficulty === 'hard' ? '#a855f7' : '#00f0ff';

          return el(
            'article',
            {
              className: isDone ? 'cyber-tech-card mission-pod-card mission-pod-card--done' : 'cyber-tech-card mission-pod-card',
              style: { '--pod-accent': accent }
            },
            el('span', { className: 'tech-corner tech-corner--tl', 'aria-hidden': 'true' }),
            el('span', { className: 'tech-corner tech-corner--br', 'aria-hidden': 'true' }),
            el('span', { className: 'tech-electric-rail', 'aria-hidden': 'true' }),
            el(
              'div',
              { className: 'mission-pod__top' },
              el(
                'div',
                { className: 'cluster' },
                el('span', { className: 'tech-led', 'aria-hidden': 'true' }),
                el('bdi', { dir: 'ltr', className: 'mission-pod__code text-mono' }, m.code || `MACHINE-0${idx + 1}`),
                el('span', { className: `cyber-badge cyber-badge--${diffTone}` }, diffText)
              ),
              el('span', { className: isDone ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--cyan' }, isDone ? (isAr ? 'مُحتواة ✓' : 'Cleared ✓') : `+${m.xp} XP`)
            ),
            el(
              'div',
              { className: 'mission-pod__body' },
              el('div', { className: 'mission-pod__icon' }, createIcon(isDone ? 'shield-check' : 'server')),
              el(
                'div',
                { className: 'mission-pod__text' },
                el('h3', { className: 'mission-pod__title' }, mInfo.title),
                el('p', { className: 'ret-note-text' }, mInfo.subtitle)
              )
            ),
            el('p', { className: 'mission-pod__story' }, mInfo.story),
            el(
              'div',
              { className: 'mission-pod__meta' },
              el('span', { className: 'cyber-badge cyber-badge--neutral' }, createIcon('target'), el('span', {}, `${m.steps.length} ${isAr ? 'أهداف' : 'Objectives'}`)),
              el('span', { className: 'cyber-badge cyber-badge--neutral' }, createIcon('file-text'), el('span', {}, `${m.evidence.length} ${isAr ? 'أدلة' : 'Logs'}`))
            ),
            el(
              'button',
              {
                type: 'button',
                className: 'cyber-btn cyber-btn--primary ret-btn mission-pod__cta',
                onClick: () => openMissionRoom(m.id)
              },
              createIcon('zap'),
              el('span', {}, isDone ? (isAr ? 'إعادة تشغيل المهمة' : 'Replay Mission') : (isAr ? 'تشغيل المهمة الآن' : 'Launch Mission')),
              createIcon(nextArrow)
            )
          );
        })
      )
    );
  };

  // =========================================================================
  // Screen 2: Dedicated Standalone Mission Room (#/missions/<id>)
  // =========================================================================
  const renderMissionRoom = (mission, progress, session) => {
    const mInfo = mission[lang] || mission.ar;
    const solvedIds = progress.completedMissions || [];
    const isMissionDone = solvedIds.includes(mission.id);
    const holderName = session.isGuest ? (isAr ? 'متدرّب CYBER LAB' : 'CYBER LAB Trainee') : session.displayName;
    const accent = isMissionDone ? '#10e88a' : '#00f0ff';

    // Electric Step Circuit Bar
    const circuitSteps = [];
    mission.steps.forEach((st, i) => {
      const done = completedScreen || i < stepIdx;
      const active = !completedScreen && i === stepIdx;
      circuitSteps.push(
        el(
          'div',
          { className: done ? 'm-circuit-node m-circuit-node--done' : active ? 'm-circuit-node m-circuit-node--active' : 'm-circuit-node' },
          el('span', { className: 'm-circuit-dot text-mono', dir: 'ltr' }, done ? '✓' : `0${i + 1}`),
          el('span', { className: 'm-circuit-label' }, isAr ? st.titleAr : st.titleEn)
        )
      );
      if (i < mission.steps.length - 1) {
        circuitSteps.push(
          el('div', { className: done ? 'm-circuit-wire m-circuit-wire--lit' : 'm-circuit-wire', 'aria-hidden': 'true' })
        );
      }
    });

    let workspaceNode = null;
    if (completedScreen) {
      const rightCount = scoreMap.get(mission.id) || mission.steps.length;
      const pct = Math.round((rightCount / mission.steps.length) * 100);
      workspaceNode = el(
        'section',
        { className: 'cyber-card cyber-tech-card soc-closure-card' },
        el('span', { className: 'tech-electric-rail', 'aria-hidden': 'true' }),
        el('div', { className: 'soc-closure-head' }, el('div', { className: 'soc-closure-icon' }, createIcon('award')), el('div', {}, el('span', { className: 'cyber-badge cyber-badge--success' }, `${mission.code} · ${isAr ? 'مكتملة ⚡' : 'CLEARED ⚡'}`), el('h3', { className: 'ret-page-title', style: { marginTop: '0.3rem' } }, mInfo.title)), el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--purple text-mono' }, `${pct}% · +${mission.xp} XP`)),
        el('p', { className: 'ret-body-text' }, isAr ? 'أتممت جميع مراحل التحقيق والاحتواء في هذه المهمة بنجاح وأغلقت الثغرة.' : 'All investigation and containment stages completed cleanly.'),
        el(
          'div',
          { className: 'cluster' },
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary ret-btn', onClick: () => { showCert = !showCert; draw(); } }, createIcon('award'), el('span', {}, showCert ? (isAr ? 'إخفاء شهادة المهمة' : 'Hide Mission Certificate') : (isAr ? 'عرض شهادة المهمة' : 'View Mission Certificate'))),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost ret-btn', onClick: () => { stepIdx = 0; pickedIdx = null; completedScreen = false; showCert = false; scoreMap.delete(mission.id); draw(); } }, createIcon('play'), el('span', {}, isAr ? 'إعادة المهمة' : 'Replay Mission')),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary ret-btn', onClick: () => openMissionRoom('') }, createIcon(backArrow), el('span', {}, isAr ? 'كل المهمات' : 'All Missions'))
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

      workspaceNode = el(
        'div',
        { className: 'soc-layout' },
        el(
          'section',
          { className: 'cyber-card cyber-tech-card soc-evidence-card' },
          el('span', { className: 'tech-electric-rail', 'aria-hidden': 'true' }),
          el('div', { className: 'cyber-card__header' }, el('div', { className: 'cluster' }, el('span', { className: 'tech-led', 'aria-hidden': 'true' }), el('strong', { className: 'ret-section-heading' }, isAr ? 'وحدة الأدلة الحية (Live Telemetry)' : 'Live Evidence Telemetry')), el('span', { className: 'cyber-badge cyber-badge--cyan' }, mInfo.subtitle)),
          el('div', { className: 'mission-story-panel' }, el('p', { className: 'ret-body-text', style: { color: 'var(--text-primary)' } }, mInfo.story)),
          el('span', { className: 'ret-note-text' }, isAr ? 'اضغط على أي سطر سجل لتحديده وفحصه:' : 'Click any log line to highlight and inspect:'),
          el(
            'div',
            { className: 'soc-logs-stack', dir: 'ltr' },
            mission.evidence.map((ev, eIdx) =>
              el(
                'button',
                {
                  type: 'button',
                  className: inspectedLogIdx === eIdx ? `soc-log-line soc-log-line--${ev.sev.toLowerCase()} soc-log-line--focus text-mono` : `soc-log-line soc-log-line--${ev.sev.toLowerCase()} text-mono`,
                  style: { width: '100%', textAlign: 'left' },
                  onClick: () => { inspectedLogIdx = inspectedLogIdx === eIdx ? null : eIdx; draw(); }
                },
                el('span', { className: 'soc-log-tag' }, ev.sev),
                el('span', { className: 'soc-log-msg' }, ev.line)
              )
            )
          )
        ),
        el(
          'section',
          { className: 'cyber-card cyber-tech-card soc-decision-card' },
          el('span', { className: 'tech-electric-rail', 'aria-hidden': 'true' }),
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
            ? el('div', { className: isCorrect ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err' }, isCorrect ? (isAr ? 'قرار سليم ⚡! تم تنشيط المرحلة التالية.' : 'Spot on ⚡! Next objective energized.') : (isAr ? 'ملاحظة: راجع الأدلة بدقة؛ الخيار الصحيح موضح بالأخضر.' : 'Note: Check the evidence carefully — correct choice highlighted.'))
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

    return el(
      'div',
      { className: 'tool-standalone-wrap' },
      el(
        'header',
        { className: 'cyber-card cyber-tech-card tool-solo-header', style: { '--tool-accent': accent } },
        el('span', { className: 'tech-corner tech-corner--tl', 'aria-hidden': 'true' }),
        el('span', { className: 'tech-corner tech-corner--br', 'aria-hidden': 'true' }),
        el('span', { className: 'tech-electric-rail', 'aria-hidden': 'true' }),
        el(
          'div',
          { className: 'tool-solo-header__top' },
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
              onClick: () => openMissionRoom('')
            },
            createIcon(backArrow),
            el('span', {}, isAr ? 'العودة لقائمة المهمات' : 'All Missions')
          ),
          el(
            'div',
            { className: 'cluster' },
            el('span', { className: 'tech-live-pill' }, el('i', { className: 'tech-led', 'aria-hidden': 'true' }), el('span', { className: 'text-mono', dir: 'ltr' }, `${mission.code} // LIVE`)),
            el('span', { className: isMissionDone ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--amber' }, isMissionDone ? (isAr ? 'مُنجزة ✓' : 'Cleared ✓') : `+${mission.xp} XP`)
          )
        ),
        el(
          'div',
          { className: 'tool-solo-header__main' },
          el('div', { className: 'tool-solo-header__icon' }, createIcon('flag')),
          el(
            'div',
            { className: 'tool-solo-header__text' },
            el('h2', { className: 'ret-page-title' }, mInfo.title),
            el('p', { className: 'ret-body-text' }, mInfo.subtitle)
          )
        ),
        el('div', { className: 'mission-circuit-rail' }, circuitSteps)
      ),
      workspaceNode
    );
  };

  const draw = () => {
    clearElement(root);
    const progress = getProgress();
    const session = getSession();
    const selectedMission = activeId ? missions.find((m) => m.id === activeId) : null;
    root.append(selectedMission ? renderMissionRoom(selectedMission, progress, session) : renderMissionHub(progress));
    refreshIcons();
  };

  draw();
  return root;
}