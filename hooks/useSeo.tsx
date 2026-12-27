import { createContext, useContext, useEffect } from 'react';

/*
  One metadata object per route (see seo.ts). scripts/prerender.mjs writes
  these values into the static head at build time; the effect below applies
  the same values on the client so hydration never downgrades prerendered
  tags. ogTitle/ogDescription default to title/description; Twitter copies
  the OG values. ogImage: null means no share image (404). No keywords.
*/
export interface SeoProps {
    title: string;
    description: string;
    ogTitle?: string;
    ogDescription?: string;
    ogType?: string;
    ogImage?: string | null;
    ogImageAlt?: string;
    ogImageWidth?: number;
    ogImageHeight?: number;
    canonicalUrl?: string;
    robots?: string;
    articlePublishedTime?: string;
    articleAuthor?: string;
}

export const SeoCollector = createContext<((metadata: SeoProps) => void) | null>(null);

const setMeta = (attribute: 'name' | 'property', key: string, content: string | undefined) => {
    const selector = `meta[${attribute}="${key}"]`;
    let element = document.querySelector<HTMLMetaElement>(selector);
    if (content === undefined) {
        element?.remove();
        return;
    }
    if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
    }
    element.setAttribute('content', content);
};

export const updateMetaTag = (name: string, content: string) => setMeta('name', name, content);
export const updatePropertyMetaTag = (property: string, content: string) => setMeta('property', property, content);

export const useSeo = (props: SeoProps) => {
    const collect = useContext(SeoCollector);
    collect?.(props);
    const {
        title, description, ogTitle, ogDescription, ogType, ogImage, ogImageAlt,
        ogImageWidth, ogImageHeight, canonicalUrl, robots,
        articlePublishedTime, articleAuthor,
    } = props;
    useEffect(() => {
        document.title = title;
        const socialTitle = ogTitle ?? title;
        const socialDescription = ogDescription ?? description;
        setMeta('name', 'description', description);
        setMeta('property', 'og:title', socialTitle);
        setMeta('property', 'og:description', socialDescription);
        setMeta('property', 'og:type', ogType ?? 'website');
        setMeta('property', 'og:site_name', 'Cape May Web Design');
        setMeta('property', 'og:locale', 'en_US');
        setMeta('property', 'og:url', canonicalUrl);
        setMeta('name', 'twitter:card', 'summary_large_image');
        setMeta('name', 'twitter:title', socialTitle);
        setMeta('name', 'twitter:description', socialDescription);
        const image = ogImage ?? undefined;
        setMeta('property', 'og:image', image);
        setMeta('property', 'og:image:secure_url', image);
        setMeta('property', 'og:image:width', image && ogImageWidth ? String(ogImageWidth) : undefined);
        setMeta('property', 'og:image:height', image && ogImageHeight ? String(ogImageHeight) : undefined);
        setMeta('property', 'og:image:alt', image ? ogImageAlt : undefined);
        setMeta('name', 'twitter:image', image);
        setMeta('name', 'twitter:image:alt', image ? ogImageAlt : undefined);
        setMeta('name', 'robots', robots);
        setMeta('property', 'article:published_time', articlePublishedTime);
        setMeta('property', 'article:author', articleAuthor);
        // Removed site-wide: stuffed keywords, unverified X handle and fb:app_id.
        setMeta('name', 'keywords', undefined);
        setMeta('name', 'twitter:site', undefined);
        setMeta('property', 'fb:app_id', undefined);
        let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
        if (!canonicalUrl) {
            canonical?.remove();
        } else {
            if (!canonical) {
                canonical = document.createElement('link');
                canonical.setAttribute('rel', 'canonical');
                document.head.appendChild(canonical);
            }
            canonical.setAttribute('href', canonicalUrl);
        }
    }, [title, description, ogTitle, ogDescription, ogType, ogImage, ogImageAlt,
        ogImageWidth, ogImageHeight, canonicalUrl, robots,
        articlePublishedTime, articleAuthor]);
};
