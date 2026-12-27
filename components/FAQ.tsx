import { useState } from 'react';

const topics = ['All topics', 'Web design', 'Marketing', 'Ownership'];
const questions = [
    ['How long does a website take?', 'Most custom sites take two to four weeks. A shop, booking system or custom app can take six to eight weeks or longer. We agree on a schedule before work begins.', 1],
    ['Can I make updates myself?', 'Yes. We show you how to change text and photos. For frequent changes to menus, prices or seasonal hours, we can build an editor around those tasks.', 3],
    ['Who owns the finished site?', 'After final payment, you own the custom code, designs and copy we create for you. We hand over access to the project files. Third-party tools and licensed assets have their own terms.', 3],
    ['Can you integrate third-party services into my website?', 'Yes. We can connect your site to the services you already use, including specialized software for your industry. For example, a restaurant could update its menu in one place and have the changes appear on its website. We can also build custom connections when there’s no ready-made option.', 1],
    ['Can you help people find us on Google?', 'We work on your Google Business Profile, service descriptions and location pages so people can see what you offer and where you work. You can also request a free Shore Visibility Score to see how your listing, reviews, and website stack up against nearby competitors.', 2],
    ['Can you design our logo and write the copy?', 'Yes. We can develop a visual identity and write your pages, or work with the brand and material you already have.', 2],
    ['Do you start with a template?', 'We design and code the layout around your business, your photographs and the tasks your customers need to complete.', 1],
    ['Are phones and tablets included?', 'Yes. We check layouts, menus, forms and booking steps at phone, tablet and desktop sizes.', 1],
    ['What happens after the first call?', 'We outline the work, timing and cost. You review the design before development and test the finished site with us before it goes live.', 1],
    ['Where do you work?', 'We’re based in Cape May County and meet clients throughout South Jersey, including Atlantic County. We also work remotely with businesses across the country.', 1],
    ['How do we measure results?', 'We can set up analytics to show where visitors come from and which pages lead to phone clicks, inquiries or bookings.', 2],
    ['How do hosting and backups work?', 'We set up secure hosting with HTTPS and keep a history of changes to your code. We plan backups separately for content, orders and other business data based on the tools you use.', 3],
] as const;

const schema = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: questions.map(([name, text]) => ({
        '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text }
    }))
};

export default function FAQ() {
    const [query, setQuery] = useState('');
    const [topic, setTopic] = useState(0);
    const matches = questions.filter(([q, a, group]) =>
        (!topic || group === topic) && (q + ' ' + a).toLowerCase().includes(query.trim().toLowerCase()));
    return (
        <section id="faq" className="studio-section" aria-labelledby="faq-heading">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
            <div className="editorial-shell studio-split">
                <div>
                    <p className="editorial-label">07 / FAQ</p>
                    <h2 id="faq-heading">Before we start.</h2>
                    <a href="#contact" className="editorial-link">Ask a question <span aria-hidden="true">↘</span></a>
                </div>
                <div>
                    <div className="question-tools">
                        <input type="search" aria-label="Search questions" placeholder="Search questions" value={query} onChange={e => setQuery(e.target.value)} />
                        <select aria-label="Filter by topic" value={topic} onChange={e => setTopic(Number(e.target.value))}>
                            {topics.map((label, i) => <option key={label} value={i}>{label}</option>)}
                        </select>
                    </div>
                    {matches.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a.includes('request a free Shore Visibility Score')
                        ? <>{a.split('request a free Shore Visibility Score')[0]}<a href="/shore-visibility" className="text-cyan-300 underline underline-offset-4">request a free Shore Visibility Score</a>{a.split('request a free Shore Visibility Score')[1]}</>
                        : a}</p></details>)}
                    {!matches.length && <p role="status">No matching questions. <button className="text-cyan-300 underline" onClick={() => { setQuery(''); setTopic(0); }}>Clear filters</button></p>}
                </div>
            </div>
        </section>
    );
}
