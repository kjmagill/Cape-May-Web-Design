import React from 'react';
import { ArrowRightIcon } from './icons';

const Hero: React.FC = () => (
    <section id="home" aria-labelledby="hero-heading" className="editorial-hero">
        <div className="editorial-shell">
            <div className="editorial-kicker"><span>Cape May roots. South Jersey reach.</span><span>Independent design & development</span></div>
            <div className="hero-composition"><h1 id="hero-heading">More than<br />a website<span className="text-cyan-300">.</span><br /><span className="hero-outline">A growth engine.</span></h1>
                <a className="hero-feature" href="https://vesper-painting-v2.vercel.app/" target="_blank" rel="noopener noreferrer" aria-label="View Vesper Painting (opens in a new tab)">
                    <img src="/img/projects/vesper-interface.jpg" alt="Vesper Painting website showing its navigation and exterior painting homepage" width="1280" height="720" fetchPriority="high" />
                    <span><span>Featured / Vesper Painting</span><ArrowRightIcon className="w-4 h-4 -rotate-45" /></span>
                </a>
            </div>
            <div className="hero-bottom">
                <p className="hero-note">Built with purpose.<br />Made for your business.</p>
                <div className="hero-intro">
                    <p>High-impact websites and AI-powered systems built to help South Jersey businesses grow.</p>
                    <a href="#contact-form" className="editorial-link">Start your project <ArrowRightIcon className="w-5 h-5" /></a>
                </div>
                <a href="#portfolio" className="hero-work-link"><span>Explore selected work</span><span aria-hidden="true">↓</span></a>
            </div>
        </div>
    </section>
);
export default Hero;
