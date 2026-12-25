// Invented. A software company with 40 people in product work, planning one quarter. People are counted in full-time weeks divided by 12.
export const TEAM = { eng: 26, design: 7, data: 7 };
export const PLAN = [
  { id: 'sso', name: 'Single sign-on', eng: 3, design: 0, data: 0, value: 620, doubt: 0.25, why: 'Two signed deals wait on it' },
  { id: 'renew', name: 'Renewal reminders', eng: 2, design: 1, data: 1, value: 540, doubt: 0.35, why: 'Late renewals slip a month' },
  { id: 'soc', name: 'Security audit', eng: 3, design: 0, data: 0, value: 400, doubt: 0.1, must: true, why: 'Promised to customers' },
  { id: 'mobile', name: 'Phone app redesign', eng: 6, design: 3, data: 0, value: 680, doubt: 0.7, why: 'Reviews ask for it' },
  { id: 'search', name: 'Better search', eng: 4, design: 1, data: 2, value: 560, doubt: 0.5, why: 'A third of support questions' },
  { id: 'report', name: 'Report builder', eng: 5, design: 2, data: 2, value: 590, doubt: 0.55, why: 'Asked for in most demos' },
  { id: 'bill', name: 'New billing system', eng: 5, design: 0, data: 1, value: 610, doubt: 0.3, why: 'The old one loses its support' },
  { id: 'onb', name: 'Shorter setup', eng: 3, design: 2, data: 1, value: 650, doubt: 0.45, why: 'Half of trials never finish it' },
  { id: 'dark', name: 'Dark mode', eng: 2, design: 1, data: 0, value: 90, doubt: 0.6, why: 'Popular on the forum' },
  { id: 'market', name: 'Partner directory', eng: 3, design: 1, data: 0, value: 240, doubt: 0.8, why: 'A partner asked' },
  { id: 'dash', name: 'Health dashboard', eng: 2, design: 1, data: 2, value: 330, doubt: 0.5, why: 'Shows who may leave' },
  { id: 'ppt', name: 'Slide export', eng: 1, design: 1, data: 0, value: 130, doubt: 0.4, why: 'Asked for by one large account' },
];
export const BET = { id: 'bet', name: 'AI assistant', eng: 9, design: 2, data: 3, value: 900, doubt: 0.8, why: 'The board wants it this quarter' };
