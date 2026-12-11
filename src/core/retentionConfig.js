export const MAX_DAILY_ATTEMPTS = 3;
export const DAILY_HINT_COST = 10;

export const LEVEL_CURVE = [
  { level: 1, minXp: 0, minBadges: 0, titleAr: 'مبتدئ سيبراني', titleEn: 'Cyber Rookie', color: 'var(--color-cyan-400)' },
  { level: 2, minXp: 150, minBadges: 1, titleAr: 'متدرّب سيبراني', titleEn: 'Cyber Trainee', color: 'var(--color-green-500)' },
  { level: 3, minXp: 400, minBadges: 2, titleAr: 'محلل مبتدئ', titleEn: 'Junior Analyst', color: 'var(--color-green-500)' },
  { level: 4, minXp: 800, minBadges: 3, titleAr: 'أخصائي أمن', titleEn: 'Security Specialist', color: 'var(--color-cyan-400)' },
  { level: 5, minXp: 1350, minBadges: 4, titleAr: 'مدافع سيبراني', titleEn: 'Cyber Defender', color: 'var(--color-purple-400)' },
  { level: 6, minXp: 2100, minBadges: 6, titleAr: 'مشغّل نخبة', titleEn: 'Elite Operator', color: 'var(--color-purple-400)' },
  { level: 7, minXp: 3000, minBadges: 7, titleAr: 'خبير أمن سيبراني', titleEn: 'Cyber Expert', color: 'var(--color-amber-400)' }
];

