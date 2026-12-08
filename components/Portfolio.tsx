import React from 'react';
import { ArrowRightIcon } from './icons';

const projects = [
        {
            imgUrl: '/img/projects/vesper-interface.jpg',
            webpUrl: undefined,
            title: 'Vesper Painting',
            category: 'Residential Painting & Cabinet Refinishing',
            url: 'https://vesper-painting-v2.vercel.app/'
        },
        { 
            imgUrl: '/img/projects/backbay.jpg', 
            webpUrl: '/img/projects/backbay.webp',
            title: 'Back Bay Buggies', 
            category: 'Golf Cart Rentals & Booking', 
            url: 'https://backbaybuggies.com' 
        },
        { 
            imgUrl: '/img/projects/hornless.jpg', 
            webpUrl: '/img/projects/hornless.webp',
            title: 'Hornless Horse', 
            category: 'Radically transparent open-source models', 
            url: 'https://hornlesshorse.com' 
        },
        { 
            imgUrl: '/img/projects/cantocurb_project.png', 
            webpUrl: '/img/projects/cantocurb.webp',
            title: 'Can To Curb', 
            category: 'Trash and Recycling Valet Services', 
            url: 'https://cantocurb.com' 
        },
        { 
            imgUrl: '/img/projects/tmc_project.png', 
            webpUrl: '/img/projects/tmc.webp',
            title: 'Tom Magill Construction', 
            category: 'Premium Custom Home Building & Remodeling', 
            url: 'https://tommagillconstruction.com' 
        },
        { 
            imgUrl: '/img/projects/gp_social.png', 
            webpUrl: '/img/projects/golden-paver.webp',
            title: 'Golden Paver Restorations', 
            category: 'Paver Cleaning and Restoration Services', 
            url: 'https://goldenpaver.com' 
        },
        { 
            imgUrl: '/img/projects/todesko_banner.jpg', 
            webpUrl: '/img/projects/todesko.webp',
            title: 'Lauren Todesko Bookkeeping', 
            category: 'Professional Bookkeeping Services', 
            url: 'https://todeskobookkeeping.com' 
        },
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
                        <div className="gallery-image">
                            <picture>{project.webpUrl && <source srcSet={project.webpUrl} type="image/webp" />}<img src={project.imgUrl} alt={`${project.title} project artwork`} width="900" height="600" loading={index === 0 ? 'eager' : 'lazy'} decoding="async" /></picture>
                            <span className="project-visit" aria-hidden="true"><ArrowRightIcon className="w-6 h-6 -rotate-45" /></span>
                        </div>
                        <div className="gallery-caption"><div><h3>{project.title}</h3><p>{project.category}</p></div><span className="project-number">0{index + 1}</span></div>
                    </a>
                ))}
            </div>
        </div>
    </section>
);
export default Portfolio;
