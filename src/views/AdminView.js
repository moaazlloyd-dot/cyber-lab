import {
  CTF_HINT_COSTS,
  getProgress,
  getLabsState,
  updateLabsState,
  getCtfHintLevel,
  unlockNextCtfHint,
  getCtfRateLimitState,
  recordCtfFailedAttempt,
  clearCtfAttempts,
  recordLearningAction
} from '../core/dataStore.js';
import { solveMiniCtf } from '../core/mockBlueprint.js';
import { el, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { createStatusBadge } from '../components/StatusBadge.js';
import { createSectionGuideBtn } from '../components/SectionGuideBtn.js';
import { createInteractiveExploitLab } from '../components/InteractiveExploitLab.js';
import { createSocIncidentLab } from '../components/SocIncidentLab.js';
import { createRansomwareDrill } from '../components/RansomwareDrill.js';
import { createForensicsRoom } from '../components/ForensicsRoom.js';
import { createMalwarePlayground } from '../components/MalwarePlayground.js';
import { setPendingTerminalCmd } from './TerminalLabView.js';

let pendingInitialTab = null;

export function setArsenalInitialTab(tabId) {
  if (
    tabId === 'attacks' ||
    tabId === 'sandbox' ||
    tabId === 'soc' ||
    tabId === 'forensics' ||
    tabId === 'malware' ||
    tabId === 'cheatsheets' ||
    tabId === 'ctf'
  ) {
    pendingInitialTab = tabId;
  } else {
    pendingInitialTab = null;
  }
}

const ARSENAL_GROUPS = [
  {
    id: 'offense',
    color: '#00f0ff',
    ar: { num: '01', title: 'فهم الهجمات وترقيع الثغرات', sub: 'ابدأ هنا لتفهم كيف يفكر المهاجم وكيف تحمي الكود' },
    en: { num: '01', title: 'Attacks & Vulnerability Patching', sub: 'Start here to see how attacks work and how to patch code' },
    modules: [
      {
        id: 'attacks',
        step: '1',
        icon: 'shield-alert',
        color: '#ff4d6d',
        ar: { title: 'موسوعة الهجمات الحيّة', desc: 'شرح 6 هجمات شهيرة (تصيد، SQLi، XSS، تخمين، MitM، DDoS) مع محاكي هجوم ضد دفاع.', cta: 'ابدأ من هنا' },
        en: { title: 'Interactive Attack Guides', desc: 'Learn 6 classic attacks with a live Attack vs Defense simulator.', cta: 'Start Here' }
      },
      {
        id: 'sandbox',
        step: '2',
        icon: 'code',
        color: '#00f0ff',
        ar: { title: 'مختبر الثغرات والترقيع الحي', desc: 'جرّب اختراق ثم حماية SQL Injection، XSS، ثغرة IDOR، ومراجعة الكود المصدري.', cta: 'افتح المختبر' },
        en: { title: 'Live Exploit & Patch Sandbox', desc: 'Test and patch SQLi, XSS, IDOR Repeater, and Secure Code Review.', cta: 'Open Lab' }
      }
    ]
  },
  {
    id: 'defense',
    color: '#10e88a',
    ar: { num: '02', title: 'التحقيق والاستجابة للحوادث (Blue Team)', sub: 'تحليل التنبيهات، فحص الحزم، البرمجيات الخبيثة، والتحقيق الجنائي' },
    en: { num: '02', title: 'Defense & Incident Investigation', sub: 'SIEM triage, Wireshark inspection, malware reports, and forensics' },
    modules: [
      {
        id: 'soc',
        step: '3',
        icon: 'activity',
        color: '#10e88a',
        ar: { title: 'محاكي عمليات الأمن (SOC & الفدية)', desc: 'فرز تنبيهات SIEM، فحص حزم الشبكة (Mini Wireshark)، وتدريب احتواء الفدية في 60 ثانية.', cta: 'دخول غرفة العمليات' },
        en: { title: 'SOC Simulator & Ransomware Drill', desc: 'Triage SIEM alerts, inspect packets, and contain ransomware in 60s.', cta: 'Enter SOC' }
      },
      {
        id: 'forensics',
        step: '4',
        icon: 'search',
        color: '#38bdf8',
        ar: { title: 'غرفة التحقيق الجنائي الرقمي', desc: 'فحص سجلات الدخول والنظام والشبكة وتثبيت الأدلة لبناء الخط الزمني وتقرير الحادث.', cta: 'افتح القضية' },
        en: { title: 'Digital Forensics Room', desc: 'Inspect auth, file metadata, and network logs to build incident timelines.', cta: 'Investigate' }
      },
      {
        id: 'malware',
        step: '5',
        icon: 'shield-alert',
        color: '#f472b6',
        ar: { title: 'ملعب تحليل البرمجيات الخبيثة', desc: 'استكشف شجرة العمليات، نشاط الملفات، ومؤشرات الشبكة لتقارير جاهزة آمنة.', cta: 'تحليل العينات' },
        en: { title: 'Malware Analysis Playground', desc: 'Inspect harmless sandbox process trees, file persistence & network IOCs.', cta: 'Analyze Samples' }
      }
    ]
  },
  {
    id: 'challenge',
    color: '#a855f7',
    ar: { num: '03', title: 'التحديات والمهمات ومرجع الأوامر', sub: 'اختبر مهاراتك في تحديات CTF والمهمات القصصية أو انسخ الأوامر الجاهزة' },
    en: { num: '03', title: 'CTF Arena, Missions & Reference', sub: 'Solve CTF flags, enter Cyber Mission Mode, or copy quick commands' },
    modules: [
      {
        id: 'ctf',
        step: '6',
        icon: 'flag',
        color: '#a855f7',
        ar: { title: 'ساحة التحديات (CTF Arena)', desc: '8 تحديات في التشفير، الويب، السجلات، الشبكات، Linux، والتحقيق مع تلميحات متدرجة.', cta: 'ابدأ التحديات' },
        en: { title: 'Cyber Challenge Arena (CTF)', desc: '8 categorized challenges across Web, Crypto, Forensics, Logs, Linux & IR.', cta: 'Enter Arena' }
      },
      {
        id: 'missions',
        step: '7',
        icon: 'target',
        color: '#fbbf24',
        isRouteJump: true,
        ar: { title: 'وضع المهمات القصصي (Mission Mode)', desc: 'ابدأ بمهمة MISSION 001: تسجيل الدخول المشبوه وعِش سيناريو تحقيق كامل بشهادة.', cta: 'ابدأ المهمة' },
        en: { title: 'Cyber Mission Mode', desc: 'Start MISSION 001 – THE SUSPICIOUS LOGIN and earn a mission certificate.', cta: 'Launch Mission' }
      },
      {
        id: 'cheatsheets',
        step: '8',
        icon: 'file-text',
        color: '#34d399',
        ar: { title: 'ملخصات الأوامر (Cheat Sheets)', desc: 'أوامر Linux و Nmap والمنافذ والتشفير جاهزة للنسخ أو التشغيل المباشر في الطرفية.', cta: 'عرض الأوامر' },
        en: { title: 'Quick Cheat Sheets', desc: 'Linux, Nmap, Ports & Crypto commands with 1-click copy and terminal run.', cta: 'View Sheets' }
      }
    ]
  }
];

const ALL_MODULES_FLAT = ARSENAL_GROUPS.flatMap((g) => g.modules);

const ATTACK_GUIDES = [
  {
    id: 'phishing',
    icon: 'mail-warning',
    ar: {
      title: 'التصيد الإلكتروني (Phishing)',
      tag: 'هندسة اجتماعية',
      summary: 'خداع الضحية برسالة أو رابط مزيف يشبه موقعًا موثوقًا لسرقة بيانات الدخول.',
      attackSide: ['انتحال اسم جهة موثوقة برسالة مستعجلة.', 'توجيه الضحية لنطاق مزيف مثل paypa1-security.example.', 'سرقة كلمة المرور بمجرد إدخالها في الصفحة المزيفة.'],
      defenseSide: ['راجع اسم النطاق حرفًا بحرف قبل إدخال بياناتك.', 'فعّل المصادقة الثنائية (2FA / MFA).', 'تجنب فتح المرفقات من مصادر غير مؤكدة.']
    },
    en: {
      title: 'Phishing',
      tag: 'Social Engineering',
      summary: 'Tricking a victim with a fake message or lookalike link to steal login credentials.',
      attackSide: ['Impersonating a trusted brand with an urgent message.', 'Redirecting the victim to a spoofed domain like paypa1-security.example.', 'Harvesting the password as soon as it is submitted.'],
      defenseSide: ['Inspect the domain name character by character before logging in.', 'Enable Multi-Factor Authentication (2FA / MFA).', 'Avoid opening attachments from unverified senders.']
    },
    sim: {
      example: 'https://n00rpay-security.example/login',
      attackLabel: 'https://n00rpay-security.example/login (user="omar")',
      defenseLabel: 'Domain Check + 2FA Verified',
      ar: {
        attackResult: 'نجح الهجوم: أُرسلت بيانات الدخول لخادم المهاجم بسبب وجود رقم 1 بدل حرف l في النطاق.',
        defenseResult: 'تم الصد: اكتُشف انتحال النطاق ورُفض الدخول، والمصادقة الثنائية تحمي الحساب حتى لو تسربت كلمة السر.'
      },
      en: {
        attackResult: 'Attack succeeded: Credentials were sent to the attacker server because digit "1" replaced letter "l".',
        defenseResult: 'Blocked: Domain spoofing detected and blocked, while 2FA protects the account even if passwords leak.'
      }
    }
  },
  {
    id: 'sqli',
    icon: 'code',
    ar: {
      title: 'حقن قواعد البيانات (SQL Injection)',
      tag: 'ثغرات الويب',
      summary: 'تمرير أوامر SQL داخل خانات الإدخال غير المحمية للوصول لبيانات القاعدة.',
      attackSide: ['إيجاد حقل يدمج نص المستخدم مباشرة في الاستعلام.', 'حقن شرط دائم الصحة مثل \' OR \'1\'=\'1.', 'تجاوز التحقق أو قراءة صفوف من القاعدة.'],
      defenseSide: ['استخدم Prepared Statements دائمًا.', 'تحقق من نوع وطول المدخلات في الخادم.', 'قلّل صلاحيات حساب قاعدة البيانات.']
    },
    en: {
      title: 'SQL Injection (SQLi)',
      tag: 'Web Vulnerabilities',
      summary: 'Passing malicious SQL syntax inside unprotected inputs to read or bypass database checks.',
      attackSide: ['Finding an input concatenated directly into a SQL string.', 'Injecting an always-true condition such as \' OR \'1\'=\'1.', 'Bypassing authentication or dumping table rows.'],
      defenseSide: ['Always use Prepared Statements / Parameterized Queries.', 'Validate input types and lengths on the server.', 'Follow least privilege for database user accounts.']
    },
    sim: {
      example: "SELECT * FROM users WHERE user='admin' OR '1'='1'",
      attackLabel: "Input: admin' OR '1'='1",
      defenseLabel: 'db.prepare("SELECT * FROM users WHERE user = ?")',
      ar: {
        attackResult: 'نجح الهجوم: الاستعلام رجع TRUE دائمًا وتم الدخول كمدير بدون كلمة سر!',
        defenseResult: 'تم الصد: تعامل الخادم مع المدخل كنص عادي وليس كأمر SQL، ففشلت المحاولة.'
      },
      en: {
        attackResult: 'Attack succeeded: The query evaluated to TRUE and logged in as admin without a password!',
        defenseResult: 'Blocked: The database treated the input strictly as plain data rather than SQL syntax.'
      }
    }
  },
  {
    id: 'xss',
    icon: 'terminal',
    ar: {
      title: 'البرمجة العابرة للمواقع (XSS)',
      tag: 'ثغرات الواجهة',
      summary: 'حقن كود JavaScript في صفحة الويب ليُنفَّذ داخل متصفح الزائر.',
      attackSide: ['إدخال وسم <script> داخل حقل تعليق أو بحث.', 'عرض النص داخل الصفحة بدون ترميز HTML.', 'تشغيل الكود تلقائيًا في متصفح الضحية.'],
      defenseSide: ['استخدم HTML Escaping أو textContent للعرض.', 'فعّل ترويسة Content-Security-Policy (CSP).', 'فعّل علم HttpOnly على كوكيز الجلسة.']
    },
    en: {
      title: 'Cross-Site Scripting (XSS)',
      tag: 'Client-Side Web',
      summary: 'Injecting JavaScript into a web page so it executes inside another visitor’s browser.',
      attackSide: ['Submitting a <script> tag inside a comment or search box.', 'Rendering raw user input in HTML without escaping.', 'Executing unauthorized code inside the victim’s session.'],
      defenseSide: ['Escape HTML output or render safely with textContent.', 'Enforce a strict Content-Security-Policy (CSP) header.', 'Set the HttpOnly flag on session cookies.']
    },
    sim: {
      example: '<script>/* executes in victim browser */</script>',
      attackLabel: 'Comment: <script>readSession()</script>',
      defenseLabel: 'node.textContent = input + CSP + HttpOnly',
      ar: {
        attackResult: 'نجح الهجوم: نفّذ المتصفح الكود كجزء من الصفحة ووصل لبيانات الجلسة.',
        defenseResult: 'تم الصد: عرض المتصفح النص ككلام عادي غير قابل للتنفيذ، والكوكيز محمية بـ HttpOnly.'
      },
      en: {
        attackResult: 'Attack succeeded: The browser executed the script as active page code and accessed session data.',
        defenseResult: 'Blocked: Output rendered safely as inert text and cookies stay hidden via HttpOnly.'
      }
    }
  },
  {
    id: 'bruteforce',
    icon: 'key-round',
    ar: {
      title: 'هجوم التخمين (Brute Force)',
      tag: 'كسر الحسابات',
      summary: 'تجربة آلاف كلمات المرور الشائعة آليًا حتى يتطابق أحدها.',
      attackSide: ['استخدام قوائم كلمات مرور مسربة أو ضعيفة.', 'إرسال مئات محاولات الدخول في الدقيقة.', 'اختراق الحسابات المحمية بكلمات سر قصيرة.'],
      defenseSide: ['استخدم كلمات مرور طويلة وفريدة (12+ حرفًا).', 'طبّق تقييد المحاولات (Rate Limiting).', 'فعّل المصادقة الثنائية لإيقاف الدخول بكلمة السر وحدها.']
    },
    en: {
      title: 'Brute Force Attack',
      tag: 'Account Takeover',
      summary: 'Automatically guessing thousands of common passwords until one matches.',
      attackSide: ['Using leaked or common password wordlists.', 'Sending hundreds of login requests per minute.', 'Compromising accounts protected by short passwords.'],
      defenseSide: ['Use long, unique passphrases (12+ characters).', 'Enforce server-side Rate Limiting and lockout delays.', 'Enable MFA so a password alone is never enough.']
    },
    sim: {
      example: 'POST /login : trying 123456, admin123, qwerty...',
      attackLabel: 'Bot: 450 attempts/min on /login',
      defenseLabel: 'Rate Limit (5 tries / 15m) + Strong Password + MFA',
      ar: {
        attackResult: 'نجح الهجوم: تم الدخول عند المحاولة #18 بكلمة المرور الضعيفة "admin123".',
        defenseResult: 'تم الصد: تم حظر عنوان الـ IP مؤقتًا بعد 5 محاولات فاشلة (HTTP 429).'
      },
      en: {
        attackResult: 'Attack succeeded: Logged in on attempt #18 using weak password "admin123".',
        defenseResult: 'Blocked: The source IP was throttled after 5 failed attempts (HTTP 429).'
      }
    }
  },
  {
    id: 'mitm',
    icon: 'network',
    ar: {
      title: 'رجل في المنتصف (MitM)',
      tag: 'أمن الشبكات',
      summary: 'اعتراض الاتصال بين جهازك والخادم على شبكة عامة غير مشفرة.',
      attackSide: ['التواجد على نفس شبكة Wi-Fi العامة.', 'التنصت على حزم HTTP غير المشفرة.', 'قراءة البيانات أو تعديلها أثناء العبور.'],
      defenseSide: ['تأكد دائمًا من اتصال HTTPS / TLS مشفّر.', 'استخدم VPN موثوقة على الشبكات العامة.', 'فعّل HSTS لمنع الرجوع لاتصال HTTP.']
    },
    en: {
      title: 'Man-in-the-Middle (MitM)',
      tag: 'Network Security',
      summary: 'Intercepting unencrypted traffic between your device and a server on a public network.',
      attackSide: ['Sharing the same untrusted public Wi-Fi network.', 'Sniffing plaintext HTTP packets in transit.', 'Reading or tampering with data mid-flight.'],
      defenseSide: ['Always verify encrypted HTTPS / TLS connections.', 'Use a trusted VPN on public Wi-Fi.', 'Enable HSTS to block protocol downgrade attacks.']
    },
    sim: {
      example: 'Client -> Attacker Sniffer -> HTTP (:80)',
      attackLabel: 'Public Wi-Fi: Intercepting Port 80 (HTTP)',
      defenseLabel: 'TLS 1.3 Tunnel (:443) + HSTS + VPN',
      ar: {
        attackResult: 'نجح الهجوم: قرأ المتنصت نص الطلب والبيانات بوضوح لأن الاتصال غير مشفّر.',
        defenseResult: 'تم الصد: تظهر الحزم المعترضة كبيانات مشفّرة بالكامل ولا يمكن قراءتها.'
      },
      en: {
        attackResult: 'Attack succeeded: The sniffer read request headers and payloads in plaintext.',
        defenseResult: 'Blocked: Intercepted packets contain encrypted TLS ciphertext only.'
      }
    }
  },
  {
    id: 'ddos',
    icon: 'flame',
    ar: {
      title: 'حجب الخدمة الموزع (DDoS)',
      tag: 'توافر الأنظمة',
      summary: 'إغراق الخادم بطلبات ضخمة من أجهزة كثيرة لتعطيله عن العمل.',
      attackSide: ['توجيه شبكة أجهزة مصابة (Botnet).', 'إرسال آلاف الطلبات في الثانية لاستنزاف الموارد.', 'توقف الخدمة عن المستخدمين الحقيقيين (503).'],
      defenseSide: ['استخدم CDN وجدار حماية تطبيقات الويب (WAF).', 'فعّل Rate Limiting لصد الطلبات المتكررة.', 'راقب حركة المرور باستمرار.']
    },
    en: {
      title: 'Distributed Denial of Service (DDoS)',
      tag: 'Availability',
      summary: 'Flooding a server with massive traffic from many machines to knock it offline.',
      attackSide: ['Directing a botnet of compromised devices.', 'Sending thousands of requests/sec to exhaust CPU and memory.', 'Making the service unreachable for legitimate users (HTTP 503).'],
      defenseSide: ['Place a CDN and Web Application Firewall (WAF) in front of origin.', 'Apply edge Rate Limiting against abusive floods.', 'Monitor traffic spikes and scale capacity.']
    },
    sim: {
      example: '100,000 req/sec -> CPU 100% -> 503 Unavailable',
      attackLabel: 'Botnet Flood: 100,000 req/sec to Origin',
      defenseLabel: 'Edge CDN + WAF Challenge + Rate Limiting',
      ar: {
        attackResult: 'توقف الخادم: استُهلكت الذاكرة والمعالج بالكامل وتعطل الموقع (503).',
        defenseResult: 'تم الصد: حُجبت الطلبات الآلية على الحافة وبقي الموقع يعمل للمستخدمين الحقيقيين.'
      },
      en: {
        attackResult: 'Server offline: CPU and memory exhausted completely (HTTP 503).',
        defenseResult: 'Blocked: Automated floods were filtered at the CDN edge while real users stayed online.'
      }
    }
  }
];

const CHEAT_SHEETS = [
  {
    id: 'linux', cat: 'linux', icon: 'terminal', accent: '#10e88a', runnable: true,
    ar: { title: 'أوامر Linux الأساسية', sub: 'الملفات والصلاحيات والعمليات' },
    en: { title: 'Essential Linux Commands', sub: 'Files, permissions & running processes' },
    items: [
      { cmd: 'ls -la', ar: 'عرض كل الملفات مع الصلاحيات والمخفية', en: 'List all files including hidden dot-files & permissions', preview: 'drwxr-xr-x 2 student lab 4096 .\n-rw------- 1 student lab  128 .secret_flag' },
      { cmd: 'chmod 750 script.sh', ar: 'تعديل صلاحيات الملف (rwxr-x---)', en: 'Set file permissions (rwxr-x---)', preview: 'mode of "script.sh" changed to 0750 (rwxr-x---)' },
      { cmd: 'grep -rn "FAILED" /var/log/', ar: 'البحث داخل ملفات السجلات', en: 'Recursively search inside log files', preview: '/var/log/auth.log:1: 198.51.100.44 - FAILED LOGIN x12' },
      { cmd: 'ps aux | grep ssh', ar: 'عرض العمليات النشطة وتصفيتها', en: 'List active processes and filter output', preview: 'root   842  0.0  0.2  sshd: /usr/sbin/sshd -D' },
      { cmd: 'ss -tulnp', ar: 'كشف المنافذ المفتوحة والخدمات', en: 'Display listening sockets and open ports', preview: 'tcp  LISTEN 0 128 0.0.0.0:22   users:(("sshd",pid=842))\ntcp  LISTEN 0 511 0.0.0.0:443  users:(("nginx",pid=910))' }
    ]
  },
  {
    id: 'network', cat: 'network', icon: 'network', accent: '#00f0ff', runnable: true,
    ar: { title: 'فحص الشبكات و Nmap', sub: 'التحقق من الاتصال والمنافذ' },
    en: { title: 'Networking & Nmap', sub: 'Connectivity tests & port discovery' },
    items: [
      { cmd: 'ping -c 4 lab.internal', ar: 'اختبار الوصول وزمن الاستجابة', en: 'Test host reachability & round-trip latency', preview: '4 packets transmitted, 4 received, 0% packet loss (rtt avg=12.4 ms)' },
      { cmd: 'nslookup lab.internal', ar: 'معرفة عنوان IP عبر DNS', en: 'Resolve domain IP address via DNS', preview: 'Name:    lab.internal\nAddress: 198.51.100.10' },
      { cmd: 'curl -i http://lab.internal:8080', ar: 'عرض ترويسات السيرفر', en: 'Inspect HTTP response headers', preview: 'HTTP/1.1 200 OK\nServer: CyberProxy/1.4' },
      { cmd: 'nmap -sV lab.internal', ar: 'فحص المنافذ المفتوحة والخدمات', en: 'Scan open ports and detect service versions', preview: '22/tcp   open  ssh    OpenSSH 8.9\n443/tcp  open  https  nginx 1.24' },
      { cmd: 'traceroute lab.internal', ar: 'تتبع مسار الحزم عبر الشبكة', en: 'Trace packet hops along network path', preview: '1  192.0.2.1  1.12 ms\n2  198.51.100.10  8.44 ms' }
    ]
  },
  {
    id: 'ports', cat: 'ports', icon: 'server', accent: '#ffb800', runnable: false,
    ar: { title: 'أشهر المنافذ (Ports)', sub: 'مرجع سريع لرقم كل خدمة' },
    en: { title: 'Common Network Ports', sub: 'Quick port-to-service reference' },
    items: [
      { cmd: 'PORT 22  (SSH)', ar: 'إدارة السيرفرات عن بُعد بشكل مشفّر', en: 'Encrypted remote shell administration', preview: 'Protocol: TCP | Encrypted Remote Shell (Use Keys + Disable Root)' },
      { cmd: 'PORT 53  (DNS)', ar: 'ترجمة أسماء النطاقات إلى IP', en: 'Resolves domain names into IP addresses', preview: 'Protocol: UDP/TCP | Domain Name System Resolution' },
      { cmd: 'PORT 80  (HTTP)', ar: 'تصفح غير مشفّر', en: 'Unencrypted plaintext web traffic', preview: 'Protocol: TCP | Plaintext Web (Redirect 301 to HTTPS 443)' },
      { cmd: 'PORT 443 (HTTPS)', ar: 'تصفح ويب مشفّر عبر TLS', en: 'TLS-encrypted web traffic', preview: 'Protocol: TCP | Encrypted Web Traffic (TLS 1.3)' },
      { cmd: 'PORT 3306 (MySQL)', ar: 'قاعدة البيانات (يُمنع كشفها للعامة)', en: 'Database service (never expose publicly)', preview: 'Bind Address: 127.0.0.1 (Internal Network Only)' }
    ]
  },
  {
    id: 'crypto', cat: 'crypto', icon: 'lock', accent: '#a855f7', runnable: true,
    ar: { title: 'التشفير وفحص الملفات', sub: 'الترميز واستخراج البصمات' },
    en: { title: 'Crypto & File Inspection', sub: 'Encoding, hashes & binary checks' },
    items: [
      { cmd: 'echo "SGVsbG8=" | base64 -d', ar: 'فك ترميز نص Base64', en: 'Decode a Base64-encoded string', preview: 'Hello' },
      { cmd: 'sha256sum suspicious.bin', ar: 'حساب البصمة الرقمية SHA-256', en: 'Calculate SHA-256 integrity hash', preview: 'sha256 digest of suspicious.bin' },
      { cmd: 'strings suspicious.bin', ar: 'استخراج النصوص من ملف ثنائي', en: 'Extract readable ASCII strings from a binary', preview: 'C2_BEACON: http://c2.example/beacon\n/tmp/.cache' },
      { cmd: 'openssl s_client -connect host:443', ar: 'فحص شهادة التشفير TLS', en: 'Inspect TLS certificate and handshake', preview: 'Verify return code: 0 (ok) | TLSv1.3' }
    ]
  }
];

const CTF_CATEGORIES = [
  { id: 'all', ar: 'كل التصنيفات (8)', en: 'All Categories (8)' },
  { id: 'crypto', ar: 'التشفير', en: 'Cryptography' },
  { id: 'web', ar: 'أمن الويب', en: 'Web Security' },
  { id: 'logs', ar: 'تحليل السجلات', en: 'Log Analysis' },
  { id: 'linux', ar: 'Linux', en: 'Linux' },
  { id: 'networking', ar: 'الشبكات', en: 'Networking' },
  { id: 'forensics', ar: 'التحقيق الجنائي', en: 'Digital Forensics' },
  { id: 'fundamentals', ar: 'أساسيات الأمان', en: 'Fundamentals' },
  { id: 'ir', ar: 'الاستجابة للحوادث', en: 'Incident Response' },
  { id: 'custom', ar: 'تحديات الإدارة المخصصة', en: 'Custom Admin CTFs' }
];

const CTF_DIFFICULTIES = [
  { id: 'all', ar: 'كل المستويات', en: 'All Levels' },
  { id: 'easy', ar: 'سهل', en: 'Easy' },
  { id: 'medium', ar: 'متوسط', en: 'Medium' },
  { id: 'hard', ar: 'صعب', en: 'Hard' },
  { id: 'expert', ar: 'خبير', en: 'Expert' }
];

const MINI_CTFS = [
  {
    id: 'ctf-1', cat: 'crypto', diffKey: 'easy', xp: 50, diffTone: 'success', flag: 'CYBER{BASE64}',
    code: 'Q1lCRVJ7QkFTRTY0fQ==', hasBase64Tool: true,
    ar: { difficulty: 'سهل', category: 'التشفير', title: 'الرسالة المعترضة', objectives: ['التمييز بين الترميز والتشفير', 'فك Base64 محليًا بأمان'], prompt: 'فك ترميز الرسالة التالية (Base64) لاستخراج العلم:', hints: ['وجود == في النهاية يدل على ترميز Base64.', 'استخدم أداة الفك أدناه أو أمر base64 -d في الطرفية.', 'بداية الناتج هي CYBER{BASE...'], writeup: 'النص Q1lCRVJ7QkFTRTY0fQ== هو ترميز Base64 وعند فكه ينتج CYBER{BASE64}.' },
    en: { difficulty: 'Easy', category: 'Cryptography', title: 'The Intercepted Message', objectives: ['Distinguish encoding from encryption', 'Decode Base64 safely'], prompt: 'Decode the Base64 string below to extract the flag:', hints: ['The == padding indicates Base64 encoding.', 'Use the decoder tool below or base64 -d in Terminal.', 'The decoded text starts with CYBER{BASE...'], writeup: 'Q1lCRVJ7QkFTRTY0fQ== decodes from Base64 to CYBER{BASE64}.' }
  },
  {
    id: 'ctf-2', cat: 'web', diffKey: 'easy', xp: 60, diffTone: 'success', flag: 'CYBER{HTML_VIEW}',
    code: `<form action="/login" method="POST">\n  <input type="text" name="username" />\n  <!-- DEBUG_FLAG: CYBER{HTML_VIEW} -->\n</form>`,
    ar: { difficulty: 'سهل', category: 'أمن الويب', title: 'سر المبرمج المنسي', objectives: ['كشف تسريب المعلومات في الكود المصدري للواجهة'], prompt: 'نسي المطور رمزًا سريًا داخل تعليق HTML. استخرج العلم من الكود:', hints: ['ابحث عن تعليقات HTML المخفية.', 'التعليق يبدأ بـ <!-- وينتهي بـ -->.', 'انظر للسطر الثالث في الكود.'], writeup: 'تعليقات HTML تصل لمتصفح الزائر عبر View Source، لذلك يجب حذف الأسرار قبل النشر.' },
    en: { difficulty: 'Easy', category: 'Web Security', title: 'Forgotten Developer Comment', objectives: ['Spot information disclosure in HTML source'], prompt: 'A developer left a secret token inside an HTML comment. Extract the flag:', hints: ['Look for hidden HTML comments.', 'HTML comments start with <!-- and end with -->.', 'Check line 3 in the snippet.'], writeup: 'HTML comments are sent to every browser via View Source.' }
  },
  {
    id: 'ctf-3', cat: 'logs', diffKey: 'medium', xp: 70, diffTone: 'amber', flag: 'CYBER{LOG_HUNT}',
    code: `198.51.100.12 | LOGIN_OK   | user=omar\n198.51.100.44 | LOGIN_FAIL | attempts=420 (BRUTE_FORCE)\n203.0.113.9   | LOGIN_OK   | user=sara\n198.51.100.44 | PAYLOAD    | CYBER{LOG_HUNT}`,
    ar: { difficulty: 'متوسط', category: 'تحليل السجلات', title: 'تتبّع المهاجم في السجلات', objectives: ['تحديد عنوان IP المهاجم في سجلات الدخول'], prompt: 'افحص السجل واستخرج العلم المرتبط بعنوان IP صاحب هجوم التخمين:', hints: ['ابحث عن العنوان صاحب أكبر عدد محاولات فاشلة.', 'العنوان المشبوه هو 198.51.100.44.', 'انظر لنفس العنوان في السطر الأخير.'], writeup: 'تصفية السجلات وفق العنوان المشبوه (198.51.100.44) تكشف حقل PAYLOAD في السطر الأخير.' },
    en: { difficulty: 'Medium', category: 'Log Analysis', title: 'Hunting the Attacker IP', objectives: ['Correlate brute-force IP indicators in auth logs'], prompt: 'Inspect the server log and extract the flag linked to the brute-force IP:', hints: ['Look for the IP with the highest failed login count.', 'The suspicious IP is 198.51.100.44.', 'Check the last line for that same IP.'], writeup: 'Filtering logs by 198.51.100.44 reveals the PAYLOAD entry on the final line.' }
  },
  {
    id: 'ctf-4', cat: 'linux', diffKey: 'medium', xp: 80, diffTone: 'amber', flag: 'CYBER{CHMOD_750}',
    code: '-rwxr-x--- 1 root sec_team 4096 vault.sh',
    ar: { difficulty: 'متوسط', category: 'Linux', title: 'لغز صلاحيات Linux', objectives: ['تحويل الصلاحيات النصية rwx إلى رقم chmod'], prompt: 'ما الرقم الثلاثي المكافئ للصلاحية rwxr-x---؟ اكتبه بصيغة CYBER{CHMOD_XXX}:', hints: ['القيم: r=4 و w=2 و x=1 و -=0.', 'المالك rwx = 7 والمجموعة r-x = 5.', 'آخر 3 خانات --- تساوي 0، فالرقم 750.'], writeup: 'بجمع القيم لكل مجموعة من 3 خانات: rwx=7، r-x=5، ---=0، إذن CYBER{CHMOD_750}.' },
    en: { difficulty: 'Medium', category: 'Linux', title: 'Linux Permission Puzzle', objectives: ['Convert rwx triads into numeric chmod notation'], prompt: 'Convert rwxr-x--- into its 3-digit chmod number in format CYBER{CHMOD_XXX}:', hints: ['Weights: r=4, w=2, x=1, -=0.', 'Owner rwx = 7 and Group r-x = 5.', 'Last group --- equals 0, giving 750.'], writeup: 'Summing each triad gives rwx=7, r-x=5, ---=0 -> CYBER{CHMOD_750}.' }
  },
  {
    id: 'ctf-5', cat: 'fundamentals', diffKey: 'easy', xp: 60, diffTone: 'success', flag: 'CYBER{N0_PH1SH}',
    phishOptions: [
      { url: 'https://accounts.cloudvault.example/signin', malicious: false },
      { url: 'https://n00rpay-verify.example/auth', malicious: true },
      { url: 'https://codeforge.example/login', malicious: false }
    ],
    ar: { difficulty: 'سهل', category: 'أساسيات الأمان', title: 'اصطياد الرابط المزيف', objectives: ['التفريق بين النطاق الرسمي والمنتحل'], prompt: 'اضغط على الرابط المزيف من الثلاثة لاستخراج العلم وإرساله:', hints: ['راجع تهجئة اسم الشركة في كل رابط.', 'انتبه لاستخدام أصفار 00 بدل حرفي oo.', 'افحص رابط n00rpay-verify.example.'], writeup: 'الرابط المزيف استبدل حرفي oo بالأصفار 00 (n00rpay) لخداع العين.' },
    en: { difficulty: 'Easy', category: 'Fundamentals', title: 'Spot the Fake Link', objectives: ['Identify lookalike domains in URLs'], prompt: 'Click the malicious phishing URL below to reveal the flag, then submit it:', hints: ['Check brand spelling carefully.', 'Watch for zeros "00" replacing "oo".', 'Inspect n00rpay-verify.example.'], writeup: 'The spoofed link swapped "oo" with zeros "00" (n00rpay) to deceive the eye.' }
  },
  {
    id: 'ctf-6', cat: 'networking', diffKey: 'medium', xp: 85, diffTone: 'amber', flag: 'CYBER{PORT_4444}',
    code: 'Frame 1: 10.0.0.5 -> 10.0.0.53:53   UDP DNS A corp.local\nFrame 2: 10.0.0.5 -> 198.51.100.9:443 TLSv1.3 Encrypted\nFrame 3: 10.0.0.5 -> 203.0.113.77:4444 TCP RAW [BEACON_PORT]',
    ar: { difficulty: 'متوسط', category: 'الشبكات', title: 'اصطياد المنفذ الشاذ', objectives: ['تحليل حزم الشبكة واكتشاف منافذ الاتصال المشبوهة'], prompt: 'ما رقم المنفذ المشبوه المتصل بعنوان خارجي؟ اكتبه بصيغة CYBER{PORT_XXXX}:', hints: ['DNS (:53) و HTTPS (:443) منافذ طبيعية.', 'ابحث عن الحزمة الثالثة المتصلة بـ 203.0.113.77.', 'المنفذ هو 4444.'], writeup: 'الاتصالات غير القياسية مثل TCP:4444 نحو عنوان خارجي مؤشر قوي على قناة C2.' },
    en: { difficulty: 'Medium', category: 'Networking', title: 'Rogue Port Beacon', objectives: ['Identify anomalous outbound TCP ports in packet captures'], prompt: 'Identify the suspicious outbound port number in format CYBER{PORT_XXXX}:', hints: ['DNS (:53) and HTTPS (:443) are standard.', 'Check Frame 3 targeting 203.0.113.77.', 'The port is 4444.'], writeup: 'Raw outbound TCP on 4444 is a classic reverse shell / C2 indicator.' }
  },
  {
    id: 'ctf-7', cat: 'forensics', diffKey: 'hard', xp: 100, diffTone: 'danger', flag: 'CYBER{EXIF_GPS_LEAK}',
    code: 'Image: evidence_photo.jpg\nCamera: PhonePro 15\nGPS: 30.0444 N, 31.2357 E\nUserComment: Q1lCRVJ7RVhJRl9HUFNfTEVBS30=',
    hasBase64Tool: true,
    ar: { difficulty: 'صعب', category: 'التحقيق الجنائي', title: 'دليل ميتاداتا الصور (Exif)', objectives: ['استخراج البيانات الوصفية المخفية وفك ترميزها'], prompt: 'استخرج التعليق المخفي في حقل UserComment وفك ترميزه للحصول على العلم:', hints: ['حقل UserComment مرمّز بصيغة Base64.', 'انسخ Q1lCRVJ7RVhJRl9HUFNfTEVBS30= في أداة الفك.', 'النتيجة هي CYBER{EXIF_GPS_LEAK}.'], writeup: 'ميتاداتا الصور قد تسرب إحداثيات GPS وتعليقات نصية مرمّزة بـ Base64.' },
    en: { difficulty: 'Hard', category: 'Digital Forensics', title: 'Exif Metadata Leak', objectives: ['Inspect EXIF headers and decode hidden artifacts'], prompt: 'Decode the Base64 UserComment artifact from the image metadata:', hints: ['UserComment is Base64 encoded.', 'Decode Q1lCRVJ7RVhJRl9HUFNfTEVBS30= below.', 'Flag is CYBER{EXIF_GPS_LEAK}.'], writeup: 'Image EXIF tags can leak GPS locations and hidden encoded comments.' }
  },
  {
    id: 'ctf-8', cat: 'ir', diffKey: 'expert', xp: 120, diffTone: 'danger', flag: 'CYBER{ISOLATE_FIRST}',
    code: 'ALERT: Ransomware locker.exe active in RAM on FIN-09\n[A] Power off host immediately (wipes RAM)\n[B] Isolate host via EDR + preserve memory dump\n[C] Format C: drive immediately\nSubmit flag format: CYBER{ISOLATE_FIRST}',
    ar: { difficulty: 'خبير', category: 'الاستجابة للحوادث', title: 'قرار احتواء حادث حرج', objectives: ['تطبيق ترتيب الاستجابة للحوادث مع حفظ الأدلة المتطايرة'], prompt: 'ما المبدأ الصحيح عند رصد برمجية نشطة في الذاكرة؟ أرسل العلم بعد التحقق من الخيار [B]:', hints: ['إطفاء الكهرباء يمسح أدلة الذاكرة (RAM).', 'الخيار الصحيح هو العزل الشبكي أولًا.', 'العلم المذكور هو CYBER{ISOLATE_FIRST}.'], writeup: 'في الاستجابة للحوادث، العزل الشبكي عبر EDR يوقف الانتشار ويحفظ أدلة RAM.' },
    en: { difficulty: 'Expert', category: 'Incident Response', title: 'Critical IR Containment', objectives: ['Prioritize network isolation while preserving volatile memory'], prompt: 'Verify the right first containment principle [B] and submit the flag:', hints: ['Powering off wipes RAM.', 'Choose network isolation via EDR.', 'Submit CYBER{ISOLATE_FIRST}.'], writeup: 'Isolating via EDR halts lateral movement without wiping volatile forensic evidence.' }
  }
];

function getAllCtfs() {
  let custom = [];
  try {
    const raw = window.localStorage.getItem('cyber_lab_custom_content_v1');
    if (raw) custom = JSON.parse(raw);
  } catch {}
  const customCtfs = (Array.isArray(custom) ? custom : [])
    .filter((it) => it && it.kind === 'ctf' && it.published !== false)
    .map((it) => {
      const diffTone = it.difficulty === 'easy' ? 'success' : it.difficulty === 'medium' ? 'amber' : 'danger';
      return {
        id: it.id,
        cat: 'custom',
        diffKey: it.difficulty || 'medium',
        xp: Number(it.xp) || 60,
        diffTone,
        flag: String(it.answerAr || 'CYBER{CUSTOM_FLAG}').trim(),
        code: it.artifact || '',
        ar: {
          difficulty: it.difficulty || 'متوسط',
          category: 'تحدي مخصص',
          title: it.titleAr || 'تحدي مخصص',
          objectives: ['تحدي مضاف من لوحة الإدارة'],
          prompt: it.descAr || 'افحص الدليل التالي واستخرج العلم:',
          hints: ['راجع الدليل المعروض بعناية.', 'تأكد من صيغة العلم CYBER{...}.'],
          writeup: `الإجابة الصحيحة المعتمدة هي: ${it.answerAr || 'CYBER{CUSTOM_FLAG}'}`
        },
        en: {
          difficulty: it.difficulty || 'Medium',
          category: 'Custom',
          title: it.titleEn || it.titleAr || 'Custom Challenge',
          objectives: ['Custom challenge published from Admin CMS'],
          prompt: it.descEn || it.descAr || 'Inspect the artifact and submit the flag:',
          hints: ['Inspect the provided artifact carefully.', 'Match the CYBER{...} format.'],
          writeup: `Verified flag: ${it.answerAr || 'CYBER{CUSTOM_FLAG}'}`
        }
      };
    });
  return [...MINI_CTFS, ...customCtfs];
}

function getSessionScopedList() {
  return { key: 'attacksTested', list: getLabsState().attacksTested || [] };
}

function saveSessionScopedItem(_prefix, itemId) {
  let added = false;
  updateLabsState((labs) => {
    if (!labs.attacksTested.includes(itemId)) {
      labs.attacksTested.push(itemId);
      added = true;
    }
  });
  return added;
}

export function createArsenalView({ lang = 'ar', onNavigate } = {}) {
  const isAr = lang === 'ar';
  const nextArrow = isAr ? 'arrow-left' : 'arrow-right';
  const backArrow = isAr ? 'arrow-right' : 'arrow-left';

  let activeModule = pendingInitialTab || null;
  pendingInitialTab = null;

  let activeAttackId = ATTACK_GUIDES[0].id;
  const attackSimState = new Map();
  let activeCtfId = MINI_CTFS[0].id;
  let ctfCatFilter = 'all';
  let ctfDiffFilter = 'all';
  let socSubMode = 'cases';
  let mobileNavOpen = false;

  let cheatFilter = 'linux';
  let cheatSearch = '';
  let copiedCmd = null;
  let previewCmd = null;
  let copiedCtfCodeId = null;
  let b64UserText = '';
  let b64Decoded = '';
  let cooldownTicker = null;
  const revealedPhish = new Set();
  const feedbackMap = new Map();
  const ctfDraftMap = new Map();

  const root = el('div', { className: 'app-workspace p2-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });

  const clearCooldown = () => {
    if (cooldownTicker) {
      window.clearInterval(cooldownTicker);
      cooldownTicker = null;
    }
  };

  const getModuleStats = (progress) => {
    const labs = progress.labs || {};
    const atkDone = (labs.attacksTested || []).length;
    const ex = labs.exploitSandbox || {};
    const sandboxDone =
      [ex.sqliRewarded, ex.xssRewarded, ex.idorRewarded].filter(Boolean).length +
      ((ex.codeSolved || []).length >= 4 ? 1 : 0);
    const socDone = (labs.socCases?.solvedIds || []).length + (labs.ransomwareSolved ? 1 : 0);
    const frDone = (progress.forensicsSolved || []).length;
    const malDone = (progress.malwareSolved || []).length;
    const ctfDone = (progress.solvedCtfs || []).length;
    const totalCtfsCount = getAllCtfs().length;
    const misDone = (progress.completedMissions || []).length;

    return {
      attacks: { done: atkDone, total: ATTACK_GUIDES.length, badge: `${atkDone}/${ATTACK_GUIDES.length}` },
      sandbox: { done: sandboxDone, total: 4, badge: `${sandboxDone}/4` },
      soc: { done: socDone, total: 3, badge: `${socDone}/3` },
      forensics: { done: frDone, total: 2, badge: `${frDone}/2` },
      malware: { done: malDone, total: 2, badge: `${malDone}/2` },
      ctf: { done: ctfDone, total: totalCtfsCount, badge: `${ctfDone}/${totalCtfsCount}` },
      missions: { done: misDone, total: 2, badge: `${misDone}/2` },
      cheatsheets: { done: 0, total: 0, badge: isAr ? '4 مراجع' : '4 Guides' }
    };
  };

  const openModule = (mod) => {
    clearCooldown();
    if (mod?.isRouteJump && onNavigate) {
      onNavigate(mod.id);
      return;
    }
    const modId = typeof mod === 'string' ? mod : mod?.id;
    activeModule = modId || null;
    mobileNavOpen = false;
    draw();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderMobilePicker = ({ label, value, badgeText }) =>
    el(
      'button',
      {
        type: 'button',
        className: mobileNavOpen ? 'calm-mobile-picker calm-mobile-picker--open' : 'calm-mobile-picker',
        'aria-expanded': mobileNavOpen ? 'true' : 'false',
        onClick: () => { mobileNavOpen = !mobileNavOpen; draw(); }
      },
      el('div', { className: 'calm-mobile-picker__info' }, el('span', { className: 'ret-note-text' }, label), el('strong', { className: 'calm-mobile-picker__val' }, value)),
      el('div', { className: 'calm-mobile-picker__end' }, el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--neutral text-mono' }, badgeText), el('span', { className: 'calm-mobile-picker__chev' }, createIcon('chevron-left')))
    );

  const ensureCooldownRefresh = (anyLocked, ctfId, textNode) => {
    clearCooldown();
    if (!anyLocked) return;
    cooldownTicker = window.setInterval(() => {
      if (!root.isConnected || activeModule !== 'ctf') { clearCooldown(); return; }
      const rl = getCtfRateLimitState(ctfId);
      if (!rl.locked) { clearCooldown(); draw(); return; }
      if (textNode) textNode.textContent = isAr ? `انتظر ${rl.secondsLeft}ث` : `Wait ${rl.secondsLeft}s`;
    }, 1000);
  };

  const renderArsenalHub = (progress) => {
    const stats = getModuleStats(progress);
    const totalDone = stats.attacks.done + stats.sandbox.done + stats.soc.done + stats.forensics.done + stats.malware.done + stats.ctf.done + stats.missions.done;
    const totalGoal = stats.attacks.total + stats.sandbox.total + stats.soc.total + stats.forensics.total + stats.malware.total + stats.ctf.total + stats.missions.total;
    const overallPct = Math.round((totalDone / Math.max(1, totalGoal)) * 100);

    const recommendedMod =
      ALL_MODULES_FLAT.find((m) => stats[m.id]?.total > 0 && stats[m.id].done < stats[m.id].total) ||
      ALL_MODULES_FLAT[0];
    const recInfo = recommendedMod[lang] || recommendedMod.ar;

    return el(
      'div',
      { className: 'arsenal-hub-wrap' },
      el(
        'header',
        { className: 'cyber-card arsenal-hub-hero' },
        el(
          'div',
          { className: 'arsenal-hub-hero__main' },
          el(
            'div',
            { className: 'calm-top-bar__title' },
            el(
              'div',
              { className: 'cluster' },
              el('span', { className: 'cyber-badge cyber-badge--cyan' }, isAr ? 'مركز التطبيق العملي' : 'Practice Ecosystem'),
              el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? `إنجازك: ${totalDone}/${totalGoal} (${overallPct}%)` : `Mastery: ${totalDone}/${totalGoal} (${overallPct}%)`)
            ),
            el(
              'div',
              { className: 'sec-title-with-help' },
              el('h2', { className: 'ret-page-title' }, isAr ? 'الميدان التطبيقي' : 'Practice Lab & CTF'),
              createSectionGuideBtn({ sectionId: 'arsenal', lang })
            ),
            el('p', { className: 'ret-body-text' }, isAr ? 'اختر المختبر المناسب من الأقسام الثلاثة المرتبة بالأسفل — كل مختبر يفتح لك في صفحة هادئة ومستقلة.' : 'Pick any lab from the 3 organized tracks below — each opens in its own clean, focused workspace.')
          ),
          el(
            'div',
            { className: 'arsenal-next-nudge', style: { '--nudge-c': recommendedMod.color } },
            el('span', { className: 'ret-note-text' }, isAr ? `الخطوة الموصى بها الآن (الخطوة ${recommendedMod.step}):` : `Recommended Next Step (Step ${recommendedMod.step}):`),
            el('strong', {}, recInfo.title),
            el(
              'button',
              {
                type: 'button',
                className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
                onClick: () => openModule(recommendedMod)
              },
              createIcon('zap'),
              el('span', {}, recInfo.cta),
              createIcon(nextArrow)
            )
          )
        ),
        el('div', { className: 'layer-progress-bar', 'aria-hidden': 'true' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${Math.max(4, overallPct)}%`, background: 'linear-gradient(90deg, #10e88a, #00f0ff)' } }))
      ),

      ARSENAL_GROUPS.map((group) => {
        const gInfo = group[lang] || group.ar;
        return el(
          'section',
          { className: 'arsenal-group-section' },
          el(
            'div',
            { className: 'arsenal-group-head', style: { '--grp-color': group.color } },
            el('span', { className: 'arsenal-group-num text-mono', dir: 'ltr' }, gInfo.num),
            el(
              'div',
              { className: 'arsenal-group-text' },
              el('h3', { className: 'ret-section-heading' }, gInfo.title),
              el('p', { className: 'ret-note-text' }, gInfo.sub)
            )
          ),
          el(
            'div',
            { className: 'arsenal-group-grid' },
            group.modules.map((mod) => {
              const mInfo = mod[lang] || mod.ar;
              const st = stats[mod.id];
              const isDoneAll = st.total > 0 && st.done >= st.total;
              const pct = st.total > 0 ? Math.round((st.done / st.total) * 100) : 0;

              return el(
                'button',
                {
                  type: 'button',
                  className: 'tool-hub-card arsenal-mod-card',
                  style: { '--tool-accent': mod.color },
                  onClick: () => openModule(mod)
                },
                el(
                  'div',
                  { className: 'tool-hub-card__top' },
                  el(
                    'div',
                    { className: 'cluster' },
                    el('div', { className: 'tool-hub-card__icon' }, createIcon(mod.icon)),
                    el('span', { className: 'arsenal-step-pill text-mono' }, isAr ? `خطوة ${mod.step}` : `Step ${mod.step}`)
                  ),
                  el('span', { className: isDoneAll ? 'cyber-badge cyber-badge--success' : 'tool-hub-card__badge text-mono' }, isDoneAll ? `${st.badge} ✓` : st.badge)
                ),
                el('h4', { className: 'tool-hub-card__title' }, mInfo.title),
                el('p', { className: 'tool-hub-card__desc' }, mInfo.desc),
                st.total > 0
                  ? el('div', { className: 'layer-progress-bar', 'aria-hidden': 'true' }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${pct}%`, background: mod.color } }))
                  : null,
                el(
                  'div',
                  { className: 'tool-hub-card__foot' },
                  el('span', {}, mInfo.cta),
                  createIcon(nextArrow)
                )
              );
            })
          )
        );
      })
    );
  };

  const renderAttacksTab = () => {
    const selected = ATTACK_GUIDES.find((a) => a.id === activeAttackId) || ATTACK_GUIDES[0];
    const info = selected[lang] || selected.ar;
    const simLang = selected.sim[lang] || selected.sim.ar;
    const simMode = attackSimState.get(selected.id) || 'idle';
    const testedList = getSessionScopedList('cyber_lab_atk').list;
    const isTested = testedList.includes(selected.id);

    const runDefenseSim = () => {
      attackSimState.set(selected.id, 'defense');
      if (saveSessionScopedItem('cyber_lab_atk', selected.id)) {
        recordLearningAction({ type: 'lesson', titleAr: `تجربة صد هجوم: ${selected.ar.title}`, titleEn: `Tested defense: ${selected.en.title}`, xpGain: 10 });
      }
      draw();
    };

    const practiceTarget =
      selected.id === 'phishing'
        ? { label: isAr ? 'جرّب فحص رسائل التصيد عمليًا' : 'Open Phishing Lab', onGo: () => onNavigate && onNavigate('tools', 'phishing') }
        : selected.id === 'sqli' || selected.id === 'xss'
          ? { label: isAr ? 'جرّب الثغرة حيّة في المختبر' : 'Try in Live Sandbox', onGo: () => openModule('sandbox') }
          : null;

    return el(
      'section',
      { className: 'calm-split' },
      el(
        'aside',
        { className: 'cyber-card calm-nav-card calm-nav-card--pills' },
        el(
          'div',
          { className: 'cyber-card__header' },
          el('strong', { className: 'ret-section-heading' }, isAr ? 'اختر الهجمة' : 'Select Attack'),
          el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--neutral text-mono' }, `${testedList.length}/${ATTACK_GUIDES.length}`)
        ),
        el(
          'div',
          { className: 'calm-nav-list calm-nav-list--pills', role: 'tablist', 'aria-label': isAr ? 'قائمة الهجمات' : 'Attacks list' },
          ATTACK_GUIDES.map((atk, idx) => {
            const aInfo = atk[lang] || atk.ar;
            const isSel = atk.id === selected.id;
            const done = testedList.includes(atk.id);
            return el(
              'button',
              {
                type: 'button',
                role: 'tab',
                'aria-selected': isSel ? 'true' : 'false',
                className: isSel ? 'calm-nav-item calm-nav-item--active' : 'calm-nav-item',
                onClick: () => { activeAttackId = atk.id; draw(); }
              },
              el('span', { className: 'calm-nav-item__icon' }, createIcon(atk.icon)),
              el(
                'div',
                { className: 'calm-nav-item__text' },
                el('strong', {}, `${idx + 1}. ${aInfo.title}${done ? ' ✓' : ''}`),
                el('span', { className: 'ret-note-text' }, aInfo.tag)
              )
            );
          })
        )
      ),
      el(
        'article',
        { className: 'cyber-card calm-detail-card' },
        el(
          'div',
          { className: 'cyber-card__header' },
          el(
            'div',
            { className: 'cyber-card__title-group' },
            el('div', { className: 'cyber-card__icon' }, createIcon(selected.icon)),
            el('div', {}, el('span', { className: 'ret-note-text' }, info.tag), el('h3', { className: 'ret-section-heading' }, info.title))
          ),
          isTested
            ? createStatusBadge({ label: isAr ? 'تم اختبار الدفاع ✓' : 'Defense Tested ✓', variant: 'success' })
            : createStatusBadge({ label: isAr ? '+10 XP للتجربة' : '+10 XP to Test', variant: 'cyan' })
        ),
        el('p', { className: 'ret-body-text' }, info.summary),
        el(
          'div',
          { className: 'calm-sim-box' },
          el('span', { className: 'ret-note-text' }, isAr ? 'جرّب الفرق بين الهجوم والحماية:' : 'Compare Attack vs Defense live:'),
          el(
            'div',
            { className: 'calm-sim-actions' },
            el(
              'button',
              {
                type: 'button',
                className: simMode === 'attack' ? 'cyber-btn cyber-btn--danger cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                onClick: () => { attackSimState.set(selected.id, 'attack'); draw(); }
              },
              createIcon('play'),
              el('span', {}, isAr ? 'تشغيل الهجوم' : 'Simulate Attack')
            ),
            el(
              'button',
              {
                type: 'button',
                className: simMode === 'defense' ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--secondary cyber-btn--sm',
                onClick: runDefenseSim
              },
              createIcon('shield-check'),
              el('span', {}, isAr ? 'تفعيل الحماية' : 'Enable Defense')
            )
          ),
          el(
            'div',
            {
              className: simMode === 'attack'
                ? 'calm-sim-screen calm-sim-screen--attack'
                : simMode === 'defense'
                  ? 'calm-sim-screen calm-sim-screen--defense'
                  : 'calm-sim-screen',
              role: 'status'
            },
            el('code', { dir: 'ltr', className: 'text-mono calm-sim-cmd' }, simMode === 'attack' ? selected.sim.attackLabel : simMode === 'defense' ? selected.sim.defenseLabel : selected.sim.example),
            el('p', { className: 'calm-sim-outcome' }, simMode === 'attack' ? simLang.attackResult : simMode === 'defense' ? simLang.defenseResult : (isAr ? 'اضغط "تشغيل الهجوم" لترى الأثر بدون حماية، ثم "تفعيل الحماية" لإيقافه.' : 'Click "Simulate Attack" to see impact, then "Enable Defense" to stop it.'))
          )
        ),
        el(
          'div',
          { className: 'p2-vs-grid' },
          el('div', { className: 'calm-vs-box calm-vs-box--attack' }, el('strong', { className: 'calm-vs-title' }, isAr ? 'كيف تتم الهجمة' : 'How the Attack Works'), el('ul', { className: 'attack-defense-list' }, info.attackSide.map((step) => el('li', {}, step)))),
          el('div', { className: 'calm-vs-box calm-vs-box--defense' }, el('strong', { className: 'calm-vs-title' }, isAr ? 'كيف تحمي نفسك' : 'How to Defend'), el('ul', { className: 'attack-defense-list' }, info.defenseSide.map((d) => el('li', {}, d))))
        ),
        practiceTarget
          ? el(
              'div',
              { className: 'cyber-card__footer', style: { justifyContent: 'flex-end' } },
              el(
                'button',
                { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', onClick: practiceTarget.onGo },
                createIcon('zap'),
                el('span', {}, practiceTarget.label),
                createIcon(nextArrow)
              )
            )
          : null
      )
    );
  };

  const renderSocTab = () =>
    el(
      'section',
      { className: 'lab-inspector-wrap' },
      el(
        'div',
        { className: 'calm-seg-bar', role: 'tablist' },
        el('button', { type: 'button', role: 'tab', 'aria-selected': socSubMode === 'cases' ? 'true' : 'false', className: socSubMode === 'cases' ? 'calm-seg-btn calm-seg-btn--active' : 'calm-seg-btn', onClick: () => { socSubMode = 'cases'; draw(); } }, createIcon('activity'), el('span', {}, isAr ? 'قضايا التحقيق (SIEM & Wireshark)' : 'SOC Incident Cases')),
        el('button', { type: 'button', role: 'tab', 'aria-selected': socSubMode === 'ransomware' ? 'true' : 'false', className: socSubMode === 'ransomware' ? 'calm-seg-btn calm-seg-btn--active' : 'calm-seg-btn', onClick: () => { socSubMode = 'ransomware'; draw(); } }, createIcon('shield-alert'), el('span', {}, isAr ? 'تدريب الفدية الحي (60s)' : 'Ransomware 60s Drill'))
      ),
      socSubMode === 'cases'
        ? createSocIncidentLab({ lang, onStateChange: () => draw() })
        : createRansomwareDrill({ lang, onStateChange: () => draw() })
    );

  const renderCheatSheetsTab = () => {
    const categories = [
      { id: 'linux', label: 'Linux' },
      { id: 'network', label: isAr ? 'الشبكات و Nmap' : 'Networking' },
      { id: 'ports', label: isAr ? 'المنافذ (Ports)' : 'Ports' },
      { id: 'crypto', label: isAr ? 'التشفير والملفات' : 'Crypto' },
      { id: 'all', label: isAr ? 'كل التصنيفات' : 'All Categories' }
    ];
    const gridHost = el('div', {});

    const renderGrid = () => {
      clearElement(gridHost);
      const q = cheatSearch.trim().toLowerCase();
      const filteredSheets = CHEAT_SHEETS.filter((s) => q || cheatFilter === 'all' || s.cat === cheatFilter)
        .map((s) => ({ ...s, items: s.items.filter((it) => !q || it.cmd.toLowerCase().includes(q) || it.ar.toLowerCase().includes(q) || it.en.toLowerCase().includes(q) || s.ar.title.toLowerCase().includes(q) || s.en.title.toLowerCase().includes(q)) }))
        .filter((s) => s.items.length > 0);

      if (filteredSheets.length === 0) {
        gridHost.append(el('div', { className: 'cyber-card' }, el('p', { className: 'ret-body-text' }, isAr ? 'لا توجد أوامر مطابقة للبحث.' : 'No matching commands found.')));
      } else {
        gridHost.append(
          el('div', { className: filteredSheets.length === 1 ? 'cheat-grid cheat-grid--single' : 'cheat-grid' }, filteredSheets.map((sheet) => {
            const sInfo = sheet[lang] || sheet.ar;
            return el(
              'article',
              { className: 'cyber-card calm-sheet-card', style: { '--sheet-accent': sheet.accent || '#00f0ff' } },
              el('div', { className: 'cheat-card__head' }, el('div', { className: 'cyber-card__icon' }, createIcon(sheet.icon)), el('div', {}, el('h3', { className: 'ret-section-heading' }, sInfo.title), el('p', { className: 'ret-note-text' }, sInfo.sub))),
              el('div', { className: 'cheat-cmd-list' }, sheet.items.map((item) => {
                const isCopied = copiedCmd === item.cmd;
                const isPreviewing = previewCmd === item.cmd;
                return el(
                  'div',
                  { className: 'cheat-cmd-row' },
                  el(
                    'div',
                    { className: 'cheat-cmd-row__top' },
                    el('code', { className: 'cheat-cmd-code text-mono', dir: 'ltr' }, item.cmd),
                    el(
                      'div',
                      { className: 'cluster' },
                      sheet.runnable && onNavigate
                        ? el(
                            'button',
                            {
                              type: 'button',
                              className: 'cheat-copy-btn cheat-try-btn',
                              onClick: () => {
                                setPendingTerminalCmd(item.cmd);
                                onNavigate('terminal');
                              }
                            },
                            createIcon('terminal'),
                            el('span', {}, isAr ? 'جرّب' : 'Run')
                          )
                        : null,
                      el('button', { type: 'button', className: isPreviewing ? 'cheat-copy-btn cheat-copy-btn--done' : 'cheat-copy-btn', onClick: () => { previewCmd = isPreviewing ? null : item.cmd; renderGrid(); } }, createIcon('play'), el('span', {}, isPreviewing ? (isAr ? 'إخفاء' : 'Hide') : (isAr ? 'معاينة' : 'Preview'))),
                      el('button', { type: 'button', className: isCopied ? 'cheat-copy-btn cheat-copy-btn--done' : 'cheat-copy-btn', onClick: async () => { try { await navigator.clipboard?.writeText(item.cmd); } catch {} copiedCmd = item.cmd; renderGrid(); window.setTimeout(() => { if (copiedCmd === item.cmd) { copiedCmd = null; renderGrid(); } }, 1200); } }, createIcon(isCopied ? 'check' : 'copy'), el('span', {}, isCopied ? (isAr ? 'تم' : 'Copied') : (isAr ? 'نسخ' : 'Copy')))
                    )
                  ),
                  el('span', { className: 'ret-note-text' }, isAr ? item.ar : item.en),
                  isPreviewing ? el('pre', { className: 'calm-cmd-preview text-mono', dir: 'ltr' }, item.preview) : null
                );
              }))
            );
          }))
        );
      }
      refreshIcons();
    };

    const searchInput = el('input', {
      type: 'search',
      className: 'cheat-search-input',
      value: cheatSearch,
      'aria-label': isAr ? 'ابحث في ملخصات الأوامر' : 'Search cheat sheets',
      placeholder: isAr ? 'ابحث عن أمر أو منفذ (nmap, 443)...' : 'Search command or port (nmap, 443)...',
      onInput: (e) => { cheatSearch = e.target.value; renderGrid(); }
    });

    const catSelect = el(
      'select',
      {
        className: 'ctf-compact-select',
        'aria-label': isAr ? 'تصنيف الأوامر' : 'Command Category',
        onChange: (e) => {
          cheatFilter = e.target.value;
          cheatSearch = '';
          searchInput.value = '';
          renderGrid();
        }
      },
      categories.map((cat) =>
        el('option', { value: cat.id, selected: cheatFilter === cat.id }, cat.label)
      )
    );

    renderGrid();

    return el(
      'section',
      { className: 'cheat-section' },
      el('div', { className: 'cheat-toolbar' }, el('div', { className: 'cheat-search-wrap' }, createIcon('search'), searchInput), catSelect),
      gridHost
    );
  };

  const renderCtfTab = (progress) => {
    const allCtfs = getAllCtfs();
    const solvedSet = new Set(progress.solvedCtfs || []);
    const filteredCtfs = allCtfs.filter((c) =>
      (ctfCatFilter === 'all' || c.cat === ctfCatFilter) &&
      (ctfDiffFilter === 'all' || c.diffKey === ctfDiffFilter)
    );

    const catSelect = el(
      'select',
      {
        className: 'ctf-compact-select',
        'aria-label': isAr ? 'تصنيف التحدي' : 'Challenge Category',
        onChange: (e) => { ctfCatFilter = e.target.value; draw(); }
      },
      CTF_CATEGORIES.map((cat) =>
        el('option', { value: cat.id, selected: ctfCatFilter === cat.id }, isAr ? cat.ar : cat.en)
      )
    );

    const diffSelect = el(
      'select',
      {
        className: 'ctf-compact-select',
        'aria-label': isAr ? 'مستوى الصعوبة' : 'Difficulty Level',
        onChange: (e) => { ctfDiffFilter = e.target.value; draw(); }
      },
      CTF_DIFFICULTIES.map((df) =>
        el('option', { value: df.id, selected: ctfDiffFilter === df.id }, isAr ? df.ar : df.en)
      )
    );

    const compactFilterBar = el(
      'div',
      { className: 'ctf-compact-bar' },
      el(
        'div',
        { className: 'ctf-select-group' },
        el('label', { className: 'ctf-select-wrap' }, el('span', { className: 'ret-note-text' }, isAr ? 'التصنيف:' : 'Category:'), catSelect),
        el('label', { className: 'ctf-select-wrap' }, el('span', { className: 'ret-note-text' }, isAr ? 'المستوى:' : 'Level:'), diffSelect),
        (ctfCatFilter !== 'all' || ctfDiffFilter !== 'all')
          ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { ctfCatFilter = 'all'; ctfDiffFilter = 'all'; draw(); } }, createIcon('x'), el('span', {}, isAr ? 'الكل' : 'Reset'))
          : null
      ),
      el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? `تم الحل: ${solvedSet.size}/${allCtfs.length}` : `Solved: ${solvedSet.size}/${allCtfs.length}`)
    );

    if (filteredCtfs.length === 0) {
      return el(
        'div',
        { className: 'lab-inspector-wrap' },
        compactFilterBar,
        el(
          'div',
          { className: 'cyber-card', style: { alignItems: 'center', textAlign: 'center', paddingBlock: '1.8rem' } },
          el('p', { className: 'ret-body-text' }, isAr ? 'لا توجد تحديات مطابقة للتصنيف والمستوى المختارين.' : 'No challenges match this filter combination.'),
          el('button', { type: 'button', className: 'cyber-btn cyber-btn--primary cyber-btn--sm', onClick: () => { ctfCatFilter = 'all'; ctfDiffFilter = 'all'; draw(); } }, isAr ? 'إظهار جميع التحديات' : 'Show All Challenges')
        )
      );
    }

    let ctfIdx = filteredCtfs.findIndex((c) => c.id === activeCtfId);
    if (ctfIdx < 0) { ctfIdx = 0; activeCtfId = filteredCtfs[0].id; }
    const ctf = filteredCtfs[ctfIdx] || filteredCtfs[0];
    const ctfInfo = ctf[lang] || ctf.ar;
    const nextCtf = filteredCtfs[(ctfIdx + 1) % filteredCtfs.length];
    const isSolved = solvedSet.has(ctf.id);
    const hintLevel = getCtfHintLevel(ctf.id);
    const rateLimit = getCtfRateLimitState(ctf.id);
    const nextCost = CTF_HINT_COSTS[hintLevel] || 15;
    const fb = feedbackMap.get(ctf.id);
    const phishRevealed = revealedPhish.has(ctf.id);

    const inputNode = el('input', {
      type: 'text', className: 'ret-daily-input', dir: 'ltr',
      'aria-label': isAr ? `إدخال علم التحدي ${ctfInfo.title}` : `Enter flag for ${ctfInfo.title}`,
      placeholder: 'CYBER{...}', disabled: isSolved || rateLimit.locked,
      value: isSolved ? ctf.flag : (ctfDraftMap.get(ctf.id) || ''),
      onInput: (e) => { ctfDraftMap.set(ctf.id, e.target.value); }
    });

    const submitFlag = (e) => {
      e.preventDefault();
      if (isSolved || rateLimit.locked) return;
      if (inputNode.value.trim().toUpperCase() === ctf.flag.toUpperCase()) {
        clearCtfAttempts(ctf.id);
        ctfDraftMap.delete(ctf.id);
        solveMiniCtf(ctf.id, ctf.xp);
        feedbackMap.set(ctf.id, { ok: true, msg: isAr ? `إجابة صحيحة! أُضيف ${ctf.xp} XP لحسابك.` : `Correct flag! +${ctf.xp} XP added to your profile.` });
      } else {
        const afterFail = recordCtfFailedAttempt(ctf.id);
        feedbackMap.set(ctf.id, { ok: false, msg: afterFail.locked ? (isAr ? `انتظر ${afterFail.secondsLeft} ثانية قبل المحاولة مجددًا.` : `Too many wrong tries. Wait ${afterFail.secondsLeft}s.`) : (isAr ? `العلم غير صحيح (المتبقي: ${afterFail.attemptsLeft} محاولات).` : `Incorrect flag (${afterFail.attemptsLeft} attempts left).`) });
      }
      draw();
    };

    const submitTextNode = el('span', {}, isSolved ? (isAr ? 'تم الحل' : 'Solved') : rateLimit.locked ? (isAr ? `انتظر ${rateLimit.secondsLeft}ث` : `Wait ${rateLimit.secondsLeft}s`) : (isAr ? 'تحقق' : 'Submit'));
    ensureCooldownRefresh(rateLimit.locked && !isSolved, ctf.id, submitTextNode);

    return el(
      'div',
      { className: 'lab-inspector-wrap' },
      compactFilterBar,
      el(
        'section',
        { className: 'calm-split' },
        el(
          'aside',
          { className: 'cyber-card calm-nav-card calm-nav-card--pills' },
          el(
            'div',
            { className: 'cyber-card__header' },
            el('strong', { className: 'ret-section-heading' }, isAr ? 'قائمة التحديات' : 'Challenges'),
            el('bdi', { dir: 'ltr', className: 'cyber-badge cyber-badge--neutral text-mono' }, `${filteredCtfs.length}`)
          ),
          el(
            'div',
            { className: 'calm-nav-list calm-nav-list--pills', role: 'tablist', 'aria-label': isAr ? 'قائمة تحديات CTF' : 'CTF list' },
            filteredCtfs.map((item, idx) => {
              const itemInfo = item[lang] || item.ar;
              const done = solvedSet.has(item.id);
              const active = item.id === ctf.id;
              return el(
                'button',
                {
                  type: 'button',
                  role: 'tab',
                  'aria-selected': active ? 'true' : 'false',
                  className: active ? 'calm-nav-item calm-nav-item--active' : 'calm-nav-item',
                  onClick: () => { activeCtfId = item.id; draw(); }
                },
                el('span', { className: 'calm-nav-num text-mono', dir: 'ltr' }, done ? '✓' : `0${idx + 1}`),
                el(
                  'div',
                  { className: 'calm-nav-item__text' },
                  el('strong', {}, itemInfo.title),
                  el('span', { className: 'ret-note-text' }, `${itemInfo.category} · ${itemInfo.difficulty}`)
                )
              );
            })
          )
        ),
        el(
          'article',
          { className: 'cyber-card calm-detail-card' },
          el('div', { className: 'cyber-card__header' }, el('div', {}, el('span', { className: 'cyber-badge cyber-badge--purple' }, ctfInfo.category), el('h3', { className: 'ret-section-heading', style: { marginTop: '0.35rem' } }, ctfInfo.title)), el('div', { className: 'cluster' }, createStatusBadge({ label: ctfInfo.difficulty, variant: ctf.diffTone || 'neutral' }), isSolved ? createStatusBadge({ label: isAr ? 'تم الحل ✓' : 'Solved ✓', variant: 'success' }) : createStatusBadge({ label: `+${ctf.xp} XP`, variant: 'cyan' }))),
          el('p', { className: 'ret-body-text' }, ctfInfo.prompt),
          ctfInfo.objectives?.length
            ? el('ul', { className: 'attack-defense-list' }, ctfInfo.objectives.map((ob) => el('li', {}, ob)))
            : null,
          ctf.code ? el('div', { className: 'calm-code-wrap' }, el('pre', { className: 'arsenal-code text-mono', dir: 'ltr' }, ctf.code), el('button', { type: 'button', className: copiedCtfCodeId === ctf.id ? 'cheat-copy-btn cheat-copy-btn--done calm-code-copy' : 'cheat-copy-btn calm-code-copy', onClick: async () => { try { await navigator.clipboard?.writeText(ctf.code); } catch {} copiedCtfCodeId = ctf.id; draw(); window.setTimeout(() => { if (copiedCtfCodeId === ctf.id) { copiedCtfCodeId = null; draw(); } }, 1200); } }, createIcon(copiedCtfCodeId === ctf.id ? 'check' : 'copy'), el('span', {}, copiedCtfCodeId === ctf.id ? (isAr ? 'تم' : 'Copied') : (isAr ? 'نسخ' : 'Copy')))) : null,
          ctf.hasBase64Tool ? el('div', { className: 'ret-b64-tool' }, el('span', { className: 'ret-note-text' }, isAr ? 'أداة فك ' : 'Decoder ', el('bdi', { dir: 'ltr', className: 'ret-mono' }, 'Base64'), ':'), el('div', { className: 'ret-b64-row' }, el('input', { type: 'text', className: 'ret-daily-input ret-mono', dir: 'ltr', 'aria-label': isAr ? 'إدخال نص Base64' : 'Base64 input', placeholder: isAr ? 'الصق النص هنا...' : 'Paste Base64...', value: b64UserText, onInput: (e) => { b64UserText = e.target.value; } }), el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost ret-btn', onClick: () => { try { const clean = b64UserText.trim(); if (!clean) { b64Decoded = ''; } else { const bin = window.atob(clean); b64Decoded = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))); } } catch { b64Decoded = isAr ? 'نص غير صالح' : 'Invalid Base64'; } draw(); } }, isAr ? 'فك النص' : 'Decode')), b64Decoded ? el('code', { className: 'ctf-decoded-pill text-mono', dir: 'ltr' }, b64Decoded) : null) : null,
          ctf.phishOptions ? el('div', { className: 'ctf-url-list' }, ctf.phishOptions.map((opt) => el('button', { type: 'button', className: phishRevealed && opt.malicious ? 'ctf-url-btn ctf-url-btn--caught text-mono' : 'ctf-url-btn text-mono', dir: 'ltr', onClick: () => { if (opt.malicious) { revealedPhish.add(ctf.id); ctfDraftMap.set(ctf.id, ctf.flag); feedbackMap.set(ctf.id, { ok: true, msg: isAr ? `إجابة صحيحة! تم تجهيز العلم (${ctf.flag}) — اضغط "تحقق" للاعتماد.` : `Good catch! Flag (${ctf.flag}) filled below — click Submit.` }); } else { feedbackMap.set(ctf.id, { ok: false, msg: isAr ? 'هذا النطاق سليم، ابحث عن الانتحال.' : 'That domain is legitimate.' }); } draw(); } }, opt.url))) : null,
          el('form', { className: 'ret-daily-form', onSubmit: submitFlag }, inputNode, el('div', { className: 'ret-daily-btns' }, el('button', { type: 'submit', className: isSolved ? 'cyber-btn cyber-btn--ghost ret-btn' : 'cyber-btn cyber-btn--primary ret-btn', disabled: isSolved || rateLimit.locked }, createIcon(isSolved ? 'check' : 'flag'), submitTextNode), el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost ret-btn', disabled: hintLevel >= ctfInfo.hints.length || isSolved, onClick: () => { unlockNextCtfHint(ctf.id, ctfInfo.hints.length); draw(); } }, createIcon('lightbulb'), el('span', {}, hintLevel >= ctfInfo.hints.length ? (isAr ? 'كل التلميحات مفتوحة' : 'All Hints Unlocked') : progress.xp >= nextCost ? (isAr ? `تلميح (-${nextCost} XP)` : `Hint (-${nextCost} XP)`) : (isAr ? `تلميح (${hintLevel + 1}/${ctfInfo.hints.length})` : `Hint (${hintLevel + 1}/${ctfInfo.hints.length})`))))),
          hintLevel > 0 ? el('div', { className: 'p2-hints-stack' }, ctfInfo.hints.slice(0, hintLevel).map((hText, hIdx) => el('p', { className: 'ctf-hint-box' }, el('strong', {}, isAr ? `تلميح ${hIdx + 1}: ` : `Hint ${hIdx + 1}: `), hText))) : null,
          fb ? el('p', { className: fb.ok ? 'ctf-feedback ctf-feedback--ok' : 'ctf-feedback ctf-feedback--err', role: 'status' }, fb.msg) : null,
          isSolved ? el('div', { className: 'p2-writeup-box' }, el('strong', { className: 'p2-writeup-title' }, isAr ? 'تفسير الحل:' : 'Solution Write-up:'), el('p', { className: 'ret-note-text' }, ctfInfo.writeup), filteredCtfs.length > 1 ? el('button', { type: 'button', className: 'cyber-btn cyber-btn--secondary cyber-btn--sm', style: { alignSelf: 'flex-end', marginTop: '0.25rem' }, onClick: () => { activeCtfId = nextCtf.id; mobileNavOpen = false; draw(); } }, el('span', {}, isAr ? 'التحدي التالي' : 'Next Challenge'), createIcon(nextArrow)) : null) : null
        )
      )
    );
  };

  const renderFocusedModule = (modId, progress) => {
    const mod = ALL_MODULES_FLAT.find((m) => m.id === modId) || ALL_MODULES_FLAT[0];
    const mInfo = mod[lang] || mod.ar;
    const st = getModuleStats(progress)[mod.id];

    const bodyNode =
      mod.id === 'attacks'
        ? renderAttacksTab()
        : mod.id === 'sandbox'
          ? createInteractiveExploitLab({ lang, onStateChange: () => draw() })
          : mod.id === 'soc'
            ? renderSocTab()
            : mod.id === 'forensics'
              ? createForensicsRoom({ lang, onStateChange: () => draw() })
              : mod.id === 'malware'
                ? createMalwarePlayground({ lang, onStateChange: () => draw() })
                : mod.id === 'cheatsheets'
                  ? renderCheatSheetsTab()
                  : renderCtfTab(progress);

    return el(
      'div',
      { className: 'tool-standalone-wrap' },
      el(
        'header',
        { className: 'cyber-card tool-solo-header', style: { '--tool-accent': mod.color } },
        el(
          'div',
          { className: 'tool-solo-header__top' },
          el(
            'button',
            {
              type: 'button',
              className: 'cyber-btn cyber-btn--ghost cyber-btn--sm',
              onClick: () => openModule(null)
            },
            createIcon(backArrow),
            el('span', {}, isAr ? 'العودة لكل مختبرات التطبيق' : 'All Practice Labs')
          ),
          el(
            'div',
            { className: 'cluster' },
            el('span', { className: 'tool-hub-card__badge text-mono' }, st.badge),
            el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? 'بيئة آمنة 100%' : '100% Safe Sandbox')
          )
        ),
        el(
          'div',
          { className: 'tool-solo-header__main' },
          el('div', { className: 'tool-solo-header__icon' }, createIcon(mod.icon)),
          el(
            'div',
            { className: 'tool-solo-header__text' },
            el(
              'div',
              { className: 'sec-title-with-help' },
              el('h2', { className: 'ret-page-title' }, mInfo.title),
              createSectionGuideBtn({ sectionId: 'arsenal', lang })
            ),
            el('p', { className: 'ret-body-text' }, mInfo.desc)
          )
        )
      ),
      bodyNode
    );
  };

  const draw = () => {
    clearElement(root);
    const progress = getProgress();
    root.append(activeModule ? renderFocusedModule(activeModule, progress) : renderArsenalHub(progress));
    refreshIcons();
  };

  draw();
  return root;
}