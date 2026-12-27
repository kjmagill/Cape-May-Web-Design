import React from 'react';
import { blogPosts } from './blogPosts';
import BlogCard from './BlogCard';

// Show the 3 most recent posts
const recentPosts = blogPosts.slice(0, 3);

const Blog: React.FC = () => {
    // No schema here: post schema lives prerendered on /blog and each post.
    return (
        <section id="blog" className="studio-section journal" aria-labelledby="blog-heading">
            <div className="editorial-shell">
                <p className="editorial-label">08 / Journal</p>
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
