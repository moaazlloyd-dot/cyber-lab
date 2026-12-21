import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { playClickFx, playSuccessFx } from '../core/soundFx.js';
import { saveOnboardingPrefs, updateProfileMeta, getProgress, saveProgress } from '../core/dataStore.js';
import { JOURNEY_UNITS, setActiveJourneyUnit, setPendingFocusUnit } from '../core/mockBlueprint.js';
import { createBrandLogoSvg } from './BrandLogo.js';

const GOALS = [
  {
    id: 'scratch',
    icon: 'book-open',
    color: '#10e88a',
    role: 'Cyber Foundations',
    ar: { title: 'أبدأ من الصفر تمامًا', desc: 'أريد فهم أساسيات الحاسوب والإنترنت والأمن خطوة بخطوة' },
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
    ar: { title: 'مبتدئ تمامًا — أول مرة أسمع عن المجال', desc: 'سنبدأ معك من الوحدة 0 (التأسيس الرقمي من الصفر)' },
    en: { title: 'Total Beginner — Brand new to cyber', desc: 'We will start at Unit 0 (Zero-to-Basics)' }
  },
  {
    id: 'basics',
    startUnit: 1,
    icon: 'layers',
    color: '#22d3ee',
    ar: { title: 'أعرف أساسيات الإنترنت والكمبيوتر', desc: 'سنبدأ من الوحدة 1 (مثلث الأمان CIA وحماية الحسابات)' },
    en: { title: 'I know basic computer & web concepts', desc: 'We will start at Unit 1 (CIA Triad & Hygiene)' }
  },
  {
    id: 'intermediate',
    startUnit: 2,
    icon: 'network',
    color: '#a78bfa',
    ar: { title: 'لدي خلفية في الشبكات أو Linux', desc: 'سنفتح لك الوحدات الأولى لتبدأ من الوحدة 2 أو 3 مباشرة' },
    en: { title: 'I know some Networking or Linux', desc: 'We will unlock the starter units up to Unit 2' }
  }
];

const DAILY_TARGETS = [
  {
    id: 'casual',
    minutes: 5,
    streakGoal: 7,
    icon: 'clock',
    color: '#10e88a',
    ar: { title: 'هادئ · 5 دقائق يوميًا', desc: 'مناسب مع الدراسة أو الشغل (هدف سلسلة: 7 أيام)' },
    en: { title: 'Casual · 5 min / day', desc: 'Easy daily habit (7-day streak goal)' }
  },
  {
    id: 'regular',
    minutes: 10,
    streakGoal: 14,
    icon: 'flame',
    color: '#22d3ee',
    ar: { title: 'منتظم · 10 دقائق يوميًا', desc: 'توازن ممتاز وتقدم سريع (هدف سلسلة: 14 يومًا)' },
    en: { title: 'Regular · 10 min / day', desc: 'Balanced daily pace (14-day streak goal)' }
  },
  {
    id: 'intense',
    minutes: 20,
    streakGoal: 30,
    icon: 'zap',
    color: '#fbbf24',
    ar: { title: 'جاد · 20 دقيقة يوميًا', desc: 'إنجاز المسار كاملًا بسرعة (هدف سلسلة: 30 يومًا)' },
    en: { title: 'Serious · 20 min / day', desc: 'Fast-track mastery (30-day streak goal)' }
  }
];

