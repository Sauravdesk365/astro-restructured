// Where each page lives: src/content/pages/<section>/<page>/ (see organize-pages.mjs).
// Sections follow the site's navigation (header menus and footer columns); pages that are
// not in the navigation are grouped by kind (languages, legal, campaigns, tools, errors).
// Key: page slug (URL path with "/" → "__"); value: "<section>/<page folder>".
export const PAGE_FOLDERS = {
  home: 'home',

  // FEATURES
  'ai-agent': 'features/ai-agent',
  'asset-management': 'features/asset-management',
  'automated-help-desk': 'features/automations',
  'sla-management': 'features/slas',
  'help-desk-customization': 'features/customization',
  'helpdesk-notifications': 'features/notifications',
  'change-approval-management': 'features/change-approval-management',
  'contact-management': 'features/contact-management',
  'round-robin-ticket-assignment': 'features/ticket-assignment',
  'helpdesk-reporting-analytics': 'features/reports-and-analytics',
  'watcher-and-share-to-features': 'features/ticket-watchers-and-share-to',
  'knowledge-base': 'features/knowledge-base',
  'helpdesk-security': 'features/helpdesk-security',
  features: 'features/all-features',
  'draft-with-ai': 'features/draft-with-ai',
  'helpdesk-time-tracking': 'features/time-tracking',

  // MICROSOFT INTEGRATIONS
  'microsoft-teams-integration': 'microsoft-integrations/microsoft-teams',
  'microsoft-intune-integration': 'microsoft-integrations/microsoft-intune',
  'microsoft-entra-id-sync-sso': 'microsoft-integrations/microsoft-entra-id-sync-and-sso',
  'agent-bot': 'microsoft-integrations/agent-bot',
  'support-bot': 'microsoft-integrations/support-bot',
  'microsoft-teams-ai-agent': 'microsoft-integrations/microsoft-teams-ai-agent',

  // FOR TEAMS
  'it-help-desk': 'for-teams/it-services',
  'customer-support': 'for-teams/customer-support',
  'hr-helpdesk-software': 'for-teams/human-resources',
  'facility-management-helpdesk': 'for-teams/facilities',
  'sales-management-helpdesk': 'for-teams/sales',

  // FOR INDUSTRIES
  'industries__helpdesk-software-for-banking-and-finance': 'for-industries/banking-and-finance',
  'industries__helpdesk-software-for-e-commerce': 'for-industries/e-commerce',
  'industries__school-helpdesk-software': 'for-industries/education',
  'industries__helpdesk-software-for-government-organization': 'for-industries/government',
  'industries__helpdesk-software-for-healthcare': 'for-industries/healthcare',
  'industries__helpdesk-software-for-insurance-companies': 'for-industries/insurance',
  'legal-helpdesk': 'for-industries/law-firms',
  'industries__helpdesk-software-for-logistics': 'for-industries/logistics',
  'industries__helpdesk-software-for-manufacturing-industry': 'for-industries/manufacturing',
  industries__msp: 'for-industries/msp',
  'industries__helpdesk-software-for-non-profit-ngo': 'for-industries/non-profit',
  'industries__helpdesk-software-for-oil-and-energy': 'for-industries/oil-and-energy',
  'industries__helpdesk-software-for-real-estate': 'for-industries/real-estate',
  'industries__helpdesk-software-for-retail': 'for-industries/retail',
  'industries__helpdesk-software-for-saas-companies': 'for-industries/saas',
  'industries__helpdesk-software-for-telecom': 'for-industries/telecom',
  'industries__helpdesk-software-for-travel-hospitality': 'for-industries/travel',
  industries: 'for-industries/all-industries',

  // CUSTOMERS
  customers__azured: 'customers/azured',
  customers__cckeys: 'customers/cckeys',
  'customers__cts-uk': 'customers/class-technology-solutions',
  customers__concurrent: 'customers/concurrent',
  customers__mmro: 'customers/mmro',
  customers: 'customers/more-case-studies',
  customers__cmcfc: 'customers/cmcfc',
  customers__desk365: 'customers/desk365',
  customers__hpsc: 'customers/hpsc',
  customers__intech: 'customers/intech',
  customers__jdatsg: 'customers/jdatsg',
  customers__omest: 'customers/omest',
  customers__qsure: 'customers/qsure',
  customers__spendcare: 'customers/spendcare',
  customers__toleco: 'customers/toleco',
  customers__tuttnauer: 'customers/tuttnauer',

  // COMPANY
  about: 'company/about',
  'partner-program': 'company/partner-program',
  pricing: 'company/pricing',
  'request-demo': 'company/schedule-a-demo',
  contact: 'company/contact-us',

  // ALTERNATIVES (Zendesk/Freshdesk/Zoho Desk/ServiceNow alternatives are blog posts)
  alternatives: 'alternatives/other-alternatives',
  'kayako-alternative': 'alternatives/kayako-alternative',
  'helprace-alternative': 'alternatives/helprace-alternative',
  'tikit-alternative': 'alternatives/tikit-alternative',
  'wsdesk-alternative': 'alternatives/wsdesk-alternative',
  'faveo-helpdesk-alternatives': 'alternatives/faveo-helpdesk-alternatives',
  'pylon-alternatives': 'alternatives/pylon-alternatives',
  'desk365-review-methodology': 'alternatives/review-methodology',

  // RESOURCES (Help Center and Blog are separate sites; Customer Stories is customers/)
  'changelog-2026': 'resources/whats-new-2026',
  'changelog-2025': 'resources/whats-new-2025',
  'changelog-2024': 'resources/whats-new-2024',
  videos: 'resources/videos',
  faq: 'resources/faqs',
  glossary: 'resources/glossary',
  // Glossary terms: resources/glossary/<term> (added below)

  // LANGUAGES (translated home pages)
  cn: 'languages/chinese',
  de: 'languages/german',
  es: 'languages/spanish',
  'es-latam': 'languages/spanish-latin-america',
  fr: 'languages/french',
  it: 'languages/italian',
  jp: 'languages/japanese',
  ko: 'languages/korean',
  nl: 'languages/dutch',
  pl: 'languages/polish',
  pt: 'languages/portuguese',
  'pt-br': 'languages/portuguese-brazil',
  sv: 'languages/swedish',

  // LEGAL & TRUST
  security: 'legal/security',
  'privacy-policy': 'legal/privacy-policy',
  'terms-of-service': 'legal/terms-of-service',
  dpa: 'legal/data-processing-addendum',
  'sub-processors': 'legal/sub-processors',
  'ai-add-on-terms': 'legal/ai-add-on-terms',
  'ai-end-user-notice': 'legal/ai-end-user-notice',

  // CAMPAIGNS, TOOLS, ERRORS
  'black-friday-offer': 'campaigns/black-friday-offer',
  'tools__ai-email-writer': 'tools/ai-email-writer',
  404: 'errors/page-not-found',
};

/** Folder for a page slug; glossary terms go under resources/glossary/<term>. */
export function pageFolder(slug) {
  if (PAGE_FOLDERS[slug]) return PAGE_FOLDERS[slug];
  const term = slug.match(/^glossary__(.+)$/)?.[1];
  if (term) return `resources/glossary/${term}`;
  throw new Error(`No folder for page ${slug}`);
}
