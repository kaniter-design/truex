> **Current source of truth:** [Component Quality Workflow](COMPONENT_QUALITY_WORKFLOW.md) — owner approved the vanilla component/skill guidance approach on 26 November 2026. Content below is retained as historical planning; Ionic adoption has been withdrawn.

> **SUPERSEDED IONIC PLAN — 26 November 2026:** Owner chose to remove Ionic and use existing HTML/CSS/vanilla JavaScript. All references below to Ionic adoption, installation or CDN are historical, not current instructions. Phase 7.1i remains UX pattern standardization with native implementation; feedback redesign is not yet implemented.
>
> Latest: Ionic runtime includes and command hook removed. Existing in-flow feedback restored. Material Design / Apple HIG are behavioral references. Preserve easy sharing and test failure/critical states.

# Phase 7.1h–7.1k — Design Simplification & Ionic Component Standardization

**Decision:** Approved by project owner, 26 November 2026. Ionic Framework is the single selected component library for TrueX SuperApp. This is approval of the plan, not a completed migration or final acceptance.

## Architecture and source of truth

- Existing app: HTML / CSS / vanilla JavaScript, no mandatory build tool; preserve its Core and Sales mock state, event handlers, navigation, and testable flows.
- **Ionic Framework**: selected component implementation library, introduced incrementally as vanilla JS Web Components; no React/Angular/Vue migration. Use only the components that improve UX. Preserve existing native HTML controls where they already meet standards.
- **TrueX Design System**: visual source of truth (CI, type, icons, product images, tokens, light/dark colors, spacing); theme Ionic to match, not vice versa.
- **Material Design 3 / Apple HIG**: mobile interaction and feedback guidelines. Astryx remains a quality benchmark, not a dependency. No second UI library.
- Prefer a pinned, reviewed Ionic version, local/self-hosted assets and license notices, reproducible setup; evaluate file:// and local static hosting compatibility before choosing distribution. No silent network dependency; do not install or execute unreviewed code.
- Official references: [Ionic documentation](https://ionicframework.com/docs), [Ionic components](https://ionicframework.com/docs/components), [Ionic CDN / packages](https://ionicframework.com/docs/intro/cdn), [Material Snackbar](https://m3.material.io/components/snackbar/overview), [Apple Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback), [Astryx](https://astryx.atmeta.com/).

## 7.1h — Design Simplification & Information Density (next)

Audit **every screen and state**, not only Home. Inventory each element: remove redundant, combine related, simplify, retain essential, or progressively disclose. Document the reason and before/after.

- Remove redundant umbrella caption “บริการและสินค้าสำหรับบ้าน”; keep the three distinct Sales zones and accessible section structure.
- Compact “ล่าสุด: ตรวจพบการเคลื่อนไหว · [เวลา]” into the existing status context; preserve event type, time, abnormal severity and access to relevant information. Do not sacrifice trust for density.
- Review heading height, duplicated labels/descriptions, padding, separators, repeated cards, spacing, filter rows and calls to action across Home, Devices, camera, Notifications, Settings, onboarding, services, shop and detail/empty/error states.
- Retain at least 44px interactive targets, >=12px metadata, readable Thai/EN text and large-text wrapping, distinct hierarchy and safe/critical precedence. Do not hide status/eligibility/permission disclosures or shrink tap areas.
- Measure same-fixture core and full Home scroll ratios versus 7.1g at 360×780, 390×844, 430×932; report tradeoffs, not arbitrary density targets. Use captures and issue log, then rerun Core/Sales assertions.

## 7.1i — Design System & UX Pattern Standardization (approved, not started)

Create a standalone component playground and a mapping/audit of existing components before integration. Test Ionic against the TrueX tokens and current behavior. Use a pinned compatible version; review official API, license, keyboard/focus behavior, accessibility, localization, dark/large-text, overlay stacking, frame containment, and loading on local static hosting. If a component conflicts with the existing rendering model, retain the correct native pattern and document the reason rather than rewriting the app.

| Context | Pattern / Ionic candidate | Acceptance rule |
|---|---|---|
| Device command pending | Inline progress, ion-spinner | No content jump; only relevant controls temporarily pending; no premature success |
| Ordinary command success | Updated control state; optional ion-toast | Short, non-blocking feedback near bottom above navigation; no redundant persistent banner |
| Command error | Actionable ion-toast or inline error | Meaningful failure, preserve actual state; Retry only where safe, with clear action |
| Offline / unknown status | Inline status/text | Persistent while state applies; not toast-only |
| Critical smoke/security event | Persistent in-context alert / notification | Cannot disappear because a transient toast times out |
| Dangerous or irreversible action | ion-alert / dialog confirmation | Explicit consequence, cancel safe, no implied real control |
| Service activation | In-context entitlement + appropriate completion feedback | Mock-only, no charge; success requires confirmed state |
| Forms and selections | ion-input, ion-select, ion-toggle or retained native HTML | Label, errors, focus, accessible names, existing state preserved |
| Contextual choices | ion-action-sheet / ion-modal as appropriate | Mobile-friendly dismissal and focus return; not used unnecessarily |
| Tabs, filters, navigation | ion-segment / relevant native controls | Preserve NAV-5, routing and active state; no gratuitous conversion |
| Content loading | ion-skeleton-text / spinner | Match real wait and loading scope; no fake progress |

Audit all assignments with source reference and use/avoid rationale; adapt via shared token layer rather than page-specific styling. Ensure screen reader status announcements, focus management, reduced motion, overlay bounds and no layout shift from routine feedback. Maintain test hooks and do not rewrite the 18 fixtures. Run regression following each migrated component group, verify 3 viewports, document exceptions. Keep previous implementation available for rollback during migration. No framework-wide rewrite.

## 7.1j — Interaction & Motion Polish (after 7.1i)

Polish standardized components and remaining controls: pressed, focus, pending/success/error, transition and reduced-motion behavior. Avoid introducing a separate animation library; prefer Ionic behavior and restrained local CSS. Test rapid/repeated actions, navigation during requests, state consistency and safe cancellation.

## 7.1k — Final QA (after 7.1j)

Headless only: rerun 942 baseline assertions (72 Core + 242 Sales × 3 viewports), add assertions for changed patterns and verify all 18 fixtures, dark/large/EN, keyboard, screen layouts and density changes. Record actual pass counts and limitations. Manual owner review and real-user/native validation are separate from automated tests.

## Phase 8

Refresh developer handoff, Design System, Integrated QA and the beautiful Executive HTML Presentation using final accepted screenshots, evidence, rationale and limitations. No duplicate approval of Concept A. No Computer Use. No changes to original three prototypes / Concept Lab.

## 7.1h — first implementation pass (in progress)
Removed redundant commercial caption; compacted latest-event row while retaining content, tightened section and settings/notification spacing. Headless regression 942/942; standard full Home ratios 2.18 / 1.98 / 1.78 vs 7.1g 2.29 / 2.08 / 1.86 (360/390/430). [Before](phase71g-preview.png) · [After](phase71h-preview.png) · [Core](phase71h-core-proof.png) · [Sales](phase71h-sales-proof.png). Full all-screen/state audit and further visual verification remain outstanding; Ionic integration and feedback redesign remain in 7.1i.

Visual audit inventory: [screen and state audit](PHASE71H_SCREEN_AUDIT.md). Initial 18 Home fixtures and representative routes captured; nested flows, valid confirmation/event states and full-page states remain outstanding. 7.1h remains in progress.

## 7.1h follow-up — 26 November 2026
Pairing outcomes, device details and F13/F14/F17 transition states reviewed; simplification changes applied. Headless regression 942/942 on three viewports. See [audit and coverage limitations](PHASE71H_SCREEN_AUDIT.md). Full-content dark/large/EN reviewed on four representative screens at 390px, not exhaustive combinations. Ionic/feedback work remains 7.1i.

## 7.1i started — package access blocked
[Ionic component audit](IONIC_COMPONENT_AUDIT.md): npm registry returned ENOTFOUND and the package is not cached. No Ionic package, verified playground, or application feedback migration yet. Resume after obtaining the official package.

## 7.1i incremental trial
The main index has a CDN-loaded Ionic 9.0.11 success-toast enhancement for narrow browser windows, with banner fallback; desktop and failure use prior banner. [Implementation details and verification limits](IONIC_COMPONENT_AUDIT.md). Further work and testing are required before 7.1i completion.
