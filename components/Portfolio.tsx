import React from 'react';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver';
import { ArrowRightIcon } from './icons';

const PortfolioItem: React.FC<{ imgUrl: string; webpUrl?: string; title: string; category: string }> = ({ imgUrl, webpUrl, title, category }) => (
    <div className="group flex flex-col h-full">
        <div className="relative overflow-hidden rounded-2xl aspect-[3/2] bg-slate-800 border border-slate-700/60 transition-colors duration-300 group-hover:border-cyan-400/50 group-focus-within:border-cyan-400/50">
            <picture>
                {webpUrl && <source srcSet={webpUrl} type="image/webp" />}
                <img src={imgUrl} alt={`${title} website`} loading="lazy" decoding="async" width="900" height="600" className="w-full h-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.03]" />
            </picture>
        </div>
        <div className="mt-5 px-1 flex items-start justify-between gap-4">
            <div>
                <h3 className="text-white text-xl font-semibold tracking-tight">{title}</h3>
                <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">{category}</p>
            </div>
            <span aria-hidden="true" className="shrink-0 w-9 h-9 rounded-full border border-slate-700 flex items-center justify-center text-cyan-300 transition-colors group-hover:border-cyan-400 group-hover:bg-cyan-400/10"><ArrowRightIcon className="w-4 h-4 -rotate-45" /></span>
        </div>
    </div>
);

const Portfolio: React.FC = () => {
    const [sectionRef, isVisible] = useIntersectionObserver<HTMLElement>({ threshold: 0.2, triggerOnce: true });

    const projects = [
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

    return (
        <section 
            id="portfolio" 
            ref={sectionRef}
            className="py-16 md:py-24 bg-slate-900"
            aria-labelledby="portfolio-heading"
        >
            <div className="container mx-auto px-6 max-w-7xl">
                <div 
                    className={`text-center mb-10 md:mb-14 transition-all duration-500 ease-out ${
                        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                    }`}
                >
                    {/* 3. Pre-header accent framing matching the logo's custom line elements */}
                    <div className="flex items-center justify-center gap-3.5 mb-4">
                        <span className="h-[1px] w-8 bg-gradient-to-r from-transparent to-cyan-500"></span>
                        <span className="font-mono text-xs sm:text-sm font-bold tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-400 uppercase inline-block font-outfit">
                            Selected Projects
                        </span>
                        <span className="h-[1px] w-8 bg-gradient-to-l from-transparent to-cyan-500"></span>
                    </div>
                    <h2 id="portfolio-heading" className="text-4xl sm:text-5xl font-black text-white italic tracking-tight">Our Recent Work</h2>
                    <p className="text-slate-400 mt-4 text-lg max-w-2xl mx-auto leading-relaxed">Custom websites and applications for businesses at the shore and beyond.</p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {projects.map((project, index) => (
                        <a
                            key={index}
                            href={project.url}
                            target={project.url.startsWith('http') ? '_blank' : '_self'}
                            rel={project.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                            className={`block transition-all duration-500 ease-out rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-slate-800 ${
                                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                            }`}
                            style={{ transitionDelay: `${index * 45}ms` }}
                            aria-label={`View ${project.title} (opens in a new tab)`}
                        >
                            <PortfolioItem {...project} />
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Portfolio;