export const BADGE_DEFINITIONS = [
  {
    id: 'first-lesson', icon: 'book-open', accent: 'var(--color-green-500)',
    titleAr: 'أول درس مكتمل', titleEn: 'First Lesson Completed',
    conditionAr: 'أنهِ أول درس في أي وحدة', conditionEn: 'Complete your first lesson',
    target: 1,
    getCurrent: (p) => (Object.values(p.completedLessons || {}).flat().some((id) => !String(id).endsWith('-exam')) ? 1 : 0),
    check: (p) => Object.values(p.completedLessons || {}).flat().some((id) => !String(id).endsWith('-exam'))
  },
  {
    id: 'first-challenge', icon: 'flag', accent: 'var(--color-cyan-400)',
    titleAr: 'أول تحدي محلول', titleEn: 'First Challenge Solved',
    conditionAr: 'حل أول تحدي أو لغز عملي', conditionEn: 'Solve your first challenge',
    target: 1,
    getCurrent: (p) => Math.min(1, (p.solvedCtfs?.length || 0) + (p.terminalLabsSolved?.length || 0) + (p.labs?.socCases?.solvedIds?.length || 0) + (p.labs?.ransomwareSolved ? 1 : 0)),
    check: (p) => (p.solvedCtfs?.length || 0) >= 1 || (p.terminalLabsSolved?.length || 0) >= 1 || (p.labs?.socCases?.solvedIds?.length || 0) >= 1 || Boolean(p.labs?.ransomwareSolved)
  },
  {
    id: 'unit-1', icon: 'shield', accent: 'var(--color-green-500)',
    titleAr: 'أساسيات الأمان', titleEn: 'Basics Starter',
    conditionAr: 'أنهِ الوحدة 1 بالكامل', conditionEn: 'Complete Unit 1',
    target: 1,
    getCurrent: (p) => (Array.isArray(p.completedUnits) && p.completedUnits.includes(1) ? 1 : 0),
    check: (p) => Array.isArray(p.completedUnits) && p.completedUnits.includes(1)
  },
  {
    id: 'perfect-score', icon: 'star', accent: 'var(--color-amber-400)',
    titleAr: 'الدرجة الكاملة 100%', titleEn: 'Perfect Assessment Score',
    conditionAr: 'احصل على 100% في أي اختبار وحدة', conditionEn: 'Score 100% on any unit exam',
    target: 1,
    getCurrent: (p) => (Object.values(p.moduleQuizScores || {}).some((r) => r && r.total > 0 && r.score === r.total) ? 1 : 0),
    check: (p) => Object.values(p.moduleQuizScores || {}).some((r) => r && r.total > 0 && r.score === r.total)
  },
  {
    id: 'daily-mission', icon: 'zap', accent: 'var(--color-cyan-400)',
    titleAr: 'منجز المهمة اليومية', titleEn: 'Daily Mission Finisher',
    conditionAr: 'أكمل تحدي اليوم بنجاح', conditionEn: 'Complete a daily mission',
    target: 1,
    getCurrent: (p) => Math.min(1, p.dailySolvedDates?.length || 0),
    check: (p) => (p.dailySolvedDates?.length || 0) >= 1
  },
  {
    id: 'networking-module', icon: 'network', accent: 'var(--color-cyan-400)',
    titleAr: 'بطل الشبكات', titleEn: 'Networking Finisher',
    conditionAr: 'أنهِ الوحدة 2 (الشبكات)', conditionEn: 'Complete Unit 2',
    target: 1,
    getCurrent: (p) => (Array.isArray(p.completedUnits) && p.completedUnits.includes(2) ? 1 : 0),
    check: (p) => Array.isArray(p.completedUnits) && p.completedUnits.includes(2)
  },
  {
    id: 'ctf-5', icon: 'flag', accent: 'var(--color-purple-400)',
    titleAr: 'صائد الأعلام', titleEn: 'Flag Hunter',
    conditionAr: 'حل 5 تحديات CTF', conditionEn: 'Solve 5 CTF challenges',
    target: 5,
    getCurrent: (p) => Math.min(5, p.solvedCtfs?.length || 0),
    check: (p) => (p.solvedCtfs?.length || 0) >= 5
  },
  {
    id: 'streak-7', icon: 'flame', accent: 'var(--color-amber-400)',
    titleAr: 'سلسلة 7 أيام', titleEn: '7-Day Streak',
    conditionAr: '7 أيام تعلّم متتالية', conditionEn: '7 consecutive days',
    target: 7,
    getCurrent: (p) => Math.min(7, Math.max(p.streak?.longestStreak || 0, p.streak?.currentStreak || 0)),
    check: (p) => (p.streak?.longestStreak || 0) >= 7 || (p.streak?.currentStreak || 0) >= 7
  },
  {
    id: 'all-modules', icon: 'award', accent: 'var(--color-amber-400)',
    titleAr: 'إتمام المسار الكامل', titleEn: 'All Units Completed',
    conditionAr: 'إنهاء الوحدات الـ 15', conditionEn: 'Complete all 15 units',
    target: 15,
    getCurrent: (p) => Math.min(15, (p.completedUnits || []).filter((n) => n >= 1).length),
    check: (p) => (p.completedUnits || []).filter((n) => n >= 1).length >= 15
  }
];

