# Phase 7.1h — Screen and state audit

26 November 2026. Headless Edge, 390×844 per frame. [Core screens](phase71h-audit-core.png), [Sales screens](phase71h-audit-sales.png), [18 Home fixtures](phase71h-audit-states.png). Captures show the initial viewport; they are not full-page or exhaustive interaction tests.

| Screen / state | Finding | Decision |
|---|---|---|
| Home F01–F18 | Removed redundant sales caption and separator above latest event; Home remains state-led | Keep status, event time, three sales zones, warning and critical actions |
| Devices | Two filter rows consume space, but room and type are independent controls | Retain until a filter redesign is evaluated; do not hide active filters |
| Device detail | Two grouped sections distinguish control from settings | Retain; brightness and settings need distinct labels |
| Live / all cameras | Camera identity and simulated-feed disclaimer are meaningful | Retain |
| Notifications | Critical event and unread state are visually distinct | Retain; filter rows and mark-all require further interaction audit |
| Add device | QR, nearby and manual options require separate actions | Retain simulation labels |
| Settings / automation | Setting rows compacted in first pass; automation description contains implementation-oriented copy | Review copy and entry path in later pass |
| Services hub | Intro repeats the three headings and occupies vertical space | Candidate for removal; verify context and compare before/after |
| Care / digital | Entitlement and mock-service disclosures may look repetitive but establish trust | Retain unless states can be safely consolidated |
| Shop | Repeated “ดูรายละเอียด” under every product consumes space | Candidate for removal only after touch affordance and accessible label verified |
| Product / interest | Mock purchase and pricing disclosures are necessary | Retain |
| F06–F08 | Offline, critical and loading use persistent notices and actions | Retain; not toast-only |
| F09–F18 | Home first viewport often shared; differences mainly appear in Sales zones or during transitions | Further verification required for zone scroll and transition flows F13/F14/F17 |

Limitations: direct linking to event without a valid selected event and to service confirmation without an offer snapshot falls back to a list/hub; screenshots do **not** verify those actual detail states. Nested add-device steps, setting variants, device types, confirmations and error/transition flows have not all been visually inspected. Dark/large/EN were previously captured for representative states, not all combinations. Existing 942/942 assertions do not prove exhaustive visual review. Continue through valid interaction sequences before marking 7.1h complete; feedback banner redesign belongs to 7.1i.

## Follow-up — valid interaction paths
Captured [12 flow screens](phase71h-flow-audit.png) through actual button actions: critical event detail, Cloud offer confirmation, QR/nearby/manual setup, device naming and six settings views. Critical and demo disclosures remain necessary. The nearby list uses oversized image strips; QR view repeats manual category choices and may be simplified without removing fallback. Room settings repeat bordered rows. These are audit findings, not yet implemented. Screenshots cover first viewport at 390×844 only; pairing success/failure, other device details, transitions and full-page/dark/large/EN combinations remain to inspect.

## Follow-up — device, transition and full-content review
- [Actual flows and states](phase71h-extra-audit.png): simulated pairing success and failure, plug/lock/smoke/water detail, F13 home switch, F14 critical during shopping and F17 stale offer. Pairing was exercised by UI clicks; F13/F14/F17 use the same transition function as the Lab. Camera and bulb detail were reviewed in prior captures.
- [Dark + Large + EN full content, before](phase71h-full-audit.png) and [after](phase71h-full-after.png): Home, Services, Shop and offline Home at 390px. For inspection, harness expands the scroll area: navigation position in these captures is not representative of the actual mobile viewport.
- Changes: removed redundant hub introduction; compacted nearby-device rows and oversized image strips; changed automation intro to user-facing wording; normalized white-backed device icons on dark surfaces without modifying source images.
- [Flow after](phase71h-flow-after.png) shows the revised nearby list. QR fallback choices, product labels, room settings and persistent critical messages remain: removing them requires separate interaction/accessibility assessment.
- Final headless regression: [Core](phase71h-final-core.png) 72/72 and [Sales](phase71h-final-sales.png) 242/242 at each of 360×780, 390×844 and 430×932, total 942/942. Standard Home full-height ratios 2.18 / 1.98 / 1.78 versus 7.1g 2.29 / 2.08 / 1.86. Assertions do not prove visual/accessibility quality.
- Coverage limitation: the combined dark/large/English full-content captures cover four representative screens at 390px, not every route, every state, and every viewport combination. No native device, screen-reader or real-user testing. Phase 7.1h is not evidence of exhaustive cross-product coverage. Toast/banner redesign and actual Ionic integration remain 7.1i.
