const CUSTOM_MISSIONS_KEY = 'cyber_lab_custom_missions_v1';

export const BUILTIN_MISSIONS = [
  {
    id: 'mission-001',
    code: 'MISSION 001',
    difficulty: 'medium',
    xp: 100,
    published: true,
    ar: {
      title: 'MISSION 001 – تسجيل الدخول المشبوه',
      subtitle: 'تحقيق حادث حقيقي في شركة NoorTech',
      story: 'في الساعة 03:12 فجرًا رصد نظام المراقبة في شركة NoorTech محاولات دخول غير اعتيادية من خارج البلاد متبوعة بنجاح دخول. مهمتك: فحص السجلات، تحديد الحساب والنشاط الشاذ، تقييم الخطورة، وتقديم التقرير النهائي.',
      certTitle: 'شهادة إتمام المهمة 001: احتواء اختراق الدخول'
    },
    en: {
      title: 'MISSION 001 – THE SUSPICIOUS LOGIN',
      subtitle: 'Incident scenario at fictional company NoorTech',
      story: 'At 03:12 AM, NoorTech monitoring detected unusual foreign login attempts followed by a successful sign-in. Examine the auth logs, identify the compromised account, assess severity, and submit your incident report.',
      certTitle: 'Mission 001 Completion: Suspicious Login Containment'
    },
    evidence: [
      { sev: 'INFO', line: '03:05:11 | user=sara_hr    | ip=192.0.2.14    | geo=Cairo   | status=OK (MFA)' },
      { sev: 'WARN', line: '03:09:44 | user=omar_fin   | ip=198.51.100.90 | geo=Unknown | status=FAIL (x85 attempts)' },
      { sev: 'CRIT', line: '03:12:02 | user=omar_fin   | ip=198.51.100.90 | geo=Unknown | status=OK (NO_MFA -> exported payroll.csv)' },
      { sev: 'INFO', line: '03:14:00 | user=ali_devops | ip=10.0.1.8      | geo=Office  | status=OK (SSH Key)' }
    ],
    steps: [
      {
        titleAr: '1. تحديد الحساب المستهدف',
        titleEn: '1. Identify the Suspicious Account',
        promptAr: 'من سجلات المصادقة بالأعلى، ما الحساب الذي تعرّض لـ 85 محاولة فاشلة ثم نجاح دخول غريب؟',
        promptEn: 'From the auth logs above, which account suffered 85 failed attempts before a foreign login?',
        optionsAr: ['sara_hr', 'omar_fin', 'ali_devops'],
        optionsEn: ['sara_hr', 'omar_fin', 'ali_devops'],
        correct: 1
      },
      {
        titleAr: '2. تحديد نوع النشاط الشاذ',
        titleEn: '2. Determine the Abnormal Activity',
        promptAr: 'ما الأسلوب الهجومي الظاهر في السطر الثاني والثالث؟',
        promptEn: 'Which attack behavior is shown in lines 2 and 3?',
        optionsAr: ['هجوم تخمين (Brute Force) + سحب بيانات بدون MFA', 'تحديث عادي لمتصفح الشركة', 'انقطاع كابل الشبكة'],
        optionsEn: ['Brute Force guessing + data export without MFA', 'Routine browser update', 'Disconnected network cable'],
        correct: 0
      },
      {
        titleAr: '3. تقييم خطورة الحادث',
        titleEn: '3. Assess Incident Severity',
        promptAr: 'نظرًا لأن المهاجم دخل بالفعل وسحب ملف `payroll.csv`، ما مستوى الخطورة؟',
        promptEn: 'Since the attacker authenticated and exported `payroll.csv`, what is the severity?',
        optionsAr: ['منخفض (Low)', 'حرج (Critical)', 'معلوماتي فقط (Info)'],
        optionsEn: ['Low', 'Critical', 'Informational'],
        correct: 1
      },
      {
        titleAr: '4. اختيار الاستجابة الدفاعية وتقديم التقرير',
        titleEn: '4. Choose Defensive Response',
        promptAr: 'ما خطة الاستجابة الفورية الصحيحة لإغلاق المهمة؟',
        promptEn: 'Which immediate defensive response closes this incident?',
        optionsAr: ['تعطيل جلسات omar_fin + حظر 198.51.100.90 + تفعيل MFA + تدوير كلمة السر', 'ترك الحساب مفتوحًا حتى الصباح', 'إعادة تشغيل الشاشة فقط'],
        optionsEn: ['Revoke omar_fin sessions + block 198.51.100.90 + enforce MFA + reset password', 'Wait until morning', 'Restart monitor only'],
        correct: 0
      }
    ]
  },
  {
    id: 'mission-002',
    code: 'MISSION 002',
    difficulty: 'hard',
    xp: 130,
    published: true,
    ar: {
      title: 'MISSION 002 – واجهة الإدارة المكشوفة',
      subtitle: 'بلاغ تسريب بيانات عبر API عام',
      story: 'اكتشف فريق التطوير في متجر BaytShop ارتفاعًا مفاجئًا في طلبات `/api/orders?id=`. افحص الأدلة وحدد الثغرة والاستجابة السليمة.',
      certTitle: 'شهادة إتمام المهمة 002: تأمين واجهات API'
    },
    en: {
      title: 'MISSION 002 – THE EXPOSED ORDER API',
      subtitle: 'Suspected API data leak at BaytShop',
      story: 'BaytShop developers spotted sequential scraping hits on `/api/orders?id=`. Inspect the logs and lead the containment response.',
      certTitle: 'Mission 002 Completion: Securing API Access Control'
    },
    evidence: [
      { sev: 'WARN', line: '11:02:10 | GET /api/orders?id=5001 -> 200 OK (Auth: user_18)' },
      { sev: 'CRIT', line: '11:02:11 | GET /api/orders?id=5002 -> 200 OK (Owner: user_19!!)' },
      { sev: 'CRIT', line: '11:02:12 | GET /api/orders?id=5003 -> 200 OK (Owner: user_20!!)' }
    ],
    steps: [
      {
        titleAr: '1. تشخيص الثغرة',
        titleEn: '1. Diagnose the Vulnerability',
        promptAr: 'استطاع المستخدم user_18 قراءة طلبات العملاء 5002 و 5003 بمجرد تغيير الرقم. ما اسم الثغرة؟',
        promptEn: 'User 18 read orders 5002 and 5003 simply by incrementing the ID. What is this flaw?',
        optionsAr: ['IDOR / Broken Access Control', 'DDoS Flood', 'DNS Spoofing'],
        optionsEn: ['IDOR / Broken Access Control', 'DDoS Flood', 'DNS Spoofing'],
        correct: 0
      },
      {
        titleAr: '2. الترقيع الجذري',
        titleEn: '2. Permanent Remediation',
        promptAr: 'ما التعديل البرمجي المطلوب في الخادم لإغلاق الثغرة؟',
        promptEn: 'What backend fix permanently resolves this vulnerability?',
        optionsAr: ['التحقق أن order.ownerId === req.user.id وإرجاع 403 لغير المالك', 'تغيير لون الأزرار', 'حذف كل الطلبات'],
        optionsEn: ['Verify order.ownerId === req.user.id and return 403 otherwise', 'Change CSS button colors', 'Delete all orders'],
        correct: 0
      }
    ]
  }
];

export function getMissionsCatalog(includeUnpublished = false) {
  let custom = [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_MISSIONS_KEY);
    if (raw) custom = JSON.parse(raw);
  } catch {}
  const merged = [...BUILTIN_MISSIONS, ...(Array.isArray(custom) ? custom : [])];
  return includeUnpublished ? merged : merged.filter((m) => m.published !== false);
}

export function saveCustomMission(missionObj) {
  let custom = [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_MISSIONS_KEY);
    if (raw) custom = JSON.parse(raw);
  } catch {}
  const list = Array.isArray(custom) ? custom : [];
  const idx = list.findIndex((m) => m.id === missionObj.id);
  if (idx >= 0) list[idx] = missionObj;
  else list.push(missionObj);
  try {
    window.localStorage.setItem(CUSTOM_MISSIONS_KEY, JSON.stringify(list));
  } catch {}
  return getMissionsCatalog(true);
}