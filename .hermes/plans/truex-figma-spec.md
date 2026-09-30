# TrueX Cloud Figma Execution Plan

Original source: `D:/Works/TrueX/TrueXApp/InApp/unpacked/index.html` (preserved). Flow 4 Revise source: `D:/Works/TrueX/TrueXApp/InApp/unpacked/index2.html`.
Figma Target: `https://www.figma.com/design/Y41C5V5vC1Ha5SaQkeWcWv/TrueX---UI?node-id=36941-4972`
Flow 4 Revise Section: `https://www.figma.com/design/Y41C5V5vC1Ha5SaQkeWcWv?node-id=37124-681` (11 fresh DOM captures, 393 × 852; positioned below old partial Flow 4 at y=6650).
Tooling Constraint: Capture actual rendered phone DOM; no copied screens or guessed design. See `truex-figma-sop-and-lessons.md` for verified flow/status.

---

## 1. State Matrix (7 Controller States)
| ID | Cloud State | Description | UI Highlights |
|---|---|---|---|
| S1 | `none` | No plan | No badge, prompt to subscribe, CTA "ดูรายละเอียด" |
| S2 | `std2` | Standard 2/2 | 7-day clip, 2 cameras assigned, quota complete |
| S3 | `pro2` | Pro 2/2 | 30-day clip, 2 cameras assigned, quota complete |
| S4 | `pro2_none` | Pro 0/2 | Subscribed, 0 cameras assigned, warning notification banner |
| S5 | `pro2_one` | Pro 1/2 | Subscribed, 1 camera assigned, warning banner (1 slot left) |
| S6 | `dg` | Downgrade 2→1 | External package reduction, must pick camera to evict |
| S7 | `pro2_pet` | Pet Care banner | Camera card upsell for AI Pet Care |

---

## 2. Interactive Modals & Sub-Screens
| Screen ID | Trigger | Key Components |
|---|---|---|
| M1: Digital Services | Click "ดูทั้งหมด" / `digitalOpen: true` | Grid of TrueX digital services (Cloud, AI Pet, AI Elderly, AI Security) |
| M2: Plan Detail | Click Cloud card / `detailOpen: true` | Tier toggle (Standard/Pro), Cycle toggle (Month/Year), Cam count (1-4) |
| M3: Compare Plans | Click Compare link / `compareOpen: true` | Feature matrix: 7-day vs 30-day, download clips, pet AI |
| M4: Assign Cameras | Click Assign CTA / `assignOpen: true` | Cam list (c1-c4), lock status (c1 locked if upgrading), quota counter |
| M5: IAP Flow | Confirm Subscribe / `iapOpen: true` | Mock Apple IAP sheet with product string and THB price |
| M6: Pay OK | After IAP / `payOkOpen: true` | Payment confirmation, auto-renewal date, CTA to assign |
| M7: Downgrade Flow | `startDowngradeSelect` / `dgProcessing` | Eviction selection, spinner (2.6s), success dialog (4s), finalized state |
| M8: Cam Management | Click cam gear / `manageOpen: true` | Camera settings sheet (Gen5Pro / AI Speaker / Smart Cam) |
| M9: Playback & Panel | Click Live / `panelOpen: true` | Tabs: Record / Features / Explore, event timeline, video playback |

---

## 3. Coverage status (matrix above is inventory, not completion evidence)
- [x] Flow 1 new subscription — Section `36980:681`.
- [x] Flow 2 quota recovery — Section `36995:681`; Flow 2.2 locked camera — Section `37042:681`.
- [x] Flow 3 external downgrade — Section `37079:681`.
- [x] Flow 4 Revise Standard 2/2 → Pro 3/3 — Section `37124:681`, 11 captured screens. Embedded tests pass 256 tier/count/cycle transitions; only Pro 3/month path captured. IAP/payment shown in HTML are simulations, not verified Apple transactions.
- [x] Flow 1 From Camera — Section `37145:681`, 10 fresh DOM captures from `index.html`. Camera-entry subscription via Gen5Pro card `...` menu, preserving device name and auto-binding 1/2 → 2/2 quota completion.
- [ ] S1–S7 and M1–M9 are **not** blanket-verified or all captured. Audit any remaining state against rendered prototype and canvas before declaring it missing or starting another flow. Playback/control panel (M9/Flow 6) stays out of scope.
- [ ] Full visual-regression, design-token, and auto-layout audit not performed; do not imply publication readiness from capture count alone.
