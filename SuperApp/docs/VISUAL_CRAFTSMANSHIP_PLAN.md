> **Latest decision:** Ionic trial removed; Phase 7.1i uses existing HTML/CSS/vanilla JavaScript. Previous Ionic adoption references are historical. Device, service and Automation feedback refined; remaining component and accessibility checks in progress.

# Phase 7.1 — Visual Craftsmanship

**Status:** Implemented · 26 November 2026 · Owner positive feedback · 7.1g implemented · 7.1h–7.1k approved; 7.1h next  
**Design direction:** A · Utility First (approved)  
**Baseline:** Integrated A+ prototype; 942 automated assertions passed before visual refinement. Owner feedback: still feels like AI design slop. Functional QA is not evidence of visual excellence.

## Objective

Elevate the existing living prototype to a contemporary, polished TrueX consumer app while preserving approved IA, core task order, adaptive policy, all three Sales zones, interactions and mock state. Do not restart research or ask for approval of A again.

## Work packages

| Step | Work | Evidence / deliverable |
|---|---|---|
| 7.1a | Review Impeccable and Anthropic Frontend Design; assess compatible, inspected skill installation/use; avoid unreviewed remote execution | Source/version, constraints, note whether actually installed or only referenced |
| 7.1b | Study Current/Legacy component construction and V2 composition, not just tokens; inspect real A+ screenshots | Component reuse matrix with rationale and annotated visual critique |
| 7.1c | Define visual direction specific to TrueX: native utility, editorial restraint, information hierarchy, brand character | Compact style brief and component-level acceptance criteria |
| 7.1d | Refine actual app: Home/status, CCTV, device controls, Care, Digital, Shop, Hub, navigation, onboarding, notification, settings and detail states | Implemented high-fidelity prototype; before/after screenshots |
| 7.1e | Iterate on Headless renders at 360×780, 390×844, 430×932; light/dark, large text and abnormal states | Visual issue log, fixes and regression results; no Computer Use |
| 7.1f | Review actual application with owner, not another approval of strategy | Visual acceptance or targeted refinement; then refresh Phase 8 deliverables |

## Quality criteria

- Composition: distinguish functional lists, status, camera preview, device control and commerce by role, not by arbitrary repeated white cards.
- Typography: deliberate scale, weights and Thai line breaks; avoid oversized headings or relentless bold text.
- Spacing: intentional alignment, compact grouping and rhythm; do not reduce hit areas or hide important information for aesthetics.
- Native controls: consistent icons, active navigation, touch feedback, switches, detail paths, back behavior and state labels.
- TrueX brand: existing authorized assets/fonts/icons and restrained CI; no generic gradients, excessive shadows/glass, decorative pills or fake claims. Use original reference components where suitable.
- Sales: three compact Care entries, one Digital panel, two product previews as approved working budget; presentation can be refined without adding oversized banners or interrupting tasks.
- Accessibility: 44px logical targets, ≥12px metadata, contrast and readable large-text/dark states. Visual polish must not break Core T1–T4 or Sales T5–T7.
- Trust: preserve 18 fixtures, known critical precedence, offline/unknown behavior, verified entitlement, permissions, dedup and mock-only boundaries.

## Verification and review gate

Use [Anti-Slop Design Gate](ANTI_SLOP_DESIGN_GATE.md), [Final Blueprint](TrueX-SuperApp-Design-Evaluation-and-Final-Blueprint.html) and [Integrated QA baseline](TrueX-SuperApp-Integrated-QA.html). Run regression after changes; compare screenshots of same fixture/viewport. Document subjective design judgments separately from measured results. Do not claim human usability, sales uplift, or native readiness without evidence. No new approval of IA or concept is required. User reviews polished app itself.

Phase 8 reports, Developer Handoff and Executive HTML Presentation already exist for the pre-refinement candidate; mark as baseline and refresh with final visuals, decisions, version and QA only after 7.1. No source prototype or Concept Lab changes. This plan does not itself change code.

## Execution record

7.1a–e completed at prototype level; 7.1f received positive owner feedback (“ดูดีขึ้นมากครับ”); final visual acceptance remains pending. [Visual report and before/after evidence](TrueX-SuperApp-Visual-Craftsmanship.html). 942/942 assertions passed on final headless rerun. External skills referenced, not installed. Phase 8 remains baseline pending final polish and acceptance.



## Final Pass — execution and remaining work

Owner feedback, 26 November 2026: “ดูดีขึ้นมากครับ”. Retain the current visual direction; do not reopen Concept A or redesign IA. Positive feedback is not a claim of formal final approval.

| Step | Scope | Exit evidence |
|---|---|---|
| 7.1g (implemented) | Visual Final Pass: alignment, spacing, Thai/EN typography, image consistency, component and state consistency | Before/after headless renders and issue log |
| 7.1h (next) | Design Simplification & Information Density | All-screen audit, before/after and density evidence |
| 7.1i | Design System & UX Pattern Standardization — native HTML/CSS/JS | [Component workflow](COMPONENT_QUALITY_WORKFLOW.md), component mapping and tests |
| 7.1j | Interaction & Motion Polish: micro-interactions, transitions, pressed/loading/success/error feedback; reduced-motion support | Interaction checks; no simulated controls exposed as real functionality |
| 7.1k | Final QA: three viewports, all 18 fixtures, Core/Sales regression, dark/large text, Design System consistency | Updated QA evidence and outstanding limitations |
| 8 | Final Handoff + Executive HTML Presentation | Updated handoff and presentation with approved visuals, source evidence, design rationale and limitations |

No Computer Use; headless browser only. Preserve A, NAV-5, all three Sales zones and existing mock behavior. No new research or concept approval required.


### 7.1g completion record — 26 November 2026

Implemented in css/craft.css only; preview harness supports EN and large text. No application JS, source assets, IA, core state, or Sales logic changed.

- Product display: unified neutral studio surface in light/dark, isolated multiply compositing for white-background source images. Original files untouched; residual low contrast of the water sensor is intrinsic to the supplied asset.
- Type/layout: removed negative tracking from key Thai headings; natural wrapping for device/product names, stronger large-text overrides, aligned Care launchers, semantic status icon consistency, consistent filters and event icon shape.
- Headless evidence: [main](phase71g-preview.png), [secondary](phase71g-secondary-preview.png), [states](phase71g-states-preview.png), [EN large text and onboarding](phase71g-type-preview.png).
- Regression rerun: 72 Core + 242 Sales per 360/390/430 viewport = 942/942 pass; [Core](phase71g-core-proof.png), [Sales](phase71g-sales-proof.png).
- Standard full Home scroll ratios 2.29 / 2.08 / 1.86 (7.1 baseline 2.24 / 2.06 / 1.84); minor increase accepted for text breathing room/aligned launcher; no IA change. Large EN dark Sales ratio 2.32 / 2.14 / 1.87.
- Next: 7.1h Simplification, 7.1i component standardization (vanilla), 7.1j Interaction & Motion Polish, 7.1k Final QA. Final approval and human/native validation remain outstanding.


## Approved follow-up (26 November 2026)
See [Design Simplification & Component Standardization Plan](COMPONENT_STANDARDIZATION_PLAN.md) for the owner-approved phase sequence, component mapping criteria and gates. No library installation, UI changes or migration during this documentation sync.


## Owner preference — evidence
No Computer Use. Avoid screenshots made merely for previews; use headless DOM/results/logs first and capture only when needed to investigate a visual issue or explicitly requested. Current status and outstanding work: [Checkpoint](CHECKPOINT.md).
