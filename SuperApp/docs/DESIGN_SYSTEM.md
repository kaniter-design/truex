# TrueX SuperApp — Design System Specification

<!-- SALES-DOC-SYNC -->
> **สถานะเอกสาร (26 พฤศจิกายน 2026):** Design System นี้ใช้กับ High-fidelity Core prototype ล่าสุด. Component ของ Care, Digital Service และ Shopping ผ่าน Design Exploration และเลือก A แล้ว; การพัฒนา Phase 7 ต้องผ่าน Anti-Slop Visual Design Gate.
> [Roadmap](DEVELOPMENT_ROADMAP.md) · [Sales Zones Blueprint](../../Compair/TrueX-SuperApp-Sales-Zones-Blueprint.html) · [Phase 3 IA & Home Strategy](TrueX-SuperApp-IA-and-Home-Strategy.html) · [Phase 4 Adaptive Content Strategy](TrueX-SuperApp-Adaptive-Content-Strategy.html) · [Phase 6 Final Blueprint](TrueX-SuperApp-Design-Evaluation-and-Final-Blueprint.html) · [Anti-Slop Design Gate](ANTI_SLOP_DESIGN_GATE.md)

## 1. Synthesis Rationale
อ้างอิงจาก `index-current.html` & `styles.css` (ที่ควบคุม TrueX Brand Identity และ Contrast ได้ดีที่สุดใน 3 เวอร์ชัน `[GT: M18]`) ผสานกับความนิ่งของพื้นผิว (Visual Calm) และรูปทรงการ์ดโค้งมนของ `mockup-v2.html` โดยตัด Gradient/Blur/Shadow ส่วนเกินออกทั้งหมด

---

## 2. Color Tokens (WCAG AA Verified Pairs)

### Light Mode (Default)
| Token | Value | Role | Contrast Notes |
|---|---|---|---|
| `--app-bg` | `#f6f7f9` | พื้นหลังแอป | Calm neutral gray |
| `--app-surface` | `#ffffff` | พื้นผิวการ์ด Header และ Bottom Nav | Clean elevation without heavy shadow |
| `--app-surface-hover` | `#f1f5f9` | พื้นหลัง Pill / Hover | — |
| `--app-border` | `#e2e8f0` | เส้นขอบการ์ด `1px solid` | ชัดเจนโดยไม่ต้องใช้ Shadow หนา |
| `--app-text-primary` | `#0f172a` | ข้อความหลัก หัวข้อ | Contrast กับ `#ffffff`: **17.85:1** |
| `--app-text-secondary` | `#334155` | ข้อความรอง รายละเอียด | Contrast กับ `#ffffff`: **10.42:1** |
| `--app-text-muted` | `#475569` | Metadata (ปรับเข้มกว่า `#64748b` เพื่อผ่าน AA บน surface-hover) | Contrast กับ `#ffffff`: **7.56:1** |
| `--truex-brand` | `#ff1744` | โลโก้และจุดเน้น TrueX | — |
| `--truex-action` | `#db0d34` | Primary Button Fill & Active Nav/Link | Contrast กับตัวอักษรขาว `#ffffff`: **5.10:1** (ผ่าน AA ≥ 4.5:1) |

### Dark Mode (`.phone.dark`)
| Token | Value | Role | Contrast Notes |
|---|---|---|---|
| `--app-bg` | `#0f172a` | พื้นหลังแอปโหมดมืด | Slate 900 |
| `--app-surface` | `#1e293b` | พื้นผิวการ์ด | Slate 800 |
| `--app-surface-hover` | `#334155` | พื้นหลัง Pill / Input | Slate 700 |
| `--app-border` | `#334155` | เส้นขอบการ์ด | — |
| `--app-text-primary` | `#f8fafc` | ข้อความหลัก | Contrast กับ `#1e293b`: **13.98:1** |
| `--app-text-secondary` | `#cbd5e1` | ข้อความรอง | Contrast กับ `#1e293b`: **9.85:1** |
| `--truex-action` | `#ff8a98` | Active Link/Nav บนพื้นมืด (ปุ่ม Primary ยังใช้ `#db0d34` + ข้อความขาว) | Contrast กับ `#1e293b`: **6.65:1** |

