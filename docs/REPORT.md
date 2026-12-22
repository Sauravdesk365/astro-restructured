# Desk365 → Astro migration: completion report

_Generated 2026-12-22 by `node scripts/tracking/report.mjs`._

## Summary
- Pages in sitemap: **141**; implemented: **141**; Completed (all checks passed): **26** (18.4%).
- Visual comparison: 32 pages × 9 widths; mean pixel mismatch 0.171%.
- Functional checks: 141/141 pages pass.
- SEO/content parity: 141/141 pages pass.
- Production build: `npm run build` (static, no server). Deployment: docs/DEPLOYMENT.md.

## Verification results per page

| Page | Status | 1920px | 1440px | 1280px | 1024px | 768px | 430px | 390px | 375px | 320px | Functional | SEO |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| home | Completed | 0% | 0.269% | 0.303% | 0.077% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| round-robin-ticket-assignment | Completed | 0.251% | 0.295% | 0.332% | 0.469% | 0.317% | 0.691% | 0% | 0.576% | 0% | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Pass |
| pricing | Under Review | 0.003% | 0.005% | 0.005% | 0.466% (Δh 10) | 0.435% (Δh 24) | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Pass |
| faq | Completed | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| automated-help-desk | Completed | 0.007% | 0.017% | 0.011% | 0.02% | 0.061% | 0.013% | 0.005% | 0.014% | 0.034% | Pass (megaMenu, megaMenuCloses, accordion, counter, popupLink, mobileMenu) | Pass |
| features | Completed | 0% | 0% | 0% | 0.029% | 0.032% | 0.025% | 0.108% | 0.037% | 0% | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Pass |
| changelog-2026 | Completed | 0.001% | 0.001% | 0.006% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, toc, mobileMenu) | Pass |
| tikit-alternative | Completed | 0% | 0% | 0% | 0.728% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Pass |
| helprace-alternative | Under Review | 0% | 0% | 0.016% | 6.703% (Δh -63) | 0% | 0.47% | 5.38% (Δh -25) | 0.48% | 6.382% (Δh -37) | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Pass |
| kayako-alternative | Under Review | 0% | 0% | 0.016% | 6.845% (Δh -63) | 0% | 0.465% | 5.527% (Δh -25) | 0.477% | 6.505% (Δh -37) | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Pass |
| black-friday-offer | Under Review | 0.008% | 0.01% | 0.011% | 0.032% | 0.763% (Δh 24) | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, accordion, carousels, mobileMenu) | Pass |
| glossary__email-forwarding | Completed | 0% | 0.036% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__email-fetching | Completed | 0.043% | 0% | 0.065% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__email-notification | Completed | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__email-support | Completed | 0.029% | 0% | 0.043% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__email-templates | Completed | 0% | 0% | 0.041% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__email-ticketing | Completed | 0% | 0.037% | 0.042% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__email-transcript | Completed | 0.029% | 0.038% | 0.043% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__access-control | Completed | 0% | 0.035% | 0.04% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__activity-log | Completed | 0% | 0.037% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__agent-activity | Completed | 0% | 0% | 0.043% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__agent-interaction | Completed | 0% | 0.038% | 0.043% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__automations | Completed | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__backlog-tickets | Completed | 0.028% | 0% | 0.042% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__billing-history | Completed | 0% | 0.039% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__agent | Completed | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__agent-collision | Completed | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__agent-escalation | Completed | 0.028% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__agent-portal | Completed | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__api | Completed | 0% | 0.037% | 0.041% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__average-first-response-time | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__average-resolution-time | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__average-time-taken-by-agents | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__channel | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__customer-portal | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__customer-satisfaction-survey-csat | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__escalation-management | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__exporting-tickets | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__first-call-resolution | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__first-contact-resolution-rate | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__help-desk | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__knowledge-base | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__merge-tickets | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__multi-brand-helpdesk | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__self-service | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__service-level-agreement | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| glossary__ticket-escalation | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| customers__concurrent | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| customers__mmro | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| customers__cmcfc | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| customers__intech | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| customers__tuttnauer | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| customers__hpsc | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| customers__cckeys | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| customers__toleco | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| customers__cts-uk | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| customers__desk365 | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| customers__omest | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| customers__azured | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| customers__spendcare | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| customers__qsure | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| customers__jdatsg | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| desk365-review-methodology | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| changelog-2025 | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, toc, mobileMenu) | Pass |
| changelog-2024 | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, toc, mobileMenu) | Pass |
| industries | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| jp | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| ko | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| cn | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| pl | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| sv | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| pt | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| pt-br | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| es-latam | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| it | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| fr | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| es | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| nl | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| industries__msp | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Pass |
| de | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| microsoft-teams-integration | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, toggle, popupLink, mobileMenu) | Pass |
| microsoft-entra-id-sync-sso | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Pass |
| microsoft-intune-integration | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Pass |
| ai-end-user-notice | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| sub-processors | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| ai-add-on-terms | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| privacy-policy | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| dpa | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| terms-of-service | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| support-bot | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, toggle, mobileMenu) | Pass |
| microsoft-teams-ai-agent | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, toggle, mobileMenu) | Pass |
| agent-bot | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, toggle, mobileMenu) | Pass |
| ai-agent | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, toggle, popupLink, mobileMenu) | Pass |
| security | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| about | Under Review | — | 0.203% | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, counter, mobileMenu) | Pass |
| pylon-alternatives | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| wsdesk-alternative | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| faveo-helpdesk-alternatives | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| knowledge-base | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Pass |
| industries__helpdesk-software-for-saas-companies | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Pass |
| customers | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| alternatives | Under Review | — | 0% | — | — | 0% | — | 0% | — | — | Pass (megaMenu, megaMenuCloses, accordion, carousels, mobileMenu) | Pass |
| videos | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, video, mobileMenu) | Pass |
| contact-management | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Pass |
| asset-management | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Pass |
| helpdesk-security | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Pass |
| legal-helpdesk | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Pass |
| it-help-desk | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Pass |
| hr-helpdesk-software | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Pass |
| facility-management-helpdesk | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Pass |
| customer-support | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Pass |
| industries__school-helpdesk-software | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Pass |
| partner-program | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, form, mobileMenu) | Pass |
| helpdesk-time-tracking | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Pass |
| tools__ai-email-writer | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Pass |
| glossary | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, video, mobileMenu) | Pass |
| industries__helpdesk-software-for-travel-hospitality | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Pass |
| industries__helpdesk-software-for-telecom | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Pass |
| industries__helpdesk-software-for-retail | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Pass |
| industries__helpdesk-software-for-real-estate | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Pass |
| industries__helpdesk-software-for-oil-and-energy | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Pass |
| industries__helpdesk-software-for-non-profit-ngo | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Pass |
| industries__helpdesk-software-for-manufacturing-industry | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Pass |
| industries__helpdesk-software-for-logistics | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, popupLink, mobileMenu) | Pass |
| industries__helpdesk-software-for-insurance-companies | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, counter, mobileMenu) | Pass |
| industries__helpdesk-software-for-government-organization | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Pass |
| industries__helpdesk-software-for-e-commerce | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, counter, mobileMenu) | Pass |
| industries__helpdesk-software-for-banking-and-finance | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Pass |
| sales-management-helpdesk | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, popupLink, mobileMenu) | Pass |
| industries__helpdesk-software-for-healthcare | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Pass |
| glossary__net-promoter-score | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| sla-management | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Pass |
| glossary__advanced-web-form | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| draft-with-ai | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Pass |
| contact | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Pass |
| help-desk-customization | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Pass |
| request-demo | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, video, mobileMenu) | Pass |
| change-approval-management | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, popupLink, mobileMenu) | Pass |
| helpdesk-notifications | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Pass |
| watcher-and-share-to-features | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, popupLink, mobileMenu) | Pass |
| helpdesk-reporting-analytics | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Pass |

