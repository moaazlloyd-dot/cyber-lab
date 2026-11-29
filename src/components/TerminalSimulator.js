import { el, clearElement } from '../core/dom.js';
import { getProgress, recordLearningAction } from '../core/dataStore.js';

const FAKE_FS = {
  '/home/student': {
    type: 'dir',
    entries: ['notes.txt', 'secret_lab', 'logs']
  },
  '/home/student/notes.txt': {
    type: 'file',
    content: 'CYBER LAB Notes:\n1) Use ls -la to inspect hidden files.\n2) Lab scan target IP: 10.10.20.5'
  },
  '/home/student/secret_lab': {
    type: 'dir',
    entries: ['.hidden_flag.txt', 'readme.md']
  },
  '/home/student/secret_lab/readme.md': {
    type: 'file',
    content: 'Nothing plain here. Check hidden dot-files using ls -la.'
  },
  '/home/student/secret_lab/.hidden_flag.txt': {
    type: 'file',
    content: 'FLAG_FOUND: CYBER{HIDDEN_LINUX_FILE}'
  },
  '/home/student/logs': {
    type: 'dir',
    entries: ['auth.log']
  },
  '/home/student/logs/auth.log': {
    type: 'file',
    content: '192.0.2.15  LOGIN_OK   user=student\n198.51.100.44 LOGIN_FAIL (x180) brute_force_detected\n192.0.2.15  SESSION_OPEN'
  }
};

const TERMINAL_TASKS = [
  {
    id: 'term-hidden',
    xp: 40,
    titleAr: 'المهمة 1: اعثر على الملف المخفي',
    descAr: 'ادخل إلى المجلد secret_lab واعرض الملفات المخفية ثم اقرأ محتوى الملف المخفي.',
    hintAr: 'جرب: cd secret_lab ثم ls -la ثم cat .hidden_flag.txt',
    checkCmd: (cmd, cwd) => cmd.startsWith('cat') && cmd.includes('.hidden_flag.txt') && cwd === '/home/student/secret_lab'
  },
  {
    id: 'term-logs',
    xp: 40,
    titleAr: 'المهمة 2: افحص سجل الدخول',
    descAr: 'انتقل إلى مجلد logs واقرأ ملف auth.log لاكتشاف عنوان IP المهاجم.',
    hintAr: 'جرب: cd /home/student/logs ثم cat auth.log',
    checkCmd: (cmd, cwd) => cmd.startsWith('cat') && cmd.includes('auth.log') && cwd === '/home/student/logs'
  },
  {
    id: 'term-nmap',
    xp: 50,
    titleAr: 'المهمة 3: فحص الهدف الوهمي عبر Nmap',
    descAr: 'شغّل فحص منافذ محاكي على الهدف التدريبي الوهمي 10.10.20.5 فقط.',
    hintAr: 'اكتب: nmap 10.10.20.5',
    checkCmd: (cmd) => /^nmap\s+10\.10\.20\.5$/.test(cmd)
  }
];

function resolvePath(cwd, target) {
  if (!target || target === '~') return '/home/student';
  if (target === '..') {
    const parts = cwd.split('/').filter(Boolean);
    if (parts.length > 2) parts.pop();
    return `/${parts.join('/')}`;
  }
  if (target.startsWith('/')) return target.replace(/\/+$/, '') || '/';
  return `${cwd}/${target}`.replace(/\/+/g, '/');
}

