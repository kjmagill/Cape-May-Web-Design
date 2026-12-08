# CMWD design direction

Bold Editorial + Curated Gallery, implemented 2026-12-07.

Keep the existing logo, navy/cyan/blue coastal identity and business content. Use deliberate left alignment, large upright typography, real project artwork, asymmetric gallery rhythm and numbered services. Work precedes the service explanation. No decorative animation dependency, mandatory intro or hidden project captions.

Primary implementation: components/Hero.tsx, Portfolio.tsx, Services.tsx and the editorial rules in index.css. Mobile uses a single-column composition, with project media below the statement and visible touch targets. Existing contact, navigation, SEO and legal routes remain functional.

Reference principles: Duo's typographic confidence and Holographik's work-led presentation. Original composition and existing CMWD assets; no reference code or media copied. Shared style library: Obsidian Vault Manager/Projects/Cape May Web Design/Style Library.

The remaining homepage sections retain existing content and behavior. Future changes should extend the editorial hierarchy rather than restore centered, italic headings and identical cards throughout.

## Featured project
Vesper Painting is the featured project, linked temporarily to https://vesper-painting-v2.vercel.app/ until its domain is ready. Use actual interface captures, not social promotional graphics. The initial still was captured from the public homepage on 2026-12-07 with its slideshow paused. Replace the URL in Hero and Portfolio when the domain launches. TMC remains a regular portfolio entry.

## Interface presentations, 2026-12-08
Featured Vesper now has a full-width desktop and phone presentation below the introduction. Five client projects use the same CSS browser/phone frames with individual background tones. Desktop captures are approximately 1280x720; phone captures are 390x844. Captured public homepages on 2026-12-07 using the browser, with Vesper's slideshow paused. The source interfaces are not retouched or reconstructed. ProjectPresentation.tsx owns the shared presentation and below-fold lazy loading.

Capture sources: vesper-painting-v2.vercel.app, backbaybuggies.com (current public branding: Back Bay Rentals), cantocurb.com, tommagillconstruction.com, goldenpaver.com, todeskobookkeeping.com. Vesper remains linked to its temporary deployment. Hornless Horse is a secondary text link only, per user preference. These are static paired captures, not screen recordings.

Verification: build, TypeScript, eight SEO checks, desktop visual review, 390px phone review, 320px overflow check, image loading and clean browser console. No contact submission.

Mockup backdrop preference (2026-12-08): use transparent presentation containers directly on the coastal navy page. No colored mats or outer panel borders. Keep actual website screenshots and device frames opaque. This supersedes the individual background tones above.

Device finish (2026-12-08): cool space gray #29313c browser and phone frames, #526070 edges, silver #cbd5e1 labels and #94a3b8 controls. Keep transparent outer containers and original website colors inside the screens.
