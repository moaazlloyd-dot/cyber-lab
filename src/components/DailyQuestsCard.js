import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import {
  getDailyQuestsStatus,
  claimDailyQuest,
  getProgress,
  buyStreakFreeze
} from '../core/dataStore.js';
import { playSuccessFx } from '../core/soundFx.js';

export function createDailyQuestsCard({ lang = 'ar', onUpdate } = {}) {
  const isAr = lang === 'ar';
  const card = el('section', { className: 'cyber-card dq-card' });

  const draw = () => {
    clearElement(card);
    const quests = getDailyQuestsStatus();
    const progress = getProgress();
    const freezes = Number(progress.streakFreezes ?? 1);
    const doneQuests = quests.filter((q) => q.cur >= q.target).length;

    card.append(
      el(
        'div',
        { className: 'cyber-card__header' },
        el(
          'div',
          { className: 'cluster' },
          el('h3', { className: 'ret-section-heading' }, isAr ? 'المهام اليومية (Daily Quests)' : 'Daily Quests'),
          el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, `${doneQuests}/${quests.length}`)
        ),
        el(
          'div',
          { className: 'cluster' },
          el('span', { className: 'cyber-badge cyber-badge--amber' }, `🛡️ ${freezes}/3 ${isAr ? 'تجميد سلسلة' : 'Freezes'}`),
          freezes < 3
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                  disabled: progress.xp < 150,
                  title: isAr ? 'يحمي سلسلتك تلقائيًا لو غبت يومًا واحدًا' : 'Protects your streak if you miss 1 day',
                  onClick: () => {
                    const res = buyStreakFreeze(150);
                    if (res.ok) {
                      playSuccessFx();
                      draw();
                      if (onUpdate) onUpdate();
                    }
                  }
                },
                el('span', {}, isAr ? 'شراء درع (-150 XP)' : 'Buy Freeze (-150 XP)')
              )
            : null
        )
      ),
      el(
        'div',
        { className: 'dq-list' },
        quests.map((q) => {
          const ready = q.cur >= q.target;
          const pct = Math.round((q.cur / q.target) * 100);
          return el(
            'div',
            { className: q.claimed ? 'dq-row dq-row--claimed' : ready ? 'dq-row dq-row--ready' : 'dq-row' },
            el('span', { className: 'dq-ico' }, createIcon(q.icon)),
            el(
              'div',
              { className: 'dq-main' },
              el('div', { className: 'dq-top' }, el('strong', {}, isAr ? q.ar : q.en), el('bdi', { dir: 'ltr', className: 'text-mono ret-note-text' }, `${q.cur}/${q.target}`)),
              el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${pct}%`, background: ready ? '#10e88a' : '#22d3ee' } }))
            ),
            q.claimed
              ? el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? 'تم الاستلام ✓' : 'Claimed ✓')
              : ready
                ? el(
                    'button',
                    {
                      type: 'button',
                      className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
                      onClick: () => {
                        if (claimDailyQuest(q.id, q.xp)) {
                          playSuccessFx();
                          draw();
                          if (onUpdate) onUpdate();
                        }
                      }
                    },
                    `+${q.xp} XP`
                  )
                : el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--neutral text-mono' }, `+${q.xp} XP`)
          );
        })
      )
    );
    refreshIcons();
  };

  draw();
  return card;
}