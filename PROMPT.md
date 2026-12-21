# Complete Desk365 Website Migration to Astro.js

I want you to replicate the entire existing Desk365 website using Astro.js, covering every page listed in the following sitemap:

https://www.desk365.io/page-sitemap.xml

The objective is to create an exact visual and functional replica of our existing website without relying on any external CMS, while maintaining a clean, performant, scalable, and maintainable codebase.

## 1. Design and Visual Replication

- Replicate every page exactly as it appears on the existing Desk365 website.
- Preserve all layouts, images, icons, typography, font sizes, colors, gradients, backgrounds, borders, shadows, spacing, and styling.
- Recreate all animations, transitions, hover effects, and interactive elements.
- Maintain consistency across headers, footers, navigation menus, dropdowns, buttons, cards, and other reusable components.
- Ensure pixel-perfect replication across desktop, tablet, and mobile views.
- Pay close attention to responsive breakpoints, mobile navigation, element positioning, alignment, and visibility.
- Do not introduce any unrequested design changes, improvements, or simplifications.

## 2. Technology and Architecture

- Build the entire website using Astro.js.
- Do not use any external CMS, including WordPress, Sanity, Webflow, or other headless CMS platforms.
- Manage all content, components, layouts, styles, scripts, and assets directly within the Astro project.
- Use Astro's native capabilities wherever possible.
- Create reusable components, shared layouts, centralized styles, and structured content wherever appropriate.
- Avoid unnecessary dependencies and duplicate code.
- Follow Astro best practices for performance, maintainability, and scalability.
- Ensure the website can be statically generated and deployed to Amazon S3 with a CDN, without requiring a dedicated application server.
- Where existing features require backend services, preserve their integrations or identify suitable serverless alternatives.

## 3. Functionality and Interactions

Recreate all existing website functionality, including but not limited to:

- Navigation menus and mega menus.
- Mobile navigation.
- Dropdowns, tabs, and accordions.
- Sliders and carousels.
- Forms and form validation.
- Pricing toggles and calculators.
- Pop-ups and modals.
- Scroll-based animations.
- Hover effects and transitions.
- Interactive buttons and CTAs.
- Third-party integrations.
- Tracking and analytics scripts.
- All other JavaScript-based functionality.

Ensure that every interaction behaves exactly as it does on the original website.

## 4. Images and Assets

- Preserve all original images, illustrations, logos, icons, fonts, videos, and other media assets.
- Organize assets systematically within the Astro project.
- Optimize assets for performance without compromising visual quality.
- Preserve image dimensions, aspect ratios, positioning, cropping, and responsive behavior.
- Avoid using temporary placeholders or substitute assets.
- Avoid unnecessary dependencies on the existing WordPress website for serving assets.

## 5. SEO and Accessibility

Preserve all existing SEO and accessibility configurations, including:

- Page URLs and URL structures.
- Page titles and meta descriptions.
- Heading hierarchy.
- Canonical URLs.
- Open Graph and social media metadata.
- Structured data and schema markup.
- Image alt text.
- Internal and external links.
- Language-specific pages and hreflang tags.
- Robots.txt configurations.
- XML sitemap generation.
- Existing redirects and trailing-slash behavior.
- Accessibility attributes and keyboard navigation.

Ensure the migration does not negatively affect existing search engine rankings or indexing.

## 6. Analysis and Execution Plan

Before starting the implementation:

1. Analyze the complete sitemap and identify every page that needs to be replicated.
2. Thoroughly inspect the original website across desktop, tablet, and mobile views.
3. Identify common page layouts, templates, reusable components, and design patterns.
4. Identify page-specific components, scripts, and functionality.
5. Inventory images, fonts, stylesheets, scripts, and third-party integrations.
6. Establish a centralized design system based on the existing website.
7. Create a well-structured Astro project architecture.
8. Develop a phased implementation plan that minimizes redundant work and maximizes efficiency.

Prioritize building shared components and templates before implementing individual pages. Avoid building each page independently from scratch when reusable patterns can be established.

Plan and execute the project efficiently without compromising visual accuracy or functionality.

## 7. Progress Tracker

Create and maintain a centralized progress tracker within the project repository that contains every page listed in the sitemap.

The progress tracker should include:

| Field | Description |
|---|---|
| Page name | Name of the website page |
| Original URL | Existing Desk365 page URL |
| Astro page path | Corresponding Astro implementation path |
| Page template | Assigned reusable layout or template |
| Implementation status | Current development stage |
| Desktop verification | Pass / Fail / Pending |
| Tablet verification | Pass / Fail / Pending |
| Mobile verification | Pass / Fail / Pending |
| Functionality testing | Pass / Fail / Pending |
| SEO verification | Pass / Fail / Pending |
| Outstanding issues | Identified discrepancies or blockers |
| Final status | Overall completion status |