export const DAILY_CHALLENGE_POOL = [
  {
    id: 'daily-base64', xp: 40, category: 'Base64',
    titleAr: 'فك التشفير السريع', titleEn: 'Quick Base64 Decode',
    promptAr: 'تم التقاط النص التالي بصيغة Base64. فك ترميزه باستخدام الأداة أدناه لاستخراج العلم:',
    promptEn: 'Decode this Base64 string using the tool below to find the hidden flag:',
    snippet: 'Q1lCRVJ7REFTSEJPQVJEfQ==',
    hintAr: 'انسخ النص المشفر والصقه في أداة فك Base64 بالأسفل ثم اضغط فك.',
    hintEn: 'Paste the snippet into the Base64 decoder tool below.',
    flag: 'CYBER{DASHBOARD}', hasBase64Helper: true
  },
  {
    id: 'daily-port-ssh', xp: 35, category: 'Ports',
    titleAr: 'تحديد منفذ الاتصال الآمن', titleEn: 'Identify Secure Shell Port',
    promptAr: 'أي رقم منفذ (Port) يستخدمه بروتوكول SSH للاتصال المشفّر عن بُعد؟ اكتب الرقم فقط.',
    promptEn: 'Which default port number does SSH use for encrypted remote shell?',
    snippet: 'Protocol: SSH | State: LISTENING | Port: ???',
    hintAr: 'المنفذ يقع بين 20 و 25.', hintEn: 'It sits between port 20 and port 25.',
    flag: '22'
  },
  {
    id: 'daily-phish', xp: 45, category: 'Phishing',
    titleAr: 'كشف النطاق المنتحل', titleEn: 'Spot the Lookalike Domain',
    promptAr: 'أي من النطاقين التاليين منتحل؟ اكتب اسم النطاق المزيف فقط.',
    promptEn: 'Which domain below is spoofed? Type only the fake domain.',
    snippet: '1) support.noorpay.example\n2) n00rpay-alerts.example',
    hintAr: 'انظر للأصفار 00 بدل حرفي oo في كلمة noorpay.', hintEn: 'Check the zeros "00" replacing "oo" in noorpay.',
    flag: 'n00rpay-alerts.example'
  },
  {
    id: 'daily-chmod', xp: 45, category: 'Linux',
    titleAr: 'حساب صلاحية الملف', titleEn: 'Calculate File Permission',
    promptAr: 'ما الرقم الثلاثي المكافئ لصلاحية rwxr-xr-x في نظام Linux؟',
    promptEn: 'Convert rwxr-xr-x to its 3-digit chmod number:',
    snippet: '-rwxr-xr-x 1 student lab 2048 run.sh',
    hintAr: 'r=4 و w=2 و x=1. احسب كل 3 خانات معًا.', hintEn: 'r=4, w=2, x=1 per group of 3 characters.',
    flag: '755'
  },
  {
    id: 'daily-sqli', xp: 40, category: 'Web',
    titleAr: 'أسلوب الحماية من SQLi', titleEn: 'SQL Injection Defense',
    promptAr: 'ما اسم التقنية الموصى بها لمنع حقن SQL في الاستعلامات؟ اكتب: Prepared Statements',
    promptEn: 'Name the recommended defense against SQL injection: Prepared Statements',
    snippet: 'SELECT * FROM users WHERE id = ?;',
    hintAr: 'اكتب: Prepared Statements.', hintEn: 'Type: Prepared Statements.',
    flag: 'Prepared Statements'
  }
];

export const MOCK_LEADERBOARD_SEED = [
  { id: 'peer-1', displayName: 'سارة محمود', level: 6, allTimeXp: 1840, weeklyXp: 420, streak: 11 },
  { id: 'peer-2', displayName: 'عمر يوسف', level: 5, allTimeXp: 1290, weeklyXp: 310, streak: 7 },
  { id: 'peer-3', displayName: 'نور الدين', level: 4, allTimeXp: 840, weeklyXp: 260, streak: 5 },
  { id: 'peer-4', displayName: 'مريم طارق', level: 3, allTimeXp: 490, weeklyXp: 180, streak: 4 },
  { id: 'peer-5', displayName: 'كريم عادل', level: 2, allTimeXp: 240, weeklyXp: 120, streak: 2 }
];

export function getTodayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(date = new Date()) {
  return getTodayKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1));
}

