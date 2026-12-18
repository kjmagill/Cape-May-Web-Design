import React from 'react';
import ProjectPresentation from './ProjectPresentation';

const projects = [
    { slug: 'backbay', title: 'Back Bay Rentals', category: 'Golf Cart Rentals & Booking', url: 'https://backbaybuggies.com' },
    { slug: 'cantocurb', title: 'Can To Curb', category: 'Trash & Recycling Valet Services', url: 'https://cantocurb.com' },
    { slug: 'todesko', title: 'Todesko Bookkeeping', category: 'Professional Bookkeeping Services', url: 'https://todeskobookkeeping.com' },
    { slug: 'golden-paver', title: 'Golden Paver Restorations', category: 'Paver Cleaning & Restoration', url: 'https://goldenpaver.com' },
    { slug: 'tmc', title: 'Tom Magill Construction', category: 'Custom Homes & Remodeling', url: 'https://tommagillconstruction.com' },
];

const Portfolio: React.FC = () => (
    <section id="portfolio" className="editorial-portfolio" aria-labelledby="portfolio-heading">
        <div className="editorial-shell">
            <div className="editorial-section-head">
                <p className="editorial-label">01 / Selected work</p>
                <h2 id="portfolio-heading">Different businesses.<br /><span>Distinctly their own.</span></h2>
                <p>Custom websites and applications for businesses at the shore and beyond.</p>
            </div>
            <div className="project-gallery">
                {projects.map((project) => (
                    <a key={project.url} href={project.url} target="_blank" rel="noopener noreferrer" className="gallery-project" aria-label={`View ${project.title} (opens in a new tab)`}>
                        <ProjectPresentation slug={project.slug} title={project.title} />
                        <div className="gallery-caption"><div><h3>{project.title}</h3><p>{project.category}</p></div><span className="project-number" aria-hidden="true">↗</span></div>
                    </a>
                ))}
                <div className="portfolio-invite">
                    <p className="editorial-label">Your project</p>
                    <h3>What should your site do for your customers?</h3>
                    <a href="#contact-form" className="editorial-link">Talk it through <span aria-hidden="true">↘</span></a>
                </div>
            </div>
        </div>
    </section>
);
export default Portfolio;
