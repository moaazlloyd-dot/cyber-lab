import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getProgress, solveTerminalLab, syncSha256Hex, recordDailyQuestProgress } from '../core/dataStore.js';
import { fxClick, fxSuccess, triggerElementShake } from '../core/microFx.js';
import { createSectionGuideBtn } from '../components/SectionGuideBtn.js';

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
    titleAr: '1. العثور على الملف المخفي',
    titleEn: '1. Find the Hidden File',
    descAr: 'في Linux تبدأ الملفات المخفية بنقطة (.) ولا تظهر بالأمر العادي. اكشف الملف واقرأ العلم.',
    descEn: 'Hidden files start with a dot (.) in Linux. Reveal and read the hidden flag file.',
    hintAr: 'نفّذ ls -la داخل مجلدك (~)، ثم اكتب cat .secret_flag',
    hintEn: 'Run ls -la in home (~), then run cat .secret_flag',
    flag: 'CYBER{HIDDEN_FILE}',
    steps: [
      {
        cmd: 'ls -la',
        homeOnly: true,
        ar: 'اعرض كل الملفات والمخفية',
        en: 'List all files including hidden',
        check: ({ revealedHiddenDirs }) => revealedHiddenDirs.has('/home/student')
      },
      {
        cmd: 'cat .secret_flag',
        homeOnly: true,
        ar: 'اقرأ محتوى الملف المخفي',
        en: 'Read the hidden flag file',
        check: ({ ranCommands }) => ranCommands.some((c) => /\bcat\b/.test(c) && c.includes('.secret_flag'))
      },
      {
        cmd: null,
        ar: 'اضغط على العلم الظاهر وأرسله بالأسفل',
        en: 'Tap the flag and submit below',
        check: ({ isSolved }) => isSolved
      }
    ]
  },
  {
    id: 'term-2',
    xp: 60,
    shortAr: 'فحص المنافذ',
    shortEn: 'Port Scan',
    titleAr: '2. فحص المنافذ والخدمة',
    titleEn: '2. Port & Banner Scan',
    descAr: 'افحص الهدف lab.internal لاكتشاف المنفذ المفتوح، ثم افحص ترويسات الخدمة لاستخراج العلم.',
    descEn: 'Scan lab.internal to discover the open port, then inspect its HTTP headers.',
    hintAr: 'نفّذ nmap -sV lab.internal ثم curl -i http://lab.internal:8080',
    hintEn: 'Run nmap -sV lab.internal then curl -i http://lab.internal:8080',
    flag: 'CYBER{PORT_8080}',
    steps: [
      {
        cmd: 'nmap -sV lab.internal',
        ar: 'افحص منافذ lab.internal',
        en: 'Scan open ports on lab.internal',
        check: ({ ranCommands }) =>
          ranCommands.some((c) => /\bnmap\b/.test(c) && (c.includes('lab.internal') || c.includes('198.51.100.10')))
      },
      {
        cmd: 'curl -i http://lab.internal:8080',
        ar: 'افحص الخدمة على المنفذ 8080',
        en: 'Inspect headers on port 8080',
        check: ({ ranCommands }) => ranCommands.some((c) => /\bcurl\b/.test(c) && c.includes('8080'))
      },
      {
        cmd: null,
        ar: 'أرسل العلم من ترويسة X-Lab-Flag',
        en: 'Submit flag from X-Lab-Flag',
        check: ({ isSolved }) => isSolved
      }
    ]
  },
  {
    id: 'term-3',
    xp: 70,
    shortAr: 'سجل الأمان',
    shortEn: 'Auth Logs',
    titleAr: '3. تتبّع سجل الأمان',
    titleEn: '3. Hunt Auth Logs',
    descAr: 'ابحث داخل ملف السجلات /var/log/auth.log عن رمز التدقيق AUDIT_TOKEN.',
    descEn: 'Search /var/log/auth.log to extract the AUDIT_TOKEN flag.',
    hintAr: 'انتقل بـ cd /var/log ثم نفّذ grep "AUDIT" /var/log/auth.log',
    hintEn: 'Run cd /var/log then grep "AUDIT" /var/log/auth.log',
    flag: 'CYBER{AUTH_LOG_OK}',
    steps: [
      {
        cmd: 'cd /var/log',
        ar: 'افتح مجلد السجلات /var/log',
        en: 'Open /var/log directory',
        check: ({ cwd, ranCommands }) =>
          cwd === '/var/log' || ranCommands.some((c) => c.includes('/var/log/auth.log'))
      },
      {
        cmd: 'grep "AUDIT" /var/log/auth.log',
        ar: 'ابحث عن AUDIT في auth.log',
        en: 'Search AUDIT in auth.log',
        check: ({ ranCommands }) =>
          ranCommands.some((c) => (/\bgrep\b/.test(c) || /\bcat\b/.test(c)) && c.includes('auth.log'))
      },
      {
        cmd: null,
        ar: 'أرسل علم AUDIT_TOKEN لإتمام المهمة',
        en: 'Submit AUDIT_TOKEN flag',
        check: ({ isSolved }) => isSolved
      }
    ]
  },
  {
    id: 'term-4',
    xp: 75,
    shortAr: 'فحص الملف',
    shortEn: 'Malware Triage',
    titleAr: '4. فحص ملف مشبوه',
    titleEn: '4. Static File Triage',
    descAr: 'استخرج النصوص المخفية من suspicious.bin واحسب بصمته SHA-256 بأمان دون تشغيله.',
    descEn: 'Extract strings from suspicious.bin and compute its SHA-256 digest safely.',
    hintAr: 'نفّذ strings suspicious.bin ثم sha256sum suspicious.bin',
    hintEn: 'Run strings suspicious.bin then sha256sum suspicious.bin',
    flag: 'CYBER{C2_STRINGS}',
    steps: [
      {
        cmd: 'strings suspicious.bin',
        homeOnly: true,
        ar: 'استخرج النصوص من suspicious.bin',
        en: 'Extract ASCII strings from file',
        check: ({ ranCommands }) => ranCommands.some((c) => /\bstrings\b/.test(c) && c.includes('suspicious.bin'))
      },
      {
        cmd: 'sha256sum suspicious.bin',
        homeOnly: true,
        ar: 'احسب البصمة الرقمية SHA-256',
        en: 'Compute SHA-256 integrity hash',
        check: ({ ranCommands }) => ranCommands.some((c) => /\bsha256sum\b/.test(c) && c.includes('suspicious.bin'))
      },
      {
        cmd: null,
        ar: 'أرسل العلم المكتشف بالأسفل',
        en: 'Submit extracted flag below',
        check: ({ isSolved }) => isSolved
      }
    ]
  }
];

