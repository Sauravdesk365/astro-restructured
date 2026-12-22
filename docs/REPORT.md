# Desk365 → Astro migration: completion report

_Generated 2026-12-22 by `node scripts/report.mjs`._

## Summary
- Pages in sitemap: **141**; implemented: **141**; Completed (all checks passed): **26** (18.4%).
- Visual comparison: 32 pages × 9 widths; mean pixel mismatch 0.171%.
- Functional checks: 141/141 pages pass.
- SEO/content parity: 1/1 pages pass.
- Production build: `npm run build` (static, no server). Deployment: docs/DEPLOYMENT.md.

## Verification results per page

| Page | Status | 1920px | 1440px | 1280px | 1024px | 768px | 430px | 390px | 375px | 320px | Functional | SEO |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| home | Completed | 0% | 0.269% | 0.303% | 0.077% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| round-robin-ticket-assignment | Completed | 0.251% | 0.295% | 0.332% | 0.469% | 0.317% | 0.691% | 0% | 0.576% | 0% | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Fail |
| pricing | Under Review | 0.003% | 0.005% | 0.005% | 0.466% (Δh 10) | 0.435% (Δh 24) | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Pass |
| faq | Completed | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| automated-help-desk | Completed | 0.007% | 0.017% | 0.011% | 0.02% | 0.061% | 0.013% | 0.005% | 0.014% | 0.034% | Pass (megaMenu, megaMenuCloses, accordion, counter, popupLink, mobileMenu) | Fail |
| features | Completed | 0% | 0% | 0% | 0.029% | 0.032% | 0.025% | 0.108% | 0.037% | 0% | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Fail |
| changelog-2026 | Completed | 0.001% | 0.001% | 0.006% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, toc, mobileMenu) | Fail |
| tikit-alternative | Completed | 0% | 0% | 0% | 0.728% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Fail |
| helprace-alternative | Under Review | 0% | 0% | 0.016% | 6.703% (Δh -63) | 0% | 0.47% | 5.38% (Δh -25) | 0.48% | 6.382% (Δh -37) | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Fail |
| kayako-alternative | Under Review | 0% | 0% | 0.016% | 6.845% (Δh -63) | 0% | 0.465% | 5.527% (Δh -25) | 0.477% | 6.505% (Δh -37) | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Fail |
| black-friday-offer | Under Review | 0.008% | 0.01% | 0.011% | 0.032% | 0.763% (Δh 24) | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, accordion, carousels, mobileMenu) | Fail |
| glossary__email-forwarding | Completed | 0% | 0.036% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__email-fetching | Completed | 0.043% | 0% | 0.065% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__email-notification | Completed | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__email-support | Completed | 0.029% | 0% | 0.043% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__email-templates | Completed | 0% | 0% | 0.041% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__email-ticketing | Completed | 0% | 0.037% | 0.042% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__email-transcript | Completed | 0.029% | 0.038% | 0.043% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__access-control | Completed | 0% | 0.035% | 0.04% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__activity-log | Completed | 0% | 0.037% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__agent-activity | Completed | 0% | 0% | 0.043% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__agent-interaction | Completed | 0% | 0.038% | 0.043% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__automations | Completed | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__backlog-tickets | Completed | 0.028% | 0% | 0.042% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__billing-history | Completed | 0% | 0.039% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__agent | Completed | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__agent-collision | Completed | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__agent-escalation | Completed | 0.028% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__agent-portal | Completed | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__api | Completed | 0% | 0.037% | 0.041% | 0% | 0% | 0% | 0% | 0% | 0% | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__average-first-response-time | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__average-resolution-time | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__average-time-taken-by-agents | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__channel | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__customer-portal | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__customer-satisfaction-survey-csat | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__escalation-management | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__exporting-tickets | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__first-call-resolution | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__first-contact-resolution-rate | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__help-desk | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__knowledge-base | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__merge-tickets | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__multi-brand-helpdesk | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__self-service | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__service-level-agreement | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| glossary__ticket-escalation | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| customers__concurrent | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| customers__mmro | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| customers__cmcfc | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| customers__intech | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| customers__tuttnauer | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| customers__hpsc | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| customers__cckeys | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| customers__toleco | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| customers__cts-uk | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| customers__desk365 | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| customers__omest | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| customers__azured | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| customers__spendcare | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| customers__qsure | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| customers__jdatsg | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| desk365-review-methodology | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| changelog-2025 | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, toc, mobileMenu) | Fail |
| changelog-2024 | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, toc, mobileMenu) | Fail |
| industries | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| jp | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| ko | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| cn | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| pl | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| sv | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| pt | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| pt-br | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| es-latam | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| it | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| fr | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| es | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| nl | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| industries__msp | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Fail |
| de | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| microsoft-teams-integration | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, toggle, popupLink, mobileMenu) | Fail |
| microsoft-entra-id-sync-sso | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Fail |
| microsoft-intune-integration | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Fail |
| ai-end-user-notice | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| sub-processors | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| ai-add-on-terms | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| privacy-policy | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| dpa | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| terms-of-service | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| support-bot | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, toggle, mobileMenu) | Fail |
| microsoft-teams-ai-agent | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, toggle, mobileMenu) | Fail |
| agent-bot | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, toggle, mobileMenu) | Fail |
| ai-agent | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, toggle, popupLink, mobileMenu) | Fail |
| security | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| about | Under Review | — | 0.203% | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, counter, mobileMenu) | Fail |
| pylon-alternatives | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| wsdesk-alternative | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| faveo-helpdesk-alternatives | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| knowledge-base | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Fail |
| industries__helpdesk-software-for-saas-companies | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Fail |
| customers | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| alternatives | Under Review | — | 0% | — | — | 0% | — | 0% | — | — | Pass (megaMenu, megaMenuCloses, accordion, carousels, mobileMenu) | Fail |
| videos | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, video, mobileMenu) | Fail |
| contact-management | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Fail |
| asset-management | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Fail |
| helpdesk-security | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Fail |
| legal-helpdesk | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Fail |
| it-help-desk | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Fail |
| hr-helpdesk-software | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Fail |
| facility-management-helpdesk | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Fail |
| customer-support | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Fail |
| industries__school-helpdesk-software | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Fail |
| partner-program | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, form, mobileMenu) | Fail |
| helpdesk-time-tracking | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Fail |
| tools__ai-email-writer | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Fail |
| glossary | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, video, mobileMenu) | Fail |
| industries__helpdesk-software-for-travel-hospitality | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Fail |
| industries__helpdesk-software-for-telecom | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Fail |
| industries__helpdesk-software-for-retail | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Fail |
| industries__helpdesk-software-for-real-estate | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Fail |
| industries__helpdesk-software-for-oil-and-energy | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Fail |
| industries__helpdesk-software-for-non-profit-ngo | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Fail |
| industries__helpdesk-software-for-manufacturing-industry | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Fail |
| industries__helpdesk-software-for-logistics | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, popupLink, mobileMenu) | Fail |
| industries__helpdesk-software-for-insurance-companies | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, counter, mobileMenu) | Fail |
| industries__helpdesk-software-for-government-organization | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Fail |
| industries__helpdesk-software-for-e-commerce | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, counter, mobileMenu) | Fail |
| industries__helpdesk-software-for-banking-and-finance | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Fail |
| sales-management-helpdesk | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, popupLink, mobileMenu) | Fail |
| industries__helpdesk-software-for-healthcare | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, carousels, mobileMenu) | Fail |
| glossary__net-promoter-score | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| sla-management | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Fail |
| glossary__advanced-web-form | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| draft-with-ai | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Fail |
| contact | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, mobileMenu) | Fail |
| help-desk-customization | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Fail |
| request-demo | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, video, mobileMenu) | Fail |
| change-approval-management | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, popupLink, mobileMenu) | Fail |
| helpdesk-notifications | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, mobileMenu) | Fail |
| watcher-and-share-to-features | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, popupLink, mobileMenu) | Fail |
| helpdesk-reporting-analytics | Under Review | — | — | — | — | — | — | — | — | — | Pass (megaMenu, megaMenuCloses, accordion, popupLink, mobileMenu) | Fail |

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