✓* = difference reviewed manually and accepted (reason in `verification-overrides.json`).

## Accepted differences (manual review)
- None.

## Pre-existing issues reproduced from the live site
- **pricing:** js: Cannot read properties of null (reading 'classList')
- **faq:** 404 /wp-content/uploads/2024/06/Group-192.png
- **features:** 404 /wp-content/uploads/2024/06/Group-192.png
- **tikit-alternative:** 404 /wp-content/uploads/2024/06/Group-192.png
- **helprace-alternative:** 404 /wp-content/uploads/2024/06/Group-192.png
- **kayako-alternative:** 404 /wp-content/uploads/2024/06/Group-192.png
- **black-friday-offer:** js: Cannot read properties of null (reading 'classList'); js: Failed to execute 'observe' on 'MutationObserver': parameter 1 is not of type 'Node'.
- **desk365-review-methodology:** 404 /wp-content/uploads/2024/06/Group-192.png
- **alternatives:** 404 /wp-content/uploads/2024/06/Group-192.png

## Known limitations and unresolved dependencies
See the table in docs/DECISIONS.md ("Open dependencies / known gaps"). In short:
- Ad-click tracking and the partner form need their serverless endpoints deployed (`PUBLIC_AD_TRACKING_ENDPOINT`, `PUBLIC_FORM_ENDPOINT`).
- The blog and other non-page WordPress content stay on WordPress behind CloudFront path behaviours.
- CookieYes: enable Google Consent Mode in its dashboard (the WordPress plugin bridge was removed).