const BEGINNER_GUIDE_CARDS = [
  { cmd: 'ls -la', ar: 'عرض كل الملفات والمخفية', en: 'List all & hidden files' },
  { cmd: 'cd /var/log', ar: 'الدخول لمجلد (و cd ~ للرئيسي)', en: 'Open folder (cd ~ for home)' },
  { cmd: 'cat notes.txt', ar: 'قراءة محتوى ملف نصي', en: 'Read text file content' },
  { cmd: 'grep "FAILED" /var/log/auth.log', ar: 'البحث عن كلمة داخل السجل', en: 'Search keyword in logs' },
  { cmd: 'nmap -sV lab.internal', ar: 'فحص المنافذ المفتوحة', en: 'Scan open ports' },
  { cmd: 'strings suspicious.bin', ar: 'فحص النصوص داخل ملف مشبوه', en: 'Inspect binary strings' }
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
    { viewBox: '0 0 16 16', className: 'term-lab-vfs-svg', 'aria-hidden': 'true' },
    svgEl('path', {
      d: 'M1.8 3.5 C1.8 2.9 2.3 2.4 2.9 2.4 H6.1 L7.4 3.8 H13.1 C13.7 3.8 14.2 4.3 14.2 4.9 V12.1 C14.2 12.7 13.7 13.2 13.1 13.2 H2.9 C2.3 13.2 1.8 12.7 1.8 12.1 Z',
      fill: 'rgba(34, 211, 238, 0.16)',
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

export function createTerminalLabView({ lang = 'ar' } = {}) {
  const isAr = lang === 'ar';
  const nextArrow = isAr ? 'arrow-left' : 'arrow-right';
  const root = el('div', { className: 'app-workspace term-lab-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });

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
            ? `تم تجهيز الأمر "${initialPrefill}" — اضغط تنفيذ للبدء.`
            : `Loaded "${initialPrefill}" — press Run to start.`)
        : (isAr
            ? 'البيئة جاهزة! اضغط على زر التشغيل (▶) في الخطوة 1 أو اكتب أمرك بالأسفل.'
            : 'Sandbox Ready! Tap ▶ on Step 1 or type any Linux command below.')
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
  const missionBarHost = el('div', { className: 'term-lab-missions-bar', role: 'tablist' });
  const taskAsideHost = el('aside', { className: 'cyber-card term-lab-mission-card' });
  const explorerHost = el('div', { className: 'term-lab-explorer', dir: 'ltr' });
  const topbarPathNode = el('span', { className: 'ret-mono term-lab-topbar-path' }, 'student@cyberlab:~');
  const promptLabelNode = el('span', { className: 'term-lab-prompt-badge ret-mono', dir: 'ltr' }, '~❯');
  const outputBox = el('div', { className: 'term-lab-screen', dir: 'ltr', role: 'log', 'aria-live': 'polite' });
  const copyOutBtnText = el('span', {}, isAr ? 'نسخ' : 'Copy');
  let activeFlagInputEl = null;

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
    if (!clean) {
      suggestHintBtn.hidden = true;
      return;
    }
    const hit =
      BEGINNER_GUIDE_CARDS.find((g) => g.cmd.toLowerCase().startsWith(clean) && g.cmd.toLowerCase() !== clean)?.cmd ||
      SUPPORTED_CMDS.find((c) => c.startsWith(clean) && c !== clean);
    if (!hit) {
      suggestHintBtn.hidden = true;
      return;
    }
    suggestHintBtn.dataset.cmd = hit;
    suggestHintBtn.textContent = `Tab ↹ ${hit}`;
    suggestHintBtn.hidden = false;
  };

  const cmdInput = el('input', {
    type: 'text',
    className: 'term-lab-input text-mono',
    dir: 'ltr',
    value: initialPrefill,
    'aria-label': isAr ? 'إدخال أمر الطرفية الوهمية' : 'Virtual terminal command input',
    placeholder: isAr ? 'اكتب أمرًا (مثل ls -la) ثم Enter...' : 'Type a command (e.g., ls -la)...',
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
        updateLiveSuggest(cmdInput.value);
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
        suggestHintBtn.hidden = true;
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
    suggestHintBtn.hidden = true;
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
          ? `تم وضع العلم (${targetTask.flag}) في الخانة — اضغط "تحقق" للاعتماد!`
          : `Flag (${targetTask.flag}) loaded — click Verify to complete!`
      };
      renderMissionBar();
      renderTaskPanel();
      if (window.innerWidth <= 960 && activeFlagInputEl) {
        window.requestAnimationFrame(() => {
          activeFlagInputEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      }
    }
  };

  const renderHeaderAndGuide = () => {
    const progress = getProgress();
    const solvedCount = (progress.terminalLabsSolved || []).length;
    const pct = Math.round((solvedCount / TERMINAL_TASKS.length) * 100);

    clearElement(headerHost);
    headerHost.append(
      el(
        'header',
        { className: 'cyber-card term-lab-header' },
        el(
          'div',
          { className: 'term-lab-header__main' },
          el(
            'div',
            { className: 'cluster' },
            el('span', { className: 'cyber-badge cyber-badge--success' }, createIcon('terminal'), el('span', {}, isAr ? 'بيئة Linux آمنة 100%' : '100% Safe Linux Sandbox')),
            el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--cyan text-mono' }, `${solvedCount}/${TERMINAL_TASKS.length} · ${pct}%`)
          ),
          el('div', { className: 'sec-title-with-help' }, el('h2', { className: 'ret-page-title' }, isAr ? 'محاكي الطرفية التفاعلي' : 'Interactive Terminal Lab'), createSectionGuideBtn({ sectionId: 'terminal', lang })),
          el('p', { className: 'ret-note-text' }, isAr ? 'اختر مهمة بالأسفل، اتبع خطواتها البسيطة، واستخرج العلم (Flag) لإتمامها.' : 'Pick a mission below, follow the numbered steps, and submit the extracted flag.')
        ),
        el(
          'div',
          { className: 'term-lab-header__actions' },
          el(
            'div',
            { className: 'term-lab-meter-track', 'aria-hidden': 'true' },
            el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${Math.max(8, pct)}%`, background: 'linear-gradient(90deg, #10e88a, #22d3ee)' } }))
          ),
          el(
            'button',
            {
              type: 'button',
              className: guideOpen ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
              onClick: () => { guideOpen = !guideOpen; renderHeaderAndGuide(); }
            },
            createIcon('book-open'),
            el('span', {}, guideOpen ? (isAr ? 'إخفاء الدليل' : 'Hide Guide') : (isAr ? 'دليل الأوامر' : 'Command Guide'))
          )
        )
      )
    );

    clearElement(guideHost);
    if (guideOpen) {
      guideHost.append(
        el(
          'section',
          { className: 'cyber-card term-lab-guide' },
          el(
            'div',
            { className: 'cyber-card__header' },
            el('strong', { className: 'ret-section-heading' }, isAr ? 'أهم 6 أوامر — اضغط أي أمر لكتابته' : 'Top 6 Commands — Tap to insert'),
            el('button', { type: 'button', className: 'cmd-icon-btn', 'aria-label': isAr ? 'إغلاق' : 'Close', onClick: () => { guideOpen = false; renderHeaderAndGuide(); } }, createIcon('x'))
          ),
          el(
            'div',
            { className: 'term-lab-guide-grid' },
            BEGINNER_GUIDE_CARDS.map((item) =>
              el(
                'button',
                {
                  type: 'button',
                  className: 'term-lab-guide-item',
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

  const renderMissionBar = () => {
    clearElement(missionBarHost);
    const solvedIds = getProgress().terminalLabsSolved || [];

    TERMINAL_TASKS.forEach((t, idx) => {
      const done = solvedIds.includes(t.id);
      const active = idx === activeTaskIdx;
      missionBarHost.append(
        el(
          'button',
          {
            type: 'button',
            role: 'tab',
            'aria-selected': active ? 'true' : 'false',
            className: active
              ? 'term-lab-tab term-lab-tab--active'
              : done
                ? 'term-lab-tab term-lab-tab--done'
                : 'term-lab-tab',
            onClick: () => {
              activeTaskIdx = idx;
              flagFeedback = null;
              showHint = false;
              renderMissionBar();
              renderTaskPanel();
            }
          },
          el('span', { className: 'term-lab-tab__num text-mono', dir: 'ltr' }, done ? '✓' : `0${idx + 1}`),
          el('span', { className: 'term-lab-tab__name' }, isAr ? t.shortAr : t.shortEn),
          el('bdi', { dir: 'ltr', className: 'term-lab-tab__xp text-mono' }, `+${t.xp}`)
        )
      );
    });
  };

  const renderExplorer = () => {
    clearElement(explorerHost);
    const dirObj = VIRTUAL_FS[cwd] || { entries: [], hidden: [] };
    const showHidden = revealedHiddenDirs.has(cwd);
    const visibleEntries = dirObj.entries.filter((name) => showHidden || !dirObj.hidden.includes(name));

    const pathParts = cwd.split('/').filter(Boolean);
    const crumbs = [{ label: '/', path: '/' }];
    let acc = '';
    for (const seg of pathParts) {
      acc += `/${seg}`;
      crumbs.push({ label: seg, path: acc });
    }

    explorerHost.append(
      el(
        'div',
        { className: 'term-lab-breadcrumbs' },
        crumbs.map((c, idx) => [
          el(
            'button',
            {
              type: 'button',
              className: c.path === cwd ? 'term-pro-crumb term-pro-crumb--cur text-mono' : 'term-pro-crumb text-mono',
              onClick: () => { if (c.path !== cwd) runAndRefresh(`cd ${c.path}`); }
            },
            c.label
          ),
          idx < crumbs.length - 1 ? el('span', { className: 'term-pro-crumb-sep' }, '/') : null
        ]),
        cwd !== '/home/student'
          ? el('button', { type: 'button', className: 'term-pro-home-btn text-mono', onClick: () => runAndRefresh('cd ~') }, '~')
          : null
      ),
      el(
        'div',
        { className: 'term-lab-vfs-row' },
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
        })
      )
    );
  };

  const renderScreen = () => {
    clearElement(outputBox);
    topbarPathNode.textContent = `student@cyberlab:${formatShortCwd(cwd)}`;
    promptLabelNode.textContent = `${formatShortCwd(cwd)}❯`;

    history.forEach((line) => {
      const isRtlLine = (line.type === 'sys' || line.type === 'err') && hasArabicText(line.text);
      const flagMatches = line.type === 'out' ? line.text.match(/CYBER\{[A-Z0-9_]+\}/g) : null;

      outputBox.append(
        el(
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
                    el('span', {}, isAr ? '— اضغط لتعبئة العلم' : '— Tap to Fill')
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
                  el('span', {}, isAr ? 'اسأل AI Mentor' : 'Ask AI Mentor')
                )
              : null
        )
      );
    });

    renderExplorer();
    outputBox.scrollTop = outputBox.scrollHeight;
    refreshIcons();
  };

  const renderTaskPanel = () => {
    clearElement(taskAsideHost);
    const progress = getProgress();
    const solvedIds = progress.terminalLabsSolved || [];
    const task = TERMINAL_TASKS[activeTaskIdx] || TERMINAL_TASKS[0];
    const isSolved = solvedIds.includes(task.id);
    const nextTaskIdx = TERMINAL_TASKS.findIndex((t) => !solvedIds.includes(t.id));

    const flagInput = el('input', {
      type: 'text',
      className: 'ret-daily-input ret-mono term-lab-flag-input',
      dir: 'ltr',
      'aria-label': isAr ? 'إرسال علم مهمة الطرفية' : 'Submit terminal task flag',
      placeholder: 'CYBER{...}',
      disabled: isSolved,
      value: isSolved ? task.flag : (draftFlags.get(task.id) || ''),
      onInput: (e) => { draftFlags.set(task.id, e.target.value); }
    });
    activeFlagInputEl = flagInput;

    const stepCtx = { cwd, revealedHiddenDirs, ranCommands, isSolved };
    const stepStatuses = task.steps.map((st) => st.check(stepCtx));
    const firstOpenStepIdx = stepStatuses.findIndex((ok) => !ok);

    taskAsideHost.append(
      el(
        'div',
        { className: 'cyber-card__header' },
        el('strong', { className: 'term-lab-mission-title' }, isAr ? task.titleAr : task.titleEn),
        el(
          'div',
          { className: 'cluster' },
          el('span', { className: isSolved ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--purple' }, isSolved ? (isAr ? 'مكتملة ✓' : 'Solved ✓') : `+${task.xp} XP`),
          el(
            'button',
            {
              type: 'button',
              className: showHint ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
              title: isAr ? 'تلميح' : 'Hint',
              onClick: () => { showHint = !showHint; renderTaskPanel(); }
            },
            createIcon('lightbulb'),
            el('span', {}, isAr ? 'تلميح' : 'Hint')
          )
        )
      ),
      el('p', { className: 'ret-note-text' }, isAr ? task.descAr : task.descEn),
      showHint ? el('p', { className: 'ctf-hint-box' }, isAr ? task.hintAr : task.hintEn) : null,

      el(
        'div',
        { className: 'term-lab-steps' },
        task.steps.map((st, sIdx) => {
          const stepDone = stepStatuses[sIdx];
          const isCurrent = sIdx === firstOpenStepIdx;
          const rowCls = stepDone
            ? 'term-lab-step term-lab-step--done'
            : isCurrent
              ? 'term-lab-step term-lab-step--active'
              : 'term-lab-step';

          return el(
            'div',
            { className: rowCls },
            el('span', { className: 'term-pro-step__num text-mono', dir: 'ltr' }, stepDone ? '✓' : String(sIdx + 1)),
            el('span', { className: 'term-lab-step__txt' }, isAr ? st.ar : st.en),
            st.cmd
              ? el(
                  'button',
                  {
                    type: 'button',
                    className: 'term-lab-run-chip text-mono',
                    dir: 'ltr',
                    title: isAr ? `تشغيل: ${st.cmd}` : `Run: ${st.cmd}`,
                    onClick: () => {
                      const fullCmd = st.homeOnly && cwd !== '/home/student' ? `cd ~ && ${st.cmd}` : st.cmd;
                      runAndRefresh(fullCmd);
                    }
                  },
                  createIcon('play'),
                  el('span', {}, st.cmd)
                )
              : null
          );
        })
      ),

      el(
        'form',
        {
          className: 'term-lab-flag-form',
          onSubmit: (e) => {
            e.preventDefault();
            if (isSolved) return;
            if (flagInput.value.trim().toUpperCase() === task.flag.toUpperCase()) {
              draftFlags.delete(task.id);
              solveTerminalLab(task.id, task.titleAr, task.xp);
              fxSuccess(flagInput, `+${task.xp} XP`);
              flagFeedback = {
                ok: true,
                msg: isAr ? `إجابة صحيحة! أُضيف +${task.xp} XP لحسابك.` : `Great! +${task.xp} XP added.`
              };
              renderHeaderAndGuide();
              renderMissionBar();
              renderTaskPanel();
            } else {
              flagFeedback = {
                ok: false,
                msg: isAr ? 'العلم غير صحيح — نفّذ الخطوات واضغط على العلم الظاهر.' : 'Incorrect flag — run the steps and tap the flag.'
              };
              renderTaskPanel();
              window.requestAnimationFrame(() => triggerElementShake(activeFlagInputEl));
            }
          }
        },
        el('label', { className: 'ret-note-text', style: { fontWeight: 700 } }, isAr ? 'العلم المستخرج (Flag):' : 'Extracted Flag:'),
        el(
          'div',
          { className: 'term-lab-flag-row' },
          flagInput,
          el(
            'button',
            { type: 'submit', className: 'cyber-btn cyber-btn--primary ret-btn', disabled: isSolved },
            createIcon(isSolved ? 'check' : 'flag'),
            el('span', {}, isSolved ? (isAr ? 'تم ✓' : 'Done ✓') : (isAr ? 'تحقق' : 'Verify'))
          )
        )
      ),

      flagFeedback ? el('p', { className: flagFeedback.ok ? 'ctf-feedback ctf-feedback--ok' : 'ctf-feedback ctf-feedback--err', role: 'status' }, flagFeedback.msg) : null,

      isSolved && nextTaskIdx >= 0 && nextTaskIdx !== activeTaskIdx
        ? el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--secondary cyber-btn--sm',
              style: { alignSelf: 'flex-end' },
              onClick: () => {
                activeTaskIdx = nextTaskIdx;
                flagFeedback = null;
                showHint = false;
                renderMissionBar();
                renderTaskPanel();
              }
            },
            el('span', {}, isAr ? `المهمة التالية (${nextTaskIdx + 1})` : `Next Mission (${nextTaskIdx + 1})`),
            createIcon(nextArrow)
          )
        : null
    );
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
            'Sandbox Commands:',
            '  ls / ls -la / cd <dir> / pwd / cat <file>',
            '  chmod 750 script.sh    - Modify permissions',
            '  grep "<text>" <file>   - Search logs (supports | grep)',
            '  ps aux / ss -tulnp     - Processes & open ports',
            '  ping -c 4 / traceroute - Connectivity & hops',
            '  nslookup / openssl     - DNS & TLS cert check',
            '  curl -i <url>          - Inspect HTTP headers',
            '  sha256sum / strings    - SHA-256 & ASCII dump',
            '  echo "..." | base64 -d - Decode Base64',
            '  nmap -sV lab.internal  - Scan safe mock lab',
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
        if (!target) return { type: 'err', text: 'Usage: nmap -sV lab.internal' };
        if (target === 'lab.internal' || target === '198.51.100.10' || target === '192.0.2.10') {
          return {
            type: 'out',
            text: [
              `Starting Simulated Nmap 7.94 against ${target} (198.51.100.10)`,
              'PORT     STATE SERVICE    VERSION',
              '22/tcp   open  ssh        OpenSSH 8.9 (lab)',
              '443/tcp  open  https      nginx 1.24',
              '8080/tcp open  http-proxy CyberProxy 1.4'
            ].join('\n')
          };
        }
        return {
          type: 'err',
          text: isAr
            ? 'Sandbox Policy: يُسمح بالفحص فقط على lab.internal أو 198.51.100.10 أو 192.0.2.10'
            : 'Sandbox Policy: Scanning is restricted ONLY to lab.internal, 198.51.100.10, or 192.0.2.10'
        };
      }
      default:
        return {
          type: 'err',
          text: isAr
            ? `الأمر "${cmd}" غير مدعوم. اكتب help أو اضغط على خطوات المهمة.`
            : `Command "${cmd}" not supported. Type "help" or click a mission step.`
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
          history.push({ type: 'err', text: `Pipe filter "${seg.split(' ')[0]}" not supported` });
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
    fxClick();
    recordDailyQuestProgress('cmd');
    cmdHistory.unshift(trimmed);
    ranCommands.push(trimmed);
    histIdx = -1;
    history.push({ type: 'cmd', text: `${formatShortCwd(cwd)}❯ ${trimmed}` });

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
  renderMissionBar();
  renderTaskPanel();
  renderScreen();

  root.append(
    headerHost,
    guideHost,
    missionBarHost,
    el(
      'div',
      { className: 'term-lab-grid' },
      taskAsideHost,
      el(
        'section',
        { className: 'term-lab-window' },
        el(
          'div',
          { className: 'term-lab-topbar', dir: 'ltr' },
          el(
            'div',
            { className: 'cluster' },
            el('span', { className: 'term-win-dots', 'aria-hidden': 'true' }, el('i', { className: 'term-dot term-dot--r' }), el('i', { className: 'term-dot term-dot--y' }), el('i', { className: 'term-dot term-dot--g' })),
            topbarPathNode
          ),
          el(
            'div',
            { className: 'cluster' },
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
                  copyOutBtnText.textContent = isAr ? 'تم ✓' : 'Copied ✓';
                  window.setTimeout(() => {
                    copiedLastOut = false;
                    copyOutBtnText.textContent = isAr ? 'نسخ' : 'Copy';
                  }, 1200);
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
          { className: 'term-lab-prompt-row', dir: 'ltr' },
          promptLabelNode,
          cmdInput,
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--primary cyber-btn--sm term-lab-run-btn',
              onClick: () => {
                const val = cmdInput.value;
                cmdInput.value = '';
                suggestHintBtn.hidden = true;
                runAndRefresh(val);
                cmdInput.focus();
              }
            },
            isAr ? 'تنفيذ' : 'Run'
          )
        ),
        el(
          'div',
          { className: 'term-lab-utils', dir: 'ltr' },
          ['ls -la', 'cd ~', 'help', 'clear'].map((uCmd) =>
            el(
              'button',
              {
                type: 'button',
                className: 'term-lab-util-pill text-mono',
                onClick: () => { runAndRefresh(uCmd); cmdInput.focus(); }
              },
              uCmd
            )
          )
        )
      )
    )
  );

  return root;
}