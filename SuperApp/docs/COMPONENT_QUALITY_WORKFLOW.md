# Phase 7.1i — Component Quality Workflow

**Status:** Phase 7.1i standardization and audit pass complete (27 Nov 2026); ready for Phase 7.1j Interaction & Motion Polish. Previous Ionic selection withdrawn.

## Principles and tool choices

- Keep the existing HTML, CSS and vanilla JavaScript architecture, TrueX assets, tokens, approved Utility First direction, NAV-5 and three Sales zones. Preserve the ability to share the prototype as files; do not add a runtime dependency merely to use a skill.
- Frontend UI Engineering by Addy Osmani: candidate guidance for component architecture, state, responsive behavior and design system adherence. Its React examples are illustrative, not a requirement to adopt React. https://github.com/addyosmani/agent-skills/blob/main/skills/frontend-ui-engineering/SKILL.md
- Web Accessibility by magnus919: candidate guidance for native semantics, names, keyboard and focus, forms, status announcements and evidence. https://github.com/magnus919/agent-skills/blob/main/web-accessibility/SKILL.md
- Impeccable: optional candidate for visual critique, hierarchy, density and polish while preserving approved visual direction. https://github.com/pbakaus/impeccable/blob/main/.agent/skills/impeccable/SKILL.md
- W3C WAI-ARIA Authoring Practices (https://www.w3.org/WAI/ARIA/apg/patterns/), Material Design and Apple HIG: authoritative or platform-specific references for the relevant behavior. APG examples are guidance, not proof of production accessibility.
- These external skills have been researched, not installed or run. Before use, inspect the actual skill and referenced resources, commands, dependencies, version and compatibility with Windows, current project, file-sharing requirements and the explicit prohibition on Computer Use. Do not execute remote code blindly. Use available guidance and headless testing where tooling is unavailable; disclose any limitation.

## Scope and sequence

1. Audit existing components and document contract: purpose, correct pattern, content, variants, pending/success/error/disabled states, keyboard, focus, live announcements, touch target, Thai/English, light/dark and large text.
2. Start with device feedback. Pending should be contextual; ordinary success may be brief, non-blocking and not shift layout; failure must be understandable and recoverable without hiding critical information. Preserve offline/unknown and persistent safety warnings. Define when retry is safe before adding it.
3. Review switches, confirmation dialogs, filters, forms, loading and service feedback. Prefer native semantic controls when they fit; retain actual existing functionality and simulated-state disclosure.
4. Implement shared, reusable vanilla components/styles aligned to TrueX tokens. Include no new runtime CDN dependency. Maintain state consistency during rapid actions, route changes and stale operations.
5. Validate via headless browser at 360×780, 390×844 and 430×932, 18 fixtures, Core/Sales regressions, layout shift, keyboard/focus, screen-reader announcement where testable, contrast, dark/large/EN and reduced motion. Record passed checks and gaps; automated checks alone do not establish WCAG conformance or real-user usability.
6. Record decisions, test evidence and remaining limitations, then proceed to 7.1j interaction/motion, 7.1k final QA and Phase 8 handoff/presentation. No new approval of Concept A required.

## Scope boundary

Execution records below identify actual changes and checks; external skills were not installed or run, and accessibility certification is not claimed. No Computer Use. The original prototypes and Concept Lab remain unchanged.

## Execution — device command feedback
First 7.1i implementation: pending text is contextual to device cards/details, success is a 3-second notice above navigation without in-flow layout shift, and failed commands show persistent dismissible feedback. Actual device state changes only on success. Reset-generation and notice version guards protect against stale updates; transient notice removal avoids rerendering the page. No runtime dependency was added. At this first implementation point, service and scene feedback still used the existing banner; the follow-up below subsequently changed those flows.
Headless checks: 942/942 Core/Sales baseline on three viewports after initial implementation, plus targeted 390px checks for pending, success, no scroll-height change, auto-dismiss, failure preserving state, dismissal and reset guard (all pass after final edit). Automated results do not establish screen-reader support; live announcement, keyboard focus and native-device testing remain outstanding. External candidate skills were not installed or executed; project rule and existing workflow were consulted.

## 7.1i follow-up — service feedback, scenes and dialog keyboard
- Shared contextual feedback for simulated subscription and Automation: successful action notice auto-dismisses; command errors, partial outcomes and cancellation-with-active-access remain visible until dismissed. Offline/critical state and mock/no-charge disclosures remain. A later operation's feedback is not overwritten by an earlier pending device result.
- Added a persistent polite live region for feedback and best-effort restoration of enabled focused buttons across re-render. Unlock dialog: safe initial focus on Cancel; app header/main/navigation inert while open; Tab/Shift+Tab wrap, Escape/backdrop/cancel restore focus to the lock control.
- Headless tests on 390×844: 14 targeted feedback checks and 8 dialog checks passed; includes timeout, persistent partial failure, mock subscription/cancellation, stale-offer guard, critical status, race conditions, initial dialog focus, keyboard wrap, Escape and focus return. These are DOM/synthetic keyboard checks, not real screen-reader or physical keyboard testing. [Visual feedback samples](phase71i2-feedback-preview.png).
- Final three-viewport regression: Core 72/72 and Sales 242/242 at each size, total 942/942. [Core](phase71i3-core-proof.png) · [Sales](phase71i3-sales-proof.png). No Computer Use, Ionic or other runtime library added.
- Remaining work: full keyboard/focus review for switches while temporarily disabled, dialog confirmation and all nested flows; real screen-reader announcement and native device testing; audit other component patterns (filters/forms/loading) and feedback outside device/service/scene. Overlay can cover lower content while visible; verify on all target viewport/state combinations. External candidate skills remain researched, not installed or executed. Phase 7.1i remains in progress.

## Owner preference — no preview screenshots
From this checkpoint, do not capture images merely to create previews. Prefer headless DOM checks, structured results and logs; screenshots only when needed to investigate a visual issue or explicitly requested. No Computer Use. [Latest checkpoint](CHECKPOINT.md).

## 7.1i completion pass — filters, forms, pending focus, loading & overlay clearance (27 Nov 2026)
- **Pending controls & focus continuity:** Pending switches, device detail action buttons, brightness range slider, and post-unlock confirmation keep keyboard focus by using `aria-disabled="true"` and `aria-busy="true"` during pending commands (reserving HTML `disabled` for offline/unavailable controls), restoring focus to buttons, `[data-bright]` sliders, and form fields across renders, and returning focus after room/member removal.
- **Standardized feedback & form validation:** Migrated `retry`, `saveDevice`, `saveHome`, `addItem`, and `txTransition` fallback notices to `showFeedback` (transient 3s success without layout shift; persistent dismissible error/warning). Added non-empty/duplicate validation with field focus and `Enter`-key submission for `#devname`, `#homeName`, `#newItem`, and `#addname`.
- **Live announcements & modal inertness:** `runCommand` auto-dismiss now clears `lastAnnouncedFeedback` and `feedbackLive` so repeated identical commands re-announce; modal unlock dialog marks `.command-notice` `inert` alongside `header`, `main`, and `nav`, adds `aria-labelledby`/`aria-describedby`, and null-guards `getDev(modalLockId)`.
- **Semantic states, loading & race guards:** Added `role="group"` + `aria-pressed` on filter pills (Devices, Notifications, Shop), `aria-pressed` on live audio/talk and display/language toggles, `aria-current="page"` + unread `aria-label` on NAV-5, single `<h1>` per route (`h2.hero-empty-title` on empty home), `role="status" aria-busy="true"` on loading skeleton, `S.loading` warning banner on Devices, clearable device-filter chip for nested `deviceevents`, deleted-room filter reset, `add` pairing route-leave race guard, and `padding-bottom: 92px` scroll clearance for persistent `.error`/`.warning` notices (`success` keeps zero scroll-height shift).
- **Headless verification (no screenshots captured):**
  - Core baseline (`run-headless-qa.py`): `72/72` at `360×780`, `390×844`, `430×932` (`216/216` pass).
  - Sales baseline (`phase7-qa.html` in exact iframe viewports): `242/242` at `360×780`, `390×844`, `430×932` (`726/726` pass; total baseline **942/942**).
  - Existing targeted checks (`390×844`): `phase71i-native-test.html` (`7/7`), `phase71i-feedback-extra-test.html` (`14/14`), `phase71i-dialog-test.html` (`8/8`).
  - Expanded 7.1i audit (`phase71i-audit-test.html` at `360×780`, `390×844`, `430×932`): `0` bottom-scroll overlap hits across all 6 tested persistent-notice screens/states (including large text), `8/8` focus checks, `6/6` a11y checks, and `5/5` flow/race checks passed per viewport.
- **Limitations:** Automated headless DOM and synthetic keyboard events do not prove screen-reader announcement behavior (VoiceOver/TalkBack), physical keyboard/touch ergonomics, native-device readiness, or real-user usability. Local `frontend-ui-engineering` and `impeccable` skill guidance was consulted conceptually without adding runtime dependencies or altering approved Concept A.
