import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { grantUniqueReward } from '../core/dataStore.js';
import { createSectionGuideBtn } from '../components/SectionGuideBtn.js';

const CODE_TEMPLATES = [
  {
    id: 'safe-js',
    mode: 'js',
    file: 'audit.js',
    ar: 'مثال JS آمن',
    en: 'Safe JS',
    code: `const users = ['sara', 'omar', 'ali'];\nfunction findUser(name) {\n  return users.includes(String(name).trim());\n}\nconsole.log('Valid user:', findUser('sara'));`
  },
  {
    id: 'vuln-sqli',
    mode: 'js',
    file: 'login_vuln.js',
    ar: 'ثغرة SQLi',
    en: 'SQLi Sample',
    code: `function buildQuery(email) {\n  // Vulnerable: concatenating user input directly\n  const sql = "SELECT * FROM users WHERE email = '" + email + "'";\n  return sql;\n}\nconsole.log(buildQuery("' OR '1'='1"));`
  },
  {
    id: 'vuln-xss',
    mode: 'js',
    file: 'comment_vuln.js',
    ar: 'ثغرة XSS',
    en: 'XSS Sample',
    code: `const userComment = "<img src=x onerror=alert(1)>";\nconst preview = { innerHTML: "" };\npreview.innerHTML = userComment;\nconsole.log("Rendered unsafe HTML:", preview.innerHTML);`
  },
  {
    id: 'html-card',
    mode: 'html',
    file: 'badge.html',
    ar: 'بطاقة HTML',
    en: 'HTML Card',
    code: `<div style="font-family:sans-serif;padding:16px;border-radius:12px;border:1px solid #22d3ee;background:#0c1322;">\n  <h3 style="margin:0 0 6px;color:#10e88a;">CYBER LAB Sandbox</h3>\n  <p style="margin:0;color:#cbd5e1;">Static HTML rendered safely with sandbox=""</p>\n</div>`
  }
];

