import { useState } from 'react';

const testimonialsData = [
    {
        quote: "KJ took us from zero online presence to a polished brand in just a couple of weeks. We started getting solid local leads almost immediately.",
        name: "Josh & Chris",
        company: "Golden Paver Owners",
    },
    {
        quote: "Needed a modern website that didn't feel corporate or boring. KJ nailed what I was looking for, and clients are constantly telling me how much they love it.",
        name: "Lauren T.",
        company: "Certified Public Accountant",
    },
    {
        quote: "Launching our new business was a big undertaking, but KJ made the technical side of things a breeze. Everything's now automated which is awesome!",
        name: "Dan & Paul",
        company: "Back Bay Owners",
    },
];

export default function Testimonials() {
    const [index, setIndex] = useState(0);
    const { quote, name, company } = testimonialsData[index];
    const count = testimonialsData.length;
    return (
        <section id="testimonials" className="studio-section client-voices" aria-labelledby="testimonials-heading">
            <div className="editorial-shell studio-split">
                <h2 className="editorial-label" id="testimonials-heading">05 / Client notes</h2>
                <figure aria-live="polite" aria-atomic="true">
                    <blockquote>“{quote}”</blockquote>
                    <figcaption>{name}<span>{company}</span></figcaption>
                </figure>
                <div className="quote-controls">
                    <button aria-label="Previous testimonial" onClick={() => setIndex((index + count - 1) % count)}>←</button>
                    <span>0{index + 1} / 0{count}</span>
                    <button aria-label="Next testimonial" onClick={() => setIndex((index + 1) % count)}>→</button>
                </div>
            </div>
        </section>
    );
}