export function getWeekKey(date = new Date()) {
  const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((temp - yearStart) / 86400000 + 1) / 7);
  return `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getRecent7DayKeys() {
  const out = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    out.push(getTodayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)));
  }
  return out;
}

export const RETENTION_COPY = {
  ar: {
    routes: {
      progress: 'تقدّمي',
      leaderboard: 'المتصدرون',
      certificate: 'الشهادة',
      verify: 'التحقق من الشهادة'
    },
    auth: {
      signInTitle: 'تسجيل الدخول',
      signUpTitle: 'إنشاء حساب جديد',
      subTitle: 'احفظ تقدّمك واسمك على الشهادة محليًا أو تابع كضيف',
      displayName: 'الاسم المعروض (يظهر في الشهادة ولوحة المتصدرين)',
      email: 'البريد الإلكتروني',
      password: 'كلمة المرور',
      passwordSafetyNote: 'ملاحظة: المنصة تعمل محليًا على متصفحك ولا تخزّن كلمة المرور الأصلية أبدًا (تُحفظ بصمة مشفّرة محليًا للتحقق فقط).',      signInBtn: 'دخول إلى حسابي',
      signUpBtn: 'إنشاء الحساب',
      guestBtn: 'المتابعة كضيف',
      switchSignIn: 'تسجيل دخول',
      switchSignUp: 'حساب جديد',
      invalidFields: 'يرجى إدخال البيانات المطلوبة بشكل صحيح.',
      accountNotFound: 'لا يوجد حساب مسجّل بهذا البريد على هذا الجهاز. أنشئ حسابًا جديدًا.',
      migrationTitle: 'لديك تقدّم محفوظ في وضع الضيف',
      migrationDesc: 'هل تريد نقل نقاطك والوحدات المكتملة إلى حسابك الحالي؟',
      migrateYes: 'نقل التقدّم لحسابي',
      migrateNo: 'تجاهل التقدّم القديم'
    },
    progress: {
      title: 'تقدّمي في المسار',
      continueBtn: 'متابعة من حيث توقفت',
      guestTag: 'تصفح كضيف',
      guestWarning: 'تقدّمك محفوظ على هذا الجهاز فقط؛ يمكنك حفظ حسابك لإظهار اسمك على الشهادة.',
      upgradeAccountBtn: 'حفظ باسمي',
      logOutBtn: 'تسجيل الخروج',
      suggestedTitle: 'الخطوة التالية',
      kpiUnits: 'الوحدات المكتملة',
      kpiXp: 'إجمالي النقاط',
      kpiLevel: 'المستوى الحالي',
      kpiStreak: 'سلسلة الأيام',
      dailyTitle: 'تحدي اليوم',
      dailySubmit: 'تحقق',
      dailySolved: 'تم الحل',
      dailyInputLabel: 'إجابة تحدي اليوم',
      dailyPlaceholder: 'اكتب الإجابة هنا...',
      badgesTitle: 'الأوسمة والشارات',
      activityTitle: 'النشاط الأخير',
      activityEmpty: 'لم تسجّل نشاطًا بعد. ابدأ بأول وحدة أو تحدي اليوم.',
      weeklyStripLabel: 'نشاط آخر 7 أيام',
      certTitle: 'شهادة الإتمام',
      certOpenBtn: 'عرض الشهادة وطباعتها',
      certPreviewBtn: 'معاينة الشهادة'
    },
    leaderboard: {
      title: 'لوحة المتصدرين',
      subtitle: 'أعلى المتعلّمين نشاطًا في المختبر',
      weeklyTab: 'هذا الأسبوع',
      allTimeTab: 'الإجمالي العام',
      youTag: 'أنت',
      privacyPublic: 'اسمي ظاهر للعامة',
      privacyHidden: 'اسمي مخفي (خاص)',
      privacyNote: 'حسابك مخفي عن باقي المتدرّبين في لوحة المتصدرين ويظهر لك فقط.'
    },
    certificate: {
      title: 'شهادة إتمام مسار الأمن السيبراني',
      awardedTo: 'تُمنح هذه الشهادة إلى',
      dateLabel: 'تاريخ الإصدار',
      codeLabel: 'رمز التحقق',
      previewWatermark: 'نسخة معاينة (قبل إتمام 15 وحدة)',
      printBtn: 'طباعة / حفظ PDF',
      verifyLinkBtn: 'التحقق من الشهادة',
      backBtn: 'العودة إلى تقدّمي'
    },
    verify: {
      title: 'التحقق من الشهادة',
      subtitle: 'أدخل رمز الشهادة للتأكد من بياناتها الصادرة في هذا المتصفح.',
      inputPlaceholder: 'CL-2026-...',
      checkBtn: 'تحقق الآن',
      validTitle: 'شهادة مسجّلة وصالحة',
      invalidTitle: 'لم يتم العثور على شهادة بهذا الرمز',
      invalidDesc: 'تأكد من كتابة رمز التحقق بشكل صحيح.',
      trustNotice: 'ملاحظة: التحقق يراجع سجل الشهادات المحفوظ محليًا على هذا المتصفح فقط.'
    }
  },
  en: {
    routes: {
      progress: 'My Progress',
      leaderboard: 'Leaderboard',
      certificate: 'Certificate',
      verify: 'Verify Certificate'
    },
    auth: {
      signInTitle: 'Sign In',
      signUpTitle: 'Create Local Account',
      subTitle: 'Save your progress and display name locally or continue as guest',
      displayName: 'Display Name (shown on your certificate)',
      email: 'Email Address',
      password: 'Password',
      passwordSafetyNote: 'Note: This app runs locally in your browser and never stores plaintext passwords (only a local salted hash).',      signInBtn: 'Sign In',
      signUpBtn: 'Create Account',
      guestBtn: 'Continue as Guest',
      switchSignIn: 'Sign In',
      switchSignUp: 'Register',
      invalidFields: 'Please fill in the required fields properly.',
      accountNotFound: 'No local account found with that email. Try creating a new account.',
      migrationTitle: 'Guest Progress Found',
      migrationDesc: 'Move your existing XP and completed units into this account?',
      migrateYes: 'Transfer Progress',
      migrateNo: 'Discard Guest Data'
    },
    progress: {
      title: 'My Progress',
      continueBtn: 'Continue Learning',
      guestTag: 'Guest Mode',
      guestWarning: 'Progress is stored on this device only. Save with a name for your certificate.',
      upgradeAccountBtn: 'Save With Name',
      logOutBtn: 'Sign Out',
      suggestedTitle: 'Next Step',
      kpiUnits: 'Completed Units',
      kpiXp: 'Total XP',
      kpiLevel: 'Current Level',
      kpiStreak: 'Daily Streak',
      dailyTitle: 'Daily Challenge',
      dailySubmit: 'Check',
      dailySolved: 'Solved',
      dailyInputLabel: 'Daily challenge answer',
      dailyPlaceholder: 'Type your answer...',
      badgesTitle: 'Badges',
      activityTitle: 'Recent Activity',
      activityEmpty: 'No activity yet. Start Unit 1 or solve today’s challenge.',
      weeklyStripLabel: 'Last 7 days activity',
      certTitle: 'Certificate',
      certOpenBtn: 'View & Print Certificate',
      certPreviewBtn: 'Preview Certificate'
    },
    leaderboard: {
      title: 'Leaderboard',
      subtitle: 'Top active learners in the lab',
      weeklyTab: 'This Week',
      allTimeTab: 'All Time',
      youTag: 'You',
      privacyPublic: 'Visible on Board',
      privacyHidden: 'Private Mode',
      privacyNote: 'Your name is hidden from other learners and visible only to you.'
    },
    certificate: {
      title: 'Cybersecurity Fundamentals Certificate',
      awardedTo: 'Awarded to',
      dateLabel: 'Issue Date',
      codeLabel: 'Verification Code',
      previewWatermark: 'Preview Version (before 15/15 units)',
      printBtn: 'Print / Save PDF',
      verifyLinkBtn: 'Verify Page',
      backBtn: 'Back to Progress'
    },
    verify: {
      title: 'Verify Certificate',
      subtitle: 'Enter a certificate code to verify records stored in this browser.',
      inputPlaceholder: 'CL-2026-...',
      checkBtn: 'Verify',
      validTitle: 'Valid Certificate Found',
      invalidTitle: 'Certificate Code Not Found',
      invalidDesc: 'Check the code spelling or confirm it was issued on this browser.',
      trustNotice: 'Note: Verification checks certificates saved locally on this browser.'
    }
  }
};