import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getProgress, solveTerminalLab, syncSha256Hex } from '../core/dataStore.js';

let pendingTerminalCmd = '';

export function setPendingTerminalCmd(cmd) {
  pendingTerminalCmd = String(cmd || '').trim();
}

const TERMINAL_TASKS = [
  {
    id: 'term-1',
    xp: 50,
    shortAr: 'الملف المخفي',
    shortEn: 'Hidden File',
    titleAr: 'المهمة 1: العثور على الملف المخفي',
    titleEn: 'Task 1: Find the Hidden File',
    descAr: 'في أنظمة Linux تبدأ الملفات المخفية بنقطة (.) ولا تظهر بالأمر العادي. اكتشف الملف المخفي في مجلدك واقرأه.',
    descEn: 'In Linux, hidden files start with a dot (.) and require ls -la. Find and read the hidden flag file.',
    hintAr: 'نفّذ ls -la داخل /home/student لرؤية .secret_flag، ثم اكتب cat .secret_flag',
    hintEn: 'Run ls -la in /home/student to reveal .secret_flag, then run cat .secret_flag',
    flag: 'CYBER{HIDDEN_FILE}',
    steps: [
      {
        cmd: 'ls -la',
        ar: 'اعرض كل الملفات بما فيها المخفية (ls -la)',
        en: 'List all files including hidden dot-files (ls -la)',
        check: ({ revealedHiddenDirs }) => revealedHiddenDirs.has('/home/student')
      },
      {
        cmd: 'cat .secret_flag',
        ar: 'اقرأ محتوى الملف المخفي (cat .secret_flag)',
        en: 'Read the hidden file (cat .secret_flag)',
        check: ({ ranCommands }) => ranCommands.some((c) => /\bcat\b/.test(c) && c.includes('.secret_flag'))
      },
      {
        cmd: null,
        ar: 'اضغط على العلم الظاهر أو اكتبه في خانة التحقق',
        en: 'Click or submit the extracted flag below',
        check: ({ isSolved }) => isSolved
      }
    ]
  },
  {
    id: 'term-2',
    xp: 60,
    shortAr: 'فحص المنافذ',
    shortEn: 'Port Scan',
    titleAr: 'المهمة 2: فحص المنافذ والخدمة المخفية',
    titleEn: 'Task 2: Enumerate Port & Web Banner',
    descAr: 'افحص الهدف التجريبي lab.internal لاكتشاف المنفذ غير القياسي المفتوح، ثم افحص ترويسات الخدمة لاستخراج العلم.',
    descEn: 'Scan lab.internal to discover the non-standard open port, then inspect its HTTP headers to extract the flag.',
    hintAr: 'اكتب: nmap -sV lab.internal ثم اكتب: curl -i http://lab.internal:8080',
    hintEn: 'Run: nmap -sV lab.internal, then run: curl -i http://lab.internal:8080',
    flag: 'CYBER{PORT_8080}',
    steps: [
      {
        cmd: 'nmap -sV lab.internal',
        ar: 'افحص المنافذ المفتوحة على lab.internal',
        en: 'Scan open ports on lab.internal',
        check: ({ ranCommands }) =>
          ranCommands.some((c) => /\bnmap\b/.test(c) && (c.includes('lab.internal') || c.includes('198.51.100.10')))
      },
      {
        cmd: 'curl -i http://lab.internal:8080',
        ar: 'افحص الخدمة على المنفذ 8080 عبر curl -i',
        en: 'Inspect service headers on port 8080 with curl -i',
        check: ({ ranCommands }) => ranCommands.some((c) => /\bcurl\b/.test(c) && c.includes('8080'))
      },
      {
        cmd: null,
        ar: 'أرسل العلم من ترويسة X-Lab-Flag',
        en: 'Submit the flag from X-Lab-Flag header',
        check: ({ isSolved }) => isSolved
      }
    ]
  },
  {
    id: 'term-3',
    xp: 70,
    shortAr: 'سجل الأمان',
    shortEn: 'Auth Logs',
    titleAr: 'المهمة 3: تتبع سجل الأمان والاختراق',
    titleEn: 'Task 3: Hunt the Security Auth Log',
    descAr: 'ملفات السجلات في /var/log تكشف محاولات الدخول الفاشلة. ابحث في /var/log/auth.log عن رمز التدقيق AUDIT_TOKEN.',
    descEn: 'Logs inside /var/log record failed logins. Search /var/log/auth.log to extract AUDIT_TOKEN.',
    hintAr: 'اكتب: grep "AUDIT" /var/log/auth.log (أو انتقل بـ cd /var/log ثم cat auth.log)',
    hintEn: 'Run: grep "AUDIT" /var/log/auth.log (or cd /var/log then cat auth.log)',
    flag: 'CYBER{AUTH_LOG_OK}',
    steps: [
      {
        cmd: 'cd /var/log',
        ar: 'انتقل إلى مجلد السجلات /var/log (أو استهدفه مباشرة)',
        en: 'Navigate to /var/log (or target auth.log directly)',
        check: ({ cwd, ranCommands }) =>
          cwd === '/var/log' || ranCommands.some((c) => c.includes('/var/log/auth.log'))
      },
      {
        cmd: 'grep "AUDIT" /var/log/auth.log',
        ar: 'ابحث عن AUDIT في ملف auth.log أو اقرأه بـ cat',
        en: 'Search AUDIT inside auth.log or read it with cat',
        check: ({ ranCommands }) =>
          ranCommands.some((c) => (/\bgrep\b/.test(c) || /\bcat\b/.test(c)) && c.includes('auth.log'))
      },
      {
        cmd: null,
        ar: 'أرسل علم AUDIT_TOKEN لإتمام المهمة',
        en: 'Submit AUDIT_TOKEN flag to complete this mission',
        check: ({ isSolved }) => isSolved
      }
    ]
  },
  {
    id: 'term-4',
    xp: 75,
    shortAr: 'فحص الملف',
    shortEn: 'Malware Triage',
    titleAr: 'المهمة 4: فحص ملف مشبوه (Malware Triage)',
    titleEn: 'Task 4: Static Malware Triage',
    descAr: 'وصل ملف مجهول باسم suspicious.bin في مجلدك الرئيسي. استخرج النصوص المخفية داخله واحسب بصمته الرقمية بأمان دون تشغيله.',
    descEn: 'An unknown file suspicious.bin appeared in your home folder. Extract readable strings and compute its SHA-256 hash without executing it.',
    hintAr: 'نفّذ: strings suspicious.bin ثم نفّذ: sha256sum suspicious.bin',
    hintEn: 'Run: strings suspicious.bin, then run: sha256sum suspicious.bin',
    flag: 'CYBER{C2_STRINGS}',
    steps: [
      {
        cmd: 'strings suspicious.bin',
        ar: 'استخرج السلاسل النصية والعناوين من suspicious.bin',
        en: 'Extract ASCII strings from suspicious.bin',
        check: ({ ranCommands }) => ranCommands.some((c) => /\bstrings\b/.test(c) && c.includes('suspicious.bin'))
      },
      {
        cmd: 'sha256sum suspicious.bin',
        ar: 'احسب البصمة الرقمية SHA-256 لتوثيق الدليل',
        en: 'Compute SHA-256 integrity digest of suspicious.bin',
        check: ({ ranCommands }) => ranCommands.some((c) => /\bsha256sum\b/.test(c) && c.includes('suspicious.bin'))
      },
      {
        cmd: null,
        ar: 'أرسل العلم المكتشف داخل الملف الثنائي',
        en: 'Submit the flag extracted from the binary',
        check: ({ isSolved }) => isSolved
      }
    ]
  }
];