### Semantic Severity Tokens
- **Critical:** Light bg `#fff1f2` / text `#9f1239` (**7.30:1**) / border `#e11d48` · Dark bg `#3b121c` / text `#ffe4e6`
- **Warning:** Light bg `#fffbeb` / text `#92400e` (**6.84:1**) / border `#d97706` · Dark bg `#33240d` / text `#fef3c7`
- **Safe:** Light bg `#ecfdf5` / text `#065f46` (**7.67:1**) / border `#059669` · Dark bg `#0d2e24` / text `#a7f3d0`

---

## 3. Typography & Scale
- **Font Stack:** `'IBM Plex Sans Thai', 'True', system-ui, sans-serif` (ดึงจาก Google Fonts + local fallback `BetterTogether-Regular.woff2` / `BetterTogether-Bold.woff2` จาก `assets/` ของ Current/Legacy)
- **Monospace:** `'JetBrains Mono', monospace` สำหรับเวลาสถานะ (Status Bar) และรหัส/ตัวเลขเทคนิค
- **Minimum Size Rule:** **ห้ามมีตัวอักษรเล็กกว่า `12px` เด็ดขาด**
  - `--text-sm`: `12px` (Metadata, Badges, Nav labels — 12–13px)
  - `--text-body`: `14px` (Body text, Card descriptions)
  - `--text-md`: `15px` (Card titles, Buttons)
  - `--text-lg`: `18px` (Section titles)
  - `--text-xl`: `21px` (Screen titles)
- **Large Text Mode (`.phone.large`):** ขยาย Base เป็น `18px`, Headings `24–26px`, Nav/Labels `14–15px` เพื่อรองรับผู้สูงอายุ 60+ และผู้มีสายตายาว

---

## 4. Layout, Touch Targets & Visual Calm Rules
- **Spacing Scale:** `--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-5: 20px`, `--space-6: 24px`
- **Border Radius:** Cards `16px`, Controls/Buttons `10–12px`, Pills `999px`
- **Touch Target Floor:** `min-width: 44px; min-height: 44px` สำหรับทุก `<button>`, `<select>`, `<input>` (ยกเว้น checkbox/range ที่มี label หรือ hit-area ≥44px ครอบ)
- **Visual Calm Constraints:**
  - ไม่มี decorative linear-gradient บนการ์ดเนื้อหา
  - ไม่มี `backdrop-filter: blur(...)` ซ้อนหลายชั้น (ใช้ solid/semi-opaque backdrop เฉพาะ Modal Overlay)
  - ใช้ `1px solid var(--app-border)` แทน heavy drop shadows
  - เคารพ `@media (prefers-reduced-motion: reduce)`

## Visual refinement — 26 Nov 2026
The existing functional prototype remains the foundation. Refined application-level styling in css/app.css explicitly overrides surface geometry for the new UI: light app background #f5f6f8, surface #fff, border #e4e7ec, card radius 20px (device cards 17px), controls 13px; dark app background #101722, surface #1b2533, border #354253. Core TrueX brand, typography and semantic token families retained. Accent CTA #db0d34, native switch visual 42×24 with 48×44 interactive surface. The active icon plate and semantic status icons use local inline SVG paths when Phosphor CDN is unavailable. App uses product assets extracted from the supplied V2 catalogue for plug, lock and water leak, and representative CCTV sample imagery. No generated replacement assets or unsupported product categories.

## Phase 7 — A+ commercial extension
css/commerce.css adds compact Care three-column tiles, a single Digital row, two-column product cards, five-tab navigation, canonical detail/confirmation surfaces and neutral unavailable fallback. It reuses existing tokens and truex assets; no redesign of Core. Visual evidence and tested constraints: [Integrated QA](TrueX-SuperApp-Integrated-QA.html).

## Phase 7.1 — Visual Craftsmanship
The dedicated css/craft.css layer follows tokens.css, app.css and commerce.css. It preserves tokens and state logic while adjusting composition: semantic status surface; camera identity above preview; device title/image detail target separate from switch; flat Care launcher with separators; compact digital row; image-first product preview; slim active nav indicator; grouped secondary lists. See [visual craftsmanship report](TrueX-SuperApp-Visual-Craftsmanship.html) for actual render evidence and limitations. Owner feedback is positive (“ดูดีขึ้นมากครับ”, 26 Nov 2026); retain this visual direction for Final Pass. Formal final acceptance is pending.


