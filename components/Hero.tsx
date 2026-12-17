import React from 'react';
import { ArrowRightIcon } from './icons';
import ProjectPresentation from './ProjectPresentation';

const Hero: React.FC = () => (
    <section id="home" aria-labelledby="hero-heading" className="editorial-hero">
        <div className="editorial-shell">
            <div className="editorial-kicker"><span>Cape May roots. South Jersey reach.</span><span>Independent design & development</span></div>
            <div className="hero-composition"><h1 id="hero-heading">More than <br className="hero-break" />a website<span className="text-cyan-300">.</span><br /><span className="hero-outline">A growth engine.</span></h1>
            </div>
            <div className="hero-bottom">
                <p className="hero-note">Built with purpose.<br />Made for your business.</p>
                <div className="hero-intro">
                    <p>High-impact websites and AI-powered systems built to help South Jersey businesses grow.</p>
                    <a href="#contact-form" className="editorial-link">Start your project <ArrowRightIcon className="w-5 h-5" /></a>
                </div>
                <a href="#portfolio" className="hero-work-link"><span>Explore selected work</span><span aria-hidden="true">↓</span></a>
            </div>
            <div className="hero-feature">
                <ProjectPresentation slug="vesper" title="Vesper Painting" priority />
                <div className="feature-caption">
                    <span><strong>Vesper Painting</strong><span>Residential painting / Website design & development</span></span>
                    <span className="feature-status">Website coming soon</span>
                </div>
            </div>
        </div>
    </section>
);
export default Hero;
