import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { blogPosts } from './components/blogPosts';

export default defineConfig(() => {
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react(), tailwindcss(), {
        name: 'public-sitemap',
        generateBundle() {
          const origin = 'https://www.capemaywebdesign.com';
          // Shore Visibility is included as launch preparation while the page itself
          // stays noindex (launch gate in seo.ts). This branch must not deploy to
          // production until KJ approves launch and noindex is removed.
          const paths = ['/', '/blog', '/privacy', '/terms', '/shore-visibility', ...blogPosts.map(post => `/blog/${post.slug}`)];
          const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
          this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source:
            '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            + [...new Set(paths)].map(path => `  <url><loc>${escape(origin + path)}</loc></url>`).join('\n')
            + '\n</urlset>\n'
          });
        },
      }],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      // Single HTML entry: index.html is the only head template.
      // scripts/prerender.mjs generates every route (including 404) from it.
      // The old blog/privacy/terms shells and public/404.html were stale
      // homepage copies and were removed so heads cannot drift.
    };
});