const BEGINNER_GUIDE_CARDS = [
  { cmd: 'ls -la', ar: 'عرض كل الملفات (حتى المخفية)', en: 'List all files (including hidden)' },
  { cmd: 'cd /var/log', ar: 'الدخول إلى مجلد آخر (و cd ~ للرئيسي)', en: 'Open folder (cd ~ for home)' },
  { cmd: 'cat notes.txt', ar: 'قراءة محتوى أي ملف نصي', en: 'Read text file content' },
  { cmd: 'grep "FAILED" /var/log/auth.log', ar: 'البحث عن كلمة داخل سجل', en: 'Search keyword inside logs' },
  { cmd: 'nmap -sV lab.internal', ar: 'فحص المنافذ والخدمات المفتوحة', en: 'Scan open ports & services' },
  { cmd: 'strings suspicious.bin', ar: 'استخراج النصوص من ملف مشبوه', en: 'Inspect strings inside binary' }
];

const VIRTUAL_FS = {
  '/': { type: 'dir', entries: ['home', 'var'], hidden: [] },
  '/home': { type: 'dir', entries: ['student'], hidden: [] },
  '/home/student': {
    type: 'dir',
    entries: ['notes.txt', '.secret_flag', 'script.sh', 'suspicious.bin', 'tools'],
    hidden: ['.secret_flag']
  },
  '/home/student/tools': { type: 'dir', entries: ['readme.txt'], hidden: [] },
  '/var': { type: 'dir', entries: ['log'], hidden: [] },
  '/var/log': { type: 'dir', entries: ['auth.log', 'scan.txt'], hidden: [] }
};

const VIRTUAL_FILES = {
  '/home/student/notes.txt': 'Welcome to CYBER LAB Sandbox.\nTry: ls -la, grep "FAILED" /var/log/auth.log, nmap -sV lab.internal, or strings suspicious.bin',
  '/home/student/.secret_flag': 'Flag 1 found! Submit: CYBER{HIDDEN_FILE}',
  '/home/student/script.sh': '#!/bin/bash\necho "CYBER LAB audit script ready"',
  '/home/student/suspicious.bin': 'ELF_BINARY_MOCK\nC2_BEACON: http://c2.example/beacon\nDROP_PATH: /tmp/.cache\nUser-Agent: Dropper/1.0\nFLAG: CYBER{C2_STRINGS}\nEOF',
  '/home/student/tools/readme.txt': 'Approved lab target: lab.internal (198.51.100.10)',
  '/var/log/auth.log':
    '198.51.100.44 - FAILED LOGIN x12 (BRUTE_FORCE)\n203.0.113.5   - OK user=sara\nAUDIT_TOKEN: CYBER{AUTH_LOG_OK}',
  '/var/log/scan.txt': 'Target lab.internal -> 8080/tcp open http-proxy | Run: curl -i http://lab.internal:8080'
};

const SUPPORTED_CMDS = [
  'help', 'pwd', 'whoami', 'id', 'uname', 'ls', 'cd', 'cat',
  'grep', 'ps', 'ss', 'ping', 'nslookup', 'curl', 'sha256sum',
  'chmod', 'strings', 'traceroute', 'openssl', 'echo', 'nmap', 'clear'
];

function resolveVirtualPath(cwd, target) {
  if (!target || target === '~') return '/home/student';
  let raw = target;
  if (raw.startsWith('~/')) raw = `/home/student/${raw.slice(2)}`;
  const base = raw.startsWith('/') ? [] : cwd.split('/').filter(Boolean);
  for (const seg of raw.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') base.pop();
    else base.push(seg);
  }
  return '/' + base.join('/');
}

function createFolderSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 16 16', className: 'term-pro-vfs-svg', 'aria-hidden': 'true' },
    svgEl('path', {
      d: 'M1.8 3.5 C1.8 2.9 2.3 2.4 2.9 2.4 H6.1 L7.4 3.8 H13.1 C13.7 3.8 14.2 4.3 14.2 4.9 V12.1 C14.2 12.7 13.7 13.2 13.1 13.2 H2.9 C2.3 13.2 1.8 12.7 1.8 12.1 Z',
      fill: 'rgba(0, 240, 255, 0.16)',
      stroke: 'currentColor',
      'stroke-width': '1.35'
    })
  );
}

function formatShortCwd(cwd) {
  if (cwd === '/home/student') return '~';
  if (cwd.startsWith('/home/student/')) return `~/${cwd.slice('/home/student/'.length)}`;
  return cwd;
}

function hasArabicText(str) {
  return /[\u0600-\u06FF]/.test(str || '');
}

