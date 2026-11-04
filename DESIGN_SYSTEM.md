# TrueX Smart Living — Design System Specification

เอกสารอ้างอิง design system ปัจจุบันของ **TrueX Smart Living Prototype**. Source of truth ด้าน UI อยู่ที่ `styles.css`; เอกสารนี้สรุปกติกาและข้อยกเว้นที่ต้องรักษา.

---

## 1. Product Principles

1. **Security and state first:** สถานะความปลอดภัยและสถานะอุปกรณ์ต้องอ่านได้เร็ว ไม่ซ่อนข้อมูลสำคัญหลังการ์ดโปรโมชัน.
2. **Honest device state:** ข้อความ สถานะ สี และภาพต้องตรงกับ simulation state เสมอ.
3. **Single-frame hierarchy:** ใช้การ์ดเดียวต่อกลุ่ม ลด nested card, helper copy ซ้ำ และ decorative icon.
4. **Authentic camera context:** live feed และ event clip ใช้ภาพ house-scene เท่านั้น ห้ามใช้ภาพสินค้าในกรอบกล้อง.
5. **Monochrome surfaces:** slate/white/gray เป็นฐาน; TrueX Red ใช้เฉพาะ primary action, alert และ CTA; semantic safe/warning ใช้ตามความหมายสถานะ.
6. **One service at a time:** กล้องเสนอ digital service เพียง service ถัดไปหนึ่งรายการ ไม่มี progress dots บน UI.
7. **Dual-shell parity:** markup ฝั่งแอปใน `index.html` และ `truexapp.html` ต้องซิงกันด้วยมือ; shell ภายนอกของแต่ละ host ต่างกันได้.
8. **Bundle provenance:** upload/review bundles เป็น generated artifacts; แยกตาม host/version และ rebuild จาก canonical source ห้ามแก้ bundle ด้วยมือ. Historical bundle ต้อง pin HTML, CSS, JS และ assets จาก snapshot เดียวกัน; หาก legacy host มี local sync ให้ระบุ base checkpoint และสถานะ sync แยกกัน ไม่สร้าง pseudo commit ID.
9. **Single-file bundle limits:** inline local CSS, JS และ assets ที่ใช้งาน; remote Google Fonts/Phosphor dependencies อาจคงเป็น CDN links และต้องแจ้งว่า bundle ยังต้องใช้อินเทอร์เน็ต.

---

## 2. Current Color Tokens

### Brand and neutral surfaces

| Token | Current value | Use |
|---|---:|---|
| `--truex-app-accent` / `--app-brand` | `#ff1744` | TrueX primary action and alert accent |
| `--truex-app-accent-hover` / light `--app-link` | `#db0d34` | Accessible red link/action on light surface |
| `--truex-gradient` | `#ff1744 → #d61138 → #a80c2c` | Brand ramp; no secondary rainbow colors |
| `--app-bg` | `#ffffff` light / `#0f172a` dark | App background |
| `--app-surface` | `#f8fafc` light / `#1e293b` dark | Card and sheet surface |
| `--app-surface-hover` | `#f1f5f9` light / `#334155` dark | Hover/raised state |
| `--app-border` | `#e2e8f0` light / `#334155` dark | Hairline border |
| `--app-text-primary` | `#0f172a` light / `#f8fafc` dark | Primary text |
| `--app-text-secondary` | `#334155` light / `#cbd5e1` dark | Secondary text |
| `--app-text-muted` | `#64748b` light / `#94a3b8` dark | Metadata and disabled text |

`--truex-violet` and `--truex-violet-tint` are compatibility aliases for `--sev-info-*`; they do not create a purple visual system. `--truex-pink` aliases the red accent.

### Severity tokens

| Severity | Solid | Background | Text | Meaning |
|---|---:|---:|---:|---|
| Critical | `#e11d48` | `#fff1f2` | `#9f1239` light / `#ffe4e6` dark | Intrusion, weapon, open exterior door |
| Warning | `#d97706` | `#fffbeb` | `#92400e` light / `#fef3c7` dark | Abnormal pet/elder event, open window |
| Info | `#334155` | `#f1f5f9` | `#334155` light / `#f8fafc` dark | Neutral informational state |
| Safe | `#059669` light / `#10b981` dark | `#ecfdf5` / translucent dark | `#065f46` light / `#a7f3d0` dark | Normal, closed, active-safe state |

Status text must use the matching `-text` token, never a solid color token.

