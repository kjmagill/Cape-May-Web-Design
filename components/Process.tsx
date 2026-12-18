import TechStack from './TechStack';

const steps = [
    ['Plan', 'We start with the call, booking or sale you want from your site. Together we agree on scope, cost and a launch date.'],
    ['Design', 'You review the key pages on a phone and a desktop. We refine the words, photographs and layout together.'],
    ['Build', 'We connect your booking tools, forms and payments, then test the steps your customers will take.'],
    ['Launch', 'We publish the site, give you access to the files and show you how to change details like hours, prices and photos.'],
];

export default function Process() {
    return (
        <section id="process" className="studio-section" aria-labelledby="process-heading">
            <div className="editorial-shell">
                <p className="editorial-label">04 / Process</p>
                <h2 id="process-heading">From first call to launch.</h2>
                <ol className="project-steps">
                    {steps.map(([title, text], i) => (
                        <li key={title}>
                            <span aria-hidden="true">0{i + 1}</span>
                            <h3>{title}</h3>
                            <p>{text}</p>
                        </li>
                    ))}
                </ol>
                <TechStack />
            </div>
        </section>
    );
}
