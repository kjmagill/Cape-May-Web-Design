import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { pathToFileURL } from 'node:url';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { htmlToMarkdown } from './markdown.mjs';

// Render existing React pages at build time. No browser, API, or runtime server needed.
// Head values come from the route's useSeo object (seo.ts is the single
// source); this script writes every tag from that object and removes tags
// the object does not set, so no page inherits homepage leftovers.
await build({ configFile: false, plugins: [react()], build: { ssr: 'scripts/render.tsx', outDir: 'dist-ssr', rollupOptions: { output: { entryFileNames: 'render.mjs' } } } });
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
try {
  const { paths, render } = await import(pathToFileURL(path.resolve('dist-ssr/render.mjs')).href);
  const template = await readFile('dist/index.html', 'utf8');
  const markdownPages = [];
  for (const route of [...paths, '/404']) {
    const { html, metadata } = render(route);
    const ogTitle = metadata.ogTitle ?? metadata.title;
    const ogDescription = metadata.ogDescription ?? metadata.description;
    const image = metadata.ogImage ?? undefined;
    let page = template
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(metadata.title)}</title>`)
      .replace('<div id="root"></div>', `<div id="root">${html}</div>`);
    // [attribute, name, value]; undefined removes the tag entirely.
    for (const [attribute, name, value] of [
      ['name', 'description', metadata.description],
      ['property', 'og:title', ogTitle],
      ['name', 'twitter:title', ogTitle],
      ['property', 'og:description', ogDescription],
      ['name', 'twitter:description', ogDescription],
      ['property', 'og:type', metadata.ogType ?? 'website'],
      ['property', 'og:site_name', 'Cape May Web Design'],
      ['property', 'og:locale', 'en_US'],
      ['property', 'og:url', metadata.canonicalUrl],
      ['name', 'twitter:card', 'summary_large_image'],
      ['property', 'og:image', image],
      ['property', 'og:image:secure_url', image],
      ['property', 'og:image:width', image && metadata.ogImageWidth ? String(metadata.ogImageWidth) : undefined],
      ['property', 'og:image:height', image && metadata.ogImageHeight ? String(metadata.ogImageHeight) : undefined],
      ['property', 'og:image:alt', image ? metadata.ogImageAlt : undefined],
      ['name', 'twitter:image', image],
      ['name', 'twitter:image:alt', image ? metadata.ogImageAlt : undefined],
      ['name', 'robots', metadata.robots],
      ['property', 'article:published_time', metadata.articlePublishedTime],
      ['property', 'article:author', metadata.articleAuthor],
      // Removed site-wide: stuffed keywords, unverified X handle and fb:app_id.
      ['name', 'keywords', undefined],
      ['name', 'twitter:site', undefined],
      ['property', 'fb:app_id', undefined],
    ]) {
      const tag = new RegExp(`<meta ${attribute}="${name.replaceAll(':', '\\:')}"[^>]*>\\s*`);
      if (value === undefined) {
        page = page.replace(tag, '');
      } else if (tag.test(page)) {
        page = page.replace(tag, `<meta ${attribute}="${name}" content="${escape(value)}" />\n    `);
      } else {
        page = page.replace('</head>', `    <meta ${attribute}="${name}" content="${escape(value)}" />\n  </head>`);
      }
    }
    page = page.replace(/<link rel="canonical"[^>]*>/, metadata.canonicalUrl ? `<link rel="canonical" href="${escape(metadata.canonicalUrl)}" />` : '');
    // The template JSON-LD graph is homepage-only; other routes render their
    // own inline schema from components. Shore Visibility deliberately has
    // none until launch copy and pricing are approved (SEO_SPEC 5.3).
    if (route !== '/') {
      const headEnd = page.indexOf('</head>');
      page = page.slice(0, headEnd).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '') + page.slice(headEnd);
    }
    // Existing reveal animations must not conceal readable content without JavaScript.
    page = page.replace('</head>', '<noscript><style>#root .opacity-0{opacity:1!important;transform:none!important}</style></noscript></head>');
    if (route !== '/404' && !metadata.robots?.includes('noindex')) {
      const markdownPath = route === '/' ? '/index.md' : `${route}.md`;
      page = page.replace('</head>', `<link rel="alternate" type="text/markdown" href="https://www.capemaywebdesign.com${markdownPath}" /><link rel="describedby" type="text/plain" href="https://www.capemaywebdesign.com/llms.txt" /></head>`);
      markdownPages.push({ route, markdownPath, title: metadata.title, description: metadata.description, markdown: htmlToMarkdown(html, metadata) });
    }
    const output = route === '/' ? 'dist/index.html' : `dist${route}.html`;
    await mkdir(path.dirname(output), { recursive: true });
    await writeFile(output, page);
  }
  // One canonical HTML file per route; Vercel cleanUrls serves these paths directly.
  for (const route of ['blog', 'privacy', 'terms']) await rm(`dist/${route}/index.html`, { force: true });
  for (const page of markdownPages) {
    const output = `dist${page.markdownPath}`;
    await mkdir(path.dirname(output), { recursive: true });
    await writeFile(output, page.markdown);
  }
  const llms = ['# Cape May Web Design', '', '> Premium web design for Cape May County and South Jersey businesses. Websites, branding, and local visibility built to turn visitors into calls.', '', '## Pages', '', ...markdownPages.map(page => `- [${page.title}](https://www.capemaywebdesign.com${page.markdownPath}): ${page.description}`), '', '## Shore Visibility Score', '', '- [Shore Visibility Score](https://www.capemaywebdesign.com/shore-visibility): Not live yet. Example report for a made-up business only, nothing typed there is sent or saved.', '', '## Optional', '', '- [Full site Markdown](https://www.capemaywebdesign.com/llms-full.txt): Every public page in one file.', ''].join('\n');
  await writeFile('dist/llms.txt', llms);
  await writeFile('dist/llms-full.txt', markdownPages.map(page => page.markdown).join('\n---\n\n'));
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(route => `  <url><loc>https://www.capemaywebdesign.com${route === '/' ? '/' : route}</loc></url>`).join('\n')}\n</urlset>\n`);
  console.log(`Prerendered ${paths.length} pages, a custom 404, ${markdownPages.length} Markdown mirrors, llms.txt, and sitemap.`);
} finally {
  await rm('dist-ssr', { recursive: true, force: true });
}
