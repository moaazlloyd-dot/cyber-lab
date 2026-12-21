import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { playClickFx, playSuccessFx } from '../core/soundFx.js';
import { saveOnboardingPrefs, updateProfileMeta, getProgress, saveProgress } from '../core/dataStore.js';
import { JOURNEY_UNITS, setActiveJourneyUnit, setPendingFocusUnit } from '../core/mockBlueprint.js';

const GOALS = [
  {
    id: 'scratch',
    icon: 'book-open',
    color: '#10e88a',
    role: 'Cyber Foundations',
    ar: { title: 'أبدأ من الصفر تمامًا', desc: 'فهم أساسيات الحاسوب والإنترنت والأمن خطوة بخطوة' },
    en: { title: 'Start completely from scratch', desc: 'Learn web, networking, and security step by step' }
  },
  {
    id: 'soc',
    icon: 'activity',
    color: '#22d3ee',
    role: 'SOC Analyst',
    ar: { title: 'أستعد لوظيفة في الأمن السيبراني (SOC)', desc: 'تحليل السجلات، كشف الحوادث، والعمل كمحلل أمني' },
    en: { title: 'Prepare for a Security / SOC role', desc: 'Log triage, incident response, and blue team ops' }
  },
  {
    id: 'pentest',
    icon: 'terminal',
    color: '#a78bfa',
    role: 'Penetration Tester',
    ar: { title: 'أتعلّم Linux والشبكات وتحديات CTF', desc: 'فهم الثغرات عمليًا والتدرّب في الطرفية الآمنة' },
    en: { title: 'Practice Linux, Networking & CTFs', desc: 'Hands-on terminal labs, ports, and safe hacking' }
  },
  {
    id: 'protect',
    icon: 'shield-check',
    color: '#fbbf24',
    role: 'App & Account Security',
    ar: { title: 'حماية حساباتي ومواقعي وتطبيقاتي', desc: 'كشف التصيد، كلمات المرور، وتأمين كود الويب' },
    en: { title: 'Protect my accounts & apps', desc: 'Spot phishing, secure passwords, and patch web flaws' }
  }
];

const LEVELS = [
  {
    id: 'zero',
    startUnit: 0,
    icon: 'sparkles',
    color: '#10e88a',
    ar: { title: 'مبتدئ تمامًا — أول مرة في المجال', desc: 'نبدأ معك من الوحدة 0 (التأسيس الرقمي من الصفر)' },
    en: { title: 'Total Beginner — Brand new to cyber', desc: 'Start at Unit 0 (Zero-to-Basics)' }
  },
  {
    id: 'basics',
    startUnit: 1,
    icon: 'layers',
    color: '#22d3ee',
    ar: { title: 'أعرف أساسيات الإنترنت والكمبيوتر', desc: 'نبدأ من الوحدة 1 (مثلث الأمان CIA وحماية الحسابات)' },
    en: { title: 'I know basic computer & web concepts', desc: 'Start at Unit 1 (CIA Triad & Hygiene)' }
  },
  {
    id: 'intermediate',
    startUnit: 2,
    icon: 'network',
    color: '#a78bfa',
    ar: { title: 'لدي خلفية في الشبكات أو Linux', desc: 'نفتح لك الوحدات الأولى لتبدأ من الوحدة 2 مباشرة' },
    en: { title: 'I know some Networking or Linux', desc: 'Unlock starter units and begin at Unit 2' }
  }
];

const DAILY_TARGETS = [
  {
    id: 'casual',
    minutes: 5,
    streakGoal: 7,
    icon: 'clock',
    color: '#10e88a',
    ar: { title: 'هادئ · 5 دقائق يوميًا', desc: 'عادة خفيفة ومستمرة', badge: 'هدف 7 أيام' },
    en: { title: 'Casual · 5 min / day', desc: 'Easy daily habit', badge: '7-day goal' }
  },
  {
    id: 'regular',
    minutes: 10,
    streakGoal: 14,
    icon: 'flame',
    color: '#22d3ee',
    ar: { title: 'منتظم · 10 دقائق يوميًا', desc: 'توازن ممتاز وتقدم سريع', badge: 'هدف 14 يومًا' },
    en: { title: 'Regular · 10 min / day', desc: 'Balanced daily pace', badge: '14-day goal' }
  },
  {
    id: 'intense',
    minutes: 20,
    streakGoal: 30,
    icon: 'zap',
    color: '#fbbf24',
    ar: { title: 'جاد · 20 دقيقة يوميًا', desc: 'إنجاز المسار كاملًا بسرعة', badge: 'هدف 30 يومًا' },
    en: { title: 'Serious · 20 min / day', desc: 'Fast-track mastery', badge: '30-day goal' }
  }
];

