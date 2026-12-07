import React from 'react';
import { ArrowRightIcon } from './icons';

const Hero: React.FC = () => (
    <section id="home" aria-labelledby="hero-heading" className="coastal-hero relative flex flex-col items-center justify-center text-center px-6 overflow-hidden bg-gradient-to-b from-slate-900 to-slate-800">
        <div aria-hidden="true" className="absolute inset-0 bg-grid-pattern-40 [mask-image:linear-gradient(to_bottom,white,transparent)]" />
        <div aria-hidden="true" className="hero-glow absolute pointer-events-none" />
        <div className="relative z-10 w-full max-w-5xl mx-auto">
            <p className="hero-eyebrow text-cyan-300 font-medium uppercase">Cape May roots. South Jersey reach.</p>
            <h1 id="hero-heading" className="hero-title font-black italic tracking-tighter text-white">
                <span className="block">More Than a Website.</span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-500 pb-2">A Growth Engine.</span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-slate-300 max-w-2xl mx-auto mt-6 leading-relaxed">
                High-impact websites and AI-powered systems built to help South Jersey businesses grow.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 mt-8 sm:mt-10 max-w-sm sm:max-w-none mx-auto">
                <a href="#contact-form" className="coastal-button inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 font-semibold">
                    Start Your Project <ArrowRightIcon className="w-4 h-4" />
                </a>
                <a href="#portfolio" className="coastal-secondary inline-flex items-center justify-center rounded-full px-7 py-3.5 font-semibold">
                    View Our Work
                </a>
            </div>
            <p className="mt-6 text-sm text-slate-400">Custom design. Local expertise. A direct partnership.</p>
        </div>
        <a href="#services" className="hero-explore relative z-10 inline-flex items-center gap-3 text-xs uppercase tracking-widest text-slate-400 hover:text-cyan-300">
            Explore what we do <span aria-hidden="true">↓</span>
        </a>
    </section>
);

export default Hero;