## Phase 7.1g — Visual Final Pass
Keep the approved visual composition. Key headings use normal tracking for Thai; large text receives explicit heading, status and camera rules. Care launcher uses aligned icon/name/state rows. Shop and product detail use a consistent neutral product studio surface and isolated CSS multiply compositing, preserving the original assets. Filter controls use 12px corners with retained touch area; unread event icon uses 10px corners. See the [visual evidence](TrueX-SuperApp-Visual-Craftsmanship.html#final-pass).

## Component implementation standard — owner decision
Ionic trial was rolled back on 26 November 2026. Use the existing HTML, CSS and vanilla JavaScript implementation. Material Design and Apple HIG remain behavioral references; TrueX assets and tokens remain authoritative. Device, service and Automation feedback have been partially standardized; other feedback and component/accessibility checks remain in progress. See [workflow](COMPONENT_QUALITY_WORKFLOW.md).

## Component quality workflow — approved
Use [Component Quality Workflow](COMPONENT_QUALITY_WORKFLOW.md) for researched candidate skills, interaction-state contracts, accessibility guidance and headless evidence. Skills are not installed or run; no new component dependency is authorized by this decision.

## Phase 7.1i feedback status
Device pending is contextual; standard success is transient; error, partial outcome and cancellation-with-access notices persist until dismissed. A persistent polite live region is present; real screen-reader behavior remains unverified. Unlock dialog focus and synthetic keyboard handling were improved. See [checkpoint](CHECKPOINT.md) for testing limits and remaining work.

## Phase 7.1j — Interaction & motion polish
Implemented in `css/tokens.css`, `css/craft.css`, `js/app.js`, and `js/commerce.js` without external animation libraries (guided by `find-animation-opportunities`, `animate`, and `emil-design-eng`):
- **Shared easing tokens:** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` and `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` in `css/tokens.css`.
- **Restrained feedback & hover gating:** `150ms` `--ease-out` press feedback (`scale(0.97)` buttons, `scale(0.95)` `.switch-track`), `220ms` `--ease-out` camera zoom, `200ms` device card state transition, and `@media (hover: hover) and (pointer: fine)` gating on hover highlights to avoid sticky touch hovers.
- **Pending & focus states:** `aria-busy="true"` + `aria-disabled="true"` controls show `tx-pending-pulse` and `progress` cursor while retaining `:focus-visible` (`3px solid var(--app-focus)`) and ignoring duplicate clicks.
- **Occasional & first-run entrances:** `150–200ms` `--ease-out` entrances (`tx-fade-in`, `tx-dialog-in` from `scale(0.96)`, `tx-notice-in` from `translateY(100%)`), plus staggered `240ms` onboarding art entrance (`tx-onboard-in`) on empty home / pairing completion. High-frequency NAV-5 tab switches and functional status numbers intentionally do not animate.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` disables all transitions and animations inside `.phone`.
- **Home status card refinement:** `.status.safe` uses clean `var(--app-surface)` + `1px solid var(--app-border)` with a `36×36px` tinted semantic medallion (`--sev-safe-bg`), `2×2` rounded metric chips (`var(--app-surface-hover)`), and no redundant eyebrow or horizontal divider lines; `.status.warn` and `.status.alert` retain full semantic severity fills and tinted chips for immediate hazard recognition.
- **TrueX Brand Spectrum restraint:** Added `--truex-spectrum` (`#8b1ee8 → #e60067 → #ff6b00`) and `--truex-cta-gradient` (`#7c1bd9 → #db0d34 → #c2410c` with subtle warm-gold top sheen, all stops `≥ 5.1:1` with white) in `css/tokens.css`. Spectrum applies to active NAV-5 top bar, TrueX AI Cloud Plus icon plate (`.tx-cloud-icon`), `.onboard-halo`, and the `.header-add` pill border; primary CTAs use `--truex-cta-gradient` while high-stakes `confirmUnlock` retains solid `#db0d34`.
