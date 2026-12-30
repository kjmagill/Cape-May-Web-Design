import React, { useEffect, useRef, useState } from 'react';
import Header from './Header';
import Footer from './Footer';
import ScrollToTopButton from './ScrollToTopButton';
import {
  ArrowRightIcon, BullseyeIcon, ChartTrendingUpIcon, CheckIcon,
  ClipboardDocumentListIcon, ExclamationCircleIcon, SpinnerIcon,
} from './icons';
import { useSeo } from '../hooks/useSeo';
import { PAGE_SEO } from '../seo';

/*
  Shore Visibility Score preview page.
  Built inside the CMWD codebase reusing Header, Footer, index.css
  editorial/studio classes and the coastal button. Copy: COPY_V2.md,
  layout: REDESIGN_SPEC.md (R1-R18). Each section borrows a different
  homepage composition; all overrides are scoped under .sv-root.
  Not live yet: the form posts only when VITE_SHORE_FORM_ENDPOINT and
  VITE_TURNSTILE_SITE_KEY are set (see workers/shore-visibility-form).
  and the example business and its data are made up and labeled.
*/

type View = 'landing' | 'entry' | 'category' | 'scanning' | 'gate' | 'report';
type Variant = 'headline' | 'provisional' | 'findings';

const CATEGORIES = [
  { key: 'A', short: 'Your Google listing', full: 'Your Google listing', possible: 22, desc: 'Name, phone, hours, and photos.', line: 'Name, phone, hours, and photos. Complete, correct details help customers find and trust you.' },
  { key: 'B', short: 'Your reviews', full: 'Your reviews', possible: 18, desc: 'Count, star rating, and your replies.', line: 'Count, star rating, and your replies. Recent reviews help new customers choose you.' },
  { key: 'C', short: 'Speed on phones', full: 'Speed on phones', possible: 10, desc: 'How fast your site opens on a phone.', line: 'How fast your site opens, and how easy it is to use on a phone.' },
  { key: 'D', short: 'Easy ways to contact you', full: 'Easy ways to contact you', possible: 20, desc: 'Call, ask for a price, book, or order.', line: 'Can customers call, ask for a price, book, or order without hunting?' },
  { key: 'E', short: 'Services and towns named', full: 'Services and towns named', possible: 18, desc: 'Your services and the towns you serve.', line: 'Do your listing and website clearly name your services and the towns you serve?' },
  { key: 'F', short: 'Next to similar businesses', full: 'Next to similar businesses', possible: 12, desc: 'Test searches, like a customer would.', line: 'We search like a customer and check if you appear near the top. Not an exact Google place.' },
] as const;

const WEIGHT_COLORS = ['#67e8f9', '#38bdf8', '#60a5fa', '#22d3ee', '#7dd3fc', '#475569'];
const LEGEND_NAMES = CATEGORIES.map(c => c.short);

// earned / checked per category, by report variant (made-up example data)
const SCORES: Record<Variant, { earned: number[]; verifiable: number[] }> = {
  headline: { earned: [14, 9, 6, 12, 11, 6], verifiable: [22, 18, 10, 20, 18, 12] },
  provisional: { earned: [11, 7, 5, 9, 8, 3], verifiable: [17, 14, 8, 15, 13, 7] },
  findings: { earned: [9, 5, 4, 7, 6, 3], verifiable: [14, 11, 7, 13, 11, 6] },
};

const BANDS = [
  { name: 'Critical', lo: 0, hi: 39, width: 40, fill: '#334155' },
  { name: 'At risk', lo: 40, hi: 54, width: 15, fill: '#475569' },
  { name: 'Needs work', lo: 55, hi: 69, width: 15, fill: '#38bdf8' },
  { name: 'Competitive', lo: 70, hi: 84, width: 15, fill: '#67e8f9' },
  { name: 'Strong', lo: 85, hi: 100, width: 15, fill: 'linear-gradient(110deg, #67e8f9, #38bdf8 60%, #60a5fa)' },
];

const CHIPS = [
  'Contractor or home service', 'Painter', 'Restaurant or food', 'Rental or lodging',
  'Professional service', 'Auto or marine service', 'Shop or store', 'Other local business',
];

const FIXES = [
  {
    title: 'Add your services and photos to your Google listing',
    impact: 'Big help', effort: 'Easy to do', points: 6,
    found: 'No services listed. Only 2 photos.',
    target: 'Every main service named, with recent photos of your work.',
    how: 'Add your services and photos. Check your hours and the towns you serve are right.',
    who: 'You can do this yourself if you can sign in to your Google listing. We can also do it for you.',
  },
  {
    title: 'Put a call button and a price form on every page',
    impact: 'Big help', effort: 'Some work', points: 5,
    found: 'On a phone, customers must scroll to find the phone number.',
    target: 'A call button and a short price request form, 1 tap from any page.',
    how: 'Add a call button that stays at the bottom of the screen on phones. Make the price form shorter.',
    who: 'This one needs changes to your website. Your web person can do it, or we can.',
  },
  {
    title: 'Ask for a review after every job, and reply to every one',
    impact: 'Good help', effort: 'Easy to do', points: 4,
    found: '38 reviews shown. No replies from you.',
    target: 'New reviews coming in steadily, each one answered.',
    how: 'After each job, text or email the customer a link that opens the Google review form for your business. Reply to every review within 2 business days.',
    who: 'This one is mostly a habit: ask after every job, and reply to every review.',
  },
];

const UNVERIFIED: Record<Variant, { item: string; points: number; tried: string; resolveLabel: string; resolve: string }[]> = {
  headline: [],
  provisional: [
    { item: 'Competitor test searches', points: 10, tried: 'We did not finish the test searches in every town you serve.', resolveLabel: 'What we will do next', resolve: 'Search each town and show you the results. You do not need to do anything.' },
    { item: 'Your replies to reviews', points: 9, tried: 'We could not see any replies from you to your reviews.', resolveLabel: 'What we need from you', resolve: 'Reply to your reviews where customers can see it. If you hire us, we will explain the safe way to give us access.' },
    { item: 'Price form test', points: 7, tried: 'We could not test whether your price form actually reaches you.', resolveLabel: 'What we need from you', resolve: 'Your OK to send 1 test request. Then tell us if it arrived.' },
  ],
  findings: [
    { item: 'Which Google listing is yours', points: 14, tried: 'We found more than one listing that could be yours, so we did not guess.', resolveLabel: 'What we need from you', resolve: 'Tell us which one is yours. If you are not sure, call us and we will find it together.' },
    { item: 'Competitor test searches', points: 13, tried: 'We did not finish the test searches.', resolveLabel: 'What we will do next', resolve: 'Search each town and show you the results. You do not need to do anything.' },
    { item: 'Your website', points: 11, tried: 'Your website would not load when we checked, so we could not test its speed or how easy it is to call you from it.', resolveLabel: 'What we need from you', resolve: 'The correct website address. Then we will check again.' },
  ],
};

/* R18: animate bars once when first scrolled into view; final values are
   in the DOM from the start. Fail-safe: a fallback timer settles every
   bar to its final state shortly after mount even if the scroll trigger
   never fires (iOS full-page screenshots and print do not scroll), and
   reduced motion renders the final state at once. */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { setInView(true); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(el);
    const fallback = window.setTimeout(() => { setInView(true); io.disconnect(); }, 900);
    return () => { io.disconnect(); window.clearTimeout(fallback); };
  }, []);
  return { ref, inView };
}

function Bar({ earned, possible, name }: { earned: number; possible: number; name: string }) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  return (
    <span ref={ref} className="sv-bar" role="img" aria-label={`${name}: ${earned} of ${possible} points`}>
      <span style={{ width: inView ? `${(earned / possible) * 100}%` : '0%' }} />
    </span>
  );
}