export function createTerminalLabView({ lang = 'ar', onNavigate }) {
  const isAr = lang === 'ar';
  const nextArrow = isAr ? 'arrow-left' : 'arrow-right';
  const root = el('div', { className: 'app-workspace p2-workspace term-pro-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });

  const initialPrefill = pendingTerminalCmd;
  pendingTerminalCmd = '';

  let cwd = '/home/student';
  const revealedHiddenDirs = new Set();
  const ranCommands = [];
  let history = [
    {
      type: 'sys',
      text: initialPrefill
        ? (isAr
            ? `تم تجهيز الأمر "${initialPrefill}" من ملخصات الأوامر — اضغط Enter أو زر "تنفيذ".`
            : `Loaded "${initialPrefill}" from Cheat Sheets — press Enter or Run.`)
        : (isAr
            ? 'بيئة المعمل جاهزة — ابدأ بالخطوة 1 في المهام، أو اضغط أي مجلد/ملف بالأعلى.'
            : 'Sandbox Ready — start with Step 1 in Missions, or click any file in the explorer bar.')
    }
  ];
  const cmdHistory = [];
  const draftFlags = new Map();
  let histIdx = -1;
  let activeTaskIdx = 0;
  let flagFeedback = null;
  let showHint = false;
  let copiedLastOut = false;
  let guideOpen = false;

  const headerHost = el('div', {});
  const guideHost = el('div', {});
  const taskAsideHost = el('aside', { className: 'cyber-card term-pro-tasks' });
  const explorerHost = el('div', { className: 'term-pro-explorer', dir: 'ltr' });
  const topbarPathNode = el('span', { className: 'ret-mono' }, `student@cyberlab:${cwd}`);
  const promptLabelNode = el('span', { className: 'term-pro-prompt-badge ret-mono', dir: 'ltr' });
  const outputBox = el('div', { className: 'p2-term-screen term-pro-screen', dir: 'ltr', role: 'log', 'aria-live': 'polite' });
  const quickCmdsHost = el('div', { className: 'term-quick-dock' });
  const copyOutBtnText = el('span', {}, isAr ? 'نسخ الناتج' : 'Copy Out');

  const suggestHintBtn = el('button', {
    type: 'button',
    className: 'term-suggest-pill text-mono',
    hidden: true,
    onClick: () => {
      const full = suggestHintBtn.dataset.cmd || '';
      if (full) {
        cmdInput.value = full;
        suggestHintBtn.hidden = true;
        cmdInput.focus();
      }
    }
  });

  const updateLiveSuggest = (rawVal) => {
    const clean = String(rawVal || '').trim().toLowerCase();
    if (!clean) { suggestHintBtn.hidden = true; return; }
    const hit =
      BEGINNER_GUIDE_CARDS.find((g) => g.cmd.toLowerCase().startsWith(clean) && g.cmd.toLowerCase() !== clean)?.cmd ||
      SUPPORTED_CMDS.find((c) => c.startsWith(clean) && c !== clean);
    if (!hit) { suggestHintBtn.hidden = true; return; }
    suggestHintBtn.dataset.cmd = hit;
    suggestHintBtn.textContent = `Tab ↹ ${hit}`;
    suggestHintBtn.hidden = false;
  };

  const cmdInput = el('input', {
    type: 'text',
    className: 'p2-term-input term-pro-input',
    dir: 'ltr',
    value: initialPrefill,
    'aria-label': isAr ? 'إدخال أمر الطرفية الوهمية' : 'Virtual terminal command input',
    placeholder: isAr ? 'اكتب أمرًا هنا (مثل ls -la) ثم اضغط Enter...' : 'Type a command (e.g., ls -la) and press Enter...',
    onInput: (e) => updateLiveSuggest(e.target.value),
    onKeydown: (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const val = cmdInput.value;
        const parts = val.split(' ');
        if (parts.length <= 1) {
          const match = SUPPORTED_CMDS.find((c) => c.startsWith(val.trim()));
          if (match) cmdInput.value = `${match} `;
        } else {
          const last = parts[parts.length - 1];
          const entries = VIRTUAL_FS[cwd]?.entries || [];
          const match = entries.find((f) => f.startsWith(last));
          if (match) {
            parts[parts.length - 1] = match;
            cmdInput.value = parts.join(' ');
          }
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        history = [];
        renderScreen();
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        const val = cmdInput.value;
        cmdInput.value = '';
        runAndRefresh(val);
      } else if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
        e.preventDefault();
        histIdx = Math.min(cmdHistory.length - 1, histIdx + 1);
        cmdInput.value = cmdHistory[histIdx];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        histIdx = Math.max(-1, histIdx - 1);
        cmdInput.value = histIdx >= 0 ? cmdHistory[histIdx] : '';
      }
    }
  });

  if (initialPrefill) {
    window.requestAnimationFrame(() => cmdInput.focus());
  }

  const prefillCommand = (cmdStr) => {
    cmdInput.value = cmdStr;
    cmdInput.focus();
  };

  const captureFlagFromTerminal = (flagStr) => {
    const matchedIdx = TERMINAL_TASKS.findIndex((t) => t.flag.toUpperCase() === flagStr.toUpperCase());
    if (matchedIdx >= 0) {
      activeTaskIdx = matchedIdx;
      const targetTask = TERMINAL_TASKS[matchedIdx];
      draftFlags.set(targetTask.id, targetTask.flag);
      flagFeedback = {
        ok: true,
        msg: isAr
          ? `تم التقاط العلم (${targetTask.flag}) في خانة المهمة ${matchedIdx + 1} — اضغط "تحقق من العلم" الآن!`
          : `Flag (${targetTask.flag}) loaded into Task ${matchedIdx + 1} — click Submit Flag now!`
      };
      renderTaskPanel();
      renderQuickCommands();
    }
  };

  const renderHeaderAndGuide = () => {
    const progress = getProgress();
    const solvedCount = (progress.terminalLabsSolved || []).length;
    const pct = Math.round((solvedCount / TERMINAL_TASKS.length) * 100);
    const totalXp = TERMINAL_TASKS.reduce((acc, t) => acc + t.xp, 0);

    clearElement(headerHost);
    headerHost.append(
      el(
        'header',
        { className: 'cyber-card term-pro-header' },
        el(
          'div',
          { className: 'term-pro-header__info' },
          el(
            'div',
            { className: 'cluster' },
            el('span', { className: 'cyber-badge cyber-badge--cyan' }, createIcon('terminal'), el('span', {}, isAr ? 'بيئة Linux معزولة 100%' : '100% Isolated Sandbox')),
            el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--purple text-mono' }, `${totalXp} XP`)
          ),
          el('h2', { className: 'ret-page-title' }, isAr ? 'محاكي الطرفية التفاعلي' : 'Interactive Terminal Lab'),
          el('p', { className: 'ret-note-text' }, isAr ? 'نفّذ خطوات المهام أو اضغط على الملفات والمجلدات داخل الطرفية للتعلّم العملي.' : 'Follow guided tasks or click explorer items to practice Linux security hands-on.')
        ),
        el(
          'div',
          { className: 'term-pro-header__right' },
          el(
            'div',
            { className: 'term-pro-meter-pill' },
            el('div', { className: 'term-pro-meter-top' }, el('span', { className: 'ret-note-text' }, isAr ? 'إنجاز الطرفية:' : 'Lab Mastery:'), el('bdi', { dir: 'ltr', className: 'text-mono', style: { color: 'var(--color-green-500)', fontWeight: 800 } }, `${solvedCount}/${TERMINAL_TASKS.length}`)),
            el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${Math.max(8, pct)}%`, background: 'linear-gradient(90deg, #10e88a, #22d3ee)' } }))
          ),
          el(
            'div',
            { className: 'cluster' },
            el(
              'button',
              {
                type: 'button',
                className: guideOpen ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                onClick: () => { guideOpen = !guideOpen; renderHeaderAndGuide(); }
              },
              createIcon('book-open'),
              el('span', {}, guideOpen ? (isAr ? 'إخفاء الدليل' : 'Hide Guide') : (isAr ? 'دليل الأوامر' : 'Command Guide'))
            ),
            el(
              'button',
              { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => onNavigate('editor') },
              createIcon('code'),
              el('span', {}, isAr ? 'محرر الأكواد' : 'Code Editor')
            ),
            el(
              'button',
              { type: 'button', className: 'cyber-btn ret-btn-outline cyber-btn--sm', onClick: () => onNavigate('network') },
              createIcon('network'),
              el('span', {}, isAr ? 'محاكي الشبكة' : 'Network Lab')
            )
          )
        )
      )
    );

    clearElement(guideHost);
    if (guideOpen) {
      guideHost.append(
        el(
          'section',
          { className: 'cyber-card term-pro-guide' },
          el(
            'div',
            { className: 'cyber-card__header' },
            el('div', { className: 'cluster' }, createIcon('lightbulb'), el('strong', { className: 'ret-section-heading' }, isAr ? 'أهم 6 أوامر للبدء — اضغط على أي بطاقة لتجربتها في الطرفية' : 'Top 6 Starter Commands — Click any card to try it')),
            el('span', { className: 'ret-note-text' }, isAr ? 'اضغط Tab للإكمال التلقائي و ↑ للتكرار' : 'Press Tab for autocomplete & ↑ for history')
          ),
          el(
            'div',
            { className: 'term-pro-guide-grid' },
            BEGINNER_GUIDE_CARDS.map((item) =>
              el(
                'button',
                {
                  type: 'button',
                  className: 'term-pro-guide-card',
                  onClick: () => prefillCommand(item.cmd)
                },
                el('code', { className: 'term-pro-guide-code text-mono', dir: 'ltr' }, item.cmd),
                el('span', { className: 'ret-note-text' }, isAr ? item.ar : item.en)
              )
            )
          )
        )
      );
    }
    refreshIcons();
  };

  const renderExplorer = () => {
    clearElement(explorerHost);
    const dirObj = VIRTUAL_FS[cwd] || { entries: [], hidden: [] };
    const showHidden = revealedHiddenDirs.has(cwd);
    const visibleEntries = dirObj.entries.filter((name) => showHidden || !dirObj.hidden.includes(name));

    const pathParts = cwd.split('/').filter(Boolean);
    const crumbs = [{ label: 'root', path: '/' }];
    let acc = '';
    for (const seg of pathParts) {
      acc += `/${seg}`;
      crumbs.push({ label: seg, path: acc });
    }

    explorerHost.append(
      el(
        'div',
        { className: 'term-pro-breadcrumbs' },
        el('span', { className: 'term-pro-exp-label text-mono' }, 'PATH:'),
        crumbs.map((c, idx) => [
          el(
            'button',
            {
              type: 'button',
              className: c.path === cwd ? 'term-pro-crumb term-pro-crumb--cur text-mono' : 'term-pro-crumb text-mono',
              onClick: () => {
                if (c.path !== cwd) runAndRefresh(`cd ${c.path}`);
              }
            },
            c.label
          ),
          idx < crumbs.length - 1 ? el('span', { className: 'term-pro-crumb-sep' }, '›') : null
        ]),
        cwd !== '/home/student'
          ? el('button', { type: 'button', className: 'term-pro-home-btn text-mono', onClick: () => runAndRefresh('cd ~') }, '~ home')
          : null
      ),
      el(
        'div',
        { className: 'term-pro-vfs-items' },
        visibleEntries.map((entry) => {
          const full = resolveVirtualPath(cwd, entry);
          const isDir = Boolean(VIRTUAL_FS[full]);
          const isHidden = dirObj.hidden.includes(entry);
          return el(
            'button',
            {
              type: 'button',
              className: isDir
                ? 'term-pro-vfs-chip term-pro-vfs-chip--dir text-mono'
                : isHidden
                  ? 'term-pro-vfs-chip term-pro-vfs-chip--secret text-mono'
                  : 'term-pro-vfs-chip text-mono',
              title: isDir ? `cd ${entry}` : `cat ${entry}`,
              onClick: () => runAndRefresh(isDir ? `cd ${entry}` : `cat ${entry}`)
            },
            isDir ? createFolderSvg() : createIcon(isHidden ? 'lock' : 'file-text'),
            el('span', {}, entry)
          );
        }),
        dirObj.hidden.length > 0 && !showHidden
          ? el(
              'button',
              {
                type: 'button',
                className: 'term-pro-vfs-hint text-mono',
                onClick: () => runAndRefresh('ls -la')
              },
              isAr ? '+ ملف مخفي (جرّب ls -la)' : '+ hidden item (try ls -la)'
            )
          : null
      )
    );
  };

  const renderQuickCommands = () => {
    clearElement(quickCmdsHost);
    const task = TERMINAL_TASKS[activeTaskIdx] || TERMINAL_TASKS[0];
    const missionCmds = Array.from(new Set(task.steps.map((s) => s.cmd).filter(Boolean)));

    quickCmdsHost.className = 'term-quick-dock';
    quickCmdsHost.dir = isAr ? 'rtl' : 'ltr';

    quickCmdsHost.append(
      el(
        'div',
        { className: 'term-quick-dock__head' },
        el('span', { className: 'term-pro-quick-label' }, isAr ? 'أوامر المهمة السريعة:' : 'Mission Quick Commands:'),
        el(
          'div',
          { className: 'term-quick-dock__utils', dir: 'ltr' },
          ['help', 'clear'].map((uCmd) =>
            el(
              'button',
              {
                type: 'button',
                className: 'p2-quick-cmd-chip p2-quick-cmd-chip--util ret-mono',
                onClick: () => {
                  runAndRefresh(uCmd);
                  cmdInput.focus();
                }
              },
              uCmd
            )
          )
        )
      ),
      el(
        'div',
        { className: 'term-quick-dock__grid', dir: 'ltr' },
        missionCmds.map((qc) =>
          el(
            'button',
            {
              type: 'button',
              className: 'p2-quick-cmd-chip ret-mono',
              onClick: () => {
                runAndRefresh(qc);
                cmdInput.focus();
              }
            },
            qc
          )
        )
      )
    );
  };

  const renderScreen = () => {
    clearElement(outputBox);
    topbarPathNode.textContent = `student@cyberlab:${cwd}`;
    promptLabelNode.textContent = `student@cyberlab:${formatShortCwd(cwd)}❯`;

    history.forEach((line) => {
      const isRtlLine = (line.type === 'sys' || line.type === 'err') && hasArabicText(line.text);
      const flagMatches = line.type === 'out' ? line.text.match(/CYBER\{[A-Z0-9_]+\}/g) : null;
      const lineWrap = el(
        'div',
        { className: `term-pro-line-wrap term-pro-line-wrap--${line.type}` },
        el(
          'pre',
          {
            className: isRtlLine
              ? `p2-term-line p2-term-line--${line.type} term-pro-line--rtl`
              : `p2-term-line p2-term-line--${line.type}`,
            dir: isRtlLine ? 'rtl' : 'ltr'
          },
          line.text
        ),
        flagMatches
          ? el(
              'div',
              { className: 'term-pro-flag-bar', dir: isAr ? 'rtl' : 'ltr' },
              Array.from(new Set(flagMatches)).map((fl) =>
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'term-pro-flag-pill',
                    onClick: () => captureFlagFromTerminal(fl)
                  },
                  createIcon('flag'),
                  el('bdi', { dir: 'ltr', className: 'text-mono' }, fl),
                  el('span', {}, isAr ? '— اضغط لتعبئة العلم' : '— Click to fill Flag')
                )
              )
            )
          : line.type === 'err'
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'term-ai-help-btn',
                  dir: isAr ? 'rtl' : 'ltr',
                  onClick: () => {
                    window.dispatchEvent(
                      new CustomEvent('cyberlab:open-mentor', {
                        detail: {
                          prompt: `${isAr ? 'أخذت هذا الخطأ في الطرفية، اشرح لي الصح:' : 'I got this terminal error, help me:'} ${line.text}`
                        }
                      })
                    );
                  }
                },
                createIcon('sparkles'),
                el('span', {}, isAr ? 'اسأل AI Mentor عن الحل' : 'Ask AI Mentor')
              )
            : null
      );
      outputBox.append(lineWrap);
    });

    renderExplorer();
    renderQuickCommands();
    outputBox.scrollTop = outputBox.scrollHeight;
    refreshIcons();
  };

  const renderTaskPanel = () => {
    clearElement(taskAsideHost);
    const progress = getProgress();
    const solvedIds = progress.terminalLabsSolved || [];
    const task = TERMINAL_TASKS[activeTaskIdx] || TERMINAL_TASKS[0];
    const isSolved = solvedIds.includes(task.id);
    const tasksPct = Math.round((solvedIds.length / TERMINAL_TASKS.length) * 100);
    const nextTaskIdx = TERMINAL_TASKS.findIndex((t) => !solvedIds.includes(t.id));

    const flagInput = el('input', {
      type: 'text',
      className: 'ret-daily-input ret-mono',
      dir: 'ltr',
      'aria-label': isAr ? 'إرسال علم مهمة الطرفية' : 'Submit terminal task flag',
      placeholder: 'CYBER{...}',
      disabled: isSolved,
      value: isSolved ? task.flag : (draftFlags.get(task.id) || ''),
      onInput: (e) => { draftFlags.set(task.id, e.target.value); }
    });

    const stepCtx = { cwd, revealedHiddenDirs, ranCommands, isSolved };

    taskAsideHost.append(
      el(
        'div',
        { className: 'cyber-card__header' },
        el('h3', { className: 'ret-section-heading' }, isAr ? 'مهام التدريب الموجّه' : 'Guided Lab Missions'),
        el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--purple text-mono' }, `${solvedIds.length}/${TERMINAL_TASKS.length}`)
      ),
      el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${tasksPct}%`, background: 'var(--color-purple-400)' } })),

      el(
        'div',
        { className: 'term-pro-task-pills', role: 'tablist' },
        TERMINAL_TASKS.map((t, idx) => {
          const done = solvedIds.includes(t.id);
          const active = idx === activeTaskIdx;
          return el(
            'button',
            {
              type: 'button',
              role: 'tab',
              'aria-selected': active ? 'true' : 'false',
              className: active
                ? 'term-pro-task-pill term-pro-task-pill--active'
                : done
                  ? 'term-pro-task-pill term-pro-task-pill--done'
                  : 'term-pro-task-pill',
              onClick: () => {
                activeTaskIdx = idx;
                flagFeedback = null;
                showHint = false;
                renderTaskPanel();
                renderQuickCommands();
              }
            },
            el('span', { className: 'term-pro-task-pill__code text-mono', dir: 'ltr' }, done ? `0${idx + 1} ✓` : `0${idx + 1}`),
            el('span', { className: 'term-pro-task-pill__name' }, isAr ? t.shortAr : t.shortEn)
          );
        })
      ),

      el(
        'div',
        { className: 'term-pro-mission-brief' },
        el(
          'div',
          { className: 'cyber-card__header' },
          el('strong', { className: 'term-pro-mission-title' }, isAr ? task.titleAr : task.titleEn),
          el('span', { className: isSolved ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--cyan' }, isSolved ? (isAr ? 'مكتملة ✓' : 'Solved ✓') : `+${task.xp} XP`)
        ),
        el('p', { className: 'ret-note-text' }, isAr ? task.descAr : task.descEn)
      ),

      el(
        'div',
        { className: 'term-pro-steps-list' },
        el('span', { className: 'ret-note-text', style: { fontWeight: 700 } }, isAr ? 'خطوات الحل خطوة بخطوة:' : 'Step-by-Step Checklist:'),
        task.steps.map((st, sIdx) => {
          const stepDone = st.check(stepCtx);
          return el(
            'div',
            { className: stepDone ? 'term-pro-step term-pro-step--done' : 'term-pro-step' },
            el('span', { className: 'term-pro-step__num text-mono', dir: 'ltr' }, stepDone ? '✓' : String(sIdx + 1)),
            el('span', { className: 'term-pro-step__text' }, isAr ? st.ar : st.en),
            st.cmd && !stepDone
              ? el(
                  'button',
                  {
                    type: 'button',
                    className: 'term-pro-fill-btn',
                    title: st.cmd,
                    onClick: () => {
                      const needsHome =
                        cwd !== '/home/student' &&
                        (st.cmd === 'ls -la' || st.cmd.includes('.secret_flag') || st.cmd.includes('suspicious.bin'));
                      prefillCommand(needsHome ? `cd ~ && ${st.cmd}` : st.cmd);
                    }
                  },
                  createIcon('zap'),
                  el('span', {}, isAr ? 'تعبئة' : 'Fill')
                )
              : null
          );
        })
      ),

      el(
        'form',
        {
          className: 'ret-daily-form term-pro-flag-form',
          onSubmit: (e) => {
            e.preventDefault();
            if (isSolved) return;
            if (flagInput.value.trim().toUpperCase() === task.flag.toUpperCase()) {
              draftFlags.delete(task.id);
              solveTerminalLab(task.id, task.titleAr, task.xp);
              flagFeedback = {
                ok: true,
                msg: isAr ? `إجابة صحيحة! أُضيف +${task.xp} XP لحسابك.` : `Great! Task solved and +${task.xp} XP added.`
              };
              renderHeaderAndGuide();
            } else {
              flagFeedback = {
                ok: false,
                msg: isAr ? 'العلم غير صحيح. تأكد من تنفيذه كما في الخطوات بالأعلى.' : 'Incorrect flag. Check the terminal output from the steps above.'
              };
            }
            renderTaskPanel();
          }
        },
        flagInput,
        el(
          'div',
          { className: 'ret-daily-btns' },
          el(
            'button',
            { type: 'submit', className: 'cyber-btn cyber-btn--primary ret-btn', disabled: isSolved },
            createIcon(isSolved ? 'check' : 'flag'),
            el('span', {}, isSolved ? (isAr ? 'مكتملة ✓' : 'Solved ✓') : (isAr ? 'تحقق من العلم' : 'Submit Flag'))
          ),
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn ret-btn-outline',
              onClick: () => { showHint = !showHint; renderTaskPanel(); }
            },
            createIcon('lightbulb'),
            el('span', {}, showHint ? (isAr ? 'إخفاء التلميح' : 'Hide Hint') : (isAr ? 'تلميح' : 'Hint'))
          )
        )
      )
    );
    if (showHint) {
      taskAsideHost.append(el('p', { className: 'ctf-hint-box' }, isAr ? task.hintAr : task.hintEn));
    }
    if (flagFeedback) {
      taskAsideHost.append(el('p', { className: flagFeedback.ok ? 'ctf-feedback ctf-feedback--ok' : 'ctf-feedback ctf-feedback--err', role: 'status' }, flagFeedback.msg));
    }
    if (isSolved && nextTaskIdx >= 0 && nextTaskIdx !== activeTaskIdx) {
      taskAsideHost.append(
        el(
          'button',
          {
            type: 'button',
            className: 'cyber-btn cyber-btn--secondary cyber-btn--sm',
            style: { alignSelf: 'flex-end' },
            onClick: () => {
              activeTaskIdx = nextTaskIdx;
              flagFeedback = null;
              showHint = false;
              renderTaskPanel();
              renderQuickCommands();
            }
          },
          el('span', {}, isAr ? `الانتقال للمهمة ${nextTaskIdx + 1}` : `Go to Task ${nextTaskIdx + 1}`),
          createIcon(nextArrow)
        )
      );
    }
    refreshIcons();
  };

  const executeSingleCommand = (cmdStr) => {
    const parts = cmdStr.trim().match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [];
    const cmd = (parts[0] || '').toLowerCase();
    const rawArgs = parts.slice(1).map((p) => p.replace(/^["']|["']$/g, ''));
    const positional = rawArgs.filter((p) => !p.startsWith('-'));
    const arg1 = positional[0] || '';

    switch (cmd) {
      case 'clear':
      case 'cls':
        return { clear: true };
      case 'dir':
        return {
          type: 'err',
          text: isAr
            ? 'أمر "dir" خاص بويندوز — في Linux نستخدم: ls -la'
            : '"dir" is a Windows command — in Linux try: ls -la'
        };
      case 'help':
        return {
          type: 'out',
          text: [
            'Whitelisted Sandbox Commands:',
            '  ls / ls -la / cd <dir> / pwd / cat <file>',
            '  chmod 750 script.sh    - Modify file permissions',
            '  grep "<text>" <file>   - Search logs (supports | grep pipes)',
            '  ps aux / ss -tulnp     - Active processes & open ports',
            '  ping -c 4 / traceroute - Connectivity & hop trace',
            '  nslookup / openssl     - DNS & TLS cert check',
            '  curl -i <url>          - Inspect HTTP headers (try :8080)',
            '  sha256sum / strings    - Real SHA-256 & ASCII string dump',
            '  echo "..." | base64 -d - Decode Base64 text',
            '  nmap -sV lab.internal  - Scan safe mock lab target',
            '  whoami / id / clear'
          ].join('\n')
        };
      case 'pwd':
        return { type: 'out', text: cwd };
      case 'whoami':
        return { type: 'out', text: 'student (sandbox-user)' };
      case 'id':
        return { type: 'out', text: 'uid=1000(student) gid=1000(cyberlab)' };
      case 'uname':
        return { type: 'out', text: 'CyberLabOS 6.1-sandbox x86_64' };
      case 'echo':
        return { type: 'out', text: rawArgs.join(' ') };
      case 'ls': {
        const showHidden = rawArgs.some((p) => p.startsWith('-') && p.includes('a'));
        const longFmt = rawArgs.some((p) => p.startsWith('-') && p.includes('l'));
        const targetDir = arg1 ? resolveVirtualPath(cwd, arg1) : cwd;
        const dirObj = VIRTUAL_FS[targetDir];
        if (!dirObj) return { type: 'err', text: `ls: ${arg1 || targetDir}: directory not accessible` };
        if (showHidden) revealedHiddenDirs.add(targetDir);
        const list = dirObj.entries.filter((e) => showHidden || !dirObj.hidden.includes(e));
        if (longFmt) {
          const lines = list.map((name) => {
            const full = resolveVirtualPath(targetDir, name);
            const isDir = Boolean(VIRTUAL_FS[full]);
            const perms = isDir ? 'drwxr-xr-x' : dirObj.hidden.includes(name) ? '-rw-------' : '-rw-r--r--';
            return `${perms}  1 student lab  ${isDir ? '4096' : ' 256'}  ${name}`;
          });
          return { type: 'out', text: lines.join('\n') || '(empty)' };
        }
        return { type: 'out', text: list.join('   ') || '(empty)' };
      }
      case 'cd': {
        const nextPath = resolveVirtualPath(cwd, arg1);
        if (VIRTUAL_FS[nextPath]) {
          cwd = nextPath;
          return { type: 'out', text: '' };
        }
        return { type: 'err', text: `cd: ${arg1}: No such directory (try: cd ~ or cd /var/log)` };
      }
      case 'cat': {
        if (!arg1) return { type: 'err', text: 'Usage: cat <filename> (e.g., cat notes.txt)' };
        const filePath = resolveVirtualPath(cwd, arg1);
        if (VIRTUAL_FILES[filePath]) return { type: 'out', text: VIRTUAL_FILES[filePath] };
        if (VIRTUAL_FILES[`/home/student/${arg1}`]) {
          return {
            type: 'err',
            text: isAr
              ? `cat: ${arg1}: الملف في المجلد الرئيسي (~) وليس ${cwd}. نفّذ أولًا: cd ~`
              : `cat: ${arg1}: File is in home (~), not ${cwd}. Run: cd ~`
          };
        }
        return { type: 'err', text: `cat: ${arg1}: File not found in ${cwd}` };
      }
      case 'chmod': {
        const mode = positional[0] || '';
        const target = positional[1] || '';
        if (!/^[0-7]{3,4}$/.test(mode) || !target) return { type: 'err', text: 'Usage: chmod 750 <filename>' };
        const filePath = resolveVirtualPath(cwd, target);
        if (!VIRTUAL_FILES[filePath]) return { type: 'err', text: `chmod: cannot access '${target}': No such file` };
        return { type: 'out', text: `mode of "${target}" changed to 0${mode.slice(-3)}` };
      }
      case 'strings': {
        if (!arg1) return { type: 'err', text: 'Usage: strings <filename>' };
        const filePath = resolveVirtualPath(cwd, arg1);
        const content = VIRTUAL_FILES[filePath];
        if (!content) return { type: 'err', text: `strings: '${arg1}': No such file` };
        return { type: 'out', text: content };
      }
      case 'grep': {
        const pattern = positional[0] || '';
        const targetArg = positional[1] || '';
        if (!pattern || !targetArg) return { type: 'err', text: 'Usage: grep "<word>" <file> (e.g., grep "AUDIT" /var/log/auth.log)' };
        const resolved = resolveVirtualPath(cwd, targetArg);
        if (VIRTUAL_FILES[resolved]) {
          const matches = VIRTUAL_FILES[resolved].split('\n').filter((l) => l.toLowerCase().includes(pattern.toLowerCase()));
          return { type: 'out', text: matches.join('\n') || '(no matches found)' };
        }
        if (VIRTUAL_FS[resolved]) {
          const prefix = resolved === '/' ? '/' : `${resolved}/`;
          const hits = [];
          Object.entries(VIRTUAL_FILES).forEach(([fp, text]) => {
            if (fp.startsWith(prefix)) {
              text.split('\n').forEach((line, i) => {
                if (line.toLowerCase().includes(pattern.toLowerCase())) hits.push(`${fp}:${i + 1}: ${line}`);
              });
            }
          });
          return { type: 'out', text: hits.join('\n') || '(no matches found)' };
        }
        return { type: 'err', text: `grep: ${targetArg}: No such file or directory` };
      }
      case 'ps':
        return {
          type: 'out',
          text: [
            'USER       PID %CPU %MEM COMMAND',
            'root       842  0.0  0.2 sshd: /usr/sbin/sshd -D',
            'www-data   910  0.1  0.8 nginx: worker process',
            'proxy      955  0.1  0.5 cyber-proxy --port 8080',
            'student   1120  0.0  0.1 bash'
          ].join('\n')
        };
      case 'ss':
        return {
          type: 'out',
          text: [
            'Netid State  Local Address:Port   Process',
            'tcp   LISTEN 0.0.0.0:22          users:(("sshd",pid=842))',
            'tcp   LISTEN 0.0.0.0:443         users:(("nginx",pid=910))',
            'tcp   LISTEN 0.0.0.0:8080        users:(("cyber-proxy",pid=955))'
          ].join('\n')
        };
      case 'ping': {
        const host = positional.filter((p) => rawArgs[rawArgs.indexOf(p) - 1] !== '-c').pop() || 'lab.internal';
        return {
          type: 'out',
          text: `PING ${host} (198.51.100.10): 56 data bytes\n4 packets transmitted, 4 received, 0% packet loss (avg=12.4 ms)`
        };
      }
      case 'traceroute':
        return {
          type: 'out',
          text: `traceroute to ${arg1 || 'lab.internal'} (198.51.100.10), 30 hops max\n 1  192.0.2.1 (192.0.2.1)  1.12 ms\n 2  198.51.100.10 (198.51.100.10)  8.44 ms`
        };
      case 'nslookup':
        return {
          type: 'out',
          text: `Server:  192.0.2.53\nName:    ${arg1 || 'lab.internal'}\nAddress: 198.51.100.10`
        };
      case 'openssl':
        return {
          type: 'out',
          text: 'CONNECTED(00000003)\nSSL-Session: Protocol  : TLSv1.3\nCipher    : TLS_AES_256_GCM_SHA384\nVerify return code: 0 (ok)'
        };
      case 'curl': {
        const url = positional[0] || '';
        if (url.includes('lab.internal:8080') || url.includes('198.51.100.10:8080') || url.includes(':8080')) {
          return {
            type: 'out',
            text: [
              'HTTP/1.1 200 OK',
              'Server: CyberProxy/1.4',
              'X-Lab-Flag: CYBER{PORT_8080}',
              'Content-Type: text/plain',
              '',
              'Debug proxy service active on port 8080. Flag captured!'
            ].join('\n')
          };
        }
        return {
          type: 'out',
          text: 'HTTP/2 200 OK\nstrict-transport-security: max-age=31536000\ncontent-security-policy: default-src \'self\''
        };
      }
      case 'sha256sum': {
        if (!arg1) return { type: 'err', text: 'Usage: sha256sum <filename>' };
        const filePath = resolveVirtualPath(cwd, arg1);
        const content = VIRTUAL_FILES[filePath];
        if (!content) return { type: 'err', text: `sha256sum: ${arg1}: File not found` };
        return { type: 'out', text: `${syncSha256Hex(content)}  ${arg1}` };
      }
      case 'nmap': {
        const target = positional[0] || '';
        if (!target) {
          return { type: 'err', text: 'Usage: nmap -sV lab.internal' };
        }
        if (target === 'lab.internal' || target === '198.51.100.10' || target === '192.0.2.10') {
          return {
            type: 'out',
            text: [
              `Starting Simulated Nmap 7.94 against ${target} (198.51.100.10)`,
              'PORT     STATE SERVICE    VERSION',
              '22/tcp   open  ssh        OpenSSH 8.9 (lab)',
              '443/tcp  open  https      nginx 1.24',
              '8080/tcp open  http-proxy CyberProxy 1.4  (next: curl -i http://lab.internal:8080)'
            ].join('\n')
          };
        }
        return {
          type: 'err',
          text: isAr
            ? 'Sandbox Policy: يُسمح بالفحص فقط على الهدف الوهمي lab.internal أو 198.51.100.10 أو 192.0.2.10'
            : 'Sandbox Policy: Scanning is restricted ONLY to mock targets lab.internal, 198.51.100.10, or 192.0.2.10'
        };
      }
      default:
        return {
          type: 'err',
          text: isAr
            ? `الأمر "${cmd}" غير مدعوم. اكتب help أو جرّب الأوامر في دليل المبتدئين بالأعلى.`
            : `Command "${cmd}" is not supported. Type "help" or check the Beginner Guide above.`
        };
    }
  };

  const runSingleOrPiped = (cmdSegment) => {
    const segTrimmed = cmdSegment.trim();
    if (!segTrimmed) return true;
    ranCommands.push(segTrimmed);

    if (segTrimmed.includes('|')) {
      const segments = segTrimmed.split('|').map((s) => s.trim());
      if (segments[0].startsWith('echo ') && segments[1].startsWith('base64')) {
        const rawText = segments[0].slice(5).trim().replace(/^["']|["']$/g, '');
        try {
          const bin = window.atob(rawText);
          const decoded = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
          history.push({ type: 'out', text: decoded });
          return true;
        } catch {
          history.push({ type: 'err', text: 'base64: invalid input' });
          return false;
        }
      }

      const firstRes = executeSingleCommand(segments[0]);
      if (firstRes.clear) { history = []; return true; }
      if (firstRes.type === 'err') { history.push(firstRes); return false; }

      let pipedText = firstRes.text || '';
      for (let i = 1; i < segments.length; i++) {
        const seg = segments[i];
        if (seg.startsWith('grep')) {
          const term = seg.replace(/^grep\s+/, '').replace(/["']/g, '').trim();
          pipedText =
            pipedText
              .split('\n')
              .filter((l) => l.toLowerCase().includes(term.toLowerCase()))
              .join('\n') || '(no match)';
        } else if (seg.startsWith('head')) {
          pipedText = pipedText.split('\n').slice(0, 5).join('\n');
        } else {
          history.push({ type: 'err', text: `Pipe filter "${seg.split(' ')[0]}" not supported in sandbox` });
          return false;
        }
      }
      if (pipedText) history.push({ type: 'out', text: pipedText });
      return true;
    }

    const res = executeSingleCommand(segTrimmed);
    if (res.clear) { history = []; return true; }
    if (res.text) history.push(res);
    return res.type !== 'err';
  };

  const runWhitelistCommand = (rawInput) => {
    const trimmed = rawInput.trim();
    if (!trimmed) return;
    cmdHistory.unshift(trimmed);
    ranCommands.push(trimmed);
    histIdx = -1;
    history.push({ type: 'cmd', text: `student@cyberlab:${formatShortCwd(cwd)}❯ ${trimmed}` });

    const chain = trimmed.split(/\s*&&\s*/).filter(Boolean);
    for (const part of chain) {
      const ok = runSingleOrPiped(part);
      if (!ok) break;
    }
  };

  const runAndRefresh = (rawText) => {
    runWhitelistCommand(rawText);
    renderScreen();
    renderTaskPanel();
  };

  renderHeaderAndGuide();
  renderTaskPanel();
  renderScreen();

  root.append(
    headerHost,
    guideHost,
    el(
      'div',
      { className: 'p2-term-layout term-pro-layout' },
      taskAsideHost,
      el(
        'section',
        { className: 'cyber-card p2-term-shell term-pro-shell' },
        el(
          'div',
          { className: 'p2-term-topbar', dir: 'ltr' },
          el(
            'div',
            { className: 'cluster' },
            el('span', { className: 'term-win-dots', 'aria-hidden': 'true' }, el('i', { className: 'term-dot term-dot--r' }), el('i', { className: 'term-dot term-dot--y' }), el('i', { className: 'term-dot term-dot--g' })),
            topbarPathNode
          ),
          el(
            'div',
            { className: 'cluster' },
            el('span', { className: 'cyber-badge cyber-badge--success' }, 'SANDBOX'),
            el(
              'button',
              {
                type: 'button',
                className: copiedLastOut ? 'cheat-copy-btn cheat-copy-btn--done' : 'cheat-copy-btn',
                onClick: async () => {
                  const lastOut = [...history].reverse().find((h) => h.type === 'out' && h.text);
                  if (!lastOut) return;
                  try { await navigator.clipboard?.writeText(lastOut.text); } catch {}
                  copiedLastOut = true;
                  copyOutBtnText.textContent = isAr ? 'تم النسخ ✓' : 'Copied ✓';
                  window.setTimeout(() => {
                    copiedLastOut = false;
                    copyOutBtnText.textContent = isAr ? 'نسخ الناتج' : 'Copy Out';
                  }, 1300);
                }
              },
              createIcon('copy'),
              copyOutBtnText
            ),
            el(
              'button',
              {
                type: 'button',
                className: 'cheat-copy-btn',
                onClick: () => { history = []; renderScreen(); }
              },
              isAr ? 'مسح' : 'Clear'
            )
          )
        ),
        explorerHost,
        outputBox,
        suggestHintBtn,
        el(
          'div',
          { className: 'p2-term-prompt-row term-pro-prompt-row', dir: 'ltr' },
          promptLabelNode,
          cmdInput,
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--primary ret-btn',
              onClick: () => {
                const val = cmdInput.value;
                cmdInput.value = '';
                runAndRefresh(val);
                cmdInput.focus();
              }
            },
            isAr ? 'تنفيذ' : 'Run'
          )
        ),
        quickCmdsHost
      )
    )
  );

  return root;
}