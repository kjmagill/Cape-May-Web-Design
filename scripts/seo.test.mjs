import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

const origin = 'https://www.capemaywebdesign.com';
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);

const metaContent = (html, attribute, name) =>
  html.match(new RegExp(`<meta ${attribute}="${name}" content="([^"]*)"`))?.[1];
const titleOf = html => html.match(/<title>([^<]*)<\/title>/)?.[1];

const pages = new Map();
for (const url of urls) {
  const route = new URL(url).pathname;
  pages.set(url, await readFile(route === '/' ? 'dist/index.html' : `dist${route}.html`, 'utf8'));
}

for (const url of urls) {
  test(`crawlable page and canonical: ${url}`, () => {
    const route = new URL(url).pathname;
    const html = pages.get(url);
    assert.match(html, /<h1[\s>]/);
    assert.match(html, /<main[\s>]/);
    assert.ok(html.includes(`rel="canonical" href="${url}"`));
    assert.equal([...html.matchAll(/rel="canonical"/g)].length, 1);
    assert.ok(!html.includes('id="seo-metadata"'));
    assert.ok(!html.includes('<div id="root"></div>'));
    if (route.startsWith('/blog/')) {
      assert.ok(!html.includes(`rel="canonical" href="${origin}/"`));
      assert.match(html, /<title>(?!Cape May Web Design \|)[^<]+<\/title>/);
    }
  });

  test(`head metadata complete and consistent: ${url}`, () => {
    const html = pages.get(url);
    const title = titleOf(html);
    const description = metaContent(html, 'name', 'description');
    assert.ok(title && title.length <= 60, `title length: ${title}`);
    assert.ok(description, 'description present');
    // Legal pages are deliberately shorter (SEO_SPEC section 3).
    if (!url.endsWith('/privacy') && !url.endsWith('/terms')) {
      assert.ok(description.length >= 110 && description.length <= 175, `description length ${description.length}: ${url}`);
    }
    assert.equal(metaContent(html, 'property', 'og:url'), url, 'og:url equals canonical');
    assert.ok(metaContent(html, 'property', 'og:title'));
    assert.ok(metaContent(html, 'property', 'og:description'));
    assert.equal(metaContent(html, 'name', 'twitter:title'), metaContent(html, 'property', 'og:title'));
    assert.equal(metaContent(html, 'name', 'twitter:description'), metaContent(html, 'property', 'og:description'));
    const image = metaContent(html, 'property', 'og:image');
    assert.ok(image?.startsWith('https://'), `og:image absolute: ${image}`);
    assert.equal(metaContent(html, 'name', 'twitter:image'), image);
    assert.ok(metaContent(html, 'property', 'og:image:alt'), 'og:image:alt present');
    assert.equal(metaContent(html, 'name', 'twitter:image:alt'), metaContent(html, 'property', 'og:image:alt'));
    assert.ok(metaContent(html, 'property', 'og:image:width'));
    assert.ok(metaContent(html, 'property', 'og:image:height'));
    assert.equal(metaContent(html, 'name', 'keywords'), undefined, 'no keywords meta');
    assert.equal(metaContent(html, 'name', 'twitter:site'), undefined, 'no unverified twitter:site');
    assert.equal(metaContent(html, 'property', 'fb:app_id'), undefined, 'no unverified fb:app_id');
    // Verification metas must survive every head rewrite.
    assert.ok(metaContent(html, 'name', 'google-site-verification'), 'google verification kept');
    assert.ok(metaContent(html, 'name', 'facebook-domain-verification'), 'facebook verification kept');
    for (const value of [title, description, metaContent(html, 'property', 'og:title'), metaContent(html, 'property', 'og:description')]) {
      assert.ok(!value.includes('—'), `no em dash in metadata: ${value}`);
    }
    // No empty meta content anywhere in the head.
    const head = html.slice(0, html.indexOf('</head>'));
    assert.ok(!/content=""/.test(head), 'no empty meta content');
  });
}