/* R2/R12 band scale: five proportional segments, marker at score percent. */
function BandScale({ score }: { score: number }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const band = BANDS.find(b => score >= b.lo && score <= b.hi) ?? BANDS[2];
  const label = `Score ${score} out of 100, ${band.name}, ${band.lo} to ${band.hi} points. Bands: ${BANDS.map(b => `${b.name} ${b.lo} to ${b.hi}`).join('; ')}.`;
  return (
    <div ref={ref} className="sv-bandscale" role="img" aria-label={label}>
      <div className="sv-bandtrack" aria-hidden="true">
        {BANDS.map(b => (
          <span key={b.name} className="sv-bandseg" style={{ width: `${b.width}%`, background: b.fill }} />
        ))}
        <span className="sv-bandmarker" style={{ left: inView ? `${score}%` : '0%', opacity: inView ? 1 : 0 }} />
      </div>
      <div className="sv-bandends" aria-hidden="true">
        <span>0</span>
        <span>{band.lo}-{band.hi}</span>
        <span>100</span>
      </div>
    </div>
  );
}

function SampleScore() {
  const { earned } = SCORES.headline;
  return (
    <div className="sv-panel sv-sample">
      <div className="sv-panel-head">
        <span className="sv-pill">Example only: made-up business</span>
      </div>
      <p className="sv-sample-name">Harborlight Painting Co.</p>
      <div className="sv-score-row">
        <p className="sv-score">58<span>/100</span></p>
        <p className="sv-band">Needs work</p>
      </div>
      <BandScale score={58} />
      <div className="sv-statrow">
        <div><span className="sv-stat-label">Left out</span><span className="sv-stat-value">0 points</span></div>
        <div><span className="sv-stat-label">Checked</span><span className="sv-stat-value">All 100 points</span></div>
      </div>
      <ul className="sv-rows">
        {CATEGORIES.map((c, i) => (
          <li key={c.key}>
            <span className="sv-row-name">{c.short}</span>
            <Bar earned={earned[i]} possible={c.possible} name={c.short} />
            <span className="sv-row-points">{earned[i]} of {c.possible} points</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* FAQ: researched 10-question set, app/copy-swarm/FAQ_RESEARCH.md.
   Preview-safe draft wording only. KJ decisions D1-D9 (catch/DIY line,
   paid-work access, live data policy, Sprint scope, results timeline,
   cancel terms, named human, report format, multi-location) must be
   decided before any of these ship as live claims. Multi-location
   question omitted until priced (D9). */
const FAQS: { q: string; a: string[] }[] = [
  {
    q: 'Is it really free? What is the catch?',
    a: [
      'Yes, it is free. You get the score and the fixes that matter most, and you do not owe us anything for them.',
      'The catch is simple, and we will say it plainly: we hope some owners will ask us to do the fixes for them. That is how we would earn money from this.',
      'You can do the fixes yourself, give the report to the person who looks after your website, or hire us.',
    ],
  },
  {
    q: 'What exactly do I get?',
    a: [
      'You get a score out of 100, based on 6 things: your Google listing, your reviews, how fast your website loads and works on a phone, how easy it is to call you or ask for a price, the services and towns you name, and how you show up next to similar businesses in our test searches.',
      'For each part, we show you what we found. You also get the fixes that matter most, in order.',
    ],
  },
  {
    q: 'Do you need my passwords or account access?',
    a: [
      'No, not for the free score. We only look at information that any customer can already see online.',
      'If you later hire us and we need access to an account to do the work, we will talk it through with you and agree on it before any work starts.',
    ],
  },
  {
    q: 'How do I know the score is fair? What if I disagree?',
    a: [
      'For every part of the score, your report shows what we found and where you lost points, so you can check our work. Your Google listing, worth 22 points, and how easy it is to contact you, worth 20 points, count the most.',
      'If we cannot check something, we leave those points out of your score. We never give you zero for something we could not check. If we could check fewer than 70 of the 100 points, we do not give you a score at all. We send you a list of what we found instead.',
      'If we checked the wrong business, the wrong Google listing, or the wrong competitors, tell us and we will correct your report.',
    ],
  },
  {
    q: 'What do you need from me, and when do I get it?',
    a: [
      'We need your business name, your town, your website address if you have one, the kind of business you run, and an email address where we can send your report.',
      'A real person at Cape May Web Design checks your business, and you will get your report within 2 business days.',
    ],
  },
  {
    q: 'Will you spam me or sell my info?',
    a: [
      'Not live yet. Nothing you type here is sent, saved, or shared. This page only shows how it will look and work.',
    ],
  },
  {
    q: 'I have no website, or no Google listing. Can I still get a score?',
    a: [
      'Yes. We check what customers can find about your business right now. If customers cannot find a website or a Google listing for you, you will lose the points for that part, and your report will say so plainly. Customers cannot choose a business they cannot find.',
      'That is different from us being unsure: if we find two listings and cannot tell which one is yours, we leave that part out of your score instead of guessing.',
    ],
  },
  {
    q: 'What does the $247 Fix Sprint include? Will you change anything without asking?',
    a: [
      'The Fix Sprint costs $247, paid once, for the first 10 local businesses. After that, the regular price is $297, paid once. It covers the biggest fixes from your report, such as fixing your Google listing, making your phone number easy to tap on a phone, and making it easy to ask you for a price.',
      'Before you pay, we agree on exactly what work is included. We will not publish any change your customers can see until you have said yes to it, and we keep a record of your yes.',
    ],
  },
  {
    q: 'Do you guarantee more calls? How fast will I see results?',
    a: [
      'No, and we cannot promise a date when you will see a change. Nobody can honestly promise a higher place on Google, more phone calls, or more money, and we will not make up a dollar amount for sales you may have lost.',
      'The fixes remove problems that can stop customers from finding you or contacting you. After that, Google decides the order of its results, and your customers decide who to call.',
    ],
  },
  {
    q: 'Am I locked into a monthly plan?',
    a: [
      'No. The free score comes with no obligation, and there is nothing to cancel. Our monthly plans are separate, and you only join one if you choose to.',
      'The Local Visibility Monitor is $69 a month and CMWD Growth Care is $149 a month for the first 10 local businesses, and those prices stay the same for 12 months. After that, the regular prices are $89 a month and $199 a month. The plans run month to month, with no setup fee. Before you pay, we will explain the full terms, including how to cancel.',
    ],
  },
];

function Landing({ go }: { go: (v: View, variant?: Variant) => void }) {
  const [activeWeight, setActiveWeight] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState(0);
  const weightBar = useInView<HTMLDivElement>();
  const steps = [
    { icon: <ClipboardDocumentListIcon className="w-6 h-6" />, title: 'Tell us about your business', body: 'Give us your business name, town, and website if you have one. You do not need to give us any passwords.' },
    { icon: <BullseyeIcon className="w-6 h-6" />, title: 'We check you and nearby competitors', body: 'We check your Google listing, reviews, website, and contact options, against 5 to 8 nearby competitors.' },
    { icon: <ChartTrendingUpIcon className="w-6 h-6" />, title: 'Get your score and biggest fixes', body: 'Within 2 business days, you get a score out of 100 and the fixes that matter most. We show what we found for each one.' },
  ];
  /* PRICING PROPOSAL, KJ DECISION PENDING (preview only, noindex):
     founding local rate for the first 10 businesses, locked 12 months
     (Sprint $247 once, Monitor $69/month, Growth Care $149/month),
     regular rates printed plainly on the same cards ($297, $89/month,
     $199/month). Month to month and no setup fee are preview terms,
     not KJ-approved live claims. Seasonal pause/step-down, first
     month free or Sprint credit, annual pricing, and cancel mechanics
     are deliberately NOT on the page until KJ decides them. No results
     guarantee, no cancel-anytime guarantee, no social/BrightBean
     promise (client social not cleared). Prices only work with lite
     scope caps: Sprint biggest fixes, Monitor about 30 min/month,
     Growth Care about 90 min/month. See
     app/copy-swarm/PRICING_RECOMMENDATION.md. */
  const plans = [
    {
      name: 'Visibility Fix Sprint', amount: '$247', unit: 'paid once', cta: 'coastal-button', regular: 'Regular price: $297, paid once', badge: 'Start here',
      outcome: 'Your biggest fixes, done for you.', points: ['Biggest fixes from your report', 'Google listing fixes', 'Easy call and price-request fixes'],
    },
    {
      name: 'Local Visibility Monitor', amount: '$69', unit: '/month', cta: 'coastal-secondary', regular: 'Regular price: $89/month', badge: '',
      outcome: 'We keep watch each month.', points: ['Monthly check of your listing and reviews', 'New review alerts', '1 small update'],
    },
    {
      name: 'CMWD Growth Care', amount: '$149', unit: '/month', cta: 'coastal-secondary', regular: 'Regular price: $199/month', badge: 'We do the most for you',
      outcome: 'Website, Google, and reviews handled.', points: ['Everything in Monitor', 'Website care updates', 'Google listing and review help'],
    },
  ];
  const honesty = [
    { title: 'Never counted against you', body: 'Unchecked points are left out, never scored zero. You will not be punished for information we could not reach or confirm.' },
    { title: 'Check our work', body: 'Your report shows what we checked and what we found. If we could not check at least 70 of the 100 points, that is not enough for a fair score, so we send you what we found instead.' },
    { title: 'Not an exact Google place', body: 'Google results change by person, place, and time. We show what appeared in our test searches, nothing more.' },
    { title: 'No scare numbers', body: 'We will not invent lost sales or promise rankings, calls, or revenue. We show what helps, what hurts, and what to fix first.' },
  ];
  return (
    <>
      <section className="editorial-hero sv-hero" aria-labelledby="sv-heading">
        <div className="editorial-shell">
          <div className="editorial-kicker sv-kicker"><span>Shore Visibility Score</span></div>
          <div className="sv-hero-grid">
            <div className="sv-hero-pitch">
              <h1 id="sv-heading">When customers search Google, do they find you or your <span className="hero-outline">competitor?</span></h1>
              <p className="sv-lede">Free score out of 100. A real person checks you against 5 to 8 nearby competitors and shows you the fixes that matter most.</p>
              <div className="sv-hero-ctas">
                <button type="button" className="coastal-button sv-cta" onClick={() => go('entry')}>
                  Request my free score <ArrowRightIcon className="w-4 h-4" />
                </button>
                <button type="button" className="editorial-link sv-secondary" onClick={() => go('report', 'headline')}>
                  See an example report <ArrowRightIcon className="w-5 h-5" />
                </button>
              </div>
              <p className="sv-microtrust">Free. No passwords. No obligation.</p>
            </div>
            <SampleScore />
          </div>
        </div>
      </section>

      <section className="studio-section sv-sec-how" aria-labelledby="sv-how">
        <div className="editorial-shell">
          <h2 id="sv-how" className="sv-h2">How it works</h2>
          <ol className="project-steps sv-steps">
            {steps.map((step, i) => (
              <li key={step.title}>
                <span className="sv-step-icon" aria-hidden="true">{step.icon}</span>
                <span className="sv-step-label">{i + 1}/3</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="studio-section sv-alt sv-sec-scoring" aria-labelledby="sv-check">
        <div className="editorial-shell">
          <h2 id="sv-check" className="sv-h2">What earns points</h2>
          <p className="sv-points-sub">Your score is out of 100 points, split across 6 parts. More points means that part counts more.</p>
          <div
            ref={weightBar.ref}
            className="sv-weightbar"
            role="img"
            aria-label={`What we check, 100 points total: ${CATEGORIES.map((c, i) => `${LEGEND_NAMES[i]}, ${c.possible} of 100 points`).join('; ')}.`}
          >
            <div className="sv-weightbar-inner" style={{ width: weightBar.inView ? '100%' : '0%' }} aria-hidden="true">
              {CATEGORIES.map((c, i) => (
                <span
                  key={c.key}
                  className={`sv-weightseg${activeWeight !== null && activeWeight !== i ? ' sv-seg-dim' : ''}`}
                  style={{ width: `${c.possible}%`, background: WEIGHT_COLORS[i], color: i === 5 ? '#e2e8f0' : '#071321' }}
                  onMouseEnter={() => setActiveWeight(i)}
                  onMouseLeave={() => setActiveWeight(null)}
                >{c.possible}</span>
              ))}
            </div>
          </div>
          <div className="sv-legend">
            {CATEGORIES.map((c, i) => (
              <button
                key={c.key}
                type="button"
                className="sv-legend-cell"
                aria-label={`${LEGEND_NAMES[i]}: ${c.possible} of 100 points. ${c.line}`}
                onMouseEnter={() => setActiveWeight(i)}
                onMouseLeave={() => setActiveWeight(null)}
                onFocus={() => setActiveWeight(i)}
                onBlur={() => setActiveWeight(null)}
              >
                <span className="sv-legend-name">
                  <span className="sv-swatch" style={{ background: WEIGHT_COLORS[i] }} aria-hidden="true" />
                  {LEGEND_NAMES[i]}
                </span>
                <span className="sv-legend-points">{c.possible}<span className="sv-legend-of">of 100 points</span></span>
                <span className="sv-legend-line">{c.line}</span>
              </button>
            ))}
          </div>
          <p className="sv-points-close">If we cannot check something, we leave those points out instead of scoring it zero.</p>
        </div>
      </section>

      <section className="studio-section sv-honesty" aria-labelledby="sv-honest">
        <div className="editorial-shell">
          <h2 id="sv-honest" className="sv-honesty-lead">
            If we cannot check it, <span className="hero-outline sv-honesty-accent">we leave it out.</span>
          </h2>
          <p className="sv-honesty-contrast">We would rather say so than guess. That is the whole idea.</p>
          <div className="sv-honesty-cols sv-honesty-grid">
            {honesty.map(item => (
              <div key={item.title}>
                <CheckIcon className="w-6 h-6 sv-honesty-icon" />
                <h3 className="sv-honesty-title">{item.title}</h3>
                <p>{item.body}</p>
              </div>
            ))}
          </div>
          <button type="button" className="coastal-button sv-cta sv-section-cta" onClick={() => go('entry')}>
            Request my free score <ArrowRightIcon className="w-4 h-4" />
          </button>
        </div>
      </section>

      <section className="studio-section sv-alt sv-sec-pricing" id="sv-pricing" aria-labelledby="sv-help">
        <div className="editorial-shell">
          <h2 id="sv-help" className="sv-h2">Want it <span>fixed for you?</span></h2>
          <p className="sv-pricing-sub">Exact work agreed before you pay. Lower price for the first 10 local businesses, and that price stays the same for 12 months.</p>
          <div className="sv-pricing">
            {plans.map(plan => (
              <article key={plan.name} className="sv-plan">
                {plan.badge
                  ? <p className="sv-plan-badge">{plan.badge}</p>
                  : <p className="sv-plan-badge sv-plan-badge-empty" aria-hidden="true">{'\u00a0'}</p>}
                <h3>{plan.name}</h3>
                <p className="sv-price"><span className="sv-amount">{plan.amount}</span>{plan.unit && <span className="sv-unit">{plan.unit}</span>}</p>
                <p className="sv-plan-regular">{plan.regular}</p>
                <p className="sv-plan-desc">{plan.outcome}</p>
                <ul className="sv-plan-points">
                  {plan.points.map(point => <li key={point}>{point}</li>)}
                </ul>
                <button type="button" className={`${plan.cta} sv-cta sv-plan-cta`} onClick={() => go('entry')}>
                  Start with my free score <ArrowRightIcon className="w-4 h-4" />
                </button>
              </article>
            ))}
          </div>
          <p className="sv-pricing-foot">Monthly plans are month to month, with no setup fee.</p>
        </div>
      </section>

      <section className="studio-section sv-sec-questions" aria-labelledby="sv-questions">
        <div className="editorial-shell">
          <h2 id="sv-questions" className="sv-h2">Questions</h2>
          <div className="sv-faq">
            {[0, 1].map(col => (
              <div className="sv-faq-col" key={col}>
                {FAQS.slice(col * 5, col * 5 + 5).map((item, j) => {
                  const i = col * 5 + j;
                  const open = openFaq === i;
                  return (
                    <div className={`sv-faq-item${open ? ' is-open' : ''}`} key={item.q}>
                      <h3 className="sv-faq-q">
                        <button
                          type="button"
                          id={`sv-faq-btn-${i}`}
                          aria-expanded={open}
                          aria-controls={`sv-faq-panel-${i}`}
                          onClick={() => setOpenFaq(open ? -1 : i)}
                        >
                          <span>{item.q}</span>
                          <span className="sv-faq-icon" aria-hidden="true">{open ? '−' : '+'}</span>
                        </button>
                      </h3>
                      <div
                        id={`sv-faq-panel-${i}`}
                        role="region"
                        aria-labelledby={`sv-faq-btn-${i}`}
                        className={`sv-faq-panel${open ? ' sv-faq-open' : ''}`}
                      >
                        <div className="sv-faq-panel-inner">{item.a.map(para => <p key={para}>{para}</p>)}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="studio-section sv-alt sv-closing" aria-label="Request your score">
        <div className="editorial-shell sv-closing-grid">
          <div>
            <p className="sv-closing-line">See where you <span className="hero-outline">stand.</span></p>
            <button type="button" className="coastal-button sv-cta" onClick={() => go('entry')}>
              Request my free score <ArrowRightIcon className="w-4 h-4" />
            </button>
            <p className="sv-microtrust">Free. No passwords. No obligation.</p>
          </div>
          <img className="sv-cape-light" src="/cape-light.svg" alt="" width="540" height="240" loading="eager" decoding="async" fetchPriority="low" />
        </div>
      </section>
    </>
  );
}

const STEP_LABELS: Record<string, string> = {
  entry: 'Step 1 of 5: Your business',
  category: 'Step 2 of 5: What you do',
  scanning: 'Step 3 of 5: What we check',
  gate: 'Step 4 of 5: Where to send it',
  report: 'Step 5 of 5: Example report',
};
const STEP_NUMBERS: Record<string, number> = { entry: 1, category: 2, scanning: 3, gate: 4, report: 5 };

const REASSURANCE = [
  'Free. You do not owe us anything.',
  'No passwords needed. We only look at what customers can already see online.',
  'A real person checks it. You get your report within 2 business days.',
];

/* R9: progress rail + sticky reassurance rail + 560px form column */
function FlowShell({ view, heading, subline, note, children }: { view: View; heading: string; subline: string; note?: string; children: React.ReactNode }) {
  const step = STEP_NUMBERS[view];
  return (
    <section className="studio-section sv-page" aria-labelledby="sv-flow-heading">
      <div className="editorial-shell">
        <div className="sv-progress" aria-hidden="true">
          {[1, 2, 3, 4, 5].map(n => (
            <span key={n} className={n <= step ? 'sv-progress-on' : ''} />
          ))}
        </div>
        <p className="sv-step-eyebrow">{STEP_LABELS[view]}</p>
        <div className="sv-flow-grid">
          <div className="sv-flow-rail">
            <h1 id="sv-flow-heading">{heading}</h1>
            <p className="sv-flow-sub">{subline}</p>
            {note && <p className="sv-flow-note">{note}</p>}
            <ul className="sv-reassure">
              {REASSURANCE.map(item => (
                <li key={item}><CheckIcon className="sv-reassure-icon" />{item}</li>
              ))}
            </ul>
          </div>
          <div className="sv-flow-form">
            {children}
            <p className="sv-microtrust sv-flow-microtrust">Free. No passwords needed. You do not owe us anything.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Field({ id, label, error, helper, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; helper?: string }) {
  return (
    <div>
      <label htmlFor={id} className="sv-label">{label}</label>
      <input id={id} name={id} className="sv-input" aria-invalid={!!error} aria-describedby={error ? `${id}-error` : helper ? `${id}-helper` : undefined} {...props} />
      {helper && !error && <p id={`${id}-helper`} className="sv-helper">{helper}</p>}
      {error && <p id={`${id}-error`} role="alert" className="sv-error">{error}</p>}
    </div>
  );
}

type EntryState = { business: string; town: string; website: string; noWebsite: boolean };

function Entry({ go, form, setForm }: { go: (v: View) => void; form: EntryState; setForm: (f: EntryState) => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.business.trim()) next.business = 'Please type your business name.';
    if (!form.town.trim()) next.town = 'Please type your town.';
    if (!form.noWebsite && !/^[^\s]+\.[^\s]{2,}$/.test(form.website.trim())) next.website = 'That website address looks incomplete. It should look like yourbusiness.com. Or tick the box below if you do not have a website.';
    setErrors(next);
    if (!Object.keys(next).length) go('category');
  };
  return (
    <FlowShell view="entry" heading="Which business should we check?" subline="Free score plus the fixes that matter most. Not live yet, so nothing typed here is sent or saved." note="4 short questions, then we ask where to send the report.">
      <form onSubmit={submit} noValidate className="sv-form">
        <Field id="sv-business" label="Business name" placeholder="Example: Harborlight Painting Co." autoComplete="organization"
          value={form.business} error={errors.business} onChange={e => setForm({ ...form, business: e.target.value })} />
        <Field id="sv-town" label="Town" placeholder="Example: Cape May Court House" helper="The town you are based in, or the main town you serve. We compare you with businesses near there."
          value={form.town} error={errors.town} onChange={e => setForm({ ...form, town: e.target.value })} />
        <Field id="sv-website" label="Website address (if you have one)" placeholder="yourbusiness.com" helper="Type it like this: yourbusiness.com. No website? Check the box below instead." inputMode="url" disabled={form.noWebsite}
          value={form.website} error={errors.website} onChange={e => setForm({ ...form, website: e.target.value })} />
        <label className="sv-check">
          <input type="checkbox" checked={form.noWebsite} onChange={e => setForm({ ...form, noWebsite: e.target.checked })} />
          I do not have a website. Check my Google listing and reviews instead.
        </label>
        <div className="sv-actions">
          <button type="submit" className="coastal-button sv-cta">Continue <ArrowRightIcon className="w-4 h-4" /></button>
          <button type="button" className="sv-textlink" onClick={() => go('landing')}>Back to the main page</button>
        </div>
      </form>
    </FlowShell>
  );
}

/* R10: 2-column choice grid, no preselection */
function Category({ go, chip, setChip, service, setService }: {
  go: (v: View) => void; chip: string; setChip: (c: string) => void;
  service: string; setService: (s: string) => void;
}) {
  const [hint, setHint] = useState('');
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chip) { setHint('Please pick the closest one, then tap the button below.'); return; }
    go('scanning');
  };
  return (
    <FlowShell view="category" heading="What kind of business is it?" subline="This helps us compare you with the right nearby businesses, and check the right way customers reach you: calls, prices, bookings, or orders.">
      <form onSubmit={submit} noValidate className="sv-form">
        <fieldset>
          <legend className="sv-label">Pick the closest one</legend>
          <div className="sv-chips">
            {CHIPS.map(name => (
              <button key={name} type="button" aria-pressed={chip === name}
                className={chip === name ? 'sv-chip sv-chip-on' : 'sv-chip'}
                onClick={() => { setChip(name); setHint(''); }}>
                <span>{name}</span>
                {chip === name && <CheckIcon className="sv-chip-check" />}
              </button>
            ))}
          </div>
          <p className="sv-helper">Professional service means a lawyer, bookkeeper, and the like.</p>
          {hint && <p role="alert" className="sv-error">{hint}</p>}
        </fieldset>
        <Field id="sv-service" label="What do customers search for most? (optional)" placeholder="Example: exterior painting" helper="For example: exterior painting, roof repair, pizza. This helps us run test searches the way your customers would. Leave it blank if you are not sure."
          value={service} onChange={e => setService(e.target.value)} />
        <div className="sv-actions">
          <button type="submit" className={`coastal-button sv-cta${chip ? '' : ' sv-cta-dim'}`} aria-disabled={!chip}>
            Next: what we check <ArrowRightIcon className="w-4 h-4" />
          </button>
          <button type="button" className="sv-textlink" onClick={() => go('entry')}>Back to your business details</button>
        </div>
      </form>
    </FlowShell>
  );
}

/* R11: scanning status rows, Continue gated on completion */
function Scanning({ go }: { go: (v: View) => void }) {
  const [percent, setPercent] = useState(0);
  const timerRef = useRef<number | null>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPercent(100);
      return;
    }
    const started = Date.now();
    const timer = window.setInterval(() => {
      const next = Math.min(100, Math.round(((Date.now() - started) / 2400) * 100));
      setPercent(next);
      if (next >= 100) window.clearInterval(timer);
    }, 60);
    timerRef.current = timer;
    return () => window.clearInterval(timer);
  }, []);
  const skipAnimation = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setPercent(100);
  };
  const doneCount = percent === 100 ? CATEGORIES.length : Math.floor((percent / 100) * CATEGORIES.length);
  return (
    <FlowShell view="scanning" heading="Here is what we will check" subline="Not live yet. This screen only shows how it will work. We are not contacting Google or your website right now.">
      <p className="sv-scan-total">100 points total, split across 6 parts.</p>
      <span className="sv-bar sv-bar-lg" aria-hidden="true"><span style={{ width: `${percent}%` }} /></span>
      <p className="sr-only" aria-live="polite">{percent === 100 ? 'Example finished. Nothing was checked yet. A real person checks your business within 2 business days.' : ''}</p>
      <ul className="sv-scan-rows">
        {CATEGORIES.map((c, i) => {
          const done = i < doneCount;
          const current = !done && percent < 100 && i === doneCount;
          const status = percent === 100 ? 'Example only' : done ? 'Checked' : current ? 'Checking' : 'Still to check';
          return (
            <li key={c.key} className={done ? 'sv-scan-done' : current ? 'sv-scan-current' : 'sv-scan-pending'}>
              <span className="sv-scan-status" aria-hidden="true">
                {done ? <CheckIcon className="sv-scan-check" /> : current ? <SpinnerIcon className="sv-scan-spinner" /> : null}
              </span>
              <span className="sv-scan-name">{c.short}<span className="sv-scan-state">{status}</span></span>
              <span className="sv-scan-points">{c.possible} points</span>
            </li>
          );
        })}
      </ul>
      <p className="sv-note sv-scan-live-note">When this is live, a real person at Cape May Web Design does these checks and sends your report within 2 business days.</p>
      <div className="sv-actions">
        <button type="button" className="coastal-button sv-cta" onClick={() => go('gate')}>
          Continue to the email step <ArrowRightIcon className="w-4 h-4" />
        </button>
        {percent < 100 && (
          <button type="button" className="sv-textlink" onClick={skipAnimation}>Skip the wait</button>
        )}
      </div>
    </FlowShell>
  );
}

const FORM_ENDPOINT = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SHORE_FORM_ENDPOINT ?? '';
const TURNSTILE_SITE_KEY = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_TURNSTILE_SITE_KEY ?? '';
const FORM_CONNECTED = Boolean(FORM_ENDPOINT && TURNSTILE_SITE_KEY);

function Gate({ go, entry, chip, service }: { go: (v: View, variant?: Variant) => void; entry: EntryState; chip: string; service: string }) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [failMessage, setFailMessage] = useState('');
  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const tokenRef = useRef('');

  useEffect(() => {
    if (!FORM_CONNECTED || !turnstileRef.current) return;
    const w = window as unknown as { turnstile?: { render: (el: HTMLElement, opts: Record<string, unknown>) => void; reset: () => void } };
    const render = () => w.turnstile?.render(turnstileRef.current as HTMLElement, {
      sitekey: TURNSTILE_SITE_KEY, theme: 'dark',
      callback: (token: string) => { tokenRef.current = token; },
      'expired-callback': () => { tokenRef.current = ''; },
    });
    if (w.turnstile) { render(); return; }
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = render;
    document.head.appendChild(script);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError('That email address looks incomplete. It should look like name@yourbusiness.com.'); return; }
    setError('');
    if (!FORM_CONNECTED) { go('report', 'headline'); return; }
    if (!tokenRef.current) { setStatus('failed'); setFailMessage('The spam check is still loading. Give it a second, then tap the button again.'); return; }
    setStatus('sending');
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          business: entry.business.trim(), town: entry.town.trim(),
          website: entry.noWebsite ? '' : entry.website.trim(), noWebsite: entry.noWebsite,
          businessType: chip, serviceTerm: service.trim(),
          email: email.trim(), phone: phone.trim(), companyFax: honeypot,
          turnstileToken: tokenRef.current,
        }),
      });
      const body = await res.json().catch(() => ({})) as { ok?: boolean; error?: string };
      if (res.ok && body.ok) setStatus('sent');
      else { tokenRef.current = ''; (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset(); setStatus('failed'); setFailMessage(body.error || 'That did not go through. Please try again, or write to kj@capemaywebdesign.com.'); }
    } catch {
      tokenRef.current = ''; (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset();
      setStatus('failed');
      setFailMessage('That did not go through. Please check your connection and try again, or write to kj@capemaywebdesign.com.');
    }
  };

  if (status === 'sent') {
    return (
      <FlowShell view="gate" heading="Got it. Your report is on the way." subline="A real person at Cape May Web Design will check your business and email your report within 2 business days.">
        <div className="sv-gate-summary" role="status">
          <p><span>Business</span>{entry.business.trim()}</p>
          <p><span>Sent to</span>{email.trim()}</p>
        </div>
        <p className="sv-note">We may follow up at most twice within 30 days. No newsletter, no spam, no selling your info. Your form answers are deleted 90 days after your report goes out. See our <a href="/privacy">privacy policy</a>.</p>
        <div className="sv-actions">
          <button type="button" className="coastal-button sv-cta" onClick={() => go('report', 'headline')}>See an example report while you wait <ArrowRightIcon className="w-4 h-4" /></button>
        </div>
      </FlowShell>
    );
  }

  return (
    <FlowShell view="gate" heading="Where should we send your report?" subline={FORM_CONNECTED
      ? 'Your report lands by email within 2 business days. The next screen after this is an example report for a made-up business, not yours.'
      : 'Not live yet, so nothing typed here is sent, saved, or shared. The next screen is an example report for a made-up business, not yours.'}>
      <form onSubmit={submit} noValidate className="sv-form">
        <div className="sv-gate-summary" aria-label="What you entered">
          <p className="sv-gate-head">Check these are right:</p>
          <p><span>Business</span>{entry.business.trim() || 'Not typed yet'}</p>
          <p><span>Town</span>{entry.town.trim() || 'Not typed yet'}</p>
          <p><span>What you do</span>{chip || 'Not typed yet'}</p>
          <p><span>Website</span>{entry.noWebsite ? 'No website' : entry.website.trim() || 'Not typed yet'}</p>
        </div>
        <Field id="sv-email" label="Email address" type="email" placeholder="you@yourbusiness.com" helper="We send your score and biggest fixes here, within 2 business days." autoComplete="email"
          value={email} error={error} onChange={e => setEmail(e.target.value)} />
        <Field id="sv-phone" label="Phone number (optional)" type="tel" autoComplete="tel" placeholder="Example: (609) 555-0100"
          helper="Only if you want us to call and go over the report with you. Leave it blank if you prefer email only."
          value={phone} onChange={e => setPhone(e.target.value)} />
        <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
          <label htmlFor="sv-company-fax">Company fax</label>
          <input id="sv-company-fax" name="companyFax" tabIndex={-1} autoComplete="off" value={honeypot} onChange={e => setHoneypot(e.target.value)} />
        </div>
        {FORM_CONNECTED && <div ref={turnstileRef} className="sv-turnstile" aria-label="Spam check" />}
        <p className="sv-note sv-gate-privacy">{FORM_CONNECTED
          ? <>We email your report and may follow up twice within 30 days. No newsletter, no spam, no selling your info. Your form answers are deleted 90 days after your report goes out. <a href="/privacy">Privacy policy</a>.</>
          : 'Not live yet, so this page cannot spam you or sell your info. Nothing is sent, saved, or shared.'}</p>
        {status === 'failed' && <p role="alert" className="sv-error">{failMessage}</p>}
        <div className="sv-actions">
          <button type="submit" className="coastal-button sv-cta" disabled={status === 'sending'} aria-disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending...' : FORM_CONNECTED ? 'Send my free report' : 'Show me the example report'} <ArrowRightIcon className="w-4 h-4" />
          </button>
          <button type="button" className="sv-textlink" onClick={() => go('entry')}>Go back and fix these</button>
        </div>
      </form>
    </FlowShell>
  );
}

/* R13 segmented category bar: earned / verifiable not earned / excluded */
function SegmentedBar({ earned, verifiable, possible, name }: { earned: number; verifiable: number; possible: number; name: string }) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const earnedPct = (earned / possible) * 100;
  const restPct = ((verifiable - earned) / possible) * 100;
  const excludedPct = ((possible - verifiable) / possible) * 100;
  return (
    <span
      ref={ref}
      className="sv-segbar"
      role="img"
      aria-label={`${name}: ${earned} points earned, ${verifiable} of ${possible} points checked${possible > verifiable ? `, ${possible - verifiable} points could not be checked and were left out` : ''}`}
    >
      <span className="sv-segbar-inner" style={{ width: inView ? '100%' : '0%' }} aria-hidden="true">
        <span className="sv-seg-earned" style={{ width: `${earnedPct}%` }} />
        {restPct > 0 && <span className="sv-seg-rest" style={{ width: `${restPct}%` }} />}
        {excludedPct > 0 && <span className="sv-seg-excluded" style={{ width: `${excludedPct}%` }} />}
      </span>
    </span>
  );
}

function MetricBar({ pct, median, label }: { pct: number; median?: boolean; label: string }) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  return (
    <span ref={ref} className={`sv-metricbar${median ? ' sv-metricbar-median' : ''}`} role="img" aria-label={label}>
      <span style={{ width: inView ? `${pct}%` : '0%' }} />
    </span>
  );
}

function Dots({ filled, median, label }: { filled: number; median?: boolean; label: string }) {
  return (
    <span className={`sv-dots${median ? ' sv-dots-median' : ''}`} role="img" aria-label={label}>
      {[0, 1, 2, 3, 4].map(i => (
        <span key={i} className={i < filled ? 'sv-dot-on' : ''} aria-hidden="true" />
      ))}
    </span>
  );
}

const SPRINT_TERMS = 'The Visibility Fix Sprint is $247, paid once, for the first 10 local businesses. The regular price is $297. First we check your real business for free and agree on the exact work from your report. You pay nothing until we have agreed. Nothing your customers can see changes until you have said yes.';
const DIY_LINE = 'You can also do these fixes yourself, or give this report to the person who looks after your website.';

function Report({ variant, go, goPricing }: { variant: Variant; go: (v: View) => void; goPricing: () => void }) {
  const { earned, verifiable } = SCORES[variant];
  const earnedTotal = earned.reduce((a, b) => a + b, 0);
  const verifiableTotal = verifiable.reduce((a, b) => a + b, 0);
  const excluded = 100 - verifiableTotal;
  const score = Math.round((earnedTotal / verifiableTotal) * 100);
  const unverified = UNVERIFIED[variant];
  const threshold = useInView<HTMLDivElement>();
  const fixesTotal = FIXES.reduce((a, f) => a + f.points, 0);

  return (
    <div className="sv-page-wrap">
      <section className="studio-section sv-report-top" aria-labelledby="sv-report-heading">
        <div className="editorial-shell">
          <div className="sv-report-eyebrow">
            <p className="editorial-label">{STEP_LABELS.report}</p>
            <p className="sv-banner" role="note">Example report for a made-up business. Not a real result.</p>
          </div>
          <h1 id="sv-report-heading">Harborlight Painting Co.</h1>
          <p className="sv-report-sub">Shore Visibility Score for a made-up painting business in Cape May Court House.</p>

          <div className="sv-panel sv-dashboard">
            {variant === 'findings' ? (
              <>
                <p className="sv-findings">No score yet. Here is what we found.</p>
                <p className="sv-verdict">We could check {verifiableTotal} of the 100 points. That is not enough for a fair score, so we are not giving you one yet. Below is what we found, and the few things we still need from you.</p>
                <div ref={threshold.ref} className="sv-threshold" role="img"
                  aria-label={`We could check ${verifiableTotal} of the 100 points. We need to check at least 70 before a score is fair.`}>
                  <div className="sv-threshold-track" aria-hidden="true">
                    <span className="sv-threshold-fill" style={{ width: threshold.inView ? `${verifiableTotal}%` : '0%' }} />
                    <span className="sv-threshold-tick" style={{ left: '70%' }} />
                  </div>
                  <p className="sv-threshold-labels" aria-hidden="true">
                    <span>{verifiableTotal} checked</span>
                    <span className="sv-threshold-need">70 needed for a score</span>
                  </p>
                </div>
                <p className="sv-summary">The other {excluded} points are left out, never counted against you. Once we can check at least 70 points, we will give you your score.</p>
              </>
            ) : (
              <>
                <div className="sv-score-row sv-score-row-report">
                  <p className="sv-score sv-score-report">{score}<span>/100</span></p>
                  <p className="sv-band-wrap">
                    <span className="sv-band">{variant === 'provisional' ? 'Needs work for now' : 'Needs work'} <span className="sv-band-range">(55 to 69 points)</span></span>
                    {variant === 'provisional' && (
                      <span className="sv-provisional-pill"><ExclamationCircleIcon className="sv-provisional-icon" />Early score: some checks still missing</span>
                    )}
                  </p>
                </div>
                <BandScale score={score} />
                {variant === 'provisional' ? (
                  <>
                    <p className="sv-verdict">We could check {verifiableTotal} of the 100 points, and you earned {earnedTotal} of those {verifiableTotal}. To put that on the same 100-point scale as everyone else, your early score is {score} out of 100.</p>
                    <p className="sv-summary">The other {excluded} points are left out, never counted against you. Your score could go up or down once we check them.</p>
                  </>
                ) : (
                  <>
                    <p className="sv-verdict">Customers can find you, but nearby competitors are easier to find or easier to contact. The fixes below are where you are losing the most points.</p>
                    <p className="sv-summary">You earned {earnedTotal} of the 100 points. We checked everything, so nothing was left out.</p>
                  </>
                )}
              </>
            )}
          </div>

          <dl className="sv-meta">
            <div><dt>How the score works</dt><dd>36 checks in 6 parts, 100 points total</dd></div>
            <div><dt>Type of business</dt><dd>Painter</dd></div>
            <div><dt>Main services</dt><dd>Exterior painting, interior painting</dd></div>
            <div><dt>Town checked</dt><dd>Cape May Court House</dd></div>
            <div><dt>Website</dt><dd>Made-up website</dd></div>
            <div><dt>Google listing</dt><dd>Made-up Google listing</dd></div>
            <div><dt>Checked on</dt><dd>Example date, by a real person at Cape May Web Design</dd></div>
          </dl>
          <p className="sv-note">Did we check the wrong business, website, or Google listing? Tell us and we will correct the report.</p>
        </div>
      </section>

      <section className="studio-section sv-alt sv-sec-fixes" aria-labelledby="sv-fixes">
        <div className="editorial-shell">
          <h2 id="sv-fixes" className="sv-h2">{variant === 'findings' ? 'First, help us finish checking. Then we rank your fixes.' : 'Fix these first'}</h2>
          <p className="sv-note sv-fixes-note">{variant === 'findings'
            ? 'In a real report with no score yet, we do not rank fixes until the missing checks are done. The example fixes below only show what fixes look like.'
            : `In the order we would do them, biggest help first. Together they could earn up to ${fixesTotal} more points. These example fixes are made up.${variant === 'provisional' ? ' The order could change once the missing checks are done.' : ''}`}</p>
          <div className="sv-fixes">
            {FIXES.map((fix, i) => (
              <article key={fix.title} className={`sv-fix${i === 0 ? ' sv-fix-first' : ''}`}>
                <p className="sv-fix-rank"><span>0{i + 1}</span></p>
                <h3>{fix.title}</h3>
                <p className="sv-fix-points" aria-label={`Up to ${fix.points} more points`}>
                  <span className="sv-fix-points-num" aria-hidden="true">Up to {fix.points}</span>
                  <span className="sv-fix-points-label" aria-hidden="true">more points</span>
                </p>
                <p className="sv-fix-pills">
                  <span className="sv-outline-pill">{fix.impact}</span>
                  <span className="sv-outline-pill">{fix.effort}</span>
                </p>
                <div className="sv-fix-block"><span className="sv-stat-label">What we found</span><p>{fix.found}</p></div>
                <div className="sv-fix-block"><span className="sv-stat-label">What good looks like</span><p>{fix.target}</p></div>
                <div className="sv-fix-block"><span className="sv-stat-label">How to fix it</span><p>{fix.how}</p></div>
                <p className="sv-fix-who">{fix.who}</p>
              </article>
            ))}
          </div>
          <div className="sv-fixes-cta">
            <p>Want these fixes done for you?</p>
            <p className="sv-terms">{SPRINT_TERMS}</p>
            <div className="sv-cta-row">
              <button type="button" className="coastal-button sv-cta" onClick={() => go('entry')}>
                Start with my free score <ArrowRightIcon className="w-4 h-4" />
              </button>
              <button type="button" className="sv-textlink" onClick={goPricing}>See the monthly plans: $69 and $149 a month</button>
            </div>
            <p className="sv-microtrust">{DIY_LINE}</p>
          </div>
        </div>
      </section>

      <section className={`studio-section sv-sec-comp${variant === 'headline' ? '' : ' sv-sec-comp-empty'}`} aria-labelledby="sv-comp">
        <div className="editorial-shell">
          <h2 id="sv-comp" className="sv-h2">How you compare</h2>
          <p className="sv-comp-qualifier">Test searches, not an exact Google place. Example numbers for a made-up business.</p>
          {variant === 'headline' ? (
            <>
              <p className="sv-comp-line">We searched Google 5 times the way a customer would, without using your business name, near Cape May Court House. Google results change depending on who searches, where they are, and when. So treat this as what we saw that day, not a promise of your exact place.</p>
              <div className="sv-comp-grid">
                <div className="sv-comp-head" aria-hidden="true">
                  <span>Business</span><span>Google star rating</span><span>Number of reviews</span>
                  <span>In the first 3 results</span><span>On the first page</span>
                </div>
                <div className="sv-comp-row">
                  <p className="sv-comp-name">Harborlight Painting Co. <span className="sv-you-pill">You</span></p>
                  <div className="sv-metric">
                    <span className="sv-metric-label">Google star rating</span>
                    <MetricBar pct={(4.6 / 5) * 100} label="Google star rating: 4.6 out of 5" />
                    <span className="sv-metric-value">4.6 out of 5</span>
                  </div>
                  <div className="sv-metric">
                    <span className="sv-metric-label">Number of reviews</span>
                    <MetricBar pct={(38 / 74) * 100} label="Number of Google reviews: 38" />
                    <span className="sv-metric-value">38</span>
                  </div>
                  <div className="sv-metric">
                    <span className="sv-metric-label">In the first 3 results</span>
                    <Dots filled={1} label="In the first 3 results in 1 of 5 test searches" />
                    <span className="sv-metric-value">1 of 5 searches</span>
                  </div>
                  <div className="sv-metric">
                    <span className="sv-metric-label">On the first page</span>
                    <Dots filled={2} label="On the first page in 2 of 5 test searches" />
                    <span className="sv-metric-value">2 of 5 searches</span>
                  </div>
                </div>
                <div className="sv-comp-row">
                  <p className="sv-comp-name">A typical competitor from the middle of the group <span className="sv-you-pill sv-median-pill">Middle of the group</span><span className="sv-comp-sub">In your real report, competitors are named.</span></p>
                  <div className="sv-metric">
                    <span className="sv-metric-label">Google star rating</span>
                    <MetricBar median pct={(4.8 / 5) * 100} label="Google star rating: 4.8 out of 5" />
                    <span className="sv-metric-value">4.8 out of 5</span>
                  </div>
                  <div className="sv-metric">
                    <span className="sv-metric-label">Number of reviews</span>
                    <MetricBar median pct={100} label="Number of Google reviews: 74" />
                    <span className="sv-metric-value">74</span>
                  </div>
                  <div className="sv-metric">
                    <span className="sv-metric-label">In the first 3 results</span>
                    <Dots median filled={3} label="In the first 3 results in 3 of 5 test searches" />
                    <span className="sv-metric-value">3 of 5 searches</span>
                  </div>
                  <div className="sv-metric">
                    <span className="sv-metric-label">On the first page</span>
                    <Dots median filled={4} label="On the first page in 4 of 5 test searches" />
                    <span className="sv-metric-value">4 of 5 searches</span>
                  </div>
                </div>
              </div>
              <p className="sv-comp-gap">The biggest gap is reviews: you have 38, and the middle competitor has 74.</p>
              <p className="sv-note">Wrong competitors? Tell us and we will correct it.</p>
            </>
          ) : (
            <p className="sv-comp-notrecorded">Example report. We could not finish the competitor check this time, so we are not showing comparison numbers we cannot back up.</p>
          )}
        </div>
      </section>

      <section className="studio-section sv-alt sv-sec-cats" aria-labelledby="sv-cats">
        <div className="editorial-shell">
          <h2 id="sv-cats" className="sv-h2">{variant === 'findings' ? 'What we found in each part' : 'Score by part'}</h2>
          <p className="sv-note sv-cats-note">Example numbers for a made-up business.</p>
          <ul className="sv-bar-legend" aria-label="Bar legend">
            <li><span className="sv-swatch sv-swatch-earned" aria-hidden="true" />Earned</li>
            <li><span className="sv-swatch" style={{ background: '#334155' }} aria-hidden="true" />Not earned</li>
            {excluded > 0 && <li><span className="sv-swatch sv-swatch-excluded" aria-hidden="true" />Left out</li>}
          </ul>
          {excluded > 0 && <p className="sv-group-label">Points earned, checked, and possible in each part</p>}
          <div className="sv-cat-rows">
            {CATEGORIES.map((c, i) => (
              <article key={c.key} className="sv-cat-row">
                <div className="sv-cat-head">
                  <h3>{c.full}</h3>
                  <p className="sv-cat-desc">{c.desc}</p>
                </div>
                <SegmentedBar earned={earned[i]} verifiable={verifiable[i]} possible={c.possible} name={c.full} />
                <p className="sv-cat-numbers" aria-label={verifiable[i] === c.possible
                  ? `${earned[i]} of ${c.possible} points`
                  : `${earned[i]} points earned, ${verifiable[i]} checked, ${c.possible} possible`}>
                  <span aria-hidden="true">{verifiable[i] === c.possible
                    ? `${earned[i]} of ${c.possible} points`
                    : `${earned[i]} / ${verifiable[i]} / ${c.possible}`}</span>
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={`studio-section sv-sec-unverified${unverified.length === 0 ? ' sv-sec-unverified-empty' : ''}`} aria-labelledby="sv-unverified">
        <div className="editorial-shell">
          <h2 id="sv-unverified" className="sv-h2">What we could not check</h2>
          <p className="sv-comp-line">We left these out. They did not count against you.</p>
          {unverified.length === 0 ? (
            <p className="sv-empty-strip">
              <CheckIcon className="sv-empty-check" />
              Everything checked. Nothing left out.
            </p>
          ) : (
            <div className="sv-ledger">
              {unverified.map(item => (
                <article key={item.item} className="sv-ledger-row">
                  <h3>{item.item}</h3>
                  <div className="sv-ledger-block"><span className="sv-stat-label">What happened</span><p>{item.tried}</p></div>
                  <div className="sv-ledger-block"><span className="sv-stat-label">{item.resolveLabel}</span><p>{item.resolve}</p></div>
                  <p className="sv-ledger-points" aria-label={`${item.points} points left out`}>
                    <span className="sv-ledger-points-num" aria-hidden="true">{item.points}</span>
                    <span className="sv-ledger-points-label" aria-hidden="true">points left out, across parts</span>
                  </p>
                </article>
              ))}
            </div>
          )}
          <div className="sv-report-foot">
            <div>
              <h3 className="sv-subhead">What this score does not cover</h3>
              <ul className="sv-notscored">
                <li>Questions and posts on your Google listing.</li>
                <li>Numbers only you can see inside your own accounts.</li>
                <li>Social media activity.</li>
                <li>How far you are from the person searching.</li>
                <li>The quality of your work.</li>
              </ul>
              <p className="sv-notscored-close">None of these earn or lose points.</p>
            </div>
            <div>
              <p>Shore Visibility Score by Cape May Web Design. 36 checks in 6 parts, 100 points total. Example report, made-up business.</p>
              <p>This score only covers whether customers can find you and reach you. We do not promise a higher place on Google, more calls, or more money.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="studio-section sv-alt sv-report-close" aria-label="Next step">
        <div className="editorial-shell sv-report-close-grid">
          <div>
            <p className="sv-report-close-line">{variant === 'findings'
              ? 'Help us finish checking, and your score and biggest fixes are free.'
              : `Your biggest fixes could earn up to ${fixesTotal} more points. Want them done for you?`}</p>
            {variant === 'provisional' && <p className="sv-terms">We finish the missing checks as part of your free report, before any paid work is agreed.</p>}
            <p className="sv-terms">{SPRINT_TERMS}{variant === 'findings' ? ' Paid work is only agreed after your full report, never before.' : ''}</p>
          </div>
          <div className="sv-report-close-actions">
            <button type="button" className="coastal-button sv-cta" onClick={() => go('entry')}>
              Start with my free score <ArrowRightIcon className="w-4 h-4" />
            </button>
            <button type="button" className="sv-textlink" onClick={goPricing}>See the monthly plans: $69 and $149 a month</button>
            <button type="button" className="sv-textlink" onClick={() => go('landing')}>Back to the main page</button>
            <p className="sv-microtrust">Example report, made-up business. {DIY_LINE}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

const HASH_VIEWS: Record<string, { view: View; variant: Variant }> = {
  '#/': { view: 'landing', variant: 'headline' },
  '#/start': { view: 'entry', variant: 'headline' },
  '#/category': { view: 'category', variant: 'headline' },
  '#/scanning': { view: 'scanning', variant: 'headline' },
  '#/email': { view: 'gate', variant: 'headline' },
  '#/report': { view: 'report', variant: 'headline' },
  '#/report-provisional': { view: 'report', variant: 'provisional' },
  '#/report-findings': { view: 'report', variant: 'findings' },
};
const VIEW_HASH: Record<View, string> = {
  landing: '#/', entry: '#/start', category: '#/category', scanning: '#/scanning', gate: '#/email', report: '#/report',
};

export default function ShoreVisibilityPage() {
  const [view, setView] = useState<View>('landing');
  const [variant, setVariant] = useState<Variant>('headline');
  const [entry, setEntry] = useState<EntryState>({ business: '', town: '', website: '', noWebsite: false });
  const [chip, setChip] = useState('');
  const [service, setService] = useState('');
  const firstRender = useRef(true);

  // Canonical and OG prepared; robots noindex stays as the launch gate
  // (see seo.ts). No JSON-LD yet: FAQ answers include not-live and
  // unapproved pricing wording, so schema waits for final live copy.
  useSeo(PAGE_SEO.shoreVisibility);

  useEffect(() => {
    // Launch gate: keep this page out of search indexes until KJ approves
    // public launch. Remove with the robots value in seo.ts, together.
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'noindex, nofollow');
  }, []);

  useEffect(() => {
    const apply = () => {
      const match = HASH_VIEWS[window.location.hash];
      if (match) { setView(match.view); setVariant(match.variant); }
    };
    apply();
    window.addEventListener('hashchange', apply);
    return () => window.removeEventListener('hashchange', apply);
  }, []);

  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    window.scrollTo({ top: 0 });
  }, [view, variant]);

  const go = (next: View, nextVariant?: Variant) => {
    const hash = next === 'report' && nextVariant && nextVariant !== 'headline'
      ? `#/report-${nextVariant}` : VIEW_HASH[next];
    if (window.location.hash === hash) { setView(next); if (nextVariant) setVariant(nextVariant); }
    else window.location.hash = hash;
  };

  const goPricing = () => {
    go('landing');
    window.setTimeout(() => {
      document.getElementById('sv-pricing')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  return (
    <div className="bg-slate-900 min-h-screen sv-root">
      <Header pathname="/shore-visibility" />
      <main id="main-content">
        <div key={`${view}-${variant}`} className="sv-view">
          {view === 'landing' && <Landing go={go} />}
          {view === 'entry' && <Entry go={go} form={entry} setForm={setEntry} />}
          {view === 'category' && <Category go={go} chip={chip} setChip={setChip} service={service} setService={setService} />}
          {view === 'scanning' && <Scanning go={go} />}
          {view === 'gate' && <Gate go={go} entry={entry} chip={chip} service={service} />}
          {view === 'report' && <Report variant={variant} go={go} goPricing={goPricing} />}
        </div>
      </main>
      <Footer />
      <ScrollToTopButton />
    </div>
  );
}
