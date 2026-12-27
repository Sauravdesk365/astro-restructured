// Content for the interactive home-hero demo (src/components/HeroDemo.astro +
// src/scripts/hero-demo.ts). Every screen, label, count and line of copy comes from the
// "Desk 365 Website" Figma file (fileKey KJpwOAG5nwtbuKLoPxuNEh):
//   chat widget + support portal  11572:5687  ("AI agent", Home page_new)
//   ticket list                   526:283     ("Product ticket screen", Home page_new)
//   ticket view + AI Agent panel  5714:4225   ("Tailor answers for every ticket", AI Agent page)
//   system dashboard              2078:2468   ("Plus plan", Dashboard copy)

export const steps = [
  { id: 'chat', label: 'AI Agent chat' },
  { id: 'ticket', label: 'New ticket' },
  { id: 'assist', label: 'AI-assisted reply' },
  { id: 'dashboard', label: 'Dashboard' },
] as const;

/** Chat widget conversation (11572:5687). */
export const chat = {
  greeting: 'Hey!, I hope today is a good workday, what can I help you with?',
  question: 'I tried to login using my official email ID but my password reset is not working. Can you help?',
  answerBefore: '“Hi there, to manually reset your password please follow this link: ',
  answerLink: 'https://acmeinc.com/reset/manual',
  answerAfter: '. If you still have trouble, please reach out again and we’ll help.”',
  time: '6:11 PM',
  channels: ['Microsoft Teams', 'Support Portal', 'Chat Widget'],
};

/** Ticket the customer raises by email; shown in the list and the ticket view (5714:4225). */
export const ticket = {
  subject: 'Login issue',
  contact: 'John Galt',
  created: 'Created On: 15 Jan, 2025 6:39:34 PM via e-mail',
  message: 'I tried to login using my official email ID but my password reset is not working. Can you help?',
  aiGreeting: 'Hi John, I hope today is a good workday, what can I help you with?',
  aiAnswerBefore: '"Hi there, to manually reset your password please follow this ',
  aiAnswerLink: 'link: https://acmeinc.com/reset/manual',
  aiAnswerAfter: '. If you still have trouble, please reach out again and we\'ll help."',
};

/** Ticket list rows (526:435): channel, priority (+ colour), status, group, agent, bar widths. */
export const rows = [
  ['teams', 'Low', 'Open', 'IT Support', 'Agent 1', 170, 47],
  ['mail', 'High', 'Awaiting..', 'Technical', 'Agent 2', 105, 62],
  ['agent', 'Low', 'Open', 'IT Support', 'Agent 1', 170, 54],
  ['portal', 'High', 'Awaiting..', 'Technical', 'Agent 2', 105, 54],
  ['teams', 'Medium', 'Open', 'Quality', 'Agent 3', 143, 26],
  ['agent', 'High', 'Awaiting..', 'Technical', 'Agent 2', 105, 62],
  ['portal', 'Medium', 'Open', 'Quality', 'Agent 3', 143, 47],
  ['teams', 'Urgent', 'Open', 'Product', 'Agent 4', 183, 62],
  ['portal', 'Medium', 'Open', 'Quality', 'Agent 3', 89, 42],
  ['mail', 'Urgent', 'Open', 'Product', 'Agent 4', 183, 62],
  ['teams', 'Low', 'Open', 'IT Support', 'Agent 1', 170, 54],
  ['teams', 'Urgent', 'Open', 'Product', 'Agent 4', 183, 62],
  ['mail', 'Medium', 'Open', 'Quality', 'Agent 3', 89, 47],
] as const;

export const priorityColor: Record<string, string> = { Low: '#3db838', Medium: '#3f51b5', High: '#e99f37', Urgent: '#e94937' };

export const views = [
  ['All tickets', 84],
  ['My open and pending', 0],
  ['Unassigned and my open', 34],
  ['All Unresolved', 6],
  ['Spam', 5],
  ['Trash', 65],
] as const;

/** System dashboard KPI tiles (2078:2570). */
export const kpis = [
  { id: 'unresolved', label: 'Unresolved', value: 175 },
  { id: 'open', label: 'Open', value: 578 },
  { id: 'pending', label: 'Pending', value: 234 },
  { id: 'resolved', label: 'Resolved', value: 334 },
  { id: 'closed', label: 'Closed', archived: 248, value: 678 },
  { id: 'unassigned', label: 'Unassigned', value: 268 },
] as const;

export const tasks = [
  'Complete new onboarding',
  'Implement user feedback system',
  'Redesign dashboard interface',
  'Launch mobile app version',
  'Enhance data security measures',
  'Integrate payment processing options',
  'Conduct usability testing sessions',
];

export const kbArticles = ['How to install agent bot', 'Debugging password related issues in the codebase', 'How to login to support portal using msal'];
