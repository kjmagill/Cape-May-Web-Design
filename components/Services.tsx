
import React, { useEffect } from 'react';

const SERVICES_DATA = [
    {
        title: 'Custom Website Design',
        description: 'We design fast, mobile-friendly sites that help customers compare services, book a visit or request a quote.',
        id: 'service-web-design',
        serviceType: 'Web Design'
    },
    {
        title: 'Brand Strategy & Identity',
        description: 'We create a logo, color palette and type system that make your business recognizable from your storefront to your website.',
        id: 'service-branding',
        serviceType: 'Brand Strategy'
    },
    {
        title: 'Local SEO & Marketing',
        description: 'We refine your Google Business Profile and write service pages around what people search for in the towns you serve.',
        id: 'service-seo',
        serviceType: 'Search Engine Optimization'
    },
    {
        title: 'AI & Business Automation',
        description: 'We build AI assistants that answer common questions and book appointments after hours. We also connect the apps you use so a new quote request can update your customer records and alert your team.',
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
                <div className="services-intro">
                    <p className="editorial-label">02 / Services</p>
                    <h2 id="services-heading">Good design.<br /><span>Real purpose.</span></h2>
                    <p>Help customers find you, choose your services and get in touch. Then spend less time keeping up with paperwork.</p>
                    <a href="#contact-form" className="editorial-link">Discuss your project <span aria-hidden="true">↗</span></a>
                </div>
                <div className="service-list">
                    {SERVICES_DATA.map((service, index) => (
                        <article key={service.id} id={service.id} className="service-row">
                            <span aria-hidden="true" className="editorial-label">0{index + 1}</span>
                            <h3>{service.title}</h3>
                            <p>{service.description}</p>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
};
export default Services;
