import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getSession, recordLearningAction, syncSha256Hex } from '../core/dataStore.js';

const STORAGE_PREFIX = 'cyber_lab_ransomware_drill_v1';

const HOST_FILES = [
  'payroll_2026.xlsx',
  'customers_db.sqlite',
  'contracts_signed.pdf',
  'tax_records_2025.csv',
  'ssh_backup_keys.pem',
  'audit_trail.log'
];

const CLEAN_BACKUP_HASH = syncSha256Hex('CYBER_LAB_CLEAN_BACKUP_VERIFIED_2026');
const TAMPERED_BACKUP_HASH = syncSha256Hex('TAMPERED_SHADOW_COPY_PAYLOAD');

function isDrillSolved() {
  const sess = getSession();
  try {
    return window.localStorage.getItem(`${STORAGE_PREFIX}_${sess?.id || 'guest'}`) === '1';
  } catch {
    return false;
  }
}

function markDrillSolved() {
  const sess = getSession();
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}_${sess?.id || 'guest'}`, '1');
  } catch {}
}

export function createRansomwareDrill({ lang = 'ar', onStateChange } = {}) {
  const isAr = lang === 'ar';
  let status = 'idle'; // 'idle' | 'running' | 'won' | 'lost'
  let secondsLeft = 60;
  let encryptedCount = 1;
  let inspectedProc = false;
  let procKilled = false;
  let netIsolated = false;
  let hashVerified = false;
  let feedback = null;
  let tickTimer = null;

  const root = el('div', { className: 'rnw-root', dir: isAr ? 'rtl' : 'ltr' });

  const stopTimer = () => {
    if (tickTimer) {
      window.clearInterval(tickTimer);
      tickTimer = null;
    }
  };

  const resetDrill = (autoStart = true) => {
    stopTimer();
    status = autoStart ? 'running' : 'idle';
    secondsLeft = 60;
    encryptedCount = 1;
    inspectedProc = false;
    procKilled = false;
    netIsolated = false;
    hashVerified = false;
    feedback = null;

    if (autoStart) {
      tickTimer = window.setInterval(() => {
        if (!root.isConnected) {
          stopTimer();
          return;
        }
        if (status !== 'running') {
          stopTimer();
          return;
        }
        secondsLeft -= 1;
        if (!procKilled && secondsLeft > 0 && secondsLeft % 9 === 0 && encryptedCount < HOST_FILES.length) {
          encryptedCount += 1;
        }
        if (secondsLeft <= 0) {
          secondsLeft = 0;
          encryptedCount = HOST_FILES.length;
          status = 'lost';
          stopTimer();
        }
        draw();
      }, 1000);
    }
    draw();
  };

  const draw = () => {
    clearElement(root);
    const alreadySolved = isDrillSolved();

    root.append(
      el(
        'section',
        { className: 'cyber-card rnw-banner-card' },
        el(
          'div',
          { className: 'cyber-card__header' },
          el(
            'div',
            {},
            el('span', { className: status === 'won' ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--danger' }, status === 'won' ? (isAr ? 'تم الاحتواء ✓' : 'CONTAINED ✓') : 'RANSOMWARE DRILL · FIN-WS-09'),
            el('h3', { className: 'ret-section-heading', style: { marginTop: '0.35rem' } }, isAr ? 'تدريب احتواء برمجية الفدية الحي (60 ثانية)' : 'Live Ransomware Containment Drill (60s)')
          ),
          el(
            'div',
            { className: 'cluster' },
            el('bdi', { dir: 'ltr', className: secondsLeft <= 15 && status === 'running' ? 'cyber-badge cyber-badge--danger text-mono' : 'cyber-badge cyber-badge--amber text-mono' }, `${String(secondsLeft).padStart(2, '0')}s`),
            el('span', { className: alreadySolved ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--purple' }, alreadySolved ? '+60 XP ✓' : '+60 XP')
          )
        ),
        el('p', { className: 'ret-note-text' }, isAr ? 'موظف شغّل مرفقًا خبيثًا وبدأ تشفير ملفات المالية! أوقف العملية الخبيثة، اعزل الشبكة، وتحقق من بصمة النسخة الاحتياطية السليمة لاستعادة الملفات قبل انتهاء الوقت.' : 'A trojanized attachment started encrypting Finance files! Kill the malware process, isolate the host, and restore from the hash-verified clean backup before time runs out.')
      )
    );

    if (status === 'idle') {
      root.append(
        el(
          'section',
          { className: 'cyber-card', style: { alignItems: 'center', textAlign: 'center', paddingBlock: '2rem' } },
          el('div', { className: 'cyber-card__icon', style: { width: '52px', height: '52px' } }, createIcon('shield-alert')),
          el('h4', { className: 'ret-section-heading' }, isAr ? 'هل أنت مستعد لبدء الاستجابة الفورية؟' : 'Ready to Start the Incident Drill?'),
          el('p', { className: 'ret-body-text', style: { maxWidth: '48ch' } }, isAr ? 'بمجرد الضغط على "بدء المحاكاة"، يبدأ عدّاد 60 ثانية وتتشفّر الملفات تدريجيًا حتى توقف العملية الخبيثة.' : 'Once started, a 60s countdown begins and files lock progressively until you kill the malicious process.'),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary ret-btn', onClick: () => resetDrill(true) }, createIcon('play'), el('span', {}, isAr ? 'بدء المحاكاة الآن (60s)' : 'Start 60s Drill'))
        )
      );
      refreshIcons();
      return;
    }

    if (status === 'lost') {
      root.append(
        el(
          'section',
          { className: 'cyber-card rnw-ransom-note' },
          el('h3', { className: 'ret-page-title', style: { color: '#ff4d6d' } }, isAr ? 'انتهى الوقت — تم تشفير كل الملفات (.locked)' : 'TIME EXPIRED — ALL FILES ENCRYPTED (.locked)'),
          el('p', { className: 'ret-body-text' }, isAr ? 'لا ندفع الفدية أبدًا! تذكّر: أوقف العملية الخبيثة أولًا (kill) لتجميد التشفير، ثم اعزل الشبكة واستعد من النسخة الموثقة.' : 'Never pay ransom! Remember: kill the malicious process first, isolate network, then restore from verified offline backup.'),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary ret-btn', style: { alignSelf: 'flex-start' }, onClick: () => resetDrill(true) }, createIcon('play'), el('span', {}, isAr ? 'إعادة التدريب الآن' : 'Retry Drill'))
        )
      );
      refreshIcons();
      return;
    }

    root.append(
      el(
        'div',
        { className: 'rnw-grid' },
        // Left: Infected Host Files Monitor
        el(
          'section',
          { className: 'cyber-card' },
          el('div', { className: 'cyber-card__header' }, el('h4', { className: 'ret-section-heading' }, isAr ? 'مراقب ملفات الجهاز (C:\\Finance)' : 'Host Filesystem Monitor'), el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--neutral text-mono' }, status === 'won' ? 'ALL RESTORED ✓' : `${encryptedCount}/${HOST_FILES.length} LOCKED`)),
          el(
            'div',
            { className: 'rnw-files-grid', dir: 'ltr' },
            HOST_FILES.map((file, idx) => {
              const isLocked = status !== 'won' && idx < encryptedCount;
              return el(
                'div',
                { className: isLocked ? 'rnw-file-tile rnw-file-tile--locked' : 'rnw-file-tile rnw-file-tile--safe' },
                createIcon(isLocked ? 'lock' : 'shield-check'),
                el('span', { className: 'text-mono' }, isLocked ? `${file}.locked` : file)
              );
            })
          ),
          el(
            'div',
            { className: 'rnw-status-strip' },
            el('span', { className: procKilled ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--danger' }, procKilled ? (isAr ? 'العملية الخبيثة متوقفة ✓' : 'Malware Killed ✓') : (isAr ? 'التشفير نشط الآن!' : 'Encryption Running!')),
            el('span', { className: netIsolated ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--amber' }, netIsolated ? (isAr ? 'الشبكة معزولة ✓' : 'Network Isolated ✓') : (isAr ? 'متصل بالشبكة (خطر انتشار)' : 'Online (Lateral Risk)'))
          )
        ),

        // Right: Incident Response Actions
        el(
          'section',
          { className: 'cyber-card' },
          el('h4', { className: 'ret-section-heading' }, isAr ? 'وحدة التحكم بالاستجابة (IR Console)' : 'Incident Response Actions'),

          // Step 1: Process Triage & Kill
          el(
            'div',
            { className: 'rnw-action-box' },
            el('strong', {}, isAr ? '1. كشف وإيقاف العملية الخبيثة' : '1. Detect & Terminate Process'),
            !inspectedProc
              ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: () => { inspectedProc = true; draw(); } }, createIcon('terminal'), el('span', {}, isAr ? 'تشغيل ps aux (كشف العمليات)' : 'Run ps aux (Inspect Processes)'))
              : el(
                  'div',
                  { className: 'rnw-proc-wrap' },
                  el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, 'PID 1024 | explorer.exe       | signed\nPID 4412 | locker_daemon.exe  | UNSIGNED -> encrypting C:\\Finance!'),
                  el(
                    'button',
                    {
                      type: 'button',
                      className: procKilled ? 'cyber-btn cyber-btn--ghost cyber-btn--sm' : 'cyber-btn cyber-btn--danger cyber-btn--sm',
                      disabled: procKilled,
                      onClick: () => {
                        procKilled = true;
                        feedback = { ok: true, msg: isAr ? 'تم قتل العملية 4412 — توقف تشفير الملفات!' : 'Process 4412 terminated — file encryption halted!' };
                        draw();
                      }
                    },
                    createIcon(procKilled ? 'check' : 'zap'),
                    el('span', {}, procKilled ? (isAr ? 'تم إيقاف PID 4412 ✓' : 'PID 4412 Killed ✓') : 'kill -9 4412')
                  )
                )
          ),

          // Step 2: Isolate Host
          el(
            'div',
            { className: 'rnw-action-box' },
            el('strong', {}, isAr ? '2. احتواء الانتشار الشبكي' : '2. Network Isolation'),
            el(
              'button',
              {
                type: 'button',
                className: netIsolated ? 'cyber-btn cyber-btn--ghost cyber-btn--sm' : 'cyber-btn cyber-btn--secondary cyber-btn--sm',
                disabled: netIsolated,
                onClick: () => {
                  netIsolated = true;
                  feedback = { ok: true, msg: isAr ? 'تم عزل FIN-WS-09 عن شبكة الشركة بنجاح.' : 'FIN-WS-09 isolated from corporate LAN.' };
                  draw();
                }
              },
              createIcon(netIsolated ? 'check' : 'network'),
              el('span', {}, netIsolated ? (isAr ? 'الجهاز معزول ✓' : 'Host Isolated ✓') : (isAr ? 'عزل الجهاز عن الشبكة (EDR Isolate)' : 'Isolate Host via EDR'))
            )
          ),

          // Step 3: Verify SHA-256 Backup & Restore
          el(
            'div',
            { className: 'rnw-action-box' },
            el('strong', {}, isAr ? '3. التحقق من بصمة النسخة الاحتياطية والاستعادة' : '3. Verify Backup Hash & Restore'),
            el('code', { className: 'text-mono ret-note-text', dir: 'ltr' }, `Expected SHA-256: ${CLEAN_BACKUP_HASH.slice(0, 24)}...`),
            el(
              'div',
              { className: 'cluster' },
              el(
                'button',
                {
                  type: 'button',
                  className: 'cyber-btn cyber-btn--ghost cyber-btn--sm text-mono',
                  dir: 'ltr',
                  disabled: status === 'won',
                  onClick: () => {
                    feedback = {
                      ok: false,
                      msg: isAr
                        ? `تحذير! بصمة backup_today_infected (${TAMPERED_BACKUP_HASH.slice(0, 14)}...) لا تطابق النسخة السليمة!`
                        : `Warning! backup_today_infected hash (${TAMPERED_BACKUP_HASH.slice(0, 14)}...) does NOT match!`
                    };
                    draw();
                  }
                },
                'today_infected.tar'
              ),
              el(
                'button',
                {
                  type: 'button',
                  className: hashVerified ? 'cyber-btn cyber-btn--primary cyber-btn--sm text-mono' : 'cyber-btn cyber-btn--secondary cyber-btn--sm text-mono',
                  dir: 'ltr',
                  disabled: status === 'won',
                  onClick: () => {
                    if (!procKilled) {
                      encryptedCount = Math.min(HOST_FILES.length, encryptedCount + 1);
                      feedback = {
                        ok: false,
                        msg: isAr
                          ? 'العملية 4412 ما زالت تعمل فأعادت تشفير الملفات! أوقف العملية الخبيثة أولًا.'
                          : 'Malware PID 4412 is still running and re-encrypted files! Kill PID 4412 first.'
                      };
                      draw();
                      return;
                    }
                    if (!netIsolated) {
                      feedback = {
                        ok: false,
                        msg: isAr
                          ? 'اعزل الشبكة أولًا قبل استعادة الملفات لضمان عدم إعادة الإصابة.'
                          : 'Isolate the host network before restoring files.'
                      };
                      draw();
                      return;
                    }
                    hashVerified = true;
                    status = 'won';
                    stopTimer();
                    if (!isDrillSolved()) {
                      markDrillSolved();
                      recordLearningAction({
                        type: 'ctf',
                        titleAr: 'احتواء هجوم الفدية واستعادة النسخة الموثقة',
                        titleEn: 'Contained Ransomware & Restored Verified Backup',
                        xpGain: 60
                      });
                      if (onStateChange) onStateChange();
                    }
                    feedback = {
                      ok: true,
                      msg: isAr
                        ? 'مهمة بطولية! تطابقت البصمة واستعدت كل الملفات بأمان دون دفع قرش فدية!'
                        : 'Clean containment! Hash matched and all files restored with zero ransom paid!'
                    };
                    draw();
                  }
                },
                'offline_clean.tar ✓'
              )
            )
          ),
          feedback ? el('p', { className: feedback.ok ? 'ctf-feedback ctf-feedback--ok' : 'ctf-feedback ctf-feedback--err', role: 'status' }, feedback.msg) : null,
          status === 'won'
            ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => resetDrill(true) }, createIcon('play'), el('span', {}, isAr ? 'إعادة التدريب' : 'Replay Drill'))
            : null
        )
      )
    );
    refreshIcons();
  };

  draw();
  return root;
}