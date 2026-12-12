import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getSession, getProgress, getLevelInfo, apiRequest } from '../core/dataStore.js';
import { LEVEL_CURVE, BADGE_DEFINITIONS } from '../core/retentionConfig.js';

const CUSTOM_CONTENT_KEY = 'cyber_lab_custom_content_v1';
const CUSTOM_MISSIONS_KEY = 'cyber_lab_custom_missions_v1';
const CUSTOM_GAMIFICATION_KEY = 'cyber_lab_gamification_overrides_v1';
const ACCOUNTS_KEY = 'cyber_lab_accounts_v1';
const USER_PROGRESS_PREFIX = 'cyber_lab_progress_user_';

const CONTENT_KINDS = [
  { id: 'ctf', icon: 'flag', ar: 'تحديات CTF', en: 'CTF Challenges' },
  { id: 'soc', icon: 'activity', ar: 'سيناريوهات SOC', en: 'SOC Scenarios' },
  { id: 'phishing', icon: 'mail-warning', ar: 'تمارين التصيد', en: 'Phishing Exercises' },
  { id: 'forensics', icon: 'search', ar: 'قضايا التحقيق الجنائي', en: 'Forensics Cases' },
  { id: 'network', icon: 'network', ar: 'تمارين الشبكات', en: 'Network Labs' },
  { id: 'mission', icon: 'target', ar: 'المهمات السيبرانية', en: 'Cyber Missions' },
  { id: 'career', icon: 'graduation-cap', ar: 'المسارات الوظيفية', en: 'Career Paths' }
];

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, val) {
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

function loadContentStore() {
  const raw = readJson(CUSTOM_CONTENT_KEY, []);
  return Array.isArray(raw) ? raw : [];
}

function syncMissionsStore(allItems) {
  const missionRecords = allItems
    .filter((it) => it.kind === 'mission')
    .map((it) => ({
      id: it.id,
      code: it.code || 'CUSTOM',
      difficulty: it.difficulty || 'medium',
      xp: Number(it.xp) || 80,
      published: it.published !== false,
      ar: {
        title: it.titleAr,
        diffLabel: it.difficulty,
        story: it.descAr,
        objectives: [it.objectiveAr || 'تحليل الأدلة وتحديد الإجراء الدفاعي السليم']
      },
      en: {
        title: it.titleEn || it.titleAr,
        diffLabel: it.difficulty,
        story: it.descEn || it.descAr,
        objectives: [it.objectiveEn || 'Analyze incident evidence and submit containment report']
      },
      evidenceTabs: [
        {
          id: 'logs',
          ar: 'سجلات الحادث',
          en: 'Incident Logs',
          rows: [{ sev: 'CRIT', line: it.artifact || 'ALERT | Custom mission telemetry artifact' }]
        }
      ],
      steps: [
        {
          qAr: it.questionAr || 'ما القرار الدفاعي الصحيح بناءً على الدليل؟',
          qEn: it.questionEn || 'What is the right defensive response based on the artifact?',
          optionsAr: [it.answerAr || 'عزل المسبب وتطبيق الحماية', 'تجاهل التنبيه', 'تعطيل الجدار الناري'],
          optionsEn: [it.answerEn || it.answerAr || 'Contain & harden', 'Ignore alert', 'Disable firewall'],
          correct: 0
        }
      ]
    }));
  writeJson(CUSTOM_MISSIONS_KEY, missionRecords);
}

function saveContentStore(items) {
  writeJson(CUSTOM_CONTENT_KEY, items);
  syncMissionsStore(items);
}

export function createAdminView({ lang = 'ar', onNavigate } = {}) {
  const isAr = lang === 'ar';
  const session = getSession();
  const root = el('div', { className: 'app-workspace p2-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });

  // Strict RBAC Frontend Guard (Never expose admin UI to guest or learner)
  if (session.isGuest || session.role !== 'admin') {
    root.append(
      el(
        'section',
        { className: 'cyber-card adm-denied-card', role: 'alert' },
        el('div', { className: 'cyber-card__icon', style: { color: 'var(--color-danger-400)', borderColor: 'rgba(255,77,109,0.4)' } }, createIcon('lock')),
        el('h2', { className: 'ret-page-title' }, isAr ? '403 — غير مصرح بالدخول' : '403 — Access Denied'),
        el('p', { className: 'ret-body-text' }, isAr ? 'هذه المنطقة مخصصة للمسؤولين (Admin Role) فقط. سجّل الدخول بحساب مسؤول مصرح للوصول إلى إدارة المحتوى.' : 'This area is restricted to authorized Administrator accounts only.'),
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary ret-btn', onClick: () => onNavigate && onNavigate('paths') }, isAr ? 'العودة إلى المسار' : 'Return to Roadmap')
      )
    );
    refreshIcons();
    return root;
  }

  let activeTab = 'content'; // 'content' | 'gamification' | 'learners'
  let kindFilter = 'ctf';
  let editingId = null;
  let statusNotice = null;

  let formState = {
    kind: 'ctf',
    titleAr: '',
    titleEn: '',
    difficulty: 'medium',
    xp: 60,
    descAr: '',
    descEn: '',
    artifact: '',
    answerAr: 'CYBER{CUSTOM_FLAG}',
    published: true
  };

  const resetForm = (kind = kindFilter) => {
    editingId = null;
    formState = {
      kind,
      titleAr: '',
      titleEn: '',
      difficulty: 'medium',
      xp: 60,
      descAr: '',
      descEn: '',
      artifact: '',
      answerAr: kind === 'ctf' ? 'CYBER{NEW_CHALLENGE}' : 'عزل وتطبيق الحماية',
      published: true
    };
  };

  const renderContentTab = () => {
    const allItems = loadContentStore();
    const shown = allItems.filter((it) => it.kind === kindFilter);
    const kindMeta = CONTENT_KINDS.find((k) => k.id === kindFilter) || CONTENT_KINDS[0];

    const titleArInp = el('input', { type: 'text', className: 'ret-daily-input', value: formState.titleAr, required: true, placeholder: isAr ? 'عنوان التحدي أو المهمة بالعربية' : 'Title (Arabic)', onInput: (e) => { formState.titleAr = e.target.value; } });
    const titleEnInp = el('input', { type: 'text', className: 'ret-daily-input', dir: 'ltr', value: formState.titleEn, placeholder: 'Title (English)', onInput: (e) => { formState.titleEn = e.target.value; } });
    const xpInp = el('input', { type: 'number', min: 10, max: 500, className: 'ret-daily-input ret-mono', dir: 'ltr', value: String(formState.xp), onInput: (e) => { formState.xp = Number(e.target.value) || 50; } });
    const descArInp = el('textarea', { className: 'chef-textarea', rows: 2, value: formState.descAr, placeholder: isAr ? 'وصف السيناريو أو السؤال...' : 'Scenario / prompt description...', onInput: (e) => { formState.descAr = e.target.value; } });
    const artifactInp = el('textarea', { className: 'chef-textarea text-mono', dir: 'ltr', rows: 2, value: formState.artifact, placeholder: 'Code / Log / Evidence artifact...', onInput: (e) => { formState.artifact = e.target.value; } });
    const ansInp = el('input', { type: 'text', className: 'ret-daily-input ret-mono', dir: 'ltr', value: formState.answerAr, placeholder: 'CYBER{...} or Correct Verdict', onInput: (e) => { formState.answerAr = e.target.value; } });

    return el(
      'div',
      { className: 'adm-content-wrap' },
      el(
        'div',
        { className: 'cluster' },
        CONTENT_KINDS.map((k) =>
          el(
            'button',
            {
              type: 'button',
              className: kindFilter === k.id ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
              onClick: () => { kindFilter = k.id; resetForm(k.id); draw(); }
            },
            createIcon(k.icon),
            el('span', {}, isAr ? k.ar : k.en)
          )
        )
      ),

      el(
        'div',
        { className: 'fr-grid' },
        // Create / Edit Form
        el(
          'form',
          {
            className: 'cyber-card fr-locker-card',
            onSubmit: async (e) => {
              e.preventDefault();
              if (!formState.titleAr.trim()) return;
              const list = loadContentStore();
              const record = {
                id: editingId || `${kindFilter}-${Date.now().toString(36)}`,
                code: `${kindFilter.toUpperCase()}-${String(list.length + 1).padStart(2, '0')}`,
                kind: kindFilter,
                titleAr: formState.titleAr.trim(),
                titleEn: formState.titleEn.trim() || formState.titleAr.trim(),
                difficulty: formState.difficulty,
                xp: Math.max(10, Math.min(500, Number(formState.xp) || 50)),
                descAr: formState.descAr.trim(),
                descEn: formState.descEn.trim() || formState.descAr.trim(),
                artifact: formState.artifact.trim(),
                answerAr: formState.answerAr.trim(),
                published: Boolean(formState.published),
                updatedAt: new Date().toISOString().slice(0, 10)
              };

              const idx = list.findIndex((x) => x.id === record.id);
              if (idx >= 0) list[idx] = record;
              else list.unshift(record);
              saveContentStore(list);

              await apiRequest(idx >= 0 ? `/api/admin/content/${record.id}` : '/api/admin/content', {
                method: idx >= 0 ? 'PUT' : 'POST',
                body: JSON.stringify(record)
              });

              statusNotice = isAr ? `تم حفظ "${record.titleAr}" (${record.published ? 'منشور' : 'مسودة'}) ✓` : `Saved "${record.titleEn}" ✓`;
              resetForm(kindFilter);
              draw();
            }
          },
          el('h3', { className: 'ret-section-heading' }, editingId ? (isAr ? 'تعديل العنصر' : 'Edit Item') : (isAr ? `إضافة ${kindMeta.ar}` : `Create ${kindMeta.en}`)),
          el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, isAr ? 'العنوان بالعربية' : 'Arabic Title'), titleArInp),
          el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, isAr ? 'العنوان بالإنجليزية' : 'English Title'), titleEnInp),
          el(
            'div',
            { className: 'adm-two-col' },
            el(
              'div',
              { className: 'auth-field' },
              el('span', { className: 'auth-label' }, isAr ? 'الصعوبة' : 'Difficulty'),
              el(
                'div',
                { className: 'cluster' },
                ['easy', 'medium', 'hard', 'expert'].map((d) =>
                  el('button', { type: 'button', className: formState.difficulty === d ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { formState.difficulty = d; draw(); } }, d)
                )
              )
            ),
            el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, 'XP Reward'), xpInp)
          ),
          el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, isAr ? 'الوصف / نص التحدي' : 'Description / Prompt'), descArInp),
          el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, isAr ? 'الدليل / الكود / السجل' : 'Artifact / Code / Log'), artifactInp),
          el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, isAr ? 'الإجابة الصحيحة / Flag' : 'Expected Flag / Answer'), ansInp),
          el(
            'div',
            { className: 'cluster' },
            el('button', { type: 'button', className: formState.published ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { formState.published = !formState.published; draw(); } }, createIcon(formState.published ? 'eye' : 'eye-off'), el('span', {}, formState.published ? (isAr ? 'حالة النشر: منشور ✓' : 'Status: Published ✓') : (isAr ? 'حالة النشر: مسودة' : 'Status: Draft'))),
            el('button', { type: 'submit', className: 'cyber-btn cyber-btn--primary ret-btn' }, createIcon('check'), el('span', {}, editingId ? (isAr ? 'حفظ التعديلات' : 'Update') : (isAr ? 'إضافة ونشر' : 'Create & Save'))),
            editingId ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost ret-btn', onClick: () => { resetForm(kindFilter); draw(); } }, isAr ? 'إلغاء' : 'Cancel') : null
          )
        ),

        // Existing Custom Items List (Publish / Unpublish / Edit / Delete)
        el(
          'section',
          { className: 'cyber-card fr-report-card' },
          el('div', { className: 'cyber-card__header' }, el('h3', { className: 'ret-section-heading' }, isAr ? `العناصر المضافة (${shown.length})` : `Managed Items (${shown.length})`), el('span', { className: 'cyber-badge cyber-badge--cyan' }, isAr ? kindMeta.ar : kindMeta.en)),
          shown.length === 0
            ? el('p', { className: 'ret-note-text' }, isAr ? 'لا توجد عناصر مخصصة في هذا التصنيف بعد. أضف أول عنصر من النموذج المجاور.' : 'No custom items in this category yet. Create one using the form.')
            : el(
                'div',
                { className: 'adm-items-list' },
                shown.map((item) =>
                  el(
                    'div',
                    { className: 'adm-item-row' },
                    el(
                      'div',
                      { className: 'adm-item-meta' },
                      el('strong', {}, isAr ? item.titleAr : item.titleEn),
                      el('div', { className: 'cluster' }, el('span', { className: 'cyber-badge cyber-badge--purple text-mono' }, `+${item.xp} XP`), el('span', { className: 'cyber-badge cyber-badge--neutral text-mono' }, item.difficulty), el('span', { className: item.published ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--amber' }, item.published ? (isAr ? 'منشور' : 'Published') : (isAr ? 'مخفي/مسودة' : 'Unpublished')))
                    ),
                    el(
                      'div',
                      { className: 'cluster' },
                      el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => {
                        const list = loadContentStore();
                        const hit = list.find((x) => x.id === item.id);
                        if (hit) hit.published = !hit.published;
                        saveContentStore(list);
                        apiRequest(`/api/admin/content/${item.id}`, { method: 'PUT', body: JSON.stringify({ published: hit?.published }) });
                        draw();
                      } }, createIcon(item.published ? 'eye-off' : 'eye'), el('span', {}, item.published ? (isAr ? 'إلغاء النشر' : 'Unpublish') : (isAr ? 'نشر' : 'Publish'))),
                      el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => {
                        editingId = item.id;
                        formState = { ...item };
                        draw();
                      } }, isAr ? 'تعديل' : 'Edit'),
                      el('button', { type: 'button', className: 'cyber-btn cyber-btn--danger cyber-btn--sm', onClick: () => {
                        const list = loadContentStore().filter((x) => x.id !== item.id);
                        saveContentStore(list);
                        apiRequest(`/api/admin/content/${item.id}`, { method: 'DELETE' });
                        draw();
                      } }, createIcon('x'))
                    )
                  )
                )
              )
        )
      )
    );
  };

  const renderGamificationTab = () => {
    const overrides = readJson(CUSTOM_GAMIFICATION_KEY, {
      lessonXpMultiplier: 1,
      ctfXpBonus: 0,
      ranks: LEVEL_CURVE.map((r) => ({ ...r }))
    });

    return el(
      'section',
      { className: 'cyber-card' },
      el('div', { className: 'cyber-card__header' }, el('h3', { className: 'ret-section-heading' }, isAr ? 'إدارة قواعد الـ XP والرتب والأوسمة' : 'XP Rules, Ranks & Badges Configuration'), el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { window.localStorage.removeItem(CUSTOM_GAMIFICATION_KEY); statusNotice = isAr ? 'تمت استعادة الإعدادات الافتراضية.' : 'Restored defaults.'; draw(); } }, isAr ? 'استعادة الافتراضي' : 'Reset Defaults')),
      el(
        'div',
        { className: 'adm-two-col' },
        el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, isAr ? 'مضاعف نقاط الدروس (XP Multiplier)' : 'Lesson XP Multiplier'), el('input', { type: 'number', step: '0.5', min: '1', max: '5', className: 'ret-daily-input ret-mono', dir: 'ltr', value: String(overrides.lessonXpMultiplier || 1), onInput: (e) => { overrides.lessonXpMultiplier = Number(e.target.value) || 1; } })),
        el('label', { className: 'auth-field' }, el('span', { className: 'auth-label' }, isAr ? 'مكافأة إضافية لتحديات CTF (+XP)' : 'CTF Bonus (+XP)'), el('input', { type: 'number', min: '0', max: '200', className: 'ret-daily-input ret-mono', dir: 'ltr', value: String(overrides.ctfXpBonus || 0), onInput: (e) => { overrides.ctfXpBonus = Number(e.target.value) || 0; } }))
      ),
      el('strong', { className: 'ret-section-heading' }, isAr ? 'عتبات الرتب السيبرانية (Cyber Ranks):' : 'Cyber Rank Thresholds:'),
      el(
        'div',
        { className: 'adm-ranks-grid' },
        (overrides.ranks || LEVEL_CURVE).map((rk) =>
          el(
            'div',
            { className: 'prof-skill-item' },
            el('div', { className: 'prof-skill-head' }, el('strong', {}, `L${rk.level} · ${isAr ? rk.titleAr : rk.titleEn}`), el('span', { className: 'ret-note-text' }, `${isAr ? 'أوسمة مطلوبة' : 'Min Badges'}: ${rk.minBadges || 0}`)),
            el('input', { type: 'number', min: 0, className: 'ret-daily-input ret-mono', dir: 'ltr', value: String(rk.minXp), onInput: (e) => { rk.minXp = Math.max(0, Number(e.target.value) || 0); } })
          )
        )
      ),
      el(
        'div',
        { className: 'cluster' },
        el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary ret-btn', onClick: async () => {
          writeJson(CUSTOM_GAMIFICATION_KEY, overrides);
          await apiRequest('/api/admin/config', { method: 'PUT', body: JSON.stringify(overrides) });
          statusNotice = isAr ? 'تم حفظ إعدادات الرتب ومكافآت XP بنجاح ✓' : 'Saved XP & Rank configuration ✓';
          draw();
        } }, createIcon('check'), el('span', {}, isAr ? 'حفظ قواعد التقدّم' : 'Save Gamification Config'))
      ),
      el('strong', { className: 'ret-section-heading', style: { marginTop: '0.5rem' } }, isAr ? `الأوسمة المفعّلة (${BADGE_DEFINITIONS.length})` : `Active Badges (${BADGE_DEFINITIONS.length})`),
      el('div', { className: 'cluster' }, BADGE_DEFINITIONS.map((b) => el('span', { className: 'cyber-badge cyber-badge--purple' }, createIcon(b.icon), el('span', {}, isAr ? b.titleAr : b.titleEn))))
    );
  };

  const renderLearnersTab = () => {
    const accounts = readJson(ACCOUNTS_KEY, []);
    const rows = accounts.map((acc) => {
      const p = readJson(`${USER_PROGRESS_PREFIX}${acc.id}`, { xp: 0, completedUnits: [], solvedCtfs: [], streak: { currentStreak: 0 } });
      const lvl = getLevelInfo(p.xp || 0, p.unlockedBadges?.length || 0);
      return {
        name: acc.displayName,
        email: acc.email,
        role: acc.role || 'learner',
        xp: p.xp || 0,
        rank: isAr ? lvl.titleAr : lvl.titleEn,
        units: (p.completedUnits || []).filter((n) => n >= 1).length,
        ctfs: (p.solvedCtfs || []).length,
        streak: p.streak?.currentStreak || 0
      };
    });

    const curProg = getProgress();
    return el(
      'section',
      { className: 'cyber-card' },
      el('div', { className: 'cyber-card__header' }, el('h3', { className: 'ret-section-heading' }, isAr ? 'متابعة تقدّم المتدرّبين' : 'Learner Progress Review'), el('span', { className: 'cyber-badge cyber-badge--cyan' }, isAr ? `الحسابات المسجّلة: ${rows.length}` : `Registered Accounts: ${rows.length}`)),
      rows.length === 0
        ? el('p', { className: 'ret-note-text' }, isAr ? `تقدّم الجلسة الحالية: ${curProg.xp} XP — ${(curProg.completedUnits || []).length} وحدات.` : `Current session: ${curProg.xp} XP.`)
        : el(
            'div',
            { className: 'ret-transcript-table-wrap' },
            el(
              'table',
              { className: 'ret-transcript-table' },
              el('thead', {}, el('tr', {}, el('th', {}, isAr ? 'المتدرّب' : 'Learner'), el('th', {}, isAr ? 'الدور' : 'Role'), el('th', {}, isAr ? 'الرتبة' : 'Rank'), el('th', {}, 'XP'), el('th', {}, isAr ? 'الوحدات' : 'Units'), el('th', {}, 'CTF'), el('th', {}, isAr ? 'السلسلة' : 'Streak'))),
              el('tbody', {}, rows.map((r) => el('tr', {}, el('td', {}, r.name), el('td', { className: 'text-mono' }, r.role), el('td', {}, r.rank), el('td', { className: 'text-mono' }, `${r.xp}`), el('td', { className: 'text-mono' }, `${r.units}/15`), el('td', { className: 'text-mono' }, `${r.ctfs}`), el('td', { className: 'text-mono' }, `${r.streak}d`))))
            )
          )
    );
  };

  const draw = () => {
    clearElement(root);
    const nodes = [
      el(
        'header',
        { className: 'cyber-card p2-header-bar' },
        el(
          'div',
          {},
          el('div', { className: 'cluster' }, el('span', { className: 'cyber-badge cyber-badge--danger' }, 'ADMIN RBAC'), el('span', { className: 'cyber-badge cyber-badge--success' }, session.displayName)),
          el('h2', { className: 'ret-page-title', style: { marginTop: '0.35rem' } }, isAr ? 'مركز إدارة المحتوى والصلاحيات' : 'CYBER LAB Admin Console'),
          el('p', { className: 'ret-body-text' }, isAr ? 'إنشاء ونشر التحديات، المهمات، السيناريوهات، قواعد XP، ومراجعة تقدّم المتعلمين.' : 'Manage published labs, missions, XP rules, ranks, badges, and learner progress.')
        ),
        el(
          'div',
          { className: 'arsenal-tabs', role: 'tablist' },
          [
            { id: 'content', icon: 'layers', ar: 'إدارة المحتوى', en: 'Content CMS' },
            { id: 'gamification', icon: 'trophy', ar: 'الـ XP والرتب', en: 'XP & Ranks' },
            { id: 'learners', icon: 'user', ar: 'تقدّم المتعلمين', en: 'Learners' }
          ].map((t) => el('button', { type: 'button', role: 'tab', 'aria-selected': activeTab === t.id ? 'true' : 'false', className: activeTab === t.id ? 'arsenal-tab arsenal-tab--active' : 'arsenal-tab', onClick: () => { activeTab = t.id; statusNotice = null; draw(); } }, createIcon(t.icon), el('span', {}, isAr ? t.ar : t.en)))
        )
      ),
      statusNotice ? el('p', { className: 'ctf-feedback ctf-feedback--ok', role: 'status' }, statusNotice) : null,
      activeTab === 'content' ? renderContentTab() : activeTab === 'gamification' ? renderGamificationTab() : renderLearnersTab()
    ].filter(Boolean);
    root.append(...nodes);
    refreshIcons();
  };

  draw();
  return root;
}