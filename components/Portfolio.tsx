import React from 'react';
import ProjectPresentation from './ProjectPresentation';

const projects = [
    { slug: 'backbay', title: 'Back Bay Rentals', category: 'Golf Cart Rentals & Booking', url: 'https://backbaybuggies.com' },
    { slug: 'cantocurb', title: 'Can To Curb', category: 'Trash & Recycling Valet Services', url: 'https://cantocurb.com' },
    { slug: 'tmc', title: 'Tom Magill Construction', category: 'Custom Homes & Remodeling', url: 'https://tommagillconstruction.com' },
    { slug: 'golden-paver', title: 'Golden Paver Restorations', category: 'Paver Cleaning & Restoration', url: 'https://goldenpaver.com' },
    { slug: 'todesko', title: 'Lauren Todesko Bookkeeping', category: 'Professional Bookkeeping Services', url: 'https://todeskobookkeeping.com' },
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
                {projects.map((project, index) => (
                    <a key={project.url} href={project.url} target="_blank" rel="noopener noreferrer" className="gallery-project" aria-label={`View ${project.title} (opens in a new tab)`}>
                        <ProjectPresentation slug={project.slug} title={project.title} />
                        <div className="gallery-caption"><div><h3>{project.title}</h3><p>{project.category}</p></div><span className="project-number">0{index + 1}</span></div>
                    </a>
                ))}
            </div>
            <p className="portfolio-secondary">Also in the studio: <a href="https://hornlesshorse.com" target="_blank" rel="noopener noreferrer">Hornless Horse, an independent AI project ↗</a></p>
        </div>
    </section>
);
export default Portfolio;