Use the following status workflow:

**Not Started → In Progress → Implemented → Under Review → Verified → Completed**

Additional requirements:

- Update the progress tracker continuously throughout the implementation.
- Maintain an overall completion percentage.
- Track completed pages, pending pages, failed verifications, and outstanding issues.
- Maintain supporting notes for architectural decisions and unresolved dependencies.
- Ensure the project can resume seamlessly across multiple Claude sessions without losing progress or repeating completed work.
- Do not mark a page as completed solely because its implementation is finished.

## 8. Visual and Functional Verification

Every implemented page must be individually verified against the original website before being marked as completed.

Use Claude's browser extension and built-in browser capabilities to perform thorough comparisons.

For each page:

- Capture screenshots of the original and replicated pages at identical viewport dimensions.
- Perform side-by-side comparisons and automated visual comparisons wherever possible.
- Verify typography, colors, images, spacing, alignment, sizing, layouts, and responsiveness.
- Compare desktop, tablet, and mobile layouts.
- Test all interactive elements, animations, menus, forms, buttons, and links.
- Verify SEO metadata and structured data.
- Check for browser console errors, missing assets, broken links, and failed network requests.
- Resolve all identified discrepancies and repeat the verification process.

Test representative viewport widths, including:

- 1920px
- 1440px
- 1280px
- 1024px
- 768px
- 430px
- 390px
- 375px
- 320px

Do not mark any page as Completed until it has passed all applicable visual, functional, responsive, and SEO verification checks.

## 9. Tools and Working Environment

- You are free to use the Claude browser extension, Claude's built-in browser, Claude Code, terminal commands, and other tools available within the Claude ecosystem.
- Use only Claude and its available tools on this system throughout the implementation.
- Use browser inspection, browser automation, and automated testing wherever appropriate to improve efficiency and accuracy.
- Maintain project-level documentation so that subsequent Claude sessions can understand the architecture, implementation decisions, guidelines, and current progress.
- Avoid repeatedly analyzing or implementing work that has already been completed and verified.
- Do not make any changes to the existing live Desk365 website. Treat it strictly as the reference website.

## 10. Performance and Code Quality

While maintaining exact visual and functional consistency:

- Minimize unnecessary JavaScript.
- Use Astro's partial hydration capabilities wherever appropriate.
- Optimize images, fonts, CSS, and JavaScript.
- Implement appropriate lazy loading and preloading strategies.
- Avoid unnecessary client-side rendering.
- Eliminate duplicate code and styles.
- Maintain a clean and logical folder structure.
- Ensure production builds complete without errors.
- Optimize for Core Web Vitals without introducing visual or functional differences.

## 11. Final Quality Assurance and Delivery

Before considering the project complete:

- Perform a final reconciliation against the original sitemap to ensure no pages have been missed.
- Verify that 100% of the sitemap pages have been implemented.
- Confirm that every page has passed desktop, tablet, and mobile verification.
- Confirm that all scripts, forms, integrations, and interactive functionality work as expected.
- Verify internal links, SEO metadata, structured data, and assets.
- Run a complete production build and resolve all errors.
- Ensure the website is ready for static deployment to Amazon S3 with a CDN.
- Provide documentation covering the project architecture, local development, content management, build process, and deployment.
- Provide a final completion report, including the progress tracker, verification results, known limitations, and any unresolved dependencies.

## 12. Autonomous Execution

- Continue working autonomously until every page in the sitemap is marked as Completed in the progress tracker.
- Do not stop and ask for confirmation after each page, phase, or verification cycle. Proceed directly to the next pending item.
- Make reasonable decisions independently, record them in the architectural notes, and keep going.
- Only pause if you hit a genuine blocker that cannot be resolved with the available tools (for example, missing credentials or access); log it in the progress tracker and continue with other pages in the meantime.

## Final Objective

The ultimate goal is to achieve a 100% visual and functional replica of the existing Desk365 website in Astro.js, without relying on any external CMS or dedicated application server.

The project should only be considered complete when every page listed in the sitemap has been successfully implemented, individually verified against the original website across desktop, tablet, and mobile views, and marked as Completed in the progress tracker.

Plan the entire project systematically, work autonomously, reuse components wherever possible, maintain continuous progress tracking, and prioritize both accuracy and efficiency throughout the implementation.