export function createOnboardingModal({ lang = 'ar', onComplete, onClose }) {
  const isAr = lang === 'ar';
  const nextArrow = isAr ? 'arrow-left' : 'arrow-right';
  const backArrow = isAr ? 'arrow-right' : 'arrow-left';

  let step = 0; // 0: goal, 1: level, 2: daily target, 3: ready summary
  let pickedGoal = GOALS[0].id;
  let pickedLevel = LEVELS[0].id;
  let pickedDaily = DAILY_TARGETS[1].id;

  const backdrop = el('div', {
    className: 'cyber-modal-backdrop onb-backdrop',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': isAr ? 'إعداد خطة التعلم' : 'Learning Plan Setup',
    dir: isAr ? 'rtl' : 'ltr'
  });

  const modal = el('div', { className: 'cyber-modal onb-modal' });
  backdrop.append(modal);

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

    backdrop.classList.add('onb-backdrop--closing');
    window.setTimeout(() => {
      backdrop.remove();
      if (skipOnly && onClose) onClose();
      else if (onComplete) onComplete({ startUnit: levelObj.startUnit });
    }, 220);
  };

  const onEsc = (e) => {
    if (e.key === 'Escape') finishAndClose(true);
  };

  document.body.classList.add('modal-open-lock');
  window.addEventListener('keydown', onEsc);

  const draw = () => {
    clearElement(modal);
    const pct = Math.round(((step + 1) / 4) * 100);
    const goalObj = GOALS.find((g) => g.id === pickedGoal) || GOALS[0];
    const levelObj = LEVELS.find((l) => l.id === pickedLevel) || LEVELS[0];
    const dailyObj = DAILY_TARGETS.find((d) => d.id === pickedDaily) || DAILY_TARGETS[1];
    const recUnit = JOURNEY_UNITS.find((u) => u.num === levelObj.startUnit) || JOURNEY_UNITS[0];

    let bodyNode = null;

    if (step === 0) {
      bodyNode = el(
        'div',
        { className: 'onb-step-pane' },
        el('span', { className: 'cyber-badge cyber-badge--cyan' }, isAr ? 'خطوة 1 من 3' : 'Step 1 of 3'),
        el('h2', { className: 'onb-title' }, isAr ? 'ليه حابب تتعلّم الأمن السيبراني؟' : 'Why are you learning Cybersecurity?'),
        el('p', { className: 'ret-note-text' }, isAr ? 'اختر هدفك الرئيسي لنرتّب لك التركيز المناسب.' : 'Pick your main goal so we can tailor your track.'),
        el(
          'div',
          { className: 'onb-options-grid' },
          GOALS.map((g) => {
            const info = g[lang] || g.ar;
            const active = pickedGoal === g.id;
            return el(
              'button',
              {
                type: 'button',
                className: active ? 'onb-opt-card onb-opt-card--active' : 'onb-opt-card',
                style: { '--opt-c': g.color },
                onClick: () => {
                  pickedGoal = g.id;
                  playClickFx();
                  draw();
                }
              },
              el('span', { className: 'onb-opt-ico' }, createIcon(g.icon)),
              el('div', { className: 'onb-opt-text' }, el('strong', {}, info.title), el('span', { className: 'ret-note-text' }, info.desc)),
              el('span', { className: 'onb-opt-check' }, active ? createIcon('check') : null)
            );
          })
        )
      );
    } else if (step === 1) {
      bodyNode = el(
        'div',
        { className: 'onb-step-pane' },
        el('span', { className: 'cyber-badge cyber-badge--purple' }, isAr ? 'خطوة 2 من 3' : 'Step 2 of 3'),
        el('h2', { className: 'onb-title' }, isAr ? 'ما مستواك الحالي في التقنية والأمن؟' : 'What is your current experience level?'),
        el('p', { className: 'ret-note-text' }, isAr ? 'كن صريحًا — نبدأ معك من حيث تقف تمامًا بدون تعقيد.' : 'Be honest — we start right where you are comfortable.'),
        el(
          'div',
          { className: 'onb-options-list' },
          LEVELS.map((lv) => {
            const info = lv[lang] || lv.ar;
            const active = pickedLevel === lv.id;
            return el(
              'button',
              {
                type: 'button',
                className: active ? 'onb-opt-card onb-opt-card--active' : 'onb-opt-card',
                style: { '--opt-c': lv.color },
                onClick: () => {
                  pickedLevel = lv.id;
                  playClickFx();
                  draw();
                }
              },
              el('span', { className: 'onb-opt-ico' }, createIcon(lv.icon)),
              el('div', { className: 'onb-opt-text' }, el('strong', {}, info.title), el('span', { className: 'ret-note-text' }, info.desc)),
              el('span', { className: 'onb-opt-check' }, active ? createIcon('check') : null)
            );
          })
        )
      );
    } else if (step === 2) {
      bodyNode = el(
        'div',
        { className: 'onb-step-pane' },
        el('span', { className: 'cyber-badge cyber-badge--amber' }, isAr ? 'خطوة 3 من 3' : 'Step 3 of 3'),
        el('h2', { className: 'onb-title' }, isAr ? 'كم دقيقة تقدر تلتزم بها يوميًا؟' : 'What is your daily learning goal?'),
        el('p', { className: 'ret-note-text' }, isAr ? 'الاستمرارية اليومية البسيطة أهم من الساعات المتقطعة!' : 'Consistent short daily sessions beat long sporadic ones!'),
        el(
          'div',
          { className: 'onb-options-list' },
          DAILY_TARGETS.map((dt) => {
            const info = dt[lang] || dt.ar;
            const active = pickedDaily === dt.id;
            return el(
              'button',
              {
                type: 'button',
                className: active ? 'onb-opt-card onb-opt-card--active' : 'onb-opt-card',
                style: { '--opt-c': dt.color },
                onClick: () => {
                  pickedDaily = dt.id;
                  playClickFx();
                  draw();
                }
              },
              el('span', { className: 'onb-opt-ico' }, createIcon(dt.icon)),
              el('div', { className: 'onb-opt-text' }, el('strong', {}, info.title), el('span', { className: 'ret-note-text' }, info.desc)),
              el('span', { className: 'onb-opt-check' }, active ? createIcon('check') : null)
            );
          })
        )
      );
    } else {
      bodyNode = el(
        'div',
        { className: 'onb-step-pane onb-summary-pane' },
        el('div', { className: 'onb-ready-crest' }, createIcon('shield-check')),
        el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? 'خطتك الشخصية جاهزة ✓' : 'Your Plan is Ready ✓'),
        el('h2', { className: 'onb-title' }, isAr ? 'أنت جاهز للانطلاق في CYBER LAB!' : 'You Are Ready to Start!'),
        el(
          'div',
          { className: 'onb-summary-grid' },
          el('div', { className: 'onb-sum-item' }, el('span', { className: 'ret-note-text' }, isAr ? 'الهدف' : 'Goal'), el('strong', {}, (goalObj[lang] || goalObj.ar).title)),
          el('div', { className: 'onb-sum-item' }, el('span', { className: 'ret-note-text' }, isAr ? 'نقطة البداية' : 'Start Point'), el('strong', { style: { color: recUnit.accent } }, `${isAr ? 'الوحدة' : 'Unit'} ${recUnit.num}: ${recUnit[lang].title}`)),
          el('div', { className: 'onb-sum-item' }, el('span', { className: 'ret-note-text' }, isAr ? 'الالتزام اليومي' : 'Daily Target'), el('strong', { style: { color: '#fbbf24' } }, isAr ? `${dailyObj.minutes} دقائق · هدف ${dailyObj.streakGoal} أيام` : `${dailyObj.minutes}m / day · ${dailyObj.streakGoal}d goal`))
        ),
        el('p', { className: 'ret-note-text' }, isAr ? '🎁 هدية الترحيب: حصلت على درع تجميد سلسلة مجاني (Streak Freeze) لحماية تقدمك!' : '🎁 Welcome Gift: You received 1 free Streak Freeze shield!')
      );
    }

    modal.append(
      el(
        'div',
        { className: 'onb-topbar' },
        el('div', { className: 'cluster' }, createBrandLogoSvg('onb-logo'), el('span', { className: 'text-mono', dir: 'ltr', style: { fontWeight: 800, fontSize: '0.85rem' } }, 'CYBER LAB')),
        el(
          'div',
          { className: 'onb-progress-track', role: 'progressbar', 'aria-valuenow': String(pct), 'aria-valuemin': '0', 'aria-valuemax': '100' },
          el('div', { className: 'onb-progress-fill', style: { width: `${pct}%` } })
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
      ),
      bodyNode,
      el(
        'div',
        { className: 'onb-footer' },
        step > 0
          ? el(
              'button',
              {
                type: 'button',
                className: 'cyber-btn cyber-btn--ghost cyber-btn--md',
                onClick: () => { step -= 1; playClickFx(); draw(); }
              },
              createIcon(backArrow),
              el('span', {}, isAr ? 'السابق' : 'Back')
            )
          : el('span', {}),
        step < 3
          ? el(
              'button',
              {
                type: 'button',
                className: 'cyber-btn cyber-btn--primary cyber-btn--md',
                onClick: () => {
                  step += 1;
                  if (step === 3) playSuccessFx();
                  else playClickFx();
                  draw();
                }
              },
              el('span', {}, isAr ? 'التالي' : 'Continue'),
              createIcon(nextArrow)
            )
          : el(
              'button',
              {
                type: 'button',
                className: 'cyber-btn cyber-btn--primary cyber-btn--md onb-cta-btn',
                onClick: () => finishAndClose(false)
              },
              createIcon('zap'),
              el('span', {}, isAr ? `ابدأ من الوحدة ${recUnit.num} الآن` : `Start Unit ${recUnit.num} Now`),
              createIcon(nextArrow)
            )
      )
    );

    refreshIcons();
  };

  draw();
  return backdrop;
}