function analyzeCodeSecurity(codeText, isAr) {
  const code = String(codeText || '');
  const lines = code.split(/\r?\n/);
  const findings = [];
  let score = 100;

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    if (/\.innerHTML\s*=|document\.write\s*\(/i.test(line)) {
      score -= 25;
      findings.push({
        sev: 'high',
        line: lineNum,
        msg: isAr ? 'استخدام innerHTML أو document.write يعرّض الصفحة لثغرة XSS — استخدم textContent.' : 'innerHTML / document.write risks DOM XSS — use textContent.'
      });
    }
    if (/\beval\s*\(|new\s+Function\s*\(/i.test(line)) {
      score -= 30;
      findings.push({
        sev: 'high',
        line: lineNum,
        msg: isAr ? 'تجنّب eval() أو new Function() مع أي مدخلات لأنها تنفّذ أكوادًا خبيثة مباشرة.' : 'Avoid eval() or new Function() — allows arbitrary code execution.'
      });
    }
    if (/(SELECT|INSERT|UPDATE|DELETE)\b.*(['"]\s*\+|\$\{)/i.test(line)) {
      score -= 30;
      findings.push({
        sev: 'high',
        line: lineNum,
        msg: isAr ? 'دمج المتغيرات داخل استعلام SQL يفتح ثغرة SQL Injection — استخدم المعاملات (?).' : 'SQL string concatenation enables SQL Injection — use Prepared Statements (?).'
      });
    }
    if (/(API_SECRET|API_KEY|PASSWORD|SECRET_KEY)\s*=\s*['"][^'"]{6,}['"]/i.test(line) && !/process\.env|os\.environ/i.test(line)) {
      score -= 20;
      findings.push({
        sev: 'med',
        line: lineNum,
        msg: isAr ? 'كتابة مفاتيح أو كلمات مرور مباشرة في الكود خطر — انقلها إلى متغيرات البيئة (.env).' : 'Hardcoded secret detected — move secrets to environment variables (.env).'
      });
    }
    if (/chmod\s+777|os\.system\s*\(/i.test(line)) {
      score -= 20;
      findings.push({
        sev: 'med',
        line: lineNum,
        msg: isAr ? 'تجنّب chmod 777 و os.system()؛ استخدم chmod 600/750 و subprocess بمصفوفة معاملات.' : 'Avoid chmod 777 and os.system(); prefer chmod 600/750 & safe subprocess args.'
      });
    }
    if (/http:\/\/(?!localhost|127\.0\.0\.1)/i.test(line)) {
      score -= 10;
      findings.push({
        sev: 'med',
        line: lineNum,
        msg: isAr ? 'استخدم https:// المشفّر بدل http://.' : 'Prefer encrypted https:// instead of plaintext http://.'
      });
    }
  });

  if (findings.length === 0 && code.trim().length > 0) {
    findings.push({
      sev: 'ok',
      line: null,
      msg: isAr ? 'لم يتم رصد أنماط خطرة شائعة في الكود الحالي ✓.' : 'No common vulnerable patterns detected in current snippet ✓.'
    });
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    findings
  };
}

export function createCodeEditorView({ lang = 'ar' } = {}) {
  const isAr = lang === 'ar';
  let langMode = 'js';
  let filename = 'audit.js';
  let codeValue = CODE_TEMPLATES[0].code;
  let rightTab = 'console';
  let fontPx = 14;
  let copied = false;
  let activeWorker = null;
  let activeWorkerUrl = null;
  let consoleLogs = [];

  const root = el('div', { className: 'app-workspace p2-workspace ce-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });

  const consoleHost = el('div', { className: 'ce-right-body' });
  const scoreBadgeEl = el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--success text-mono' }, '100%');
  const scoreBarFillEl = el('div', { className: 'layer-progress-bar__fill', style: { width: '100%', background: '#10e88a' } });
  const gutterEl = el('div', { className: 'ce-gutter text-mono', 'aria-hidden': 'true' });

  const cleanupSandbox = () => {
    if (activeWorker) {
      activeWorker.terminate();
      activeWorker = null;
    }
    if (activeWorkerUrl) {
      URL.revokeObjectURL(activeWorkerUrl);
      activeWorkerUrl = null;
    }
  };

  const syncGutter = (text) => {
    const count = Math.max(1, String(text || '').split(/\r?\n/).length);
    gutterEl.textContent = Array.from({ length: count }, (_, i) => String(i + 1).padStart(2, '0')).join('\n');
  };

  const updateRightPane = () => {
    const audit = analyzeCodeSecurity(codeValue, isAr);
    const barColor = audit.score >= 85 ? '#10e88a' : audit.score >= 60 ? '#fbbf24' : '#fb7185';
    scoreBadgeEl.textContent = `${audit.score}%`;
    scoreBadgeEl.className = audit.score >= 85
      ? 'cyber-badge cyber-badge--success text-mono'
      : audit.score >= 60
        ? 'cyber-badge cyber-badge--amber text-mono'
        : 'cyber-badge cyber-badge--danger text-mono';
    scoreBarFillEl.style.width = `${Math.max(6, audit.score)}%`;
    scoreBarFillEl.style.background = barColor;

    clearElement(consoleHost);

    if (rightTab === 'console') {
      if (langMode === 'html') {
        const previewFrame = el('iframe', {
          className: 'ce-html-preview',
          sandbox: '',
          title: 'Safe Static HTML Preview',
          srcdoc: `<!doctype html><html><body style="margin:0;padding:12px;background:#070b14;color:#f8fafc;">${codeValue}</body></html>`
        });
        consoleHost.append(
          el('span', { className: 'ret-note-text' }, isAr ? 'معاينة HTML معزولة (sandbox=""):' : 'Isolated HTML Preview (sandbox=""):'),
          previewFrame
        );
      } else {
        consoleHost.append(
          el(
            'div',
            { className: 'ce-console-out', dir: consoleLogs.length ? 'ltr' : (isAr ? 'rtl' : 'ltr'), role: 'log', 'aria-live': 'polite' },
            consoleLogs.length === 0
              ? el('span', { className: 'ret-note-text' }, isAr ? 'اضغط "تشغيل الكود" لرؤية المخرجات هنا أو اختر "فحص الأمان".' : 'Click Run Code to see output here or switch to Security Scan.')
              : consoleLogs.map((entry) =>
                  el('pre', { className: `ce-log-line ce-log-line--${entry.kind} text-mono` }, entry.text)
                )
          )
        );
      }
    } else {
      consoleHost.append(
        el(
          'div',
          { className: 'ce-audit-list' },
          audit.findings.map((f) =>
            el(
              'div',
              {
                className: f.sev === 'ok'
                  ? 'lab-check-item lab-check-item--ok'
                  : f.sev === 'high'
                    ? 'lab-check-item'
                    : 'lab-check-item lab-check-item--warn',
                style: f.sev === 'high' ? { borderInlineStart: '3px solid var(--color-danger-400)' } : null
              },
              createIcon(f.sev === 'ok' ? 'shield-check' : 'shield-alert'),
              el(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: '0.15rem' } },
                f.line ? el('bdi', { dir: 'ltr', className: 'text-mono ret-note-text' }, `Line ${f.line}`) : null,
                el('span', {}, f.msg)
              )
            )
          ),
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--secondary cyber-btn--sm',
              style: { alignSelf: 'flex-start', marginTop: '0.35rem' },
              onClick: () => {
                window.dispatchEvent(
                  new CustomEvent('cyberlab:open-mentor', {
                    detail: {
                      prompt: `${isAr ? 'راجع هذا الكود أمنيًا واشرح لي كيف أحسّنه:' : 'Review this code for security issues:'}\n${codeValue.slice(0, 650)}`
                    }
                  })
                );
              }
            },
            createIcon('sparkles'),
            el('span', {}, isAr ? 'اسأل AI Mentor مراجعة الكود' : 'Ask AI Mentor to Review')
          )
        )
      );
    }
    refreshIcons();
  };

  const runUserCode = () => {
    grantUniqueReward({
      sourceType: 'editor',
      sourceId: 'first-run',
      xpGain: 20,
      titleAr: 'تجربة محرر الأكواد التفاعلي',
      titleEn: 'Ran Code in Interactive Playground',
      actionType: 'lesson'
    });

    if (langMode === 'html') {
      rightTab = 'console';
      draw();
      return;
    }

    if (langMode === 'py') {
      rightTab = 'console';
      consoleLogs = [
        {
          kind: 'sys',
          text: isAr
            ? 'ملاحظة: التشغيل المباشر يدعم JavaScript و HTML داخل المتصفح. في Python استخدم تبويب "فحص الأمان".'
            : 'Note: Live execution runs JavaScript & HTML in-browser. Use Security Scan for Python/SQL.'
        }
      ];
      draw();
      return;
    }

    cleanupSandbox();
    rightTab = 'console';
    consoleLogs = [{ kind: 'sys', text: isAr ? 'جارٍ التشغيل في Web Worker معزول...' : 'Executing in isolated Web Worker...' }];
    draw();

    const collected = [];
    const workerSrc = `
      self.onmessage = function(ev) {
        var send = function(kind, args) {
          try {
            var text = Array.prototype.slice.call(args).map(function(a) {
              if (typeof a === 'object' && a !== null) {
                try { return JSON.stringify(a); } catch (e) { return String(a); }
              }
              return String(a);
            }).join(' ');
            self.postMessage({ kind: kind, text: text });
          } catch (e) {}
        };
        var console = {
          log: function() { send('log', arguments); },
          warn: function() { send('warn', arguments); },
          error: function() { send('err', arguments); }
        };
        try {
          var fn = new Function('console', ev.data.code);
          fn(console);
        } catch (err) {
          send('err', [err && err.message ? err.message : String(err)]);
        }
        self.postMessage({ kind: 'done' });
      };
    `;

    try {
      const blob = new Blob([workerSrc], { type: 'application/javascript' });
      activeWorkerUrl = URL.createObjectURL(blob);
      const worker = new Worker(activeWorkerUrl);
      activeWorker = worker;

      const timeoutId = window.setTimeout(() => {
        if (activeWorker === worker) {
          cleanupSandbox();
          consoleLogs = [
            ...collected,
            { kind: 'err', text: isAr ? 'تم إيقاف التشغيل بعد 2.5 ثانية (حماية من الحلقات اللانهائية).' : 'Execution stopped after 2.5s (infinite loop protection).' }
          ];
          updateRightPane();
        }
      }, 2500);

      worker.onmessage = (ev) => {
        const d = ev.data || {};
        if (d.kind === 'done') {
          window.clearTimeout(timeoutId);
          cleanupSandbox();
          consoleLogs = collected.length > 0
            ? collected
            : [{ kind: 'sys', text: isAr ? 'اكتمل التنفيذ بنجاح بدون مخرجات console.log.' : 'Executed cleanly with no output.' }];
          updateRightPane();
          return;
        }
        if (collected.length < 40) {
          collected.push({
            kind: d.kind === 'err' ? 'err' : d.kind === 'warn' ? 'warn' : 'out',
            text: String(d.text || '')
          });
        }
      };

      worker.onerror = (err) => {
        window.clearTimeout(timeoutId);
        cleanupSandbox();
        consoleLogs = [{ kind: 'err', text: err.message || 'Runtime Error' }];
        updateRightPane();
      };

      worker.postMessage({ code: codeValue });
    } catch (e) {
      cleanupSandbox();
      consoleLogs = [{ kind: 'err', text: String(e?.message || 'Sandbox unavailable') }];
      updateRightPane();
    }
  };

  const draw = () => {
    clearElement(root);

    const textareaEl = el('textarea', {
      className: 'ce-textarea text-mono',
      dir: 'ltr',
      spellcheck: 'false',
      autocomplete: 'off',
      style: { fontSize: `${fontPx}px` },
      'aria-label': isAr ? 'محرر كتابة الأكواد' : 'Code Editor Input',
      placeholder: isAr ? '// اكتب الكود هنا...' : '// Write your code here...',
      value: codeValue,
      onScroll: () => {
        gutterEl.scrollTop = textareaEl.scrollTop;
      },
      onInput: (e) => {
        codeValue = e.target.value;
        syncGutter(codeValue);
        updateRightPane();
      },
      onKeydown: (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          runUserCode();
          return;
        }
        if (e.key === 'Tab') {
          e.preventDefault();
          const start = textareaEl.selectionStart;
          const end = textareaEl.selectionEnd;
          textareaEl.value = `${textareaEl.value.slice(0, start)}  ${textareaEl.value.slice(end)}`;
          textareaEl.selectionStart = textareaEl.selectionEnd = start + 2;
          codeValue = textareaEl.value;
          syncGutter(codeValue);
          updateRightPane();
        }
      }
    });

    syncGutter(codeValue);
    updateRightPane();

    root.append(
      el(
        'header',
        { className: 'cyber-card p2-header-bar ce-header' },
        el(
          'div',
          { className: 'ce-header__main' },
          el('div', { className: 'sec-title-with-help' }, el('h2', { className: 'ret-page-title' }, isAr ? 'محرر الأكواد التفاعلي' : 'Interactive Code Editor'), createSectionGuideBtn({ sectionId: 'editor', lang })),
          el('p', { className: 'ret-note-text' }, isAr ? 'جرّب أكواد JS و HTML و Python مع فاحص ثغرات فوري وبيئة تشغيل معزولة.' : 'Test JS, HTML & Python snippets with live security analysis inside an isolated sandbox.')
        ),
        el(
          'div',
          { className: 'ce-score-box' },
          el('div', { className: 'ce-score-box__top' }, el('span', { className: 'ret-note-text' }, isAr ? 'أمان الكود (SAST):' : 'Security Score:'), scoreBadgeEl),
          el('div', { className: 'layer-progress-bar' }, scoreBarFillEl)
        )
      ),

      el(
        'div',
        { className: 'ce-templates-bar' },
        el('span', { className: 'ret-note-text' }, isAr ? 'نماذج جاهزة:' : 'Templates:'),
        CODE_TEMPLATES.map((tpl) =>
          el(
            'button',
            {
              type: 'button',
              className: codeValue === tpl.code ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
              onClick: () => {
                langMode = tpl.mode;
                filename = tpl.file;
                codeValue = tpl.code;
                consoleLogs = [];
                draw();
              }
            },
            isAr ? tpl.ar : tpl.en
          )
        )
      ),

      el(
        'div',
        { className: 'ce-split' },
        el(
          'section',
          { className: 'cyber-card ce-ide-card' },
          el(
            'div',
            { className: 'p2-term-topbar', dir: 'ltr' },
            el(
              'div',
              { className: 'cluster' },
              el('span', { className: 'term-win-dots', 'aria-hidden': 'true' }, el('i', { className: 'term-dot term-dot--r' }), el('i', { className: 'term-dot term-dot--y' }), el('i', { className: 'term-dot term-dot--g' })),
              el('bdi', { className: 'text-mono' }, filename)
            ),
            el(
              'div',
              { className: 'cluster' },
              el('button', { type: 'button', className: 'cheat-copy-btn', onClick: () => { fontPx = Math.max(12, fontPx - 1); draw(); } }, 'A-'),
              el('button', { type: 'button', className: 'cheat-copy-btn', onClick: () => { fontPx = Math.min(18, fontPx + 1); draw(); } }, 'A+'),
              el(
                'button',
                {
                  type: 'button',
                  className: copied ? 'cheat-copy-btn cheat-copy-btn--done' : 'cheat-copy-btn',
                  onClick: async () => {
                    try { await navigator.clipboard?.writeText(codeValue); } catch {}
                    copied = true;
                    draw();
                    window.setTimeout(() => { copied = false; draw(); }, 1200);
                  }
                },
                createIcon(copied ? 'check' : 'copy'),
                el('span', {}, copied ? (isAr ? 'تم' : 'Copied') : (isAr ? 'نسخ' : 'Copy'))
              ),
              el('button', { type: 'button', className: 'cheat-copy-btn', onClick: () => { codeValue = ''; draw(); } }, isAr ? 'تفريغ' : 'Clear')
            )
          ),
          el('div', { className: 'ce-editor-surface', dir: 'ltr' }, gutterEl, textareaEl),
          el(
            'div',
            { className: 'ce-ide-footer' },
            el(
              'div',
              { className: 'cluster' },
              [
                { id: 'js', label: 'JavaScript', file: 'audit.js' },
                { id: 'html', label: 'HTML', file: 'index.html' },
                { id: 'py', label: 'Python / SQL', file: 'script.py' }
              ].map((m) =>
                el(
                  'button',
                  {
                    type: 'button',
                    className: langMode === m.id ? 'cyber-btn cyber-btn--secondary cyber-btn--sm text-mono' : 'cyber-btn cyber-btn--ghost cyber-btn--sm text-mono',
                    onClick: () => { langMode = m.id; filename = m.file; draw(); }
                  },
                  m.label
                )
              )
            ),
            el(
              'button',
              { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: runUserCode },
              createIcon('play'),
              el('span', {}, langMode === 'html' ? (isAr ? 'معاينة HTML' : 'Preview HTML') : (isAr ? 'تشغيل الكود' : 'Run Code'))
            )
          )
        ),

        el(
          'aside',
          { className: 'cyber-card ce-side-card' },
          el(
            'div',
            { className: 'p2-mode-switch', role: 'tablist' },
            el('button', { type: 'button', role: 'tab', 'aria-selected': String(rightTab === 'console'), className: rightTab === 'console' ? 'p2-mode-btn p2-mode-btn--active' : 'p2-mode-btn', onClick: () => { rightTab = 'console'; draw(); } }, isAr ? 'المخرجات (Console)' : 'Output Console'),
            el('button', { type: 'button', role: 'tab', 'aria-selected': String(rightTab === 'audit'), className: rightTab === 'audit' ? 'p2-mode-btn p2-mode-btn--active' : 'p2-mode-btn', onClick: () => { rightTab = 'audit'; draw(); } }, isAr ? 'فحص الأمان (SAST)' : 'Security Scan')
          ),
          consoleHost
        )
      )
    );

    refreshIcons();
  };

  draw();
  return root;
}