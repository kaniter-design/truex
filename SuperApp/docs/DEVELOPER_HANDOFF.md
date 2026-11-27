# TrueX SuperApp A+ — Developer Handoff

**Date:** 27 November 2026  
**Status:** Final Living Prototype (Phase 7.1g–7.1k + Phase 8 Handoff). Standalone HTML/CSS/vanilla JavaScript; not a production or backend implementation.

## Target and scope
- Run [index.html](../index.html) directly in a browser (no build tool, npm, Ionic, or React dependency).
- Keep source prototypes (`index-current.html`, `index-legacy.html`, `mockup-v2.html`) and Concept Lab (`concepts/`) untouched.
- Strictly supports 6 TrueX smart home categories: CCTV Camera, Smart Bulb, Digital Door Lock, Smart Plug, Smoke Sensor, and Water Leak Sensor.

## Source map
- `index.html`: App shell and Prototype Lab controller (8 Core presets + 18 Sales fixtures + language/dark/large toggles).
- `js/app.js`: Central mock state `S`, bilingual dictionary `DICT`, Core rendering, `showFeedback` / `runCommand` / `runPair` async guards, modal focus trap & `inert` handling, and root/nested navigation.
- `js/commerce.js`: `TX_SERVICES`, `TX_PRODUCTS`, `TX_FIXTURES`; `S.commerce`; canonical entitlement/availability/eligibility/permissions; render and action handlers for Services Hub, Care, Digital, Shop, confirmation, and demo interest.
- `css/tokens.css` / `css/app.css` / `css/commerce.css` / `css/craft.css`: Base WCAG AA tokens + `--ease-out` / `--ease-in-out` motion tokens, Core layout, Concept A commercial zones, Phase 7.1 visual craftsmanship, and Phase 7.1j meaningful motion polish (`@media (hover: hover) and (pointer: fine)` hover gating, `translateY(100%)` notice, `tx-onboard-in` first-run stagger, `@media (prefers-reduced-motion: reduce)`).
- `assets/`: Source product and care icons, local `BetterTogether` font, and inline SVG icon fallbacks.
- `docs/TrueX-SuperApp-Design-Evaluation-and-Final-Blueprint.html`: Approved Concept A · Utility First direction.
- `docs/TrueX-SuperApp-Integrated-QA.html`: Integrated QA & visual review report.
- `docs/TrueX-SuperApp-Final-Presentation.html`: Executive Product Design Presentation.

## State, interaction & route contract
- **NAV-5 roots:** `home`, `devices`, `notifications`, `services`, `settings` (`aria-current="page"` on active tab; unread `aria-label` on Notifications).
- **Commercial placement:** Home commercial zones (3 Care tiles, 1 Digital row, 2 Shop cards) appear strictly after Core. Critical alerts, offline devices, and loading states suppress automatic promotions without hiding owned/effective access.
- **Pending & focus continuity (7.1i/7.1j):** Pending controls (`S.pendingId`) use `aria-disabled="true"` and `aria-busy="true"` (instead of HTML `disabled`) so keyboard focus is preserved across pending and completion renders. Click handler ignores `aria-disabled="true"` buttons to prevent rapid double-execution.
- **Standardized feedback:** `showFeedback(message, kind)` and `runCommand` render `.command-notice` above navigation without shifting `main` scroll height; `success` auto-dismisses at 3s and clears `feedbackLive` so repeated identical commands re-announce; `error`/`warning` persist until dismissed and add `92px` bottom scroll clearance.
- **Unlock confirmation modal:** Starts focus on Cancel, sets `inert` on `header, main, nav, .command-notice`, wraps `Tab`/`Shift+Tab`, closes on `Escape`/backdrop, and restores focus to the lock control.
- **Async & context-switch guards:** `generation` counter, `commandFeedbackVersion`, `addFlow` route-leave check (`runPair`), and `txTransition` (`F13` clears `modalLockId`, `S.pendingId`, `txOfferSnapshot`) prevent stale state mutations.
- **390×844 UX/UI Audit Contracts (P0–P2):**
  - Home device grid (`nonCams`) sorts triggered hazards, offline devices, and unlocked locks before `.slice(0, 4)` so critical sensors never drop below the fold cap.
  - All 6 device categories use `.device-open` on the card identity for consistent detail navigation.
  - Destructive `removeItem` (room/member) and `tx-cancel-plan` provide inline **Undo** (`undoSnapshot` / `undoAction`) in `.command-notice`.
  - `render()` syncs `document.documentElement.lang` (`th` / `en`) for screen-reader pronunciation; `F09` product detail explicitly states owner-only purchase restriction.
  - Home header provides `openHomePicker` / `selectHome` modal (with `inert` background, `Escape`/`Tab`, focus return, and per-home `devices`/`events` state preservation) alongside the single-row `[trueX] | <home> ▾` and `.header-add` layout.
  - Brand gradients (`--truex-spectrum` & `--truex-cta-gradient` in `css/tokens.css`) are restricted to brand-anchor accents and primary CTAs (`confirmUnlock` stays solid `#db0d34`).
  - CCTV AI detection severity ranks (`camAlert` `'fire'|'tamper'` = Critical, `camWarn` `'stranger'` = Warning, `object`/`vehicle` = Info) propagate consistently across Home Summary, Camera Card (`.is-alert`/`.is-warn` + `.connection-dot`), Live View banner, Notification list (`.critical`/`.warning`), and Event Detail.
- **Security boundary:** Backend must separately authorize `canView`, `canLaunch`, `canManage`, `canSubscribe`, `canPurchase`, service availability, account/home/device scope, pricing, and payment. Frontend mock flags are not security enforcement.

## Native handoff considerations
- Translate tokens and components into shared native iOS/Android systems (not literal web CSS).
- Preserve 44 logical px touch target floor, 12px minimum text floor, WCAG AA contrast pairs, and semantic severity precedence (`critical > loading > offline > unlocked > safe`).
- Real camera streams (WebRTC/RTSP), two-way audio permissions, IoT provisioning (BLE/Wi-Fi/QR/Matter), MQTT/WebSocket state sync, push notifications (APNs/FCM), authentication, billing, and partner Miniapp handoffs require production specs.
- Confirm product assortment, pricing, entitlement scope, and commercial claims with Sales/Product before launch.

## Verification & known limitations
- **Headless Edge QA (27 Nov 2026, `360×780`, `390×844`, `430×932`):**
  - Baseline: **942/942** (`72/72` Core + `242/242` Sales per viewport).
  - Phase 7.1i targeted (`390×844`): `7/7` native feedback, `14/14` service/scene feedback, `8/8` unlock dialog.
  - Phase 7.1i audit (all 3 viewports): `0` bottom-scroll notice overlaps, `8/8` focus checks, `6/6` a11y checks, `5/5` flow/race checks per viewport.
  - Phase 7.1j stress & 18-fixture matrix (all 3 viewports + `--force-prefers-reduced-motion`): `8/8` checks pass (rapid taps, route switch during pending, fixture reset during pending, pairing route-leave cancel, rapid unlock confirm, `F13` modal cleanup, `prefers-reduced-motion` rule, 18 fixtures in Light & Dark+Large+EN).
- **Outstanding (not testable via Headless DOM):** Real screen readers (VoiceOver / TalkBack), physical keyboard/touch ergonomics on iOS/Android devices, live network latency, and moderated usability testing with real users.