function createCyberMascotSvg(mood = 'ask') {
  const visorColor = mood === 'happy' ? '#10e88a' : '#22d3ee';
  return svgEl(
    'svg',
    { viewBox: '0 0 84 84', className: 'onb-mascot-svg', 'aria-hidden': 'true' },
    svgEl('ellipse', { cx: 42, cy: 76, rx: 22, ry: 4.5, fill: 'rgba(34, 211, 238, 0.22)' }),
    svgEl('path', {
      d: 'M42 10 L68 20 V41 C68 57 56 67 42 72 C28 67 16 57 16 41 V20 Z',
      fill: '#0c162d',
      stroke: visorColor,
      'stroke-width': '3',
      'stroke-linejoin': 'round'
    }),
    svgEl('rect', { x: 25, y: 29, width: 34, height: 18, rx: 9, fill: '#030712', stroke: visorColor, 'stroke-width': '1.6' }),
    mood === 'happy'
      ? [
          svgEl('path', { d: 'M31 38 Q34 33 37 38', fill: 'none', stroke: '#10e88a', 'stroke-width': '2.6', 'stroke-linecap': 'round' }),
          svgEl('path', { d: 'M47 38 Q50 33 53 38', fill: 'none', stroke: '#10e88a', 'stroke-width': '2.6', 'stroke-linecap': 'round' }),
          svgEl('path', { d: 'M36 55 Q42 61 48 55', fill: 'none', stroke: '#10e88a', 'stroke-width': '2.6', 'stroke-linecap': 'round' })
        ]
      : [
          svgEl('circle', { cx: 34, cy: 38, r: 3.4, fill: '#22d3ee' }),
          svgEl('circle', { cx: 50, cy: 38, r: 3.4, fill: '#22d3ee' }),
          svgEl('path', { d: 'M37 56 H47', fill: 'none', stroke: '#22d3ee', 'stroke-width': '2.4', 'stroke-linecap': 'round' })
        ]
  );
}

