import { el, clearElement } from '../core/dom.js';
import { getProgress, solveTerminalLab, syncSha256Hex } from '../core/dataStore.js';

const TERMINAL_TASKS = [
  {
    id: 'term-1',
    xp: 50,
    titleAr: 'المهمة 1: العثور على الملف المخفي',
    titleEn: 'Task 1: Find the Hidden File',
    descAr: 'استخدم أمر عرض الملفات المخفية (ls -la) ثم اقرأ محتوى الملف المخفي باستخدام cat.',
    descEn: 'List hidden dot-files using (ls -la), then read the hidden file with cat.',
    hintAr: 'اكتب ls -la داخل المجلد الرئيسي، ثم اكتب cat .secret_flag',
    hintEn: 'Run ls -la in your home folder, then run cat .secret_flag',
    flag: 'CYBER{HIDDEN_FILE}'
  },
  {
    id: 'term-2',
    xp: 60,
    titleAr: 'المهمة 2: استطلاع وفحص خدمة الويب',
    titleEn: 'Task 2: Enumerate Service with Nmap & Curl',
    descAr: 'افحص الهدف التجريبي lab.internal بأمر nmap لاكتشاف المنفذ المفتوح، ثم افحص ترويساته بأمر curl -i على المنفذ المكتشف.',
    descEn: 'Scan lab.internal with nmap to find the non-standard open port, then inspect it via curl -i.',
    hintAr: 'اكتب: nmap -sV lab.internal ثم اكتب: curl -i http://lab.internal:8080',
    hintEn: 'Run: nmap -sV lab.internal, then run: curl -i http://lab.internal:8080',
    flag: 'CYBER{PORT_8080}'
  },
  {
    id: 'term-3',
    xp: 70,
    titleAr: 'المهمة 3: تتبع سجل الأمان',
    titleEn: 'Task 3: Inspect the Auth Security Log',
    descAr: 'ابحث في سجل /var/log/auth.log أو افتحه لاستخراج رمز التدقيق AUDIT_TOKEN.',
    descEn: 'Search or open /var/log/auth.log to extract the AUDIT_TOKEN flag.',
    hintAr: 'اكتب grep "AUDIT" /var/log/auth.log أو cat /var/log/auth.log',
    hintEn: 'Run grep "AUDIT" /var/log/auth.log or cat /var/log/auth.log',
    flag: 'CYBER{AUTH_LOG_OK}'
  }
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
  '/home/student/suspicious.bin': 'ELF_BINARY_MOCK\nhttp://c2.example/beacon\n/tmp/.cache\nUser-Agent: Dropper/1.0\nEOF',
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

export function createTerminalLabView({ lang = 'ar', onNavigate }) {
  const isAr = lang === 'ar';
  const root = el('div', { className: 'app-workspace p2-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });
  let cwd = '/home/student';
  let history = [
    { type: 'sys', text: 'CYBER LAB Virtual Shell v2.2 (Real SHA-256 + Full Cheat Sheet Parity + Tab Autocomplete)' },
    {
      type: 'sys',
      text: isAr
        ? 'اكتب help لعرض جميع الأوامر المتاحة، أو جرّب الأوامر السريعة بالأسفل.'
        : 'Type "help" to list supported commands, or click a quick command chip below.'
    }
  ];
  const cmdHistory = [];
  const draftFlags = new Map();
  let histIdx = -1;
  let activeTaskIdx = 0;
  let flagFeedback = null;
  let showHint = false;

  const taskAsideHost = el('aside', { className: 'cyber-card p2-term-tasks' });
  const topbarPathNode = el('span', { className: 'ret-mono' }, `student@cyberlab:${cwd}`);
  const outputBox = el('div', { className: 'p2-term-screen', dir: 'ltr', role: 'log', 'aria-live': 'polite' });

  const renderScreen = () => {
    clearElement(outputBox);
    topbarPathNode.textContent = `student@cyberlab:${cwd}`;
    history.forEach((line) => {
      outputBox.append(el('pre', { className: `p2-term-line p2-term-line--${line.type}` }, line.text));
    });
    outputBox.scrollTop = outputBox.scrollHeight;
  };

  const renderTaskPanel = () => {
    clearElement(taskAsideHost);
    const progress = getProgress();
    const solvedIds = progress.terminalLabsSolved || [];
    const task = TERMINAL_TASKS[activeTaskIdx] || TERMINAL_TASKS[0];
    const isSolved = solvedIds.includes(task.id);
    const tasksPct = Math.round((solvedIds.length / TERMINAL_TASKS.length) * 100);

    const flagInput = el('input', {
      type: 'text',
      className: 'ret-daily-input',
      dir: 'ltr',
      'aria-label': isAr ? 'إرسال علم مهمة الطرفية' : 'Submit terminal task flag',
      placeholder: 'CYBER{...}',
      disabled: isSolved,
      value: isSolved ? task.flag : (draftFlags.get(task.id) || ''),
      onInput: (e) => { draftFlags.set(task.id, e.target.value); }
    });

    taskAsideHost.append(
      el(
        'div',
        { className: 'cyber-card__header' },
        el('h3', { className: 'ret-section-heading' }, isAr ? 'مهام التدريب العملي' : 'Hands-On Tasks'),
        el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--purple text-mono' }, `${solvedIds.length}/${TERMINAL_TASKS.length}`)
      ),
      el('div', { className: 'layer-progress-bar' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${tasksPct}%`, background: 'var(--color-purple-400)' } })),
      el(
        'div',
        { className: 'p2-task-tabs' },
        TERMINAL_TASKS.map((t, idx) => {
          const done = solvedIds.includes(t.id);
          return el(
            'button',
            {
              type: 'button',
              className: idx === activeTaskIdx ? 'p2-task-btn p2-task-btn--active' : 'p2-task-btn',
              onClick: () => {
                activeTaskIdx = idx;
                flagFeedback = null;
                showHint = false;
                renderTaskPanel();
              }
            },
            el('span', {}, isAr ? t.titleAr : t.titleEn),
            el('span', { className: done ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--purple' }, done ? (isAr ? 'تم' : 'Done') : `+${t.xp} XP`)
          );
        })
      ),
      el('p', { className: 'ret-body-text' }, isAr ? task.descAr : task.descEn),
      el(
        'form',
        {
          className: 'ret-daily-form',
          onSubmit: (e) => {
            e.preventDefault();
            if (isSolved) return;
            if (flagInput.value.trim().toUpperCase() === task.flag.toUpperCase()) {
              draftFlags.delete(task.id);
              solveTerminalLab(task.id, task.titleAr, task.xp);
              flagFeedback = {
                ok: true,
                msg: isAr ? `ممتاز! تم حل المهمة وإضافة ${task.xp} XP.` : `Great! Task solved and +${task.xp} XP added.`
              };
            } else {
              flagFeedback = {
                ok: false,
                msg: isAr ? 'العلم غير صحيح. راجع المخرجات في الطرفية.' : 'Incorrect flag. Inspect the terminal output carefully.'
              };
            }
            renderTaskPanel();
          }
        },
        flagInput,
        el(
          'div',
          { className: 'ret-daily-btns' },
          el('button', { type: 'submit', className: 'cyber-btn cyber-btn--primary ret-btn', disabled: isSolved }, isSolved ? (isAr ? 'مكتملة ✓' : 'Solved ✓') : (isAr ? 'تحقق' : 'Verify')),
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn ret-btn-outline',
              onClick: () => {
                showHint = !showHint;
                renderTaskPanel();
              }
            },
            showHint ? (isAr ? 'إخفاء التلميح' : 'Hide Hint') : (isAr ? 'تلميح' : 'Hint')
          )
        )
      ),
      showHint ? el('p', { className: 'ctf-hint-box' }, isAr ? task.hintAr : task.hintEn) : null,
      flagFeedback ? el('p', { className: flagFeedback.ok ? 'ctf-feedback ctf-feedback--ok' : 'ctf-feedback ctf-feedback--err', role: 'status' }, flagFeedback.msg) : null
    );
  };

  const executeSingleCommand = (cmdStr) => {
    const parts = cmdStr.trim().match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [];
    const cmd = (parts[0] || '').toLowerCase();
    const rawArgs = parts.slice(1).map((p) => p.replace(/^["']|["']$/g, ''));
    const positional = rawArgs.filter((p) => !p.startsWith('-'));
    const arg1 = positional[0] || '';

    switch (cmd) {
      case 'clear':
        return { clear: true };
      case 'help':
        return {
          type: 'out',
          text: isAr
            ? [
                'الأوامر المسموحة (متوافقة 100% مع Cheat Sheets):',
                '  ls / ls -la / cd <dir> / pwd / cat <file>',
                '  chmod 750 script.sh    - تعديل صلاحيات الملف',
                '  grep "<text>" <file>   - البحث في السجلات (يدعم | grep)',
                '  ps aux / ss -tulnp     - العمليات والمنافذ المفتوحة',
                '  ping -c 4 / traceroute - فحص الاتصال والمسار',
                '  nslookup / openssl     - فحص DNS وشهادة TLS',
                '  curl -i <url>          - فحص الترويسات (جرّب :8080)',
                '  sha256sum / strings    - البصمة الحقيقية واستخراج النصوص',
                '  echo "..." | base64 -d - فك ترميز Base64',
                '  nmap [-sV] lab.internal- فحص الهدف التدريبي الوهمي',
                '  whoami / id / clear'
              ].join('\n')
            : [
                'Whitelisted Sandbox Commands (Full Cheat Sheet Parity):',
                '  ls / ls -la / cd <dir> / pwd / cat <file>',
                '  chmod 750 script.sh    - Modify file permissions',
                '  grep "<text>" <file>   - Search logs (supports | grep pipes)',
                '  ps aux / ss -tulnp     - Active processes & open ports',
                '  ping -c 4 / traceroute - Connectivity & hop trace',
                '  nslookup / openssl     - DNS & TLS cert check',
                '  curl -i <url>          - Inspect HTTP headers (try :8080)',
                '  sha256sum / strings    - Real SHA-256 & ASCII string dump',
                '  echo "..." | base64 -d - Decode Base64 text',
                '  nmap [-sV] lab.internal- Scan safe mock lab target',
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
        const targetDir = arg1 ? resolveVirtualPath(cwd, arg1) : cwd;
        const dirObj = VIRTUAL_FS[targetDir];
        if (!dirObj) return { type: 'err', text: `ls: ${arg1 || targetDir}: directory not accessible` };
        const list = dirObj.entries.filter((e) => showHidden || !dirObj.hidden.includes(e));
        return { type: 'out', text: list.join('   ') || '(empty)' };
      }
      case 'cd': {
        const nextPath = resolveVirtualPath(cwd, arg1);
        if (VIRTUAL_FS[nextPath]) { cwd = nextPath; return { type: 'out', text: '' }; }
        return { type: 'err', text: `cd: ${arg1}: No such directory in sandbox` };
      }
      case 'cat': {
        if (!arg1) return { type: 'err', text: 'Usage: cat <filename>' };
        const filePath = resolveVirtualPath(cwd, arg1);
        if (VIRTUAL_FILES[filePath]) return { type: 'out', text: VIRTUAL_FILES[filePath] };
        return { type: 'err', text: `cat: ${arg1}: File not found` };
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
        if (!pattern || !targetArg) return { type: 'err', text: 'Usage: grep "<word>" <file_or_dir>' };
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
        if (target === 'lab.internal' || target === '198.51.100.10' || target === '192.0.2.10') {
          return {
            type: 'out',
            text: [
              `Starting Simulated Nmap 7.94 against ${target} (198.51.100.10)`,
              'PORT     STATE SERVICE    VERSION',
              '22/tcp   open  ssh        OpenSSH 8.9 (lab)',
              '443/tcp  open  https      nginx 1.24',
              '8080/tcp open  http-proxy CyberProxy 1.4  (hint: curl -i http://lab.internal:8080)'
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
            ? `الأمر غير مسموح: "${cmd}". اكتب help لعرض الأوامر المتاحة.`
            : `Command not in whitelist: "${cmd}". Type "help" for allowed commands.`
        };
    }
  };

  const runWhitelistCommand = (rawInput) => {
    const trimmed = rawInput.trim();
    if (!trimmed) return;
    cmdHistory.unshift(trimmed);
    histIdx = -1;
    history.push({ type: 'cmd', text: `student@cyberlab:${cwd}$ ${trimmed}` });

    if (trimmed.includes('|')) {
      const segments = trimmed.split('|').map((s) => s.trim());
      if (segments[0].startsWith('echo ') && segments[1].startsWith('base64')) {
        const rawText = segments[0].slice(5).trim().replace(/^["']|["']$/g, '');
        try {
          const bin = window.atob(rawText);
          const decoded = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
          history.push({ type: 'out', text: decoded });
        } catch {
          history.push({ type: 'err', text: 'base64: invalid input' });
        }
        return;
      }

      const firstRes = executeSingleCommand(segments[0]);
      if (firstRes.clear) { history = []; return; }
      if (firstRes.type === 'err') { history.push(firstRes); return; }

      let pipedText = firstRes.text || '';
      for (let i = 1; i < segments.length; i++) {
        const seg = segments[i];
        if (seg.startsWith('grep')) {
          const term = seg.replace(/^grep\s+/, '').replace(/["']/g, '').trim();
          pipedText = pipedText
            .split('\n')
            .filter((l) => l.toLowerCase().includes(term.toLowerCase()))
            .join('\n') || '(no match)';
        } else if (seg.startsWith('head')) {
          pipedText = pipedText.split('\n').slice(0, 5).join('\n');
        } else {
          history.push({ type: 'err', text: `Pipe filter "${seg.split(' ')[0]}" not supported in sandbox` });
          return;
        }
      }
      if (pipedText) history.push({ type: 'out', text: pipedText });
      return;
    }

    const res = executeSingleCommand(trimmed);
    if (res.clear) { history = []; return; }
    if (res.text) history.push(res);
  };

  const cmdInput = el('input', {
    type: 'text',
    className: 'p2-term-input',
    dir: 'ltr',
    'aria-label': isAr ? 'إدخال أمر الطرفية الوهمية' : 'Virtual terminal command input',
    placeholder: isAr ? 'اكتب أمرًا مثل: help أو ls -la ...' : 'Type a command like help or ls -la...',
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

      if (e.key === 'Enter') {
        e.preventDefault();
        const val = cmdInput.value;
        cmdInput.value = '';
        runWhitelistCommand(val);
        renderScreen();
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

  const quickCmds = [
    'help',
    'ls -la',
    'cat .secret_flag',
    'nmap -sV lab.internal',
    'curl -i http://lab.internal:8080',
    'grep "AUDIT" /var/log/auth.log',
    'sha256sum /var/log/auth.log',
    'clear'
  ];

  renderTaskPanel();
  renderScreen();

  root.append(
    el(
      'header',
      { className: 'cyber-card p2-header-bar' },
      el(
        'div',
        {},
        el('span', { className: 'cyber-badge cyber-badge--cyan' }, isAr ? 'بيئة عزل آمنة' : 'Safe Sandbox'),
        el('h2', { className: 'ret-page-title', style: { marginTop: '0.35rem' } }, isAr ? 'محاكي الطرفية التفاعلي' : 'Interactive Terminal Lab'),
        el('p', { className: 'ret-body-text' }, isAr ? 'تدرّب على نفس أوامر ملخصات Linux والشبكات في بيئة معزولة مع SHA-256 حقيقي ودعم زر Tab.' : 'Practice Linux & network commands safely inside an isolated browser shell with real SHA-256 & Tab autocomplete.')
      ),
      el('button', { type: 'button', className: 'cyber-btn ret-btn-outline', onClick: () => onNavigate('network') }, isAr ? 'فتح المحاكي البصري للشبكة' : 'Open Visual Network Lab')
    ),
    el(
      'div',
      { className: 'p2-term-layout' },
      taskAsideHost,
      el(
        'section',
        { className: 'cyber-card p2-term-shell' },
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
            el('span', { className: 'cyber-badge cyber-badge--success' }, 'ISOLATED'),
            el('button', { type: 'button', className: 'cheat-copy-btn', onClick: () => { history = []; renderScreen(); } }, isAr ? 'مسح' : 'Clear')
          )
        ),
        outputBox,
        el(
          'div',
          { className: 'p2-term-prompt-row', dir: 'ltr' },
          el('span', { className: 'p2-term-prompt ret-mono' }, '$'),
          cmdInput,
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--primary ret-btn',
              onClick: () => {
                const val = cmdInput.value;
                cmdInput.value = '';
                runWhitelistCommand(val);
                renderScreen();
                cmdInput.focus();
              }
            },
            isAr ? 'تنفيذ' : 'Run'
          )
        ),
        el(
          'div',
          { className: 'p2-quick-cmds' },
          quickCmds.map((qc) =>
            el(
              'button',
              {
                type: 'button',
                className: 'p2-quick-cmd-chip ret-mono',
                dir: 'ltr',
                onClick: () => {
                  runWhitelistCommand(qc);
                  renderScreen();
                }
              },
              qc
            )
          )
        )
      )
    )
  );

  return root;
}