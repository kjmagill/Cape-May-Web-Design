import type { SeoProps } from './hooks/useSeo';

/*
  Single source of truth for page metadata (integration SEO_SPEC section 3).
  Every route's useSeo call reads from here; scripts/prerender.mjs writes the
  same values into the static head, and hooks/useSeo.tsx applies them on the
  client without downgrading prerendered tags. index.html carries the home
  values as its static fallback only. No keywords meta anywhere.
*/

export const SITE_ORIGIN = 'https://www.capemaywebdesign.com';
export const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`;

// Actual file is 1200x675 (verified), not 1200x630. Alt describes the image
// itself: a lighthouse at night, no logo or slogan text in the frame.
export const HOME_OG_IMAGE = `${SITE_ORIGIN}/img/projects/og.jpg`;
export const HOME_OG_IMAGE_ALT =
  'Aerial night view of a lighthouse shining its beam over a curved shoreline with houses and ponds.';
export const HOME_OG_IMAGE_WIDTH = 1200;
export const HOME_OG_IMAGE_HEIGHT = 675;

const homeImage = {
  ogImage: HOME_OG_IMAGE,
  ogImageAlt: HOME_OG_IMAGE_ALT,
  ogImageWidth: HOME_OG_IMAGE_WIDTH,
  ogImageHeight: HOME_OG_IMAGE_HEIGHT,
};

export const PAGE_SEO: Record<'home' | 'blog' | 'privacy' | 'terms' | 'shoreVisibility' | 'notFound', SeoProps> = {
  home: {
    title: 'Web Design in Cape May County, NJ | Cape May Web Design',
    description:
      'Custom websites, brand identity, and local SEO for Cape May County and South Jersey businesses. Built to help customers find you, choose you, and get in touch.',
    ogTitle: 'Cape May Web Design: Custom Websites for South Jersey',
    ogDescription:
      'Custom websites, brand identity, and local SEO for businesses in Cape May County and South Jersey.',
    ogType: 'website',
    ...homeImage,
    canonicalUrl: `${SITE_ORIGIN}/`,
  },
  blog: {
    title: 'Web Design and Local SEO Journal | Cape May Web Design',
    description:
      'Plain advice on websites, Google listings, reviews, and local SEO for small businesses in Cape May County and South Jersey.',
    ogType: 'website',
    ...homeImage,
    canonicalUrl: `${SITE_ORIGIN}/blog`,
  },
  privacy: {
    title: 'Privacy Policy | Cape May Web Design',
    description:
      'How Cape May Web Design collects, uses, and safeguards the personal information you share through this website.',
    ogType: 'website',
    ...homeImage,
    canonicalUrl: `${SITE_ORIGIN}/privacy`,
  },
  terms: {
    title: 'Terms of Service | Cape May Web Design',
    description: 'The terms that apply when you use the Cape May Web Design website and services.',
    ogType: 'website',
    ...homeImage,
    canonicalUrl: `${SITE_ORIGIN}/terms`,
  },
  shoreVisibility: {
    // LAUNCH GATE: noindex stays until KJ approves public launch, live form
    // handling, and pricing display. Canonical, OG, sitemap entry, nav,
    // footer, and llms.txt are prepared in this integration branch, which
    // must not deploy to production in this state. At launch: remove robots
    // here and the client effect in ShoreVisibilityPage, swap in the launch
    // title/description/OG copy from SEO_SPEC 3.8, replace every "Not live
    // yet" line, and add FAQPage/Service schema from final live copy.
    // Preview copy below stays honest: not live, example report.
    title: 'Shore Visibility Score | Cape May Web Design',
    description:
      'Free Shore Visibility Score out of 100, checked by a real person against local competitors, with your biggest fixes. Not live yet. Example report, made-up business.',
    ogTitle: 'Shore Visibility Score: Can Customers Find You on Google?',
    ogDescription:
      'A free score out of 100, checked by a real person against nearby competitors, with the fixes that matter most. Not live yet. Example report, made-up business.',
    ogType: 'website',
    ogImage: `${SITE_ORIGIN}/img/projects/shore-visibility-og.jpg`,
    ogImageAlt:
      'Shore Visibility Score example report showing a score of 58 out of 100 for a made-up business.',
    ogImageWidth: 1200,
    ogImageHeight: 630,
    canonicalUrl: `${SITE_ORIGIN}/shore-visibility`,
    robots: 'noindex, nofollow',
  },
  notFound: {
    title: 'Page Not Found | Cape May Web Design',
    description:
      'This page could not be found. Explore Cape May Web Design services, read the journal, or contact us about your project.',
    ogType: 'website',
    ogImage: null,
    robots: 'noindex,follow',
  },
};

export interface BlogPostSeo {
  title: string;
  description: string;
  publishedTime: string;
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
}

// Keyed by slug in components/blogPosts.tsx. Titles/descriptions per
// SEO_SPEC 3.3-3.5; image dimensions and alt text verified against the
// actual files in public/img/blog/.
export const BLOG_POST_SEO: Record<string, BlogPostSeo> = {
  'local-seo-what-it-is-and-why-you-need-it': {
    title: 'Local SEO for Small Businesses: A Plain Guide | CMWD',
    description:
      'What local SEO is, why it matters, and the first steps: your Google Business Profile, reviews, and clear services and towns on your website.',
    publishedTime: '2024-07-15',
    image: `${SITE_ORIGIN}/img/blog/local-SEO.webp`,
    imageAlt:
      'Illustration titled "What is local SEO? Guide to ranking in local search results" with a map pin over a street map and a search bar.',
    imageWidth: 1280,
    imageHeight: 720,
  },
  'how-to-improve-your-local-seo': {
    title: 'How to Improve Your Local SEO | Cape May Web Design',
    description:
      'Practical ways to improve local SEO: Google Business Profile details, consistent listings, local content, phone friendly pages, and structured data.',
    publishedTime: '2024-06-19',
    image: `${SITE_ORIGIN}/img/blog/google-ranking.png`,
    imageAlt:
      'Graphic with the words "Google Ranking" and "SEO" under a magnifying glass, beside rising colored bars and a red upward arrow.',
    imageWidth: 1280,
    imageHeight: 718,
  },
  'how-to-build-an-online-presence-for-small-business': {
    title: 'How to Build an Online Presence | Cape May Web Design',
    description:
      'The basics of a strong online presence for a small business: a clear website, consistent branding, the right social channels, and steady reviews.',
    publishedTime: '2024-02-23',
    image: `${SITE_ORIGIN}/img/blog/online-presence.jpg`,
    imageAlt:
      'The words "Online Presence" surrounded by hand-drawn charts and icons, with a large red arrow rising across the image.',
    imageWidth: 1280,
    imageHeight: 704,
  },
};
