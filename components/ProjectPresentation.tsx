import React from 'react';

interface Props {
    slug: string;
    title: string;
    priority?: boolean;
}

/** Real desktop and mobile captures, framed in CSS without altering the interfaces. */
export default function ProjectPresentation({ slug, title, priority = false }: Props) {
    const frameCapture = (image: React.ReactElement) =>
        slug === 'cantocurb' ? <div className="presentation-hero-bleed">{image}</div> : image;

    return (
        <div className={`project-presentation presentation-${slug}`}>
            <div className="presentation-browser">
                <div className="presentation-chrome" aria-hidden="true"><span>● ● ●</span><span>{title}</span><span>↗</span></div>
                {frameCapture(<img src={`/img/projects/interfaces/${slug}-desktop.jpg`} alt={`${title} desktop website`} width="1280" height="720" loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" />)}
            </div>
            <div className="presentation-phone">
                {frameCapture(<img src={`/img/projects/interfaces/${slug}-mobile.jpg`} alt={`${title} mobile website`} width="390" height="844" loading={priority ? 'eager' : 'lazy'} decoding="async" />)}
            </div>
        </div>
    );
}
