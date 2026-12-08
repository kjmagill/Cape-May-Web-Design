
import React, { useEffect } from 'react';

const SERVICES_DATA = [
    {
        title: 'Custom Website Design',
        description: 'Fast, modern websites built to turn local traffic into actual customers. No templates or bloat, just clean design that works.',
        id: 'service-web-design',
        serviceType: 'Web Design'
    },
    {
        title: 'Brand Strategy & Identity',
        description: 'Complete visual identities designed to stand out. We build your logos, typography, and guidelines so your business looks established from day one.',
        id: 'service-branding',
        serviceType: 'Brand Strategy'
    },
    {
        title: 'Local SEO & Marketing',
        description: 'Get your business found on Google where it actually matters. We optimize your local presence to bring in real phone calls and walk-ins.',
        id: 'service-seo',
        serviceType: 'Search Engine Optimization'
    },
    {
        title: 'AI Workflows & Automations',
        description: 'Smart AI workflows, integrations, and autonomous digital agents built to eliminate tedious tasks and automate your daily business operations.',
        id: 'service-apps',
        serviceType: 'AI & Smart Automation'
    }
];

const Services: React.FC = () => {
    useEffect(() => {
        const structuredData = {
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "Web Design Services",
            "itemListElement": SERVICES_DATA.map((service, index) => ({
                "@type": "ListItem",
                "position": index + 1,
                "item": {
                    "@type": "Service",
                    "@id": `https://www.capemaywebdesign.com/#${service.id}`,
                    "name": service.title,
                    "description": service.description,
                    "serviceType": service.serviceType,
                    "provider": {
                        "@id": "https://www.capemaywebdesign.com/#organization"
                    },
                    "areaServed": {
                        "@type": "AdministrativeArea",
                        "name": "Cape May County"
                    }
                }
            }))
        };

        try {
            const script = document.createElement('script');
            script.type = 'application/ld+json';
            script.id = 'services-structured-data';
            script.innerHTML = JSON.stringify(structuredData);
            document.head.appendChild(script);

            return () => {
                if (script.parentNode) {
                    script.parentNode.removeChild(script);
                }
            };
        } catch (error) {
            console.error("Failed to inject Services JSON-LD script:", error);
        }
    }, []);


    return (
        <section id="services" className="editorial-services" aria-labelledby="services-heading">
            <div className="editorial-shell services-layout">
                <div className="services-intro"><p className="editorial-label">02 / What we do</p><h2 id="services-heading">Good design.<br />Real purpose.</h2><p>From custom websites to useful automations, we help your business look its best and work more efficiently.</p><a href="#contact-form" className="editorial-link">Let's build something together <span aria-hidden="true">↗</span></a></div>
                <div className="service-list">{SERVICES_DATA.map((service, index) => <article key={service.id} id={service.id} className="service-row"><span className="editorial-label">0{index + 1}</span><div><h3>{service.title}</h3><p>{service.description}</p></div></article>)}</div>
            </div>
        </section>
    );
};
export default Services;