test('titles and descriptions are unique across sitemap pages', () => {
  const titles = [...pages.values()].map(titleOf);
  assert.equal(new Set(titles).size, titles.length, titles.join(' | '));
  const descriptions = [...pages.values()].map(html => metaContent(html, 'name', 'description'));
  assert.equal(new Set(descriptions).size, descriptions.length);
});

test('shore visibility launch gate: prepared but noindex, honest copy', () => {
  const url = `${origin}/shore-visibility`;
  assert.ok(urls.includes(url), 'sitemap entry prepared');
  const html = pages.get(url);
  assert.equal(metaContent(html, 'name', 'robots'), 'noindex, nofollow');
  assert.match(metaContent(html, 'name', 'description'), /Not live yet/);
  assert.match(html, /Not live yet/);
  assert.ok(!html.includes('application/ld+json'), 'no schema until live copy and pricing are approved');
  // Reachable from shared chrome and homepage feature.
  const home = pages.get(`${origin}/`);
  assert.match(home, /href="\/shore-visibility"/);
  assert.match(home, /id="shore-visibility"/);
  assert.match(home, /03 \/ Free score/);
  assert.match(home, /09 \/ Contact/);
});

test('homepage schema matches visible services, no fake SearchAction', () => {
  const home = pages.get(`${origin}/`);
  assert.ok(!home.includes('SearchAction'));
  assert.ok(!home.includes('openingHours'));
  assert.ok(!home.includes('priceRange'));
  assert.ok(!home.includes('08204'));
  for (const name of ['Custom Website Design', 'Brand Strategy & Identity', 'Local SEO & Marketing', 'AI & Business Automation']) {
    assert.ok(home.includes(name), name);
  }
  // FAQ schema is generated from the visible questions, including the Shore link sentence.
  assert.match(home, /request a free Shore Visibility Score/);
});

test('blog schema is prerendered with canonical URLs and ISO dates', () => {
  const listing = pages.get(`${origin}/blog`);
  assert.match(listing, /application\/ld\+json/);
  assert.ok(!listing.includes('"url":"https://www.crowdspring.com'));
  for (const url of urls.filter(u => u.includes('/blog/'))) {
    const html = pages.get(url);
    assert.equal(metaContent(html, 'property', 'og:type'), 'article');
    assert.match(metaContent(html, 'property', 'article:published_time'), /^\d{4}-\d{2}-\d{2}$/);
    assert.match(html, /summarizes an article by/);
    assert.ok(html.includes(`"url":"${url}"`));
  }
});

test('unknown routes are not rewritten to homepage', async () => {
  const config = JSON.parse(await readFile('vercel.json', 'utf8'));
  assert.equal(config.rewrites, undefined);
  assert.equal(config.cleanUrls, true);
  const html = await readFile('dist/404.html', 'utf8');
  assert.match(html, /Page not found/);
  assert.match(html, /noindex,follow/);
  assert.doesNotMatch(html, /rel="canonical"/);
  assert.equal(metaContent(html, 'property', 'og:url'), undefined);
  assert.equal(metaContent(html, 'property', 'og:image'), undefined);
  assert.ok(!urls.some(url => url.endsWith('/404')));
});

test('robots and llms files', async () => {
  const robots = await readFile('dist/robots.txt', 'utf8');
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Sitemap: https:\/\/www\.capemaywebdesign\.com\/sitemap\.xml/);
  const llms = await readFile('dist/llms.txt', 'utf8');
  assert.match(llms, /# Cape May Web Design/);
  assert.match(llms, /shore-visibility/);
  assert.match(llms, /Not live yet/);
  assert.ok(!llms.includes('$247') && !llms.includes('$69'), 'no unapproved pricing in llms.txt');
  assert.ok(!llms.includes('—'), 'no em dash in llms.txt');
});

// --- Fix-loop additions (VERIFY.md defect 8): JSON-LD parse, em dash body
// sweep, internal-link resolution, aria-current, eyebrow order. ---
const notFoundHtml = await readFile('dist/404.html', 'utf8');
const allPages = [...pages.entries(), [`${origin}/404 (not in sitemap)`, notFoundHtml]];