export function createTerminalSimulator({ compact = false } = {}) {
  let cwd = '/home/student';
  let activeTaskIdx = 0;
  let showHint = false;
  let history = [
    { kind: 'info', text: 'CYBER LAB Safe Shell v1.0 (Simulated Sandbox — No real commands executed)' },
    { kind: 'info', text: 'Type "help" to list whitelisted commands.' }
  ];
  const cmdHistory = [];
  let histCursor = -1;

  const root = el('section', { className: compact ? 'p2-term-wrap p2-term-wrap--compact' : 'cyber-card p2-term-wrap', dir: 'rtl' });

  const executeSafeCommand = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    cmdHistory.unshift(trimmed);
    histCursor = -1;

    history.push({ kind: 'cmd', text: `student@cyberlab:${cwd}$ ${trimmed}` });

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg1 = parts[1] || '';

    // Strict command whitelist (never executes anything on host OS or network)
    if (cmd === 'clear') {
      history = [];
      return;
    }

    if (cmd === 'help') {
      history.push({
        kind: 'out',
        text: [
          'Supported sandbox commands:',
          '  pwd              Print current directory',
          '  whoami           Print current simulated user',
          '  ls [-la]         List files (use -la for hidden dot-files)',
          '  cd <dir>         Change directory (.., secret_lab, logs, ~)',
          '  cat <file>       Read simulated file content',
          '  nmap 10.10.20.5  Simulated port scan on fake lab target only',
          '  clear            Clear terminal screen'
        ].join('\n')
      });
    } else if (cmd === 'pwd') {
      history.push({ kind: 'out', text: cwd });
    } else if (cmd === 'whoami') {
      history.push({ kind: 'out', text: 'student' });
    } else if (cmd === 'id') {
      history.push({ kind: 'out', text: 'uid=1000(student) gid=1000(lab)' });
    } else if (cmd === 'uname') {
      history.push({ kind: 'out', text: 'CyberLabOS 6.1-sandbox x86_64' });
    } else if (cmd === 'echo') {
      history.push({ kind: 'out', text: parts.slice(1).join(' ') });
    } else if (cmd === 'ls') {
      const showHidden = parts.includes('-la') || parts.includes('-a') || parts.includes('-al');
      const node = FAKE_FS[cwd];
      if (!node || node.type !== 'dir') {
        history.push({ kind: 'err', text: 'ls: cannot access directory' });
      } else {
        const list = node.entries.filter((name) => showHidden || !name.startsWith('.'));
        history.push({
          kind: 'out',
          text: list.length ? list.join('   ') : '(empty — try ls -la for hidden files)'
        });
      }
    } else if (cmd === 'cd') {
      const nextPath = resolvePath(cwd, arg1);
      const node = FAKE_FS[nextPath];
      if (node && node.type === 'dir') {
        cwd = nextPath;
      } else {
        history.push({ kind: 'err', text: `cd: ${arg1}: No such directory` });
      }
    } else if (cmd === 'cat') {
      if (!arg1) {
        history.push({ kind: 'err', text: 'Usage: cat <filename>' });
      } else {
        const targetPath = resolvePath(cwd, arg1);
        const node = FAKE_FS[targetPath];
        if (node && node.type === 'file') {
          history.push({ kind: 'out', text: node.content });
        } else {
          history.push({ kind: 'err', text: `cat: ${arg1}: No such file` });
        }
      }
    } else if (cmd === 'nmap') {
      if (arg1 === '10.10.20.5' || arg1 === 'lab.local') {
        history.push({
          kind: 'out',
          text: [
            `Starting Simulated Nmap against ${arg1} (safe mock output)...`,
            'PORT     STATE  SERVICE  VERSION',
            '22/tcp   open   ssh      OpenSSH 9.2',
            '443/tcp  open   https    TLS 1.3 Web Server',
            'Simulated scan complete (0 real packets sent).'
          ].join('\n')
        });
      } else {
        history.push({
          kind: 'err',
          text: 'Safety block: simulated nmap is restricted ONLY to fake lab target 10.10.20.5'
        });
      }
    } else {
      history.push({
        kind: 'err',
        text: `Command "${cmd}" is not in the safe whitelist. Type "help".`
      });
    }

    // Check active task completion
    const task = TERMINAL_TASKS[activeTaskIdx];
    const progress = getProgress();
    const solvedList = progress.terminalTasksSolved || [];
    if (task && task.checkCmd(trimmed, cwd) && !solvedList.includes(task.id)) {
      progress.terminalTasksSolved = [...solvedList, task.id];
      recordLearningAction({
        type: 'lesson',
        titleAr: `إتمام مهمة الطرفية: ${task.titleAr}`,
        titleEn: `Completed terminal lab: ${task.id}`,
        xpGain: task.xp
      });
      history.push({ kind: 'success', text: `[TASK SOLVED] +${task.xp} XP awarded!` });
    }
  };

  const draw = () => {
    clearElement(root);
    const progress = getProgress();
    const solvedList = progress.terminalTasksSolved || [];
    const activeTask = TERMINAL_TASKS[activeTaskIdx];
    const taskSolved = solvedList.includes(activeTask.id);

    const screen = el(
      'div',
      { className: 'p2-term-screen ret-mono', dir: 'ltr', role: 'log', 'aria-live': 'polite' },
      history.map((line) => el('pre', { className: `p2-term-line p2-term-line--${line.kind}` }, line.text))
    );

    const cmdInput = el('input', {
      type: 'text',
      className: 'p2-term-input ret-mono',
      dir: 'ltr',
      'aria-label': 'أدخل أمر الطرفية',
      placeholder: 'اكتب الأمر هنا (مثل help أو ls -la)...',
      onKeydown: (e) => {
        if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
          e.preventDefault();
          histCursor = Math.min(cmdHistory.length - 1, histCursor + 1);
          cmdInput.value = cmdHistory[histCursor];
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          histCursor = Math.max(-1, histCursor - 1);
          cmdInput.value = histCursor === -1 ? '' : cmdHistory[histCursor];
        }
      }
    });

    const quickCmds = ['help', 'ls -la', 'cd secret_lab', 'cat .hidden_flag.txt', 'nmap 10.10.20.5', 'clear'];

    root.append(
      el(
        'div',
        { className: 'p2-term-header' },
        el(
          'div',
          {},
          el('h3', { className: 'ret-section-heading' }, 'محاكي الطرفية الآمن (', el('bdi', { dir: 'ltr', className: 'ret-mono' }, 'Terminal Sandbox'), ')'),
          el('p', { className: 'ret-note-text' }, 'بيئة وهمية معزولة تدعم أوامر محددة فقط للتدرّب على الأساسيات دون أي تنفيذ حقيقي.')
        ),
        el(
          'div',
          { className: 'p2-task-tabs', role: 'tablist' },
          TERMINAL_TASKS.map((t, idx) =>
            el(
              'button',
              {
                type: 'button',
                role: 'tab',
                'aria-selected': activeTaskIdx === idx ? 'true' : 'false',
                className: activeTaskIdx === idx ? 'ret-mini-tab ret-mini-tab--active' : 'ret-mini-tab',
                onClick: () => {
                  activeTaskIdx = idx;
                  showHint = false;
                  draw();
                }
              },
              solvedList.includes(t.id) ? `مهمة ${idx + 1} ✓` : `مهمة ${idx + 1}`
            )
          )
        )
      ),
      el(
        'div',
        { className: 'p2-task-banner' },
        el(
          'div',
          { className: 'p2-task-banner__text' },
          el('strong', {}, activeTask.titleAr),
          el('p', { className: 'ret-note-text' }, activeTask.descAr)
        ),
        el(
          'div',
          { className: 'cluster' },
          el('span', { className: taskSolved ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--purple' }, taskSolved ? 'مكتملة' : `+${activeTask.xp} XP`),
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn ret-btn-outline',
              onClick: () => {
                showHint = !showHint;
                draw();
              }
            },
            showHint ? 'إخفاء التلميح' : 'تلميح'
          )
        )
      ),
      showHint ? el('p', { className: 'ctf-hint-box' }, activeTask.hintAr) : null,
      screen,
      el(
        'div',
        { className: 'p2-quick-cmds', dir: 'ltr' },
        quickCmds.map((qc) =>
          el(
            'button',
            {
              type: 'button',
              className: 'p2-quick-cmd ret-mono',
              onClick: () => {
                executeSafeCommand(qc);
                draw();
              }
            },
            qc
          )
        )
      ),
      el(
        'form',
        {
          className: 'p2-term-form',
          onSubmit: (e) => {
            e.preventDefault();
            executeSafeCommand(cmdInput.value);
            draw();
          }
        },
        el('span', { className: 'p2-term-prompt ret-mono', dir: 'ltr' }, `${cwd}$`),
        cmdInput,
        el('button', { type: 'submit', className: 'cyber-btn cyber-btn--primary ret-btn' }, 'تنفيذ')
      )
    );

    screen.scrollTop = screen.scrollHeight;
  };

  draw();
  return root;
}