---

## 3. Typography and Spacing

### Font stack

```css
--font-sans: 'IBM Plex Sans Thai', sans-serif;
--font-mono: 'JetBrains Mono', monospace;
```

Both HTML hosts load IBM Plex Sans Thai and JetBrains Mono from Google Fonts. Thai body text uses comfortable line-height; mono font is reserved for telemetry, IDs, and technical metadata.

### Type scale

- Display/value: `28px` or larger, bold.
- Screen title: `18–22px`, semibold/bold.
- Section title: `13.5–16px`, bold; Hero section title is 16px/800.
- Body: `13–15px`, weight 400–500.
- Metadata: `11–12px`, medium.

### Spacing and controls

- Spacing scale: `--space-1: 4px` through `--space-8: 32px`.
- Standard touch target token: `--touch-min: 44px`.
- Focus ring: `2px solid var(--truex-orange)` with offset.
- Motion tokens: `--ease-out`, `--ease-drawer`, `--motion-fast`, and `--motion-standard`.
- Respect `@media (prefers-reduced-motion: reduce)` for tabs, cards, camera, alerts, and drawers.

---

## 4. Shell and Layout

### Desktop workbench (`index.html`)

- Controller column: fixed `430px`.
- Consumer preview: `.mobile-chassis` is `395px × 844px`, framed phone with rounded `50px` corners and `10px` border.
- Controller remains permanently dark through fixed `--ctrl-*` tokens; app theme changes do not restyle the controller.
- At `max-width: 900px`, preview region comes first and controller follows in normal flow; the chassis leaves `position: fixed` and centers in the preview.

### Standalone mobile shell (`truexapp.html`)

- Inline shell rules make `.mobile-chassis` fill the viewport (`inset: 0`, `width/height: 100%`, no frame radius).
- Controller is available from the floating controller action and opens as a drawer.
- Safe-area insets and mobile viewport overrides belong to this host.

### Bottom navigation

Current persistent destinations are five:

1. Home (`pane-home`)
2. Devices (`pane-devices`)
3. AI (`pane-ai`)
4. Quick commands (`pane-scenes`, nav label "คำสั่งด่วน")
5. Add-ons (`pane-addons`)

Activity is stored in `state.activities` and exposed through the Notification Center activity filter; it is not a persistent sixth tab.

---

## 5. Core Components

### Alert zone

- `#appAlertZone` is first Home content; no top glance rail is rendered.
- Four controller variants remain: pill, grouped chips, stacked deck, AI marquee.
- Every variant supports collapse. Collapsed state renders a severity-aware strip with event count, first-event title, and expand action.
- `aria-live="polite"` stays on the alert zone.

### Notification center

- Header bell uses hidden numeric `.icon-badge#notiBadgeCount`; values cap at `9+`.
- Notification filters are All, Home, Promotions/System Updates, and Activity.
- `getVisibleHomeAlerts()` and `getVisiblePromos()` are shared by the list and header count.

### Device cards

- Device card state classes: `.is-active`, `.is-alert`, `.is-offline`, `.has-error`.
- Grid/list views use neutral product surfaces and readable status chips.
- Device info reads name → room → status (`.dev-info-name` → `.dev-info-room` → `.dev-info-sub`). The room line renders **only while the room filter is `ทุกห้อง`**; once a room pill is active the pill already names the room, so the label is suppressed rather than duplicated.
- Favorites bento cards (`.bento-medium`) keep name + status only: the card is fixed at `height: 124px` with `space-between`, and a second info line would break the measured row rhythm. The lone hero is the only home card with a room line, and it reads `${ac.room}` — never a hard-coded room.
- Favorites exclude camera IDs. Camera favorites render in the separate live-camera zone.
- Favorite reorder uses Pointer Events, ghost frame, spatial row breaks, nudge controls, edge auto-scroll, and persisted order/alignment metadata.

### Camera live zone

