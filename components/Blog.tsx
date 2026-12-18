import React from 'react';
import { blogPosts } from './blogPosts';
import BlogCard from './BlogCard';

// Show the 3 most recent posts
const recentPosts = blogPosts.slice(0, 3);

const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": recentPosts.map((post, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "item": {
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
        }
    }))
};

const Blog: React.FC = () => {

    React.useEffect(() => {
        try {
            const script = document.createElement('script');
            script.type = 'application/ld+json';
            script.id = 'blog-structured-data';
            script.innerHTML = JSON.stringify(jsonLd);
            document.head.appendChild(script);

            return () => {
                if (script.parentNode) {
                    script.parentNode.removeChild(script);
                }
            };
        } catch (error) {
            console.error("Failed to inject Blog JSON-LD script:", error);
        }
    }, []);

    return (
        <section id="blog" className="studio-section journal" aria-labelledby="blog-heading">
            <div className="editorial-shell">
                <p className="editorial-label">07 / Journal</p>
                <div className="journal-head">
                    <h2 id="blog-heading">Reading list.</h2>
                    <a className="editorial-link" href="/blog">Visit the journal <span aria-hidden="true">→</span></a>
                </div>
                {recentPosts.map(post => <div key={post.slug}><BlogCard post={post} /></div>)}
            </div>
        </section>
    );
};
export default Blog;
