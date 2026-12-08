# BBR: a shore rental desk

Status: proposed redesign brief, awaiting review. No implementation in this stage.

## Customer task and direction
Help a visitor choose a cart for their dates and complete a reservation. Keep Back Bay Rentals' existing logo and coastal character. Move the actual booking task to the front instead of placing another marketing panel on a scenic photograph.

## Opening composition
Use a compact title and locality line above the real rental-date control. Immediately below, display the fleet with clear cart photographs, verified capacity and the existing availability/pricing behavior. Scenic imagery becomes supporting atmosphere in a later destination strip, not the full-screen background behind a pitch.

The opening reads as a useful rental service. The customer can begin choosing dates without first scrolling through a sales hero. Do not invent a separate booking form that only simulates availability.

## Page sequence
1. Rental dates and short guidance.
2. Available fleet, product distinctions and existing quantity/cart controls.
3. Pickup/delivery explanation and verified service-area information.
4. Three practical steps from reservation to return.
5. Policies and focused FAQs, with booking/cart access still clear.
6. Authentic local/operator story and contact support.

## Mobile
Date selection comes before inventory in natural reading order. Date controls must fit without horizontal scrolling. After selection, present the fleet and selected-date summary clearly. Keep availability feedback next to the action it concerns. A small cart summary is acceptable only if it does not obscure product controls, consent notices or keyboard focus.

## Interaction and assets
The existing Booqable integration is the distinctive interaction. Preserve one source of truth for dates, quantities and cart state. Use existing product photos rather than new promotional composites. Show prices, stock and capacity only from verified source data. When dates are missing, explain that selection is required; when unavailable, give an honest next step. On widget failure, show a useful contact fallback rather than stale availability.

## Preserve and verify
Inspect actual production configuration first: local source includes placeholder handling and an established date-selection/reset flow. Preserve Booqable account/product mappings, selected-date state, cart, checkout destinations, policies and SEO. Test no dates, valid dates, invalid/reversed dates, no availability, reset, refresh/back navigation and third-party loading failure. Stop before placing a real reservation or payment. Test keyboard and touch date entry at 320/390/768/desktop widths.

## Definition of success
A visitor can begin the actual rental task in the opening viewport. Product comparison drives the page rather than generic benefits. The page remains recognizably Back Bay, and it looks structurally unlike a builder portfolio or a bookkeeping practice.

## Implementation caution
The local back-bay directory contains extensive existing modifications under a broader Git root. Inventory those changes and establish a safe isolated checkout before editing. This brief does not claim those changes are ours or ready to publish.
