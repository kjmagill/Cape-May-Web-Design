import React, { useEffect, useRef, useState } from 'react';
import { ArrowRightIcon, PhoneIcon } from './icons';

// One array drives desktop nav and the mobile drawer. Shore Visibility sits
// after Services; its "Free score" note renders in the drawer only.
const navLinks: { name: string; href: string; note?: string }[] = [
    { name: 'Portfolio', href: '/#portfolio' },
    { name: 'Services', href: '/#services' },
    { name: 'Shore Visibility', href: '/shore-visibility', note: 'Free score' },
    { name: 'Why Us', href: '/#why-us' },
    { name: 'Testimonials', href: '/#testimonials' },
    { name: 'Blog', href: '/blog' },
];

const normalizePath = (value: string) => value.replace(/\/$/, '').replace(/\/index\.html$/, '').replace(/\.html$/, '') || '/';

const Header: React.FC<{ pathname?: string }> = ({ pathname }) => {
    // pathname is threaded from App for prerender; the effect covers client
    // renders where no prop was passed. Anchor links never get aria-current.
    const [currentPath, setCurrentPath] = useState(() => pathname ? normalizePath(pathname) : '');
    useEffect(() => {
        if (!pathname) setCurrentPath(normalizePath(window.location.pathname));
    }, [pathname]);
    const isCurrent = (href: string) => !href.includes('#') && currentPath === href;
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const onScroll = () => setIsScrolled(window.scrollY > 16);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        const desktop = window.matchMedia('(min-width: 1280px)');
        const closeOnDesktop = () => { if (desktop.matches) setIsMenuOpen(false); };
        desktop.addEventListener('change', closeOnDesktop);
        return () => {
            window.removeEventListener('scroll', onScroll);
            desktop.removeEventListener('change', closeOnDesktop);
        };
    }, []);

    useEffect(() => {
        if (!isMenuOpen) return;
        const previousOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = 'hidden';
        const background = Array.from(document.querySelectorAll<HTMLElement>('#root main, #root footer, #root header, .scroll-to-top'));
        const previousInert = background.map(element => element.inert);
        background.forEach(element => { element.inert = true; });
        menuRef.current?.querySelector<HTMLAnchorElement>('a')?.focus();
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsMenuOpen(false);
                toggleRef.current?.focus();
            }
            if (event.key !== 'Tab') return;
            const links = Array.from(menuRef.current?.querySelectorAll('a[href], button') ?? []) as HTMLElement[];
            const first = toggleRef.current;
            const last = links[links.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault(); last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault(); first?.focus();
            }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.documentElement.style.overflow = previousOverflow;
            background.forEach((element, index) => { element.inert = previousInert[index]; });
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [isMenuOpen]);

    const closeMenu = () => { setIsMenuOpen(false); toggleRef.current?.focus(); };

    return (
        <>
            <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-6 focus:py-3 focus:bg-cyan-700 focus:text-white focus:font-bold focus:rounded-full focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-white">Skip to main content</a>
            <header className={`site-header fixed inset-x-0 top-0 z-40 border-b transition-colors duration-200 ${isScrolled ? 'bg-slate-900/95 backdrop-blur-md border-slate-700/50' : 'bg-slate-900/80 border-transparent'}`}>
                <div className="editorial-shell h-20 xl:h-24 flex items-center justify-between gap-6">
                    <a href="/" aria-label="Cape May Web Design - Home" className="shrink-0 rounded-md">
                        <img src="/img/logos/cmwd_logo_w_text.png" alt="Cape May Web Design" width="1080" height="298" className="h-10 xl:h-12 w-auto" />
                    </a>
                    <nav aria-label="Main" className="hidden xl:flex items-center gap-[clamp(1.5rem,2.4vw,2.5rem)] text-[15px]">
                        {navLinks.map(link => <a key={link.name} href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined} className={`font-medium hover:text-cyan-300 transition-colors py-3 ${isCurrent(link.href) ? 'text-cyan-300' : 'text-slate-300'}`}>{link.name}</a>)}
                    </nav>
                    <div className="hidden xl:flex items-center gap-6 text-[15px]">
                        <a href="tel:6093006464" className="inline-flex min-h-11 items-center gap-2 text-slate-300 hover:text-white"><PhoneIcon className="w-4 h-4 text-cyan-300" />(609) 300-6464</a>
                        <a href="/#contact-form" className="coastal-button inline-flex items-center gap-2 rounded-full px-6 min-h-12 font-semibold">Get a Quote <ArrowRightIcon className="w-4 h-4" /></a>
                    </div>
                </div>
            </header>
            <button ref={toggleRef} type="button" onClick={() => setIsMenuOpen(open => !open)} aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={isMenuOpen} aria-controls="mobile-menu" className="fixed top-[18px] right-5 min-[601px]:right-6 min-[901px]:right-12 z-[60] xl:hidden flex items-center justify-center w-11 h-11 rounded-full border border-slate-600/60 bg-slate-900 text-white">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    {isMenuOpen ? <path d="m5 5 10 10M15 5 5 15" /> : <path d="M3 5h14M3 10h14M3 15h14" />}
                </svg>
            </button>
            <div aria-hidden="true" onClick={closeMenu} className={`fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm xl:hidden transition-opacity duration-200 ${isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} />
            <div ref={menuRef} id="mobile-menu" role="dialog" aria-label="Navigation" aria-modal="true" aria-hidden={!isMenuOpen} inert={!isMenuOpen} className={`mobile-drawer fixed inset-y-0 right-0 z-50 w-full sm:w-[400px] bg-slate-900 border-l border-slate-700/50 flex flex-col xl:hidden transition-transform duration-200 ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="h-20 shrink-0 flex items-center px-6 border-b border-slate-700/50"><span className="text-sm font-medium text-slate-400">Explore Cape May Web Design</span></div>
                <nav aria-label="Mobile" className="flex-1 min-h-0 overflow-y-auto px-6 py-6">
                    {navLinks.map((link, index) => <a key={link.name} href={link.href} onClick={closeMenu} aria-current={isCurrent(link.href) ? 'page' : undefined} className={`flex items-center gap-5 py-4 border-b border-slate-700/50 text-2xl font-semibold tracking-tight hover:text-cyan-300 ${isCurrent(link.href) ? 'text-cyan-300' : 'text-white'}`}><span className="text-xs font-mono text-cyan-300">0{index + 1}</span>{link.name}{link.note && <span className="ml-auto text-[11px] font-medium uppercase tracking-[.1em] text-cyan-300">{link.note}</span>}</a>)}
                    <a href="tel:6093006464" className="inline-flex items-center gap-3 mt-8 py-2 text-slate-300"><PhoneIcon className="w-4 h-4 text-cyan-300" />(609) 300-6464</a>
                    <a href="mailto:kj@capemaywebdesign.com" className="block text-sm text-slate-400 py-2 break-all">kj@capemaywebdesign.com</a>
                </nav>
                <div className="p-6 border-t border-slate-700/50 shrink-0">
                    <a href="/#contact-form" onClick={closeMenu} className="coastal-button flex items-center justify-center gap-3 rounded-full py-3.5 font-semibold">Get a Quote <ArrowRightIcon className="w-4 h-4" /></a>
                    <p className="text-center text-xs text-slate-400 mt-4">Let's build something that works for you.</p>
                </div>
            </div>
        </>
    );
};
export default Header;
