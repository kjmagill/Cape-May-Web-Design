import React, { useState } from 'react';
import { ClipboardIcon, CheckIcon } from './icons';

const Footer: React.FC = () => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async (event?: React.MouseEvent<HTMLButtonElement>) => {
        const button = event?.currentTarget;
        if (button) {
            button.blur();
        }
        try {
            await navigator.clipboard.writeText('kj@capemaywebdesign.com');
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy email:', err);
        }
    };

    return (
        <footer className="studio-footer">
            <div className="editorial-shell">
                <div className="footer-line">
                    <a href="/" aria-label="Cape May Web Design - Home"><img src="/img/logos/cmwd_logo_w_text.png" alt="" width="1080" height="298" className="h-11 w-auto" /></a>
                    <div>
                        <a href="tel:6093006464">(609) 300-6464</a>
                        <div className="email-line">
                            <a href="mailto:kj@capemaywebdesign.com">kj@capemaywebdesign.com</a>
                            <button onClick={handleCopy} aria-label={copied ? 'Email copied' : 'Copy email address'}>
                                {copied ? <CheckIcon className="size-4" /> : <ClipboardIcon className="size-4" />}
                            </button>
                        </div>
                    </div>
                    <nav aria-label="Explore" className="footer-links footer-explore">
                        <a href="/#portfolio">Portfolio</a>
                        <a href="/#services">Services</a>
                        <a href="/shore-visibility">Free Shore Visibility Score</a>
                        <a href="/blog">Blog</a>
                        <span aria-hidden="true" className="footer-social-break" />
                        <a href="https://www.facebook.com/capemaywebdesign">Facebook</a>
                        <a href="https://www.linkedin.com/company/capemaywebdesign">LinkedIn</a>
                        <a href="https://github.com/Cape-May-Web-Design">GitHub</a>
                    </nav>
                </div>
                <div className="footer-line">
                    <p>© {new Date().getFullYear()} Cape May Web Design</p>
                    <div className="footer-links"><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a></div>
                </div>
            </div>
        </footer>
    );
};
export default Footer;
