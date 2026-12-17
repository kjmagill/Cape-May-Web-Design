import React from 'react';
import { InterlockingCirclesIcon, MapPinIcon, ChartTrendingUpIcon } from './icons';

const reasons = [
    {
        Icon: MapPinIcon,
        title: 'Local perspective',
        description: 'We live and work in Cape May County. We plan for the summer rush, the quieter months and the customers who visit year-round.',
    },
    {
        Icon: InterlockingCirclesIcon,
        title: 'Direct collaboration',
        description: 'You work directly with the person building your site, from the first conversation through launch and updates.',
    },
    {
        Icon: ChartTrendingUpIcon,
        title: 'Results you can track',
        description: 'We help you track the calls, bookings and quote requests that come through your site so you can see what’s working.',
    },
];

const WhyChooseUs: React.FC = () => (
    <section id="why-us" className="local-advantage" aria-labelledby="why-us-heading">
        <div className="editorial-shell">
            <p className="editorial-label">03 / Why us</p>
            <h2 id="why-us-heading">The local advantage.</h2>
            <div className="local-reasons">
                {reasons.map(({ Icon, title, description }) => (
                    <div key={title}>
                        <span aria-hidden="true"><Icon className="size-6 text-cyan-300" /></span>
                        <h3>{title}</h3>
                        <p>{description}</p>
                    </div>
                ))}
            </div>
        </div>
    </section>
);

export default WhyChooseUs;
