# Cape May Web Design

React and TypeScript website built with Vite and Tailwind CSS. The design preserves the dark coastal palette, cyan and blue accents, original logo, and headline.

## Local development

```sh
npm ci
npm run dev
```

Development runs at `http://localhost:3000`. No API key is needed to build or preview the site.

## Production verification

```sh
npm run lint
npm run build
npm run test:seo
npm run preview
```

`lint` checks TypeScript. Production preview runs at `http://localhost:4173`. Check desktop and mobile layouts, menu keyboard behavior, FAQ search, and contact validation. Do not submit test inquiries to the live contact endpoint without authorization.

## Structure

- `App.tsx`: routing and homepage sections.
- `components/`: navigation, services, projects, contact, blog and legal pages.
- `hooks/`: metadata, progressive reveal, scrolling and web vitals.
- `index.css`: Tailwind and shared coastal styles.
- `public/img/`: brand, portfolio and article images.
- `scripts/`: prerendering and SEO verification.

## Search-friendly static pages

The build prerenders every sitemap route into HTML. Vercel serves these with clean URLs. Unknown paths receive the custom `404.html` and a 404 status. Do not restore a catch-all homepage rewrite.

Metadata has one source: `seo.ts`, read by each route's `useSeo` call and written into the static head by `scripts/prerender.mjs` (the only head template is `index.html`). `public/llms.txt` mirrors the sitemap routes and must be updated with them. Shore Visibility is prepared in nav, footer, homepage, sitemap, and llms.txt but stays `noindex` with not-live copy until KJ approves public launch; do not deploy that state to production. React hydrates generated pages; development creates a client root when no prerendered markup exists.

Add new public routes to `scripts/render.tsx` and the sitemap generator in `vite.config.ts`. SEO checks verify rendered content and canonical URLs. Check the production browser preview for hydration errors after render-time changes.

## Design guidelines

Preserve the dark coastal theme and brand identity. Favor readable text, consistent spacing, visible project labels and restrained effects. Public-facing copy must not use em dashes.

The hero and contact form render immediately. Portfolio and article images use native lazy loading. Section reveals respect reduced motion. Anchor navigation transfers keyboard focus and clears the fixed header. The mobile drawer traps focus, closes with Escape, and scrolls on short screens.
