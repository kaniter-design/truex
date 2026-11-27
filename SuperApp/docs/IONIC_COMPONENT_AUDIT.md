> **Historical record:** Ionic trial rolled back by owner decision on 26 November 2026. The main app no longer loads Ionic or its feedback adapter. The playground and mock test remain only as historical test artifacts and are not part of the app.

# Phase 7.1i — Ionic component audit

Status: started; package unavailable. 26 November 2026.

| Existing component | Finding | Candidate |
|---|---|---|
| app.js feedback and runCommand | Pending, success, and error share an in-flow banner | Local pending indicator and ion-toast for noncritical outcomes; preserve state and generation guards |
| commerce.js service feedback | Simulated activation, cancellation and stale offer share feedback | Classify each; retain mock/no-charge disclosure and persistent actionable errors |
| Device switch | Native button has role=switch and aria-checked | Evaluate ion-toggle; retain current native switch if migration harms semantics |
| Unlock dialog | Custom confirmation with Escape handling | Evaluate ion-alert, focus return, safe cancellation and simulation disclosure |
| Filters | Separate room, type, notification and shop controls | Evaluate ion-segment without losing independent filters or selection state |
| Pairing | Contextual connecting, success and failure with retry | Preserve persistent failure and retry; consider ion-spinner |
| Safety / offline | Persistent status | Retain; never replace essential warning with toast alone |
| Service confirmation | Offer snapshot and transition guards | Preserve F13/F17 guards and mock-only wording |

## Integration gates

Ionic supports standalone HTML and JavaScript: https://ionicframework.com/docs/intro/cdn. Select an exact version only after the official package can be obtained and inspected. Test isolated TrueX theming, phone-frame overlay positioning, keyboard focus, screen-reader announcements, Dark Mode, Large Text, reduced motion, and file:// versus local HTTP. Avoid global CSS changes or a framework rewrite. Test device pending/success/failure, navigation during requests, critical precedence and 3 viewport regressions.

## Current blocker

The npm registry request for @ionic/core failed with ENOTFOUND, and npm cache contained no @ionic/core package. No package, verified playground or Ionic component has been installed; application behavior is unchanged. Obtain the official package through an available network or a verified local package source before continuing implementation.

## CDN sharing experiment — 26 November 2026
Prepared isolated ionic-cdn-playground.html with pinned Ionic 9.0.11 CDN, load detection, and a Toast sample. CDN test on this execution host failed: curl could not resolve cdn.jsdelivr.net; headless file:// displayed the intended unavailable message. Ionic loaded behavior, actual Toast, and successful file:// use have not been verified. It is a diagnostic sample, not the SuperApp or a team-ready release. No application integration or external publication performed. Compare a team share link and self-contained distribution only after connectivity enables a real end-to-end test.

## Owner CDN check
Owner reported on 26 November 2026 that Ionic loaded successfully in ionic-cdn-playground.html. This verifies loading in the owner's environment, not a successful Toast interaction or the agent's restricted headless environment. On the agent host, cdn.jsdelivr.net still fails DNS resolution. CDN-only distribution therefore depends on recipient network access; use fallback and verify Ionic overlay geometry and real interaction before changing the main app.

## Ionic success feedback trial — 26 November 2026
Owner confirmed the isolated CDN playground loaded Ionic and displayed a dismissing Toast. Main index.html now loads Ionic Core 9.0.11 from CDN and js/ionic-feedback.js progressively enhances successful device commands on browser widths <=760px. The existing feedback banner stays visible until an Ionic toast is presented; failures and desktop widths retain the original persistent banner. CDN unavailable means original feedback remains. Pending feedback remains the original banner (device cards also show pending); this is not yet the complete 7.1i feedback redesign.
- Headless integration using a mock ion-toast: device state changed, toast present called, banner removed; mock is not actual Ionic.
- Core 72/72 and Sales 242/242 at each of three viewports, 942/942 total: phase71i-core-proof.png and phase71i-sales-proof.png. Existing test harnesses do not load the Ionic CDN adapter; these results verify baseline app behavior, not real Ionic or CDN availability.
- Agent host still cannot resolve CDN, so real Ionic integration, toast position in the app, interaction on mobile and CSS effects remain unverified. Owner confirmation in standalone playground is not confirmation in actual app. Desktop keeps banner intentionally pending frame-anchored overlay testing. Not production / offline complete; Ionic loads from CDN.