export function createOnboardingModal({ lang = 'ar', onComplete, onClose }) {
  const isAr = lang === 'ar';
  const nextArrow = isAr ? 'arrow-left' : 'arrow-right';
  const backArrow = isAr ? 'arrow-right' : 'arrow-left';

  let step = 0; // 0: goal, 1: level, 2: daily target, 3: summary
  let pickedGoal = null;
  let pickedLevel = null;
  let pickedDaily = null;

  const screen = el('div', {
    className: 'onb-fs-screen',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': isAr ? 'إعداد خطة التعلم' : 'Learning Plan Setup',
    dir: isAr ? 'rtl' : 'ltr'
  });

  const finishAndClose = (skipOnly = false) => {
    window.removeEventListener('keydown', onEsc);
    document.body.classList.remove('modal-open-lock');

    const goalObj = GOALS.find((g) => g.id === pickedGoal) || GOALS[0];
    const levelObj = LEVELS.find((l) => l.id === pickedLevel) || LEVELS[0];
    const dailyObj = DAILY_TARGETS.find((d) => d.id === pickedDaily) || DAILY_TARGETS[1];

    saveOnboardingPrefs({
      goal: goalObj.id,
      level: levelObj.id,
      dailyMinutes: dailyObj.minutes,
      streakGoal: dailyObj.streakGoal
    });

    if (!skipOnly) {
      updateProfileMeta({ focusRole: goalObj.role });
      try {
        window.localStorage.setItem('cyber_lab_streak_goal_v1', String(dailyObj.streakGoal));
      } catch {}

      const p = getProgress();
      const targetUnitNum = levelObj.startUnit;
      if (targetUnitNum > 0) {
        for (let u = 0; u <= targetUnitNum; u++) {
          if (!p.unlockedUnits.includes(u)) p.unlockedUnits.push(u);
        }
        p.unlockedUnits.sort((a, b) => a - b);
        saveProgress(p);
      }
      setActiveJourneyUnit(targetUnitNum);
      setPendingFocusUnit(targetUnitNum);
      playSuccessFx();
    }

    screen.classList.add('onb-fs-screen--closing');
    window.setTimeout(() => {
      screen.remove();
      if (skipOnly && onClose) onClose();
      else if (onComplete) onComplete({ startUnit: levelObj.startUnit });
    }, 240);
  };

  const onEsc = (e) => {
    if (e.key === 'Escape') finishAndClose(true);
  };

  document.body.classList.add('modal-open-lock');
  window.addEventListener('keydown', onEsc);

  const draw = () => {
    clearElement(screen);
    const pct = step === 0 ? 25 : step === 1 ? 50 : step === 2 ? 75 : 100;
    const goalObj = GOALS.find((g) => g.id === pickedGoal) || GOALS[0];
    const levelObj = LEVELS.find((l) => l.id === pickedLevel) || LEVELS[0];
    const dailyObj = DAILY_TARGETS.find((d) => d.id === pickedDaily) || DAILY_TARGETS[1];
    const recUnit = JOURNEY_UNITS.find((u) => u.num === levelObj.startUnit) || JOURNEY_UNITS[0];

    const canAdvance =
      step === 0 ? Boolean(pickedGoal) :
      step === 1 ? Boolean(pickedLevel) :
      step === 2 ? Boolean(pickedDaily) : true;

    let stageContent = null;

    if (step === 0) {
      stageContent = el(
        'div',
        { className: 'onb-fs-stage' },
        el(
          'div',
          { className: 'onb-mascot-row' },
          createCyberMascotSvg('ask'),
          el('div', { className: 'onb-speech-bubble' }, el('h2', { className: 'onb-fs-question' }, isAr ? 'ليه حابب تتعلّم الأمن السيبراني؟' : 'Why are you learning Cybersecurity?'))
        ),
        el(
          'div',
          { className: 'onb-fs-grid' },
          GOALS.map((g) => {
            const info = g[lang] || g.ar;
            const active = pickedGoal === g.id;
            return el(
              'button',
              {
                type: 'button',
                className: active ? 'onb-duo-card onb-duo-card--active' : 'onb-duo-card',
                style: { '--opt-c': g.color },
                onClick: () => {
                  pickedGoal = g.id;
                  playClickFx();
                  draw();
                }
              },
              el('span', { className: 'onb-opt-ico' }, createIcon(g.icon)),
              el('div', { className: 'onb-opt-text' }, el('strong', {}, info.title), el('span', { className: 'ret-note-text' }, info.desc))
            );
          })
        )
      );
    } else if (step === 1) {
      stageContent = el(
        'div',
        { className: 'onb-fs-stage' },
        el(
          'div',
          { className: 'onb-mascot-row' },
          createCyberMascotSvg('ask'),
          el('div', { className: 'onb-speech-bubble' }, el('h2', { className: 'onb-fs-question' }, isAr ? 'إيه خبرتك الحالية في التقنية والأمن؟' : 'How much cybersecurity do you know?'))
        ),
        el(
          'div',
          { className: 'onb-fs-list' },
          LEVELS.map((lv) => {
            const info = lv[lang] || lv.ar;
            const active = pickedLevel === lv.id;
            return el(
              'button',
              {
                type: 'button',
                className: active ? 'onb-duo-card onb-duo-card--active' : 'onb-duo-card',
                style: { '--opt-c': lv.color },
                onClick: () => {
                  pickedLevel = lv.id;
                  playClickFx();
                  draw();
                }
              },
              el('span', { className: 'onb-opt-ico' }, createIcon(lv.icon)),
              el('div', { className: 'onb-opt-text' }, el('strong', {}, info.title), el('span', { className: 'ret-note-text' }, info.desc))
            );
          })
        )
      );
    } else if (step === 2) {
      stageContent = el(
        'div',
        { className: 'onb-fs-stage' },
        el(
          'div',
          { className: 'onb-mascot-row' },
          createCyberMascotSvg('ask'),
          el('div', { className: 'onb-speech-bubble' }, el('h2', { className: 'onb-fs-question' }, isAr ? 'ما هو هدفك اليومي للتعلّم؟' : 'What is your daily learning goal?'))
        ),
        el(
          'div',
          { className: 'onb-fs-list' },
          DAILY_TARGETS.map((dt) => {
            const info = dt[lang] || dt.ar;
            const active = pickedDaily === dt.id;
            return el(
              'button',
              {
                type: 'button',
                className: active ? 'onb-duo-card onb-duo-card--active' : 'onb-duo-card',
                style: { '--opt-c': dt.color },
                onClick: () => {
                  pickedDaily = dt.id;
                  playClickFx();
                  draw();
                }
              },
              el('span', { className: 'onb-opt-ico' }, createIcon(dt.icon)),
              el('div', { className: 'onb-opt-text' }, el('strong', {}, info.title), el('span', { className: 'ret-note-text' }, info.desc)),
              el('span', { className: 'cyber-badge cyber-badge--amber' }, info.badge)
            );
          })
        )
      );
    } else {
      stageContent = el(
        'div',
        { className: 'onb-fs-stage onb-fs-summary' },
        createCyberMascotSvg('happy'),
        el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? 'تم إعداد مسارك الشخصي ✓' : 'Personal Plan Ready ✓'),
        el('h2', { className: 'onb-fs-question' }, isAr ? 'خطتك جاهزة! يلا نبدأ أول خطوة' : 'Your Plan is Ready! Let’s Begin'),
        el(
          'div',
          { className: 'onb-summary-grid' },
          el('div', { className: 'onb-sum-item' }, el('span', { className: 'ret-note-text' }, isAr ? 'هدفك' : 'Your Goal'), el('strong', {}, (goalObj[lang] || goalObj.ar).title)),
          el('div', { className: 'onb-sum-item' }, el('span', { className: 'ret-note-text' }, isAr ? 'نقطة البداية' : 'Start Point'), el('strong', { style: { color: recUnit.accent } }, `${isAr ? 'الوحدة' : 'Unit'} ${recUnit.num}: ${recUnit[lang].title}`)),
          el('div', { className: 'onb-sum-item' }, el('span', { className: 'ret-note-text' }, isAr ? 'الالتزام اليومي' : 'Daily Target'), el('strong', { style: { color: '#fbbf24' } }, isAr ? `${dailyObj.minutes} دقائق · هدف ${dailyObj.streakGoal} أيام` : `${dailyObj.minutes}m / day · ${dailyObj.streakGoal}d`))
        ),
        el(
          'div',
          { className: 'onb-gift-pill' },
          el('span', {}, isAr ? '🛡️ هدية البداية: معك درع تجميد سلسلة مجاني يحميك لو غبت يومًا!' : '🛡️ Welcome Gift: 1 free Streak Freeze shield added!')
        )
      );
    }

    screen.append(
      el(
        'header',
        { className: 'onb-fs-header' },
        el(
          'div',
          { className: 'onb-fs-header__inner' },
          step > 0
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'cmd-icon-btn',
                  'aria-label': isAr ? 'السابق' : 'Back',
                  onClick: () => { step -= 1; playClickFx(); draw(); }
                },
                createIcon(backArrow)
              )
            : el('span', { className: 'onb-fs-spacer', 'aria-hidden': 'true' }),
          el(
            'div',
            { className: 'onb-fs-progress', role: 'progressbar', 'aria-valuenow': String(pct), 'aria-valuemin': '0', 'aria-valuemax': '100' },
            el('div', { className: 'onb-fs-progress__fill', style: { width: `${pct}%` } })
          ),
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
              onClick: () => finishAndClose(true)
            },
            isAr ? 'تخطي' : 'Skip'
          )
        )
      ),
      el('main', { className: 'onb-fs-body' }, stageContent),
      el(
        'footer',
        { className: 'onb-fs-footer' },
        el(
          'div',
          { className: 'onb-fs-footer__inner' },
          step < 3
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--primary onb-fs-cta',
                  disabled: !canAdvance,
                  onClick: () => {
                    step += 1;
                    if (step === 3) playSuccessFx();
                    else playClickFx();
                    draw();
                  }
                },
                el('span', {}, isAr ? 'متابعة' : 'Continue'),
                createIcon(nextArrow)
              )
            : el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--primary onb-fs-cta',
                  onClick: () => finishAndClose(false)
                },
                createIcon('zap'),
                el('span', {}, isAr ? `ابدأ الوحدة ${recUnit.num} الآن` : `Start Unit ${recUnit.num} Now`),
                createIcon(nextArrow)
              )
        )
      )
    );

    refreshIcons();
  };

  draw();
  return screen;
}