import React from 'react';
import { ArrowRightIcon } from './icons';

/*
  Homepage feature for Shore Visibility Score (DESIGN_SPEC section 5).
  Static markup only: panel, bars, and marker render with no JavaScript and
  no scroll reveal. Example values match the Shore page hero sample exactly
  (Harborlight Painting Co., 58 of 100, made-up business, labeled).
  LAUNCH GATE: the "Not live yet" honesty line stays until KJ approves
  public launch and live form handling; remove it in the same change that
  removes noindex. No pricing anywhere in this section.
*/
const ROWS = [
  ['Your Google listing', 14, 22],
  ['Your reviews', 9, 18],
  ['Speed on phones', 6, 10],
  ['Easy ways to contact you', 12, 20],
  ['Services and towns named', 11, 18],
  ['Next to similar businesses', 6, 12],
] as const;

const BANDS = [
  { width: 40, fill: '#334155' },
  { width: 15, fill: '#475569' },
  { width: 15, fill: '#38bdf8' },
  { width: 15, fill: '#67e8f9' },
  { width: 15, fill: 'linear-gradient(110deg, #67e8f9, #38bdf8 60%, #60a5fa)' },
] as const;

const ShoreVisibilityFeature: React.FC = () => (
  <section id="shore-visibility" className="studio-section svf-section" aria-labelledby="shore-visibility-heading">
    <div className="editorial-shell studio-split svf-split">
      <div className="svf-pitch">
        <p className="editorial-label">03 / Free score</p>
        <h2 id="shore-visibility-heading">
          When customers search Google,
          <br />
          <span className="svf-muted">do they find you?</span>
        </h2>
        <p>
          Shore Visibility Score checks your Google listing, reviews, and website against 5 to 8
          nearby competitors, then gives you a score out of 100 and the fixes that matter most.
        </p>
        <p>
          A real person does the checking. If we cannot check something, we leave those points out
          instead of scoring you zero.
        </p>
        <div className="svf-ctas">
          <a href="/shore-visibility#/start" className="coastal-button svf-primary">
            Request my free score <ArrowRightIcon className="w-4 h-4" />
          </a>
          <a href="/shore-visibility#/report" className="editorial-link svf-secondary">
            See an example report <span aria-hidden="true">→</span>
          </a>
        </div>
        <p className="svf-microtrust">
          Free. No passwords. No obligation. Not live yet: the example shows how it will work, and
          nothing you type there is sent or saved.
        </p>
      </div>
      <div className="sv-panel svf-panel">
        <div className="sv-panel-head">
          <span className="sv-pill">Example only: made-up business</span>
          <span className="sv-rubric">36 checks, 6 parts</span>
        </div>
        <p className="sv-sample-name">Harborlight Painting Co.</p>
        <div className="sv-score-row svf-score-row">
          <p className="sv-score">58<span>/100</span></p>
          <p className="sv-band">Needs work</p>
        </div>
        <div
          className="sv-bandscale"
          role="img"
          aria-label="Score 58 out of 100, Needs work, 55 to 69 points. Bands: Critical 0 to 39; At risk 40 to 54; Needs work 55 to 69; Competitive 70 to 84; Strong 85 to 100."
        >
          <div className="sv-bandtrack" aria-hidden="true">
            {BANDS.map((band, index) => (
              <span key={index} className="sv-bandseg" style={{ width: `${band.width}%`, background: band.fill }} />
            ))}
            <span className="sv-bandmarker" style={{ left: '58%' }} />
          </div>
          <div className="sv-bandends" aria-hidden="true">
            <span>0</span>
            <span>55-69</span>
            <span>100</span>
          </div>
        </div>
        <ul className="sv-rows">
          {ROWS.map(([name, earned, possible]) => (
            <li key={name}>
              <span className="sv-row-name">{name}</span>
              <span className="sv-bar" role="img" aria-label={`${name}: ${earned} of ${possible} points`}>
                <span style={{ width: `${(earned / possible) * 100}%` }} />
              </span>
              <span className="sv-row-points">{earned} of {possible} points</span>
            </li>
          ))}
        </ul>
        <p className="svf-panel-foot">Your report ranks your biggest fixes, biggest help first.</p>
      </div>
    </div>
  </section>
);

export default ShoreVisibilityFeature;
