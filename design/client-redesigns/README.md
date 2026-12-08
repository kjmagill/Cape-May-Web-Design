# Client redesign briefs

2026-12-08. Scope confirmed by KJ: finish briefs first for Tom Magill Construction (TMC), Lauren Todesko Bookkeeping (LTB), and Back Bay Rentals (BBR). No client website changes or deployments in this stage.

## Diagnosis
The December 7 desktop/mobile captures in public/img/projects/interfaces expose a repeated opening sequence: large promise, explanatory paragraph, CTA and image. TMC and LTB already differ in typography and tone, but their content sequencing still feels related. BBR puts the same sales structure over scenic imagery. Recoloring, changing fonts, adding motion or choosing flattering crops would not fix that structural repetition.

## Three different customer journeys
| Client | Customer question | Opening composition | Primary interaction | Page rhythm |
| --- | --- | --- | --- | --- |
| [TMC](TMC.md) | Can this builder execute the kind of home I want? | Project spread with architectural captions | Browse real projects, then discuss scope | Large image, compact facts, detail study, inquiry |
| [LTB](LTB.md) | Can I trust Lauren with my books and does she handle my needs? | Personal introduction with an editorial service index | Choose a bookkeeping need, then book a call | Human introduction, practical explanation, credentials, conversation |
| [BBR](BBR.md) | Which cart is available for my dates? | Rental desk: date selection and fleet | Select dates, compare carts, reserve | Task controls, inventory, logistics, reassurance |

## Implementation priority
1. BBR: largest structural change, strongest functional reason, existing rental components to build on.
2. LTB: personal voice and service navigation provide distinction without new complex technology.
3. TMC: retain its already-established architectural identity, but make real projects lead the opening. Photography is the principal constraint.

## Review gate before production
Build the opening and next two sections at desktop and mobile sizes. Compare all three together using the same viewport and scale. They must differ in opening geometry, content order, primary interaction and section rhythm. Color and type do not count toward passing this check. If branding is removed, reviewers should still identify the rental site, the professional adviser and the builder from structure and content.

Retain understandable navigation, accessible controls and conventional patterns where they help visitors. Distinctiveness is not an excuse for obscure navigation or novelty interactions. Use each existing identity rather than redesigning logos. No claims, prices, qualifications, availability or project details may be invented.

## Evidence and limits
Based on actual live desktop/mobile captures on December 7, prior TMC project history, LTB homepage source and BBR DatePickerForm/RentalsSection source inspected December 8. No new live functionality audit in this brief stage. BBR's local checkout has extensive existing changes and appears under a shared parent Git repository; establish correct repository boundaries and ownership before implementation. The TMC folder inspected does not reliably identify the active application checkout; use canonical project context to locate it. Do not overwrite existing work.
