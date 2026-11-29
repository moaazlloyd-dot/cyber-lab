export const APP_CONFIG = {
  name: 'CYBER LAB',
  tagline: 'Learn • Practice • Secure',
  defaultLang: 'ar',
  supportedLangs: ['ar', 'en']
};

export const APP_ROUTES = [
  { id: 'paths', hash: '#/paths', icon: 'layers', group: 'core' },
  { id: 'progress', hash: '#/progress', icon: 'activity', group: 'core' },
  { id: 'arsenal', hash: '#/arsenal', icon: 'flag', group: 'lab' },
  { id: 'terminal', hash: '#/terminal', icon: 'terminal', group: 'lab' },
  { id: 'glossary', hash: '#/glossary', icon: 'book-open', group: 'learn' },
  { id: 'careers', hash: '#/careers', icon: 'shield-check', group: 'learn' },
  { id: 'quiz', hash: '#/quiz', icon: 'target', group: 'lab' },
  { id: 'leaderboard', hash: '#/leaderboard', icon: 'trophy', group: 'account' }
];

export const ALL_ROUTE_IDS = [
  'landing',
  'overview',
  'dashboard',
  'paths',
  'progress',
  'leaderboard',
  'certificate',
  'verify',
  'arsenal',
  'terminal',
  'glossary',
  'careers',
  'course',
  'lesson',
  'network',
  'quiz',
  'achievements',
  'profile'
];