const decodeEntities = text => text
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
const textOf = fragment => decodeEntities(fragment.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, ' '))
  .replace(/\s+/g, ' ').trim();
const h1Text = html => textOf(html.match(/<h1[\s>][\s\S]*?<\/h1>/)?.[0] ?? '');
const jsonLdBlocks = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map(match => match[1]);

test('all JSON-LD parses, expected blocks per route, names match visible H1', () => {
  const expectedBlocks = new Map([
    [`${origin}/`, 2], [`${origin}/blog`, 1], [`${origin}/privacy`, 0],
    [`${origin}/terms`, 0], [`${origin}/shore-visibility`, 0],
  ]);
  for (const [url, html] of allPages) {
    const blocks = jsonLdBlocks(html);
    const expected = url.includes('/blog/') ? 1 : expectedBlocks.get(url) ?? 0;
    assert.equal(blocks.length, expected, `JSON-LD block count: ${url}`);
    for (const block of blocks) {
      const data = JSON.parse(block); // throws on invalid JSON-LD
      assert.equal(data['@context'], 'https://schema.org', url);
      assert.ok(data['@type'] || Array.isArray(data['@graph']), `typed or graph: ${url}`);
      for (const node of data['@graph'] ?? [data]) assert.ok(node['@type'], `node typed: ${url}`);
    }
  }
  const listing = pages.get(`${origin}/blog`);
  const blog = JSON.parse(jsonLdBlocks(listing)[0]);
  assert.equal(blog['@type'], 'Blog');
  assert.equal(blog.name, h1Text(listing), 'blog schema name matches visible H1 exactly');
  for (const url of urls.filter(u => u.includes('/blog/'))) {
    const html = pages.get(url);
    const graph = JSON.parse(jsonLdBlocks(html)[0])['@graph'];
    const posting = graph.find(node => node['@type'] === 'BlogPosting');
    assert.ok(posting, url);
    assert.equal(posting.headline, h1Text(html), `headline matches H1: ${url}`);
    assert.ok(posting.author?.name, `article author in schema: ${url}`);
  }
});

test('no em dash anywhere in prerendered page bodies', () => {
  for (const [url, html] of allPages) {
    assert.ok(!html.includes('—'), `em dash found: ${url}`);
  }
});

test('internal links and assets resolve, anchors exist', async () => {
  const broken = [];
  const htmlByRoute = new Map([...pages.entries()].map(([url, html]) => [new URL(url).pathname, html]));
  const fileExists = async path => { try { await access(path); return true; } catch { return false; } };
  for (const [url, html] of allPages) {
    const refs = [...html.matchAll(/(?:href|src)="([^"]*)"/g)].map(match => match[1]);
    for (const ref of refs) {
      if (/^(https?:|mailto:|tel:|data:|\/\/)/.test(ref)) continue;
      const [pathAndQuery, anchor] = ref.split('#');
      const path = pathAndQuery.split('?')[0];
      if (path === '') { // same-page anchor
        if (anchor && !anchor.startsWith('/') && !html.includes(`id="${anchor}"`)) {
          broken.push(`${url} -> ${ref} (missing id)`);
        }
        continue;
      }
      if (!path.startsWith('/')) { broken.push(`${url} -> ${ref} (relative ref)`); continue; }
      const candidates = path === '/'
        ? ['dist/index.html']
        : [`dist${path}`, `dist${path}.html`, `dist${path}/index.html`];
      let resolved = false;
      for (const candidate of candidates) if (await fileExists(candidate)) { resolved = true; break; }
      if (!resolved) { broken.push(`${url} -> ${ref} (no file)`); continue; }
      // Plain anchors must exist on the target page; hash routes (#/start) are app views.
      if (anchor && !anchor.startsWith('/')) {
        const target = htmlByRoute.get(path);
        if (target && !target.includes(`id="${anchor}"`)) broken.push(`${url} -> ${ref} (missing id)`);
      }
    }
  }
  assert.deepEqual(broken, []);
  // VERIFY.md defect 4: 404 services link goes to the services section.
  assert.match(notFoundHtml, /<a href="\/#services"[^>]*>Explore our services<\/a>/);
});

