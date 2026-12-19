import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { grantUniqueReward } from '../core/dataStore.js';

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
  let filename = 'code.js';
  let codeValue = '';
  let rightTab = 'console'; // 'console' | 'audit'
  let fontPx = 14;
  let copied = false;
  let activeSandboxFrame = null;
  let consoleLogs = [];

  const root = el('div', { className: 'app-workspace p2-workspace ce-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });

  const consoleHost = el('div', { className: 'ce-right-body' });
  const scoreBadgeEl = el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--success text-mono' }, '100%');
  const gutterEl = el('div', { className: 'ce-gutter text-mono', 'aria-hidden': 'true' });

  const cleanupSandbox = () => {
    if (activeSandboxFrame) {
      activeSandboxFrame.remove();
      activeSandboxFrame = null;
    }
  };

  const syncGutter = (text) => {
    const count = Math.max(1, String(text || '').split(/\r?\n/).length);
    gutterEl.textContent = Array.from({ length: count }, (_, i) => String(i + 1).padStart(2, '0')).join('\n');
  };

  const updateRightPane = () => {
    const audit = analyzeCodeSecurity(codeValue, isAr);
    scoreBadgeEl.textContent = `${audit.score}%`;
    scoreBadgeEl.className = audit.score >= 85
      ? 'cyber-badge cyber-badge--success text-mono'
      : audit.score >= 60
        ? 'cyber-badge cyber-badge--amber text-mono'
        : 'cyber-badge cyber-badge--danger text-mono';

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
          el('span', { className: 'ret-note-text' }, isAr ? 'معاينة HTML معزولة (بدون تنفيذ سكربتات sandbox=""):' : 'Isolated HTML Preview (scripts disabled via sandbox=""):'),
          previewFrame
        );
      } else {
        consoleHost.append(
          el(
            'div',
            { className: 'ce-console-out', dir: consoleLogs.length ? 'ltr' : (isAr ? 'rtl' : 'ltr'), role: 'log', 'aria-live': 'polite' },
            consoleLogs.length === 0
              ? el('span', { className: 'ret-note-text' }, isAr ? 'المخرجات ستظهر هنا بعد الضغط على "تشغيل الكود".' : 'Output will appear here after you click Run.')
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
            ? 'ملاحظة: التشغيل المباشر يدعم JavaScript و HTML داخل المتصفح. في Python استخدم تبويب "فحص الأمان" لمراجعة الكود أمنيًا!'
            : 'Note: Live execution runs JavaScript & HTML in-browser. For Python/SQL, inspect findings in Security Audit!'
        }
      ];
      draw();
      return;
    }

    cleanupSandbox();
    rightTab = 'console';
    consoleLogs = [{ kind: 'sys', text: isAr ? 'جارٍ التشغيل في بيئة معزولة...' : 'Executing in isolated sandbox...' }];
    draw();

    const runId = `run_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const collected = [];

    const onMsg = (ev) => {
      if (!activeSandboxFrame || ev.source !== activeSandboxFrame.contentWindow) return;
      if (!ev.data || ev.data.runId !== runId) return;

      if (ev.data.kind === 'done') {
        window.removeEventListener('message', onMsg);
        cleanupSandbox();
        consoleLogs = collected.length > 0
          ? collected
          : [{ kind: 'sys', text: isAr ? 'اكتمل التنفيذ بنجاح بدون مخرجات console.log.' : 'Executed cleanly with no console.log output.' }];
        updateRightPane();
        return;
      }

      if (collected.length < 40) {
        collected.push({
          kind: ev.data.kind === 'err' ? 'err' : ev.data.kind === 'warn' ? 'warn' : 'out',
          text: String(ev.data.text || '')
        });
      }
    };

    window.addEventListener('message', onMsg);

    const frame = el('iframe', {
      sandbox: 'allow-scripts',
      hidden: true,
      'aria-hidden': 'true',
      srcdoc: `<!doctype html><html><head><meta charset="utf-8"></head><body><script>
        window.addEventListener('message', function(ev) {
          if (!ev.data || ev.data.type !== 'exec') return;
          var rid = ev.data.runId;
          var send = function(kind, args) {
            try {
              var text = Array.prototype.slice.call(args).map(function(a) {
                if (typeof a === 'object' && a !== null) {
                  try { return JSON.stringify(a); } catch (e) { return String(a); }
                }
                return String(a);
              }).join(' ');
              parent.postMessage({ runId: rid, kind: kind, text: text }, '*');
            } catch (e) {}
          };
          console.log = function() { send('log', arguments); };
          console.warn = function() { send('warn', arguments); };
          console.error = function() { send('err', arguments); };
          try {
            var fn = new Function(ev.data.code);
            fn();
          } catch (err) {
            send('err', [err && err.message ? err.message : String(err)]);
          }
          parent.postMessage({ runId: rid, kind: 'done' }, '*');
        });
      </script></body></html>`
    });

    activeSandboxFrame = frame;
    frame.onload = () => {
      try {
        frame.contentWindow?.postMessage({ type: 'exec', runId, code: codeValue }, '*');
      } catch {}
    };
    document.body.append(frame);

    window.setTimeout(() => {
      if (activeSandboxFrame === frame) {
        window.removeEventListener('message', onMsg);
        cleanupSandbox();
        consoleLogs = [
          ...collected,
          { kind: 'err', text: isAr ? 'انتهت مهلة التشغيل (2.5 ثانية) — تأكد من عدم وجود حلقة لا نهائية.' : 'Execution timed out (2.5s).' }
        ];
        updateRightPane();
      }
    }, 2500);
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
        { className: 'cyber-card p2-header-bar' },
        el(
          'div',
          {},
          el('div', { className: 'cluster' }, el('span', { className: 'cyber-badge cyber-badge--cyan text-mono', dir: 'ltr' }, 'CODE PLAYGROUND'), el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? 'تشغيل معزول + فحص أمان' : 'Isolated Runner + SAST')),
          el('h2', { className: 'ret-page-title', style: { marginTop: '0.35rem' } }, isAr ? 'محرر الأكواد التفاعلي' : 'Interactive Code Editor'),
          el('p', { className: 'ret-note-text' }, isAr ? 'مساحة حرة لكتابة وتجربة الأكواد (JS / HTML / Python) مع فاحص ثغرات فوري وبيئة تشغيل آمنة.' : 'Write and test code freely (JS / HTML / Python) with a live security linter and safe sandbox runner.')
        ),
        el(
          'div',
          { className: 'cluster' },
          el('span', { className: 'ret-note-text' }, isAr ? 'أمان الكود:' : 'Security:'),
          scoreBadgeEl
        )
      ),

      el(
        'div',
        { className: 'ce-split' },
        // Left: Dark IDE Pane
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
                { id: 'js', label: 'JavaScript', file: 'sandbox.js' },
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

        // Right: Output Console + Live Security Linter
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