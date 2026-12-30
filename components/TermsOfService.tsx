

import React, { useState, useEffect } from 'react';
import Header from './Header';
import Footer from './Footer';
import { ArrowLeftIcon } from './icons';
import { useSeo } from '../hooks/useSeo';
import { PAGE_SEO } from '../seo';

const TermsOfService: React.FC = () => {
    useSeo(PAGE_SEO.terms);
    
    const [isLoaded, setIsLoaded] = useState(false);
    useEffect(() => {
        const timer = setTimeout(() => setIsLoaded(true), 100);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="bg-slate-900 min-h-screen text-slate-300">
            <Header />
            <main id="main-content" className="pt-32 md:pt-40 pb-16 md:pb-20">
                <div className="container mx-auto px-6">
                    <div 
                        className={`reading-page max-w-3xl mx-auto transition-all duration-700 ease-out ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}
                    >
                        <h1 className="text-4xl font-extrabold text-white mb-6">Terms of Service</h1>
                        
                        <h2 className="text-2xl font-bold text-white mt-8 mb-4">1. Agreement to Terms</h2>
                        <p className="mb-4 leading-relaxed">
                            By using our Services, you agree to be bound by these Terms. If you don’t agree to be bound by these Terms, do not use the Services.
                        </p>

                        <h2 className="text-2xl font-bold text-white mt-8 mb-4">2. Intellectual Property Rights</h2>
                        <p className="mb-4 leading-relaxed">
                            Unless otherwise indicated, the Site is our proprietary property and all source code, databases, functionality, software, website designs, audio, video, text, photographs, and graphics on the Site (collectively, the “Content”) and the trademarks, service marks, and logos contained therein (the “Marks”) are owned or controlled by us or licensed to us, and are protected by copyright and trademark laws.
                        </p>

                        <h2 className="text-2xl font-bold text-white mt-8 mb-4">3. User Representations</h2>
                        <p className="mb-4 leading-relaxed">
                            By using the Site, you represent and warrant that: (1) you have the legal capacity and you agree to comply with these Terms of Use; (2) you are not a minor in the jurisdiction in which you reside; (3) you will not access the Site through automated or non-human means, whether through a bot, script or otherwise; (4) you will not use the Site for any illegal or unauthorized purpose.
                        </p>
                        
                        <h2 className="text-2xl font-bold text-white mt-8 mb-4">4. Governing Law</h2>
                        <p className="mb-4 leading-relaxed">
                            These conditions are governed by and interpreted following the laws of the United States, and the use of the United Nations Convention of Contracts for the International Sale of Goods is expressly excluded.
                        </p>

                        <h2 className="text-2xl font-bold text-white mt-8 mb-4">5. Shore Visibility Score and Paid Plans</h2>
                        <p className="mb-4 leading-relaxed">
                            The free Shore Visibility Score is a point-in-time check of public information about your business and a sample of nearby competitors. It is not a ranking guarantee, and it does not promise calls, bookings, or revenue. Scores can change when your information changes, when competitors change, or when search results change. If we made an error, tell us and we will correct the report free.
                        </p>
                        <p className="mb-4 leading-relaxed">
                            Paid plans, when offered, are described in writing before you pay, including price, scope, and what is not included. Founding rates, when offered, are limited to the first 10 businesses that start a paid monthly plan and stay locked for 12 months from the first monthly payment. A Fix Sprint on its own does not claim a founding spot.
                        </p>
                        <p className="mb-4 leading-relaxed">
                            You can cancel a monthly plan with one email. Cancellation takes effect at the end of the paid period, with no cancel fee and no partial refund. You may pause a monthly plan for up to 3 months in any 12. No reports or updates are provided while paused, and a founding rate lock keeps running during a pause.
                        </p>
                        <p className="mb-4 leading-relaxed">
                            Fix Sprint work covers the written checklist agreed before payment for one location. If an agreed fix is not completed, we refund the undone part. A recheck 30 days after the Sprint is included.
                        </p>
                        <p className="mb-4 leading-relaxed">
                            We never need your password. When paid work needs access, you add Cape May Web Design as a manager or editor, or we work together on a guided screen-share. You can remove that access at any time. Reports and scores are prepared for the business that requested them. Example reports on this website use a made-up business and made-up numbers.
                        </p>

                        <h2 className="text-2xl font-bold text-white mt-8 mb-4">6. Contact Us</h2>
                        <p className="mb-4 leading-relaxed">
                            In order to resolve a complaint regarding the Site or to receive further information regarding use of the Site, please contact us.
                        </p>

                        <div className="text-center mt-12">
                            <a 
                                href="/" 
                                className="group relative overflow-hidden inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-500 hover:from-cyan-200 hover:via-sky-300 hover:to-blue-400 text-white coastal-button font-extrabold py-3.5 px-8 rounded-full transition-all duration-300 transform hover:scale-[1.02] hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-slate-900 shadow-[0_1px_2px_rgba(34,211,238,0.15),_0_0_15px_rgba(34,211,238,0.2)] hover:shadow-[0_4px_12px_rgba(59,130,246,0.15),_0_0_25px_rgba(34,211,238,0.45)]"
                            >
                                <span className="absolute inset-0 w-full h-full rounded-full bg-slate-950/15 group-hover:bg-slate-950/5 transition-colors duration-300 pointer-events-none" />
                                <ArrowLeftIcon className="relative z-10 w-5 h-5 text-white transition-transform duration-300 group-hover:-translate-x-1" />
                                <span className="relative z-10">Back to Home</span>
                            </a>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default TermsOfService;