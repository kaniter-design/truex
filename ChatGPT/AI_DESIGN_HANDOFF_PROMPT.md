# TrueX Smart Home — Design Handoff Prompt

Copy everything below into another design-capable AI. Attach or share the linked local files and images when the tool supports attachments.

---

You are a senior product designer and frontend art director. Redesign an existing **TrueX Smart Home** prototype into a distinctive, premium, bright smart-living product interface.

## Your assignment

Create a better visual direction and then implement it as a single local HTML prototype. The prototype is a desktop presentation page containing:

- a **prototype controller** on the left, used to alter simulated device state;
- a **customer-facing mobile app preview** on the right, which updates immediately.

This is a revamp of an existing smart-home application—not a generic new dashboard. The result must feel current, intentionally art-directed, and recognisably TrueX.

## Important outcome

The prior implementation was functional but visually weak. Do not merely reskin it with different colors. Reconsider hierarchy, composition, scale, image treatment, spacing, and component vocabulary from first principles.

Build the visual foundation from a strong static composition first, then add the stateful controls without letting them turn the page into a dense admin dashboard.

## Product context

Users are residents checking their connected home for short, frequent moments: before leaving, arriving home, or responding to an alert. Their primary job is to understand whether home is safe, see a camera quickly, and perform common controls without missing a security issue.

Brand personality: **bright, assured, considered**.

The design must feel like a premium consumer smart-living product, not:

- an enterprise security console;
- a generic gadget dashboard;
- an Apple/Xiaomi imitation;
- a marketing campaign with little real usability;
- a dated skeuomorphic smart-home UI;
- AI slop: repeated card grids, decorative glassmorphism, excessive pills, broad soft shadows, meaningless gradients, tiny tracked all-caps labels everywhere, or generic icon/title/body cards.

## Required functional scope

Supported devices:

- CCTV cameras
- Smart bulbs
- Door/window contact sensors
- IR remotes

Scenarios:

- Leaving Home
- Arriving Home
- Good Night
- Movie Night

Mobile tabs:

1. Home
2. Devices
3. AI
4. Activity
5. Add-ons

The initial view is Home. Profile and home settings belong behind the header, not in a sixth bottom tab.

### Home information hierarchy

Normal state:

1. Home header
2. Security status
3. Quick scenarios
4. Primary CCTV/live view
5. Home Conditions / personal widgets
6. Favorite controls
7. Recent activity

Alert state:

1. Alert detail
2. Affected camera or sensor
3. Immediate action
4. Normal content afterward

### Non-negotiable product rules

- Security alerts override decorative imagery, conditions, and scenarios.
- Every state must be explicit text; color or imagery cannot be the only signal.
- Home has only quick controls; full controls live in device detail.
- Devices must remain findable by room and by category.
- Every state change or security event appears in a timestamped Activity timeline.
- High-risk actions require confirmation; common light actions are one step.
- Customers may personalize only the My widgets section. Security alert and primary camera blocks stay fixed above it.

## Visual direction to explore

The preferred direction is **Luminous Product Gallery**:

- true neutral-white canvas, near-black ink, and deliberate whitespace;
- a selected-camera hero that feels like a product campaign image while still conveying live/security information clearly;
- restrained TrueX color: orange is the main active/action color; pink and violet are rare supporting details;
- one exceptional visual hero rather than many same-weight cards;
- the desktop controller should be a calm, clear utility rail—not a wall of floating cards;
- the mobile app should be a believable consumer product, with conventional and trustworthy interaction patterns;
- use an asymmetric crop of a real product image and give copy clear negative space;
- preserve light and dark mobile themes, with dark mode limited to the phone preview.

Do not assume this direction is perfect. If you see a better way to preserve TrueX identity while meeting the constraints, explain the alternative and show why it is better.

## Visual quality rules

- Do not use gradient text.
- Do not use glass effects or decorative blur.
- Do not combine a 1px border with a large diffuse shadow on the same card.
- Use panel radii no larger than 16px; pills are only for compact tags/chips where appropriate.
- Avoid a warm-beige “AI paper” page background. Use actual neutral white or intentional brand color.
- Use a fixed, product-appropriate type scale; avoid giant landing-page typography in functional UI.
- Keep display letter-spacing at or above `-0.04em`.
- Body text must meet WCAG AA contrast. Status colors always pair with words and an icon.
- Use visible keyboard focus states.
- Motion is 150–250ms and state-led only; include `prefers-reduced-motion` support.
- Check desktop and narrow/mobile widths; no overflow or cramped headings.

## Technical constraints

- Deliver plain `index.html`, `styles.css`, and `app.js`.
- No React, no build step, no package install, no server, no CDN, no external network dependency.
- Anyone must be able to open `index.html` directly in a browser.
- Preserve existing controller IDs and `data-*` hooks wherever possible, because the current JavaScript behavior works.
- Keep the state model local and simulated; no authentication, backend, real video, or persistence.

## Available reference assets

Attach these if possible:

- `D:/Works/TrueX/ShopeeCover/use/Cube-QHD-Camera.jpg`
- `D:/Works/TrueX/ShopeeCover/use/Smart-Camera-4-Compact.png`
- `D:/Works/TrueX/ShopeeCover/use/Smart-Fixed-CCTV-Camera-3MP.png`
- `D:/Works/TrueX/ShopeeCover/use/Smart-Light-Bulb.jpg`
- `D:/Works/TrueX/FONT_Better Together(MAY2025).zip`

Use Better Together Bold for primary headings/status where it renders well, Medium for controls, and Regular for supporting copy. Do not use a script font in functional UI. Provide a readable system-font fallback.

## Existing files to inspect

- `index.html` — current page structure and controller IDs
- `styles.css` — current visual styling; replace freely if needed
- `app.js` — existing state model and live interactions; preserve behavior
- `tests/app.test.js` — existing behavior contracts
- `docs/superpowers/specs/2026-08-18-smart-home-prototype-design.md` — full functional spec
- `PRODUCT.md` — product and brand principles

## What I want back

1. A concise visual critique of the current implementation: identify the three biggest reasons it feels generic or dated.
2. Two or three genuinely different visual approaches, with a recommendation.
3. A concrete, screen-level design brief for the chosen approach: composition, typography, palette roles, image art direction, controls, and responsive behavior.
4. A completed local HTML/CSS/JavaScript implementation—not a sketch or partial example.
5. A verification summary covering:
   - desktop and mobile layout;
   - keyboard focus and text contrast;
   - alert priority;
   - live controller-to-phone updates;
   - no external dependencies.

Before implementation, show the proposed composition and wait for approval if the environment allows it. Do not settle for a “slightly nicer dashboard.” The page needs a decisive visual point of view while remaining credible, calm, and highly usable.
