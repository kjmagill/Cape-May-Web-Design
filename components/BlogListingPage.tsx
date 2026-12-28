import React from 'react';
import Header from './Header';
import Footer from './Footer';
import { blogPosts } from './blogPosts';
import BlogCard from './BlogCard';
import { useSeo } from '../hooks/useSeo';
import { PAGE_SEO, BLOG_POST_SEO, SITE_ORIGIN, ORGANIZATION_ID } from '../seo';

// Prerendered inline (not client-injected). Post URLs are the canonical
// capemaywebdesign.com URLs, never the external publisher URLs; each post is
// a labeled summary of its source article (see BlogPostPage attribution).
const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    // Name matches the visible H1 exactly, final period included (SEO_SPEC 5.2).
    name: 'The Jersey Shore Business & Web Journal.',
    description: PAGE_SEO.blog.description,
    url: `${SITE_ORIGIN}/blog`,
    publisher: { '@id': ORGANIZATION_ID },
    blogPost: blogPosts.map(post => ({
        '@type': 'BlogPosting',
        headline: post.title,
        author: { '@type': 'Person', name: post.author },
        datePublished: BLOG_POST_SEO[post.slug].publishedTime,
        url: `${SITE_ORIGIN}/blog/${post.slug}`,
        image: BLOG_POST_SEO[post.slug].image,
        description: BLOG_POST_SEO[post.slug].description,
        isBasedOn: post.url,
    })),
};

const BlogListingPage: React.FC = () => {
    useSeo(PAGE_SEO.blog);

    return (
        <div className="bg-slate-900 min-h-screen text-slate-300">
            <Header pathname="/blog" />
            <main id="main-content" className="pt-32 md:pt-40 pb-24 md:pb-32">
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
                <div className="editorial-shell journal">
                    <p className="editorial-label">Cape May Web Design / Journal</p>
                    <h1>The Jersey Shore<br />Business &amp; Web Journal.</h1>
                    {blogPosts.map(post => <div key={post.slug}><BlogCard post={post} /></div>)}
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default BlogListingPage;