- `renderCamera()` has three states: stacked 2+ favorited cameras, one favorited camera, and zero-favorite fallback.
- The section header never carries a count or live chip: it renders the title (or the zero-favorite camera dropdown) plus the "ดูกล้องทั้งหมด" button only. Per-feed live state stays on `.cam-feed-live` inside each viewport, plus Camera Control and Camera Wall badges.
- Stacked feeds are full-width 16:9 cards in `.home-cam-stack`.
- Zero-favorite mode with multiple connected cameras uses `#camSectionTitleWrap` and `#camHeaderDropdown`; the selector is outside the video viewport.
- Preview HUD uses direct white `.cam-feed-name`, `.cam-feed-live`/`.cam-feed-offline`, 24×24 `.cam-feed-expand-btn`, and `.cam-feed-osd` telemetry. The preview has no PTT mic; Camera Control owns talk/PTZ/record controls.
- Center `.cam-play-btn` sits dead-center of every online viewport and **stays visible** (it must never auto-hide after a frame loads — an earlier version flashed and disappeared). Minimal spec: 48px white `rgba(255,255,255,.94)` circle in a 60px hit area, 1px `rgba(15,23,42,.08)` border, soft `0 4px 14px` shadow, `ph-fill ph-play` in `--app-brand`, hover scale 1.06. It retries the stream with a `&_live=` cache-bust and must never open Camera Control. Offline/error viewports render no play button.
- Per-camera `.cam-svc-strip` is a docked footer with one offer, type icon, short benefit, and action/status pill. Tap opens `cameraServiceSheet`.

### Global menu profile card
- The card carries **profile name (customer-editable, never a legal name), avatar (uploadable), and two masked account IDs** — no tier/badge chip; there is no data source for membership tier so it must not be rendered.
- ID rows are masked by default (`109243xxx`, `soxxx@txxx.net`) and revealed per row through the eye button (`aria-pressed`, `ph-eye` ↔ `ph-eye-slash`); rows sit full-width below the name row so revealed values never clip.
- Only the profile name and avatar persist (`localStorage['truex_profile']`); ID reveal state resets to masked every time the drawer re-opens.

### Mini-apps, widgets, services, products

- Mini-app launcher is a compact 3-column row; state uses open/upsell/coming-soon labels.
- Home widgets are PM2.5, temperature, humidity, and energy; selection persists in `localStorage` key `truex_widgets_visible`.
- Service and product rails link to Add-ons or dedicated detail screens; avoid duplicate controls in the same surface.

---

## 6. Drawer and Bottom Sheet Motion

- `.drawer-panel` translates on X: `translateX(-100%) ↔ translateX(0)`, 250ms enter / 100ms exit, `--ease-drawer`.
- `.modal-sheet` translates on Y: `translateY(100%) ↔ translateY(0)`, 220ms enter / 100ms exit, `--ease-drawer`.
- Panels keep `opacity: 1` and `will-change: transform`.
- `.modal-backdrop` animates `background-color` and `backdrop-filter`, never parent opacity. This prevents child panels from fading during translation.
- Close paths support Escape, backdrop, close button, focus trap, and focus restoration.

---

## 7. State and Data Rules

- `state` in `app.js` is the single mutable runtime store. `renderAll()` coordinates broad refreshes; narrow actions call only affected renderers.
- `window.appAPI` exposes interaction functions for generated inline handlers.
- Simulation presets are `initial`, `firstLogin`, `onboarding`, and `full`; startup applies `full`.
- Device simulation is not persisted. Selected favorite layout, widget visibility, and drawer profile are persisted through these keys:
  - `truex_fav_order`
  - `truex_fav_new_rows`
  - `truex_fav_align`
  - `truex_widgets_visible`
  - `truex_profile` (profile name + avatar data URL; account IDs are prototype constants)
- AI history is session state (`state.aiChatHistory`) and is rendered again when returning to the AI tab; it is not a remote chat service.
- Activity entries are logged into `state.activities`; Notification Center converts them to activity items.
- No backend, authentication service, database, device protocol, or remote AI API exists in this prototype.

---

## 8. Accessibility and Maintenance Rules

- Keep keyboard activation, visible focus, `aria-label`, `aria-expanded`, `aria-selected`, and `aria-pressed` current when changing generated controls.
- Keep primary status text and controls at WCAG AA contrast; use semantic text tokens.
- Keep touch targets at least 44px when changing interactive controls.
- Run `node --check app.js`, `git diff --check`, and `node scripts/check-dead-css.mjs` after source changes.
- When changing app markup, update both `index.html` and `truexapp.html` and bump both asset cache versions together.
- Single-file upload bundles are generated from pinned sources, not edited directly. Keep legacy/current and desktop/standalone outputs separate; record historical checkpoint plus any local sync separately. Bundles inline referenced local resources but retain remote Google Fonts and Phosphor CDN dependencies unless explicitly made offline.
- Do not change onboarding or controller behavior unless explicitly requested.