test('aria-current marks Shore and Blog in desktop nav and drawer only', () => {
  const currentHrefs = html => [...html.matchAll(/<a href="([^"]*)" aria-current="page"/g)].map(m => m[1]);
  assert.deepEqual(currentHrefs(pages.get(`${origin}/shore-visibility`)),
    ['/shore-visibility', '/shore-visibility']);
  assert.deepEqual(currentHrefs(pages.get(`${origin}/blog`)), ['/blog', '/blog']);
  for (const url of [`${origin}/`, `${origin}/privacy`, `${origin}/terms`]) {
    assert.deepEqual(currentHrefs(pages.get(url)), [], url);
  }
  assert.deepEqual(currentHrefs(notFoundHtml), []);
});

test('homepage eyebrows run 01 to 09 in order', () => {
  const home = pages.get(`${origin}/`);
  // 06 is an h2 with the same class; the rest are p elements.
  const eyebrows = [...home.matchAll(/class="editorial-label"[^>]*>(\d{2} \/ [^<]+)</g)].map(m => m[1]);
  assert.deepEqual(eyebrows, [
    '01 / Selected work', '02 / Services', '03 / Free score', '04 / Why us',
    '05 / Process', '06 / Client notes', '07 / FAQ', '08 / Journal', '09 / Contact',
  ]);
});

test('skip link, main landmark, fail-safe media, no Top 3 phrasing', () => {
  for (const [url, html] of allPages) {
    assert.equal([...html.matchAll(/Skip to main content/g)].length, 1, `one skip link: ${url}`);
    assert.ok(html.includes('id="main-content"'), `main id: ${url}`);
    assert.ok(!/cape-light\.svg"[^>]*loading="lazy"/.test(html), `lighthouse not lazy: ${url}`);
    assert.ok(!/top\s*3|top three|3 fixes/i.test(html), `no Top 3 phrasing: ${url}`);
    for (const img of html.matchAll(/<img[^>]*cmwd_logo_w_text\.png[^>]*>/g)) {
      assert.match(img[0], /width="1080"/, `logo width: ${url}`);
      assert.match(img[0], /height="298"/, `logo height: ${url}`);
    }
  }
});

test('every public page has a Markdown mirror linked from llms.txt', async () => {
  const llms = await readFile('dist/llms.txt', 'utf8');
  const full = await readFile('dist/llms-full.txt', 'utf8');
  assert.match(llms, /^# Cape May Web Design/);
  for (const url of urls.filter(u => !u.endsWith('/shore-visibility'))) {
    const route = new URL(url).pathname;
    const markdownPath = route === '/' ? '/index.md' : `${route}.md`;
    const markdown = await readFile(`dist${markdownPath}`, 'utf8');
    assert.match(markdown, /^# /);
    assert.ok(markdown.includes(`Canonical: ${url}`), markdownPath);
    assert.ok(llms.includes(`${origin}${markdownPath}`), markdownPath);
    assert.ok(full.includes(`Canonical: ${url}`), markdownPath);
    const html = await readFile(route === '/' ? 'dist/index.html' : `dist${route}.html`, 'utf8');
    assert.ok(html.includes(`rel="alternate" type="text/markdown" href="${origin}${markdownPath}"`), route);
    assert.ok(html.includes(`rel="describedby" type="text/plain" href="${origin}/llms.txt"`), route);
  }
  // Shore Visibility is noindex and not live: no Markdown mirror, and no
  // unapproved pricing in llms files, until KJ approves launch.
  await assert.rejects(readFile('dist/shore-visibility.md', 'utf8'));
  assert.ok(!full.includes('Canonical: https://www.capemaywebdesign.com/shore-visibility'), 'no shore mirror in llms-full');
  assert.ok(!llms.includes('$247') && !full.includes('$247'), 'no unapproved pricing in llms files');
});
