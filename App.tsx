import React, { useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Services from './components/Services';
import WhyChooseUs from './components/WhyChooseUs';
import Portfolio from './components/Portfolio';
import Process from './components/Process';
import Testimonials from './components/Testimonials';
import FAQ from './components/FAQ';
import Blog from './components/Blog';
import Contact from './components/Contact';
import Footer from './components/Footer';
import TermsOfService from './components/TermsOfService';
import PrivacyPolicy from './components/PrivacyPolicy';
import ScrollToTopButton from './components/ScrollToTopButton';
import BlogListingPage from './components/BlogListingPage';
import BlogPostPage from './components/BlogPostPage';
import ShoreVisibilityPage from './components/ShoreVisibilityPage';
import ShoreVisibilityFeature from './components/ShoreVisibilityFeature';
import { useSeo } from './hooks/useSeo';
import { PAGE_SEO } from './seo';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { useWebVitals } from './hooks/useWebVitals';
import { blogPosts } from './components/blogPosts';

const LandingPage: React.FC<{ pathname?: string }> = ({ pathname }) => {
  useSeo(PAGE_SEO.home);

  return (
    <div className="bg-slate-900 min-h-screen">
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-6 focus:py-3 focus:bg-cyan-500 focus:text-white focus:font-bold focus:rounded-full focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-white"
      >
        Skip to main content
      </a>
      <Header pathname={pathname} />
      <main id="main-content">
        <Hero />
        <Portfolio />
        <Services />
        <ShoreVisibilityFeature />
        <WhyChooseUs />
        <Process />
        <Testimonials />
        <FAQ />
        <Blog />
        <Contact />
      </main>
      <Footer />
      <ScrollToTopButton />
    </div>
  );
};


const App: React.FC<{ pathname?: string }> = ({ pathname }) => {
  useSmoothScroll();
  useWebVitals();
  
  useEffect(() => {
    const setFavicon = () => {
      try {
        const faviconUrl = '/img/logos/cmwd_logo.png';
        const existingLinks = document.querySelectorAll<HTMLLinkElement>("link[rel*='icon']");
        existingLinks.forEach(link => link.parentNode?.removeChild(link));

        const link = document.createElement('link');
        link.rel = 'icon';
        link.type = 'image/png';
        link.href = faviconUrl;
        document.head.appendChild(link);
      } catch (error) {
        console.error("Failed to set favicon:", error);
      }
    };
    
    setFavicon();
  }, []);

  const path = (pathname ?? window.location.pathname).replace(/\/$/, "");

  if (path.startsWith('/blog/')) {
    const slug = path.substring(path.lastIndexOf('/') + 1);
    return blogPosts.some(post => post.slug === slug) ? <BlogPostPage slug={slug} /> : <NotFound pathname={pathname} />;
  }
  
  switch (path) {
    case '/terms':
    case '/terms/index.html':
    case '/terms.html':
      return <TermsOfService />;
    case '/privacy':
    case '/privacy/index.html':
    case '/privacy.html':
      return <PrivacyPolicy />;
    case '/blog':
    case '/blog/index.html':
    case '/blog.html':
      return <BlogListingPage />;
    case '/shore-visibility':
    case '/shore-visibility/index.html':
    case '/shore-visibility.html':
      return <ShoreVisibilityPage />;
    case "":
    case "/index.html":
      return <LandingPage pathname={pathname} />;
    default:
      return <NotFound pathname={pathname} />;
  }
};

function NotFound({ pathname }: { pathname?: string }) {
  useSeo(PAGE_SEO.notFound);
  return <><Header pathname={pathname} /><main className="min-h-screen bg-slate-900 px-6 pt-40 pb-20 text-center text-white"><h1 className="text-4xl font-bold">Page not found</h1><p className="mt-6 mb-8">The page may have moved, or the address may be incorrect.</p><a href="/#services" className="text-cyan-300 underline">Explore our services</a><span> · </span><a href="/shore-visibility" className="text-cyan-300 underline">Check your Shore Visibility Score</a><span> · </span><a href="/#contact" className="text-cyan-300 underline">Contact us</a></main><Footer /></>;
}

export default App;