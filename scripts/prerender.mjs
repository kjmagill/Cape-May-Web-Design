import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { pathToFileURL } from 'node:url';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { htmlToMarkdown } from './markdown.mjs';

// Render existing React pages at build time. No browser, API, or runtime server needed.
await build({ configFile: false, plugins: [react()], build: { ssr: 'scripts/render.tsx', outDir: 'dist-ssr', rollupOptions: { output: { entryFileNames: 'render.mjs' } } } });
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
try {
  const { paths, render } = await import(pathToFileURL(path.resolve('dist-ssr/render.mjs')).href);
  const template = await readFile('dist/index.html', 'utf8');
  const markdownPages = [];
  for (const route of [...paths, '/404']) {
    const { html, metadata } = render(route);
    let page = template
      .replace(/<script id="seo-metadata"[\s\S]*?<\/script>/, '')
      .replace(/<!-- Initial SEO Metadata Loader -->\s*<script>[\s\S]*?<\/script>/, '')
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(metadata.title)}</title>`)
      .replace('<div id="root"></div>', `<div id="root">${html}</div>`);
    const image = metadata.ogImage || 'https://www.capemaywebdesign.com/img/projects/og.jpg';
    for (const [attribute, name, value] of [
      ['name', 'description', metadata.description], ['property', 'og:title', metadata.title],
      ['name', 'twitter:title', metadata.title], ['property', 'og:description', metadata.description],
      ['name', 'twitter:description', metadata.description], ['property', 'og:image', image],
      ['name', 'twitter:image', metadata.twitterImage || image],
      ['property', 'og:url', metadata.canonicalUrl || ''],
    ]) {
      page = page.replace(new RegExp(`<meta ${attribute}="${name}"[^>]*>`), `<meta ${attribute}="${name}" content="${escape(value)}" />`);
    }
    page = page.replace(/<link rel="canonical"[^>]*>/, metadata.canonicalUrl ? `<link rel="canonical" href="${escape(metadata.canonicalUrl)}" />` : '');
    if (route !== '/') page = page.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
    if (route === '/404') page = page.replace('</head>', '<meta name="robots" content="noindex,follow" /></head>');
    // Existing reveal animations must not conceal readable content without JavaScript.
    page = page.replace('</head>', '<noscript><style>#root .opacity-0{opacity:1!important;transform:none!important}</style></noscript></head>');
    if (route !== '/404') {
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
  const llms = ['# Cape May Web Design', '', '> Premium web design for Cape May County and South Jersey businesses. Websites, branding, and local visibility built to turn visitors into calls.', '', '## Pages', '', ...markdownPages.map(page => `- [${page.title}](https://www.capemaywebdesign.com${page.markdownPath}): ${page.description}`), '', '## Optional', '', '- [Full site Markdown](https://www.capemaywebdesign.com/llms-full.txt): Every public page in one file.', ''].join('\n');
  await writeFile('dist/llms.txt', llms);
  await writeFile('dist/llms-full.txt', markdownPages.map(page => page.markdown).join('\n---\n\n'));
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(route => `  <url><loc>https://www.capemaywebdesign.com${route === '/' ? '/' : route}</loc></url>`).join('\n')}\n</urlset>\n`);
  console.log(`Prerendered ${paths.length} pages, a custom 404, ${markdownPages.length} Markdown mirrors, llms.txt, and sitemap.`);
} finally {
  await rm('dist-ssr', { recursive: true, force: true });
}
