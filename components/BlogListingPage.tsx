import React, { useEffect } from 'react';
import Header from './Header';
import Footer from './Footer';
import { blogPosts } from './blogPosts';
import BlogCard from './BlogCard';
import { useSeo } from '../hooks/useSeo';

const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "name": "The Jersey Shore Business & Web Journal",
    "description": "A curated collection of web design trends, local SEO strategies, and digital marketing insights to help businesses in South Jersey succeed.",
    "publisher": {
        "@type": "Organization",
        "name": "Cape May Web Design",
        "logo": {
            "@type": "ImageObject",
            "url": "https://www.capemaywebdesign.com/img/logos/cmwd_logo.png"
        }
    },
    "blogPost": blogPosts.map(post => ({
        "@type": "BlogPosting",
        "headline": post.title,
        "author": {
            "@type": "Person",
            "name": post.author
        },
        "datePublished": post.date,
        "url": post.url,
        "image": post.imageUrl,
        "description": post.excerpt
    }))
};

const BlogListingPage: React.FC = () => {
    useSeo({
        title: 'Blog | Cape May Web Design',
        description: 'A curated collection of web design trends, local SEO strategies, and digital marketing insights to help businesses in South Jersey succeed.',
        keywords: 'web design blog, local SEO tips, digital marketing South Jersey, Cape May business growth, website strategy',
        canonicalUrl: 'https://www.capemaywebdesign.com/blog'
    });

    useEffect(() => {
        try {
            const script = document.createElement('script');
            script.type = 'application/ld+json';
            script.id = 'blog-listing-structured-data';
            script.innerHTML = JSON.stringify(jsonLd);
            document.head.appendChild(script);

            return () => {
                if (script.parentNode) {
                    script.parentNode.removeChild(script);
                }
            };
        } catch (error) {
            console.error("Failed to inject BlogListing JSON-LD script:", error);
        }
    }, []);

    return (
        <div className="bg-slate-900 min-h-screen text-slate-300">
            <Header />
            <main className="pt-32 md:pt-40 pb-24 md:pb-32">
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