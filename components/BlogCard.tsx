import type { BlogPost } from './blogPosts';

export default function BlogCard({ post }: { post: BlogPost }) {
    return (
        <a className="journal-entry" href={'/blog/' + post.slug}>
            <span>{post.author}</span>
            <h3>{post.title}</h3>
            <span>{post.readingTime}</span>
            <span aria-hidden="true">→</span>
        </a>
    );
}
