export const APP_CONFIG = {
  name: 'CYBER LAB',
  tagline: 'Learn • Practice • Secure',
  defaultLang: 'ar',
  supportedLangs: ['ar', 'en']
};

export const SECURITY_TOOLS_META = [
  {
    id: 'url',
    icon: 'globe',
    ar: 'فاحص الروابط',
    en: 'URL Scanner',
    descAr: 'تحليل الروابط لكشف النطاقات المنتحلة والمشبوهة.',
    descEn: 'Analyze URLs for spoofed brands and subdomain tricks.'
  },
  {
    id: 'phishing',
    icon: 'mail-warning',
    ar: 'تحليل التصيد',
    en: 'Phishing Lab',
    descAr: 'تدريب عملي على فحص رسائل البريد وكشف الخداع.',
    descEn: 'Inspect sample emails to spot phishing clues.'
  },
  {
    id: 'password',
    icon: 'key-round',
    ar: 'كلمات المرور',
    en: 'Password & Hash',
    descAr: 'قياس قوة كلمات المرور وتجربة بصمة SHA-256 محليًا.',
    descEn: 'Check password strength and SHA-256 hashing locally.'
  },
  {
    id: 'crypto',
    icon: 'lock',
    ar: 'التشفير و JWT',
    en: 'Crypto & JWT',
    descAr: 'فك التراميز، فحص توكنات JWT، وبيانات الصور (Exif).',
    descEn: 'Ciphers, JWT inspector, and image metadata scanner.'
  },
  {
    id: 'headers',
    icon: 'server',
    ar: 'ترويسات HTTP',
    en: 'HTTP Headers',
    descAr: 'فحص وترقيع ترويسات أمان المواقع للوصول لتقييم A+.',
    descEn: 'Grade and harden HTTP security headers to A+.'
  },
  {
    id: 'audit',
    icon: 'shield-check',
    ar: 'أمانك الشخصي',
    en: 'Security Score',
    descAr: 'تقييم ومراجعة خطوات تأمين حساباتك وأجهزتك.',
    descEn: 'Interactive personal security hygiene audit.'
  }
];

export const APP_ROUTES = [
  { id: 'paths', hash: '#/paths', icon: 'layers', group: 'core' },
  { id: 'basics', hash: '#/basics', icon: 'play', group: 'learn' },
  { id: 'progress', hash: '#/progress', icon: 'activity', group: 'core' },
  { id: 'tools', hash: '#/tools', icon: 'shield-check', group: 'lab' },
  { id: 'arsenal', hash: '#/arsenal', icon: 'flag', group: 'lab' },
  { id: 'terminal', hash: '#/terminal', icon: 'terminal', group: 'lab' },
  { id: 'editor', hash: '#/editor', icon: 'code', group: 'lab' },
  { id: 'glossary', hash: '#/glossary', icon: 'book-open', group: 'learn' },
  { id: 'careers', hash: '#/careers', icon: 'award', group: 'learn' },
  { id: 'quiz', hash: '#/quiz', icon: 'target', group: 'lab' },
  { id: 'leaderboard', hash: '#/leaderboard', icon: 'trophy', group: 'account' }
];

export const ALL_ROUTE_IDS = [
  'landing',
  'dashboard',
  'basics',
  'paths',
  'progress',
  'leaderboard',
  'certificate',
  'verify',
  'tools',
  'arsenal',
  'terminal',
  'editor',
  'glossary',
  'careers',
  'course',
  'lesson',
  'network',
  'quiz',
  'achievements',
  'profile',
  'settings',
  'missions',
  'admin'
];