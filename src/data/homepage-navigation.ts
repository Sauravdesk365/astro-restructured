// Navigation for the 2026 homepage header (Figma "Homepage 2026 – Desktop 1920", Header 12430:3569).
// Menu items and URLs are the site's existing mega-menu entries (src/templates/popup-46792, -42123,
// -42132, -42136, -66787), so every link resolves to a page that already exists.

export interface NavItem { label: string; href: string; desc?: string }
export interface NavGroup { title?: string; items: NavItem[]; more?: NavItem }
export interface NavVideo { title: string; youtubeId: string; image: string }
export interface NavMenu { label: string; href?: string; groups?: NavGroup[]; video?: NavVideo }

export const nav: NavMenu[] = [
  {
    label: 'Features',
    groups: [
      {
        items: [
          { label: 'AI Agent', href: '/ai-agent/', desc: 'Get quick, contextual responses' },
          { label: 'Asset Management', href: '/asset-management/', desc: 'Manage hardware and software assets' },
          { label: 'Automations', href: '/automated-help-desk/', desc: 'Automate repetitive tasks' },
          { label: 'SLAs', href: '/sla-management/', desc: 'Set and track service timelines' },
          { label: 'Knowledge Base', href: '/knowledge-base/', desc: 'Centralize information sharing' },
          { label: 'Customization', href: '/help-desk-customization/', desc: 'Adapt workflows to your needs' },
          { label: 'Ticket Assignment', href: '/round-robin-ticket-assignment/', desc: 'Auto-assign tickets to agents' },
          { label: 'Reports & Analytics', href: '/helpdesk-reporting-analytics/', desc: 'In-depth reporting and tracking' },
          { label: 'Approval Management', href: '/change-approval-management/', desc: 'Approvals made effortless' },
          { label: 'Helpdesk Security', href: '/helpdesk-security/', desc: 'Stay secure and compliant' },
        ],
        more: { label: 'Explore all features', href: '/features/' },
      },
    ],
  },
  {
    label: 'Solutions',
    // same video and card as the original site's Solutions menu (src/content/partials/popups/menu-solutions.html)
    video: { title: 'Getting Started with Desk365: Your Modern Helpdesk Ticketing System', youtubeId: 'Kkq67vfs5YY', image: '/images/2025/05/Demovideo_image-1.png.webp' },
    groups: [
      {
        title: 'Industries',
        items: [
          { label: 'Banking and Finance', href: '/industries/helpdesk-software-for-banking-and-finance/', desc: 'Secure financial customer care' },
          { label: 'Healthcare', href: '/industries/helpdesk-software-for-healthcare/', desc: 'Provide outstanding support' },
          { label: 'MSP', href: '/industries/msp/', desc: 'Optimize IT efficiency' },
          { label: 'Government', href: '/industries/helpdesk-software-for-government-organization/', desc: 'Streamline public service delivery' },
          { label: 'Non-Profit', href: '/industries/helpdesk-software-for-non-profit-ngo/', desc: 'Strengthen mission operations' },
        ],
        more: { label: 'Explore all industries', href: '/industries/' },
      },
      {
        title: 'Teams',
        items: [
          { label: 'IT Services', href: '/it-help-desk/', desc: 'Strategically address and resolve technical problems' },
          { label: 'Customer Support', href: '/customer-support/', desc: 'Resolve client inquiries efficiently and effectively' },
          { label: 'Human Resources', href: '/hr-helpdesk-software/', desc: 'Effectively manage workforce issues and relations' },
          { label: 'Facilities', href: '/facility-management-helpdesk/', desc: 'Manage operational environments effectively' },
        ],
      },
    ],
  },
  {
    label: 'Microsoft Integrations',
    groups: [
      {
        items: [
          { label: 'Microsoft Teams', href: '/microsoft-teams-integration/', desc: 'Create, track, manage, and resolve support tickets without leaving Teams.' },
          { label: 'Microsoft Intune', href: '/microsoft-intune-integration/', desc: 'Sync devices, manage IT assets, and give agents asset context by integrating Intune.' },
          { label: 'Microsoft Entra ID and SSO', href: '/microsoft-entra-id-sync-sso/', desc: 'Integrate Entra ID sync, keep contact data updated, and enable SSO for agents and end-users.' },
        ],
      },
    ],
  },
  { label: 'Pricing', href: '/pricing/' },
  {
    label: 'Resources',
    groups: [
      {
        items: [
          { label: 'Help Center', href: 'https://help.desk365.io/en/', desc: 'Troubleshooting advice and user guides for configuring and utilizing Desk365 efficiently.' },
          { label: "What's New", href: '/changelog-2026/', desc: 'Latest feature releases, enhancements, and announcements from Desk365.' },
          { label: 'Blog', href: '/blog/', desc: 'Stay up-to-date with the latest trends and insights on ITSM, customer support, and more.' },
          { label: 'Customer Stories', href: '/customers/', desc: 'Case studies on how customers use Desk365 to streamline support.' },
          { label: 'Videos', href: '/videos/', desc: 'Video tutorials and step-by-step demonstrations will show you exactly how to use Desk365.' },
          { label: 'Glossary', href: '/glossary/', desc: 'Providing definitions of specific customer service terms to aid comprehension.' },
        ],
      },
    ],
  },
];

export const languages = [
  ['English', '/'], ['Deutsch', '/de/'], ['Español', '/es/'], ['Português', '/pt/'],
  ['Español (América Latina)', '/es-latam/'], ['Português (Brasil)', '/pt-br/'], ['Français', '/fr/'],
  ['Italiano', '/it/'], ['Nederlands', '/nl/'], ['Polski', '/pl/'], ['Svenska', '/sv/'], ['日本語', '/jp/'],
  ['한국어', '/ko/'], ['中文', '/cn/'],
] as const;

export const links = {
  login: 'https://apps.desk365.io/app/app-login',
  demo: '/request-demo/',
  trial: '/pricing/',
};
