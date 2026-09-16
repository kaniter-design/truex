# TrueX Smart Home Hub — Session Handoff

> **Last updated:** 2026-09-16
> **Branch:** `main` | **Latest commit:** `ca83c6a`
> **Repo:** https://github.com/kaniter-design/truex.git

---

## 1. Project Overview

Plain HTML + CSS + Vanilla JS prototype of a Thai smart home app called **TrueX Smart Living**. No frameworks, no build step, no backend. Phosphor Icons loaded via CDN.

### Files
| File | Purpose | Lines |
|------|---------|-------|
| `index.html` | Full markup: controller panel (left) + mobile app preview (right) | ~1789 |
| `styles.css` | All styling: design tokens, components, responsive, dark mode | ~11114 |
| `app.js` | State management, renderers, event bindings, app logic | ~7498 |
| `truexapp.html` | Standalone mobile preview markup (kept in parity) | ~1688 |
| `assets/` | Images, logos, product photos, onboarding graphics | — |

### Architecture Pattern
- Single IIFE in `app.js` — no modules, no bundler
- Central `state` object holds all app state
- `renderAll()` called after every state mutation
- `window.appAPI` exposes functions for inline HTML onclick handlers
- Prototype controller (left panel) simulates hardware states
- Mobile preview (right panel) renders the actual app UI

---

## 2. Simulation Presets

Three presets controlled from the prototype controller:

| Preset | `hasConnectedDevices` | Devices | Use Case |
|--------|----------------------|---------|----------|
| `initial` | false | None | First-run empty state |
| `onboarding` | false | None | Full-screen onboarding walkthrough |
| `full` | true | All 9 devices | Default loaded state |

Default: **`full`** preset loaded on startup.

---

## 3. State Model

### Core State Shape
```js
state = {
  theme: 'light' | 'dark',
  language: 'th',
  homeName: 'บ้านของฉัน',
  activeTab: 'home' | 'devices' | 'ai' | 'activity' | 'addons',
  simulationPreset: 'initial' | 'onboarding' | 'full',
  activeScenario: 'arrive' | 'leave' | 'night' | 'movie' | null,
  hasConnectedDevices: boolean,
  securityHealthIssue: boolean,
  connectedDeviceIds: string[],

  // Security & Sensors
  sensors: { frontDoor, bedroomWindow } — { id, name, room, type, capabilities, open, battery }
  motion: { alertActive, acknowledged, location, timestamp }

  // Cameras
  cameras: {
    activeId: string,
    list: [{ id, name, room, capabilities, model, status, connectionStatus, supportedServices[], url }]
  }
  // connectionStatus: 'online' | 'offline' | 'loading' | 'error'
  // supportedServices: ['ai-security'] | ['ai-security', 'ai-pet'] | []

  // Lights
  lights: { hallway, livingRoom } — { id, name, room, type, capabilities, on, brightness, colorTemp }

  // IR Remotes
  remotes: { livingAc, speaker } — { id, name, room, type, target, capabilities, power, temp, mode }

  // Environmental Conditions
  conditions: { pm25, temp, humidity }

  // Home Widgets
  homeWidgets: {
    visible: string[],
    available: { pm25, temperature, humidity, energy }
  }
  // energy: { today: 12.4, month: 286, cost: 1144 }

  // Device Filters
  deviceFilters: { room: 'all' | string, category: 'all' | string }

  // Activity Feed
  activities: [{ id, text, time, category }]
}
```

### Camera Model (per camera)
```js
{
  id: 'cam1' | 'cam2' | 'cam3' | 'cam4',
  name: 'กล้องหน้าบ้าน Cube QHD' | 'กล้องห้องรับแขก 5 PRO AI' | 'กล้องโรงจอดรถ Solar' | 'กล้องสัตว์เลี้ยง 4 PRO AI',
  room: string,
  model: 'Cube QHD 4MP (2560×1440P)' | '5 PRO AI 3K Dual Band' | 'Outdoor 2 4G Solar IP65' | '4 PRO AI Pan & Tilt (2K)',
  connectionStatus: 'online' | 'offline' | 'loading' | 'error',
  supportedServices: [] | ['ai-security'] | ['ai-security', 'ai-pet'] | ['ai-security', 'ai-pet', 'cloud'],
  url: string (unsplash)
}
```

---

## 4. Screens & Navigation

### Bottom Tab Bar (5 destinations)
| Tab | ID | Content |
|-----|----|---------|
| หน้าแรก | `pane-home` | Alert banner, glance chips, scenarios, camera hero, favorites, widgets, services, products |
| อุปกรณ์ | `pane-devices` | Device grid with room/category filters, cross-sell, service recommendations |
| AI | `pane-ai` | AI Assistant chat (disabled when no devices), login CTA in initial state |
| ประวัติ | `pane-activity` | Activity feed with category filters |
| บริการเสริม | `pane-addons` | Network, Digital Services (AI Care), TrueX Solutions |

### Full-Screen Overlays
| Screen | ID | Trigger |
|--------|-----|---------|
| Onboarding walkthrough | `fullscreenOnboarding` | Onboarding preset |
| Camera Wall | `cameraWallScreen` | "ดูกล้องทั้งหมด" button, fullscreen btn in Camera Control |
| Camera Control | `cameraControlScreen` | Camera preview, device card, kebab menu, expand btn |
| Service Detail | `serviceDetailModal` | Service cards in Add-ons tab, kebab menu |
| Product List | `productListScreen` | "ดูทั้งหมด" in product gallery |
| Energy Detail | `energyDetailScreen` | Energy widget "ดูพลังงานทั้งหมด" button |

### Bottom Sheet Modals
| Sheet | ID | Trigger |
|-------|-----|---------|
| Notification Center | `notificationsModal` | Bell icon in header |
| Global Menu | `globalMenu` | Hamburger icon |
| Auth Guard | `authGuardModal` | Restricted actions in initial state |
| Device Detail | `deviceDetailModal` | Light/AC/camera detail from cards |
| Widget Settings | `widgetSettingsModal` | "แก้ไข" in home widgets section |
| Add Device | `addDeviceModal` | "เพิ่มอุปกรณ์" buttons |
| Scenario Settings | `scenarioSettingsModal` | "ปรับแต่ง" in scenes section |
| Home Selector | `homeSelectorModal` | "บ้านของฉัน" header button |
| Device Context | `deviceContextSheet` | 3-dot kebab on device cards |
| Camera Service Pitch | `cameraServiceSheet` | Service slot tap on camera favorite cards |

---

## 5. All Working Interactive Flows

### Home Tab
- ✅ Alert banner: "ฉันตรวจสอบแล้ว" / "ดูทั้งหมด" → opens security detail
- ✅ Glance chips: click → navigate to relevant tab (security detail, devices filter)
- ✅ Scenario chips: click → activates scene + toast + aria-pressed update
- ✅ "ปรับแต่ง" → opens scenario settings sheet
- ✅ Camera preview: click → opens Camera Control
- ✅ Camera mic button: hold-to-speak PTT
- ✅ Camera expand button: → Camera Control
- ✅ Camera switcher tabs: switch active camera
- ✅ "ดูกล้องทั้งหมด" → opens Camera Wall
- ✅ Favorite device cards: toggle switch + click → detail sheet
- ✅ Home widgets: "แก้ไข" → widget settings sheet
- ✅ Energy widget: "ดูพลังงานทั้งหมด" → energy detail screen
- ✅ Service gallery card: click → service detail
- ✅ "ดูทั้งหมด" services → Add-ons tab
- ✅ Product gallery cards: click → product list
- ✅ "ดูทั้งหมด" products → product list
- ✅ Home selector: click → bottom sheet with 3 homes

### Devices Tab
- ✅ Room filter pills: filter by room
- ✅ Category filter pills: filter by device type
- ✅ Device cards: toggle switches, click → detail sheets
- ✅ Camera device card: click → Camera Control
- ✅ 3-dot kebab: click → device context bottom sheet
- ✅ "ดูสดหลายกล้อง" → Camera Wall
- ✅ Cross-sell cards → product list
- ✅ Service recommendation cards → service detail
- ✅ "+ เพิ่มอุปกรณ์" → add device sheet

### AI Tab
- ✅ Initial state: login CTA only, chat hidden
- ✅ Full state: chat input, preset chips, mock responses
- ✅ Preset chips: click sends command
- ✅ Free text input: Enter or send button → mock AI response
- ✅ AI responses change actual device state (lights, AC)

### Activity Tab
- ✅ Filter pills: All / Security / Energy / Automation

### Add-ons Tab
- ✅ Network cards (Matter, Zigbee)
- ✅ AI service rows → service detail screen
- ✅ Elderly Care "เร็วๆ นี้" disabled
- ✅ Solution cards → auth guard or external link

### Camera Control Screen
- ✅ PTZ pad: directional pan with visual feedback
- ✅ Zoom: +/- scales feed image (1.0x–4.0x)
- ✅ Quick toggles: Night, Motion, AI Track, QHD
- ✅ Snapshot: white flash animation
- ✅ Record: toggle with REC indicator + red dot animation
- ✅ PTT: hold-to-speak with glow pulse
- ✅ Speaker toggle
- ✅ Fullscreen: → Camera Wall
- ✅ Digital services section: shows supported AI services
- ✅ Back button: returns to trigger element
- ✅ Status: shows LIVE/offline/error per camera

### Camera Wall
- ✅ Grid/List view toggle
- ✅ Auto-rotate cycle
- ✅ Click tile → Camera Control
- ✅ Service badges on tiles (Security/Pet Care)

### Device Context Bottom Sheet (3-dot kebab)
- ✅ Header: device icon, name, room
- ✅ Universal actions: details, rename, move room, share
- ✅ Type-specific actions (light/camera/sensor/AC)
- ✅ Digital services section: active status or promo
- ✅ Danger action: remove device
- ✅ Closes on backdrop, Escape, or action select

---

## 6. Missing Flows / Not Yet Implemented

| # | Flow | Status |
|---|------|--------|
| 1 | ~~Dark mode: controller panel has no dark styles~~ | **Closed 2026-09-13** — controller is permanently dark by design (fixed `--ctrl-*` tokens); verified byte-identical across app themes (region `#0f172a`, buttons, text) |
| 2 | Pairing method switch: only changes copy text | Partial |
| 3 | Widget settings: doesn't persist after close | Prototype OK |
| 4 | Camera detail sheet (openCamDetail): still accessible but deprioritized | Legacy |
| 5 | Page transition animations between tabs | Not started |
| 6 | Skeleton loading states | Not started |
| 7 | Conversation history in AI chat | Not started |

---

## 7. CSS Architecture

### Design Tokens
```
--app-bg, --app-surface, --app-surface-hover, --app-surface-active
--app-text-primary, --app-text-secondary, --app-text-muted
--app-border, --brand-50..900 (purple), --truex-orange
--status-alert, --status-safe, --status-warning
--text-xs, --text-sm, --text-body, --text-lg
--radius-card, --radius-pill, --space-2..5
--ease-out: cubic-bezier(0.23, 1, 0.32, 1)
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)
--motion-fast: 120ms, --motion-normal: 200ms
```

### Theme System
- `.mobile-chassis.theme-light` / `.mobile-chassis.theme-dark`
- Dark mode: swaps token values on `.theme-dark`
- Controller panel: no dark mode styles (light only)

### Modal Pattern
- `.modal-backdrop` → `.modal-sheet` → `.sheet-handle` + `.sheet-head` + content
- `.modal-backdrop.open` → `display: flex` (was broken in CSS, now fixed)
- Sheet animation: `sheetSlideUp` 220ms with `--ease-drawer`
- Full-screen sections use `[hidden]` attribute

### Key Component Classes
- `.device-card` — device card with `.dev-card-top`, `.dev-card-info`, `.dev-card-kebab`
- `.cam-wall-tile` — camera wall grid tile
- `.cam-control-screen` — full-screen camera control
- `.home-widget-card` — environment data card
- `.service-card`, `.product-card` — gallery cards
- `.truex-toast` — snackbar inside mobile viewport

---

## 8. All Full-Screen Sections (hidden by default)

| Section | ID | Close Method |
|---------|-----|-------------|
| Camera Wall | `cameraWallScreen` | Back button → trigger element |
| Camera Control | `cameraControlScreen` | Back button → trigger element |
| Service Detail | `serviceDetailModal` | Back button |
| Product List | `productListScreen` | Back button |
| Energy Detail | `energyDetailScreen` | Back button |
| Onboarding | `fullscreenOnboarding` | Skip / Get Started |

---

## 9. Key Functions Reference

### Renderers
- `renderAll()` — master re-render
- `renderControllerState()` — syncs left panel UI
- `renderFirstRunState()` — initial/onboarding vs full state
- `renderHeader()` — home title
- `renderSecurity()` — alert banner + glance chips
- `renderHomeWidgets()` — environment data cards
- `renderCamera()` — hero camera card
- `renderDeviceCards()` — favorites + full device grid
- `renderActivityView()` — activity feed
- `renderNotifications()` — notification list
- `renderGlobalMenu()` — menu drawer
- `renderCameraWall()` — camera wall grid
- `renderWidgetSettings()` — widget settings sheet
- `renderScenarioSettings()` — scenario settings sheet

### State Actions
- `toggleLight(key)`, `setBrightness(key, val)`, `setColorTemp(key, temp)`
- `toggleRemote(key)`, `adjustTemp(key, delta)`, `setAcMode(key, mode)`
- `toggleSensor(key)`, `triggerMotion()`, `acknowledgeMotion()`
- `toggleSecurityHealth()`
- `cycleCameraConnectionStatus()`
- `toggleHomeWidget(id, visible)`
- `selectHome(name)`
- `sendAiMessage()`

### Modal/Screen System
- `openCameraWall()` / `closeCameraWall()`
- `openCameraControl()` / `closeCameraControl()`
- `openServiceDetail(id)` / `closeServiceDetail()`
- `openProductList()` / `closeProductList()`
- `openEnergyDetail()` / `closeEnergyDetail()`
- `openLightDetail(id)`, `openAcDetail(id)`, `openCamDetail()`, `openSecurityDetail()`
- `openNotifications()` / `closeNotifications()`
- `openGlobalMenu()` / `closeGlobalMenu()`
- `openHomeSelector()` / `closeHomeSelector()`
- `openAddDevice()` / `closeAddDevice()`
- `openWidgetSettings()` / `closeWidgetSettings()`
- `openScenarioSettings()` / `closeScenarioSettings()`
- `openDeviceContext(id)` / `closeDeviceContext()`
- `openAuthGuard(message)` / `closeAuthGuard()`
- `openCameraServiceSheet(camId)` / `closeCameraServiceSheet()` / `purchaseCameraService(camId)` — camera service pitch sheet (price + benefits of the next ladder tier)
- `openFullscreenOnboarding()` / `closeFullscreenOnboarding()`
- `showFsoSlide(n)`
- `createFocusTrap(modalId, closeFn, options)` — reusable focus trap factory

### Toast System
- `showToast(message, type)` — type: 'success' | 'info' | 'warning'

### Scroll Lock
- `lockScroll()` / `unlockScroll()` — used by Notifications and Add Device modals

### Window API
All above functions are exported on `window.appAPI` for inline onclick handlers.

---

## 10. Camera Digital Services Model

### Supported Services per Camera
| Camera | Model | supportedServices |
|--------|-------|-------------------|
| cam1 | Cube QHD 4MP | `['ai-security', 'cloud']` |
| cam2 | 5 PRO AI 3K | `['ai-security', 'ai-pet', 'cloud']` |
| cam3 | Outdoor 4G Solar | `['cloud']` |
| cam4 | 4 PRO AI Pan & Tilt | `['ai-pet', 'ai-security', 'cloud']` |

### Where Services Appear
- **Favorite camera cards**: one-line per-camera service slot (icon + the one service on offer, no dots) — tap opens the `cameraServiceSheet` pitch (price + benefits of the next tier)
- **Camera Control screen**: services section below quick toggles (dark glass style)
- **Device context bottom sheet**: "บริการดิจิทัล" section with active/promo badges
- **Camera detail sheet** (openCamDetail): service badges below camera info
- **Camera Wall tiles**: named service badges (Security/Pet Care)
- **Hero camera badge**: diamond indicator for AI-enabled cameras

### Service Data
```js
{ id: 'ai-security', name: 'AI Security Care', icon: 'ph-shield-check', color: 'ai-sec' (blue) }
{ id: 'ai-pet', name: 'AI Pet Care', icon: 'ph-paw-print', color: 'ai-pet' (purple) }
```

---

## 11. Remaining Inline Styles

| Location | Style | Status |
|----------|-------|--------|
| `index.html` controller range inputs | `style="--range-progress: 80%"` | ✅ CSS variable, acceptable |
| `index.html` alert banner | `style="display: none"` | ✅ Initial state, acceptable |
| `app.js` sensor card (was) | `style="color/font-weight"` | ✅ Migrated to `.device-alert-copy` / `.device-safe` |
| `app.js` energy dots (was) | `style="background: #8b5cf6"` | ✅ Migrated to `.energy-dot-camera` / `.energy-dot-other` |
| `index.html` controller toggle buttons | `style="width/background/border-color..."` | ⚠️ Controller-only, acceptable for prototype |

**Current state:** `index.html` still contains 23 inline `style=` attributes. The majority now live on the *prototype controller panel* (left side), including the camera Waterfall tier buttons 1–5 and the 🎲 randomize button added in the Bento session. These are dev-only controls that never ship inside the mobile viewport, so they are accepted as-is. The app viewport itself has no problematic inline styles. (Recounted 2026-09-13 — still 23.)

---

## 12. Animation Review Summary

### Current State
- Custom easing curves: `--ease-out`, `--ease-drawer` used consistently
- `scale(0.93-0.98)` on `:active` for press feedback
- `prefers-reduced-motion` partially handled
- Camera feed animations use CSS transitions

### Previous Review Verdict: **Approve with minor fixes**
- Two `transition: all` declarations fixed (preset chips, filter pills)
- `ease` replaced with `var(--ease-out)` on hover states
- Energy bar duration reduced from 400ms to 250ms

---

## 13. Gotchas & Important Notes

1. **CSS brace break**: Previous session broke `.app-scroll-body` CSS by closing `}` too early. Always verify CSS block completeness after edits.
2. **`hidden` attribute vs `display: flex`**: `.cam-control-screen` had `display: flex` overriding `hidden`. Use `[hidden] { display: none !important }` for full-screen sections.
3. **Toast position**: Toast is inside `.mobile-viewport` with `position: absolute; z-index: 9999`. It renders correctly within the phone frame.
4. **Inline onclick**: Still 25+ inline onclick handlers in index.html. Not ideal for CSP but acceptable for prototype.
5. **Sensor names**: Shortened from "เซนเซอร์ประตูหน้า" to "ประตูหน้า", "เซนเซอร์หน้าต่างห้องนอน" to "หน้าต่างห้องนอน".
6. **Camera flow**: Home preview → Camera Control (not Camera Wall). Camera Wall is accessible from Camera Control's fullscreen button.
7. **AI chat disabled in initial state**: Entire `#aiChatSection` hidden, only login CTA shown.
8. **Device context uses bottom sheet**: Not dropdown (overflow:hidden on device cards clips dropdowns).
9. **Unsupported cameras don't show service upsell**: Only cameras with `supportedServices.length > 0` show services in context sheet.
10. **Scroll lock**: Only applied to Notifications and Add Device modals via `lockScroll()`/`unlockScroll()`.

---

## 14. Verification Checklist (Before Commit)

```bash
node --check app.js          # JS syntax check
git diff --check             # Whitespace check
git status                   # Review changes
```

---

## 15. What Was Done This Session

### New Features (Latest Session)
- **Bento Grid Favorite Devices Architecture:**
  - Removed duplicated video stream from Favorite Camera card; converted into sleek hardware tile (`.dev-card-cam-bento`) with integrated Waterfall Up-sell ribbon (1 slot max, rotating through Tiers 1-5).
  - Modern Squircle Product Boxes (`.dev-card-squircle-box`) replacing legacy background cutout artwork (`.dev-card-artwork`) across all devices.
  - Favorite Presets simulator for 1, 3, 5, 10 devices (`#ctrlFavPreset1`, `#ctrlFavPreset3`, `#ctrlFavPreset5`, `#ctrlFavPreset10`) + Random Auto-Packing Engine (`#ctrlFavRandomize`).
  - Executive Climate Hub (`.bento-lone-hero`) for single device mode (large temperature display, mode selector, centered steppers).
  - Standard 1-Column Sensor Cards (124px height, exactly matching AC and Light cards) with status pills `[✓ ปิดสนิท]` and timestamps (`เช็กล่าสุด 10 น.`), eliminating micro card height mismatches and empty stretched bars.
- **System-Wide Color Audit & Minimalism:**
  - Eliminated rainbow-tinted cards (`.tint-ac`, `.tint-light`, `.tint-speaker`, `.tint-sensor`, red/yellow background fills).
  - Unified all product squircle boxes to a clean, frosted neutral slate surface (`var(--app-surface-hover)`).
  - Redesigned Camera Waterfall Up-sell ribbon into a luxury minimal footer with dark slate/neutral surfaces and TrueX red accent strictly on price/CTA.
  - Streamlined Mini-Apps Launcher pills with neutral slate squircle icons and quiet, dignified tags (owned badge uses muted slate/charcoal, avoiding neon green).
  - Enforced strict semantic color discipline: base palette is monochrome slate/white/gray, reserving TrueX Red exclusively for primary actions and active alerts.
- Camera connection states (online/offline/loading/error) with visual feedback
- Consolidated focus trap factory (`createFocusTrap()`)
- Home selector mockup (3 homes, bottom sheet)
- Toast/snackbar system for all actions
- AI Assistant chat with mock responses + preset chips
- Activity filter (All/Security/Energy/Automation)
- Camera Control screen (PTZ, zoom, record, snapshot, PTT, toggles, services)
- Device context bottom sheet (3-dot kebab → full action menu + digital services)
- Digital service cross-sell in Camera Control and device context sheets
- Scenario chips activation + toast feedback
- Energy widget with detail screen (bar chart, breakdown, tips, product recs)
- Product list screen with grid layout
- Service gallery + cross-sell in Devices tab
- "Why TrueX" section in initial state
- Camera service compatibility badges (Security/Pet Care named badges)

### Bug Fixes
- Camera preview → Camera Control (not Camera Wall)
- Sensor badge "ปิดสนิทปลอดภัย" wrapping to 2 lines → nowrap
- Record icon invalid class → valid Phosphor icon
- CSS brace break causing app viewport shift on modal open
- Body scroll during modal open (scroll lock for Noti + Add Device)
- AI chat disabled in initial state (entire section hidden)
- Camera Wall back flow from Camera Control
- Home expand button color (purple → neutral)

### Cleanup
- Removed promotion banner from Home → moved to Notification center
- Migrated sensor card inline styles to CSS classes
- Migrated energy dot inline colors to CSS classes
- Removed dropdown menu (replaced with bottom sheet)
- Shortened sensor names
- Removed upsell for unsupported cameras
- Removed dead `.bento-lone-sensor` CSS rule and consolidated the duplicated `.bento-lone-hero` definitions into a single 124px block
- Removed the vestigial `isLoneSensor` parameter from `renderBentoCardForDevice()`
- Synced HANDOFF metadata (update date, latest commit, real file line counts, inline-style status)

### Later the Same Day (2026-09-13, uncommitted at the time of writing — now in this commit)

**UI Audit (measured live, findings in transcript):**
- Dark mode P0 fixes: Waterfall CTA (white-on-white 1.05:1) now red surface with white text; scenario chips fixed
- Dark mode color diet: 27→20 background colors, 15→9 text colors, 27→15 border colors; removed dark-only hues (rose/violet/teal)
- Unified greens to `--sev-safe-*` tokens and ambers to `--sev-warning-solid`; de-colored non-alert widget icons
- Known trade-off: product "New" badge on green in dark mode has ~2.5:1 contrast (was ~3.4)
- Full P0/P1/P2 audit numbers (contrast failures, touch targets, dead CSS classes, z-index scale) in transcript — not yet written to `audit.md`

**Copy Reduction (−23% visible text on Home):**
- Removed all 8 section sub-headlines; section headers are now `<h3>`-only (first-run headline kept)
- Sensor cards: removed middle rows that duplicated status chips (name + chip + last-checked remain)
- Removed context-duplicating prefixes ("On • ", room names in values) and the widget source lines
- Camera upsell ribbon trimmed from 4 text layers to 3; smoke-detector toast shortened
- Removed dead code together with the copy: `#devicesRecommendSub` block, `.dev-cam-upsell-badge` rules, `offer.badge`

**Per-Camera Service Ladder (minimal redesign):**
- Replaced the heavy multi-layer camera upsell ribbon with a one-line per-camera service slot: icon + current step + 4 step dots (ladder: Cloud → Cloud Plus → Pet Care → Security Care → Fully covered; order swapped from Security-before-Pet per product decision)
- Step dots show position without words; fully-covered state collapses to quiet "Fully covered"
- Ladder is independent per camera (`state.cameraWaterfall[camId]`); tier buttons in the controller now drive the ladder per camera
- Price/promotion copy moved out of the card into aria-label + tap toast (e.g. "Simulate purchase: Cloud Plus 30 days +฿39/day")
- Added missing cam4 render branch; cam4 included in Favorite preset 10 and randomize pool (preset 10 now demos 4 cameras)
- Removed all 13 legacy `.dev-cam-upsell` CSS rules; added cam2 "Live view" button removal (redundant)

**Known Open Items (from earlier on 2026-09-13 — all resolved later the same day, see below):**
- ~~Real rendered card heights differ (sensors ~124px vs AC/light ~145px)~~ → unified (see §15 "Second Batch")
- ~~Full service pitch (price + benefits) has no dedicated home~~ → `cameraServiceSheet` added
- ~~Full P0/P1/P2 audit numbers not in `audit.md`~~ → recorded (see §15 "Second Batch")

### Second Batch, Same Day (2026-09-13, uncommitted)

**Camera Service Pitch Sheet (slot tap → price + full benefits):**
- Tapping a camera's service slot no longer toast-simulates a purchase — it opens the `cameraServiceSheet` bottom sheet: tier icon + name + camera name, price line (TrueX Red), trial note, 3–4 benefit bullets, single CTA "สมัครรับบริการ (จำลอง)"
- Pitch copy lives in `cameraServicePitch` (app.js) keyed by ladder offer id (`cloud-7d`, `cloud-upgrade-30d`, `ai-pet`, `ai-security`), sourced from existing service data; cloud-7d post-trial price normalized to ฿49/ด. (was inconsistent 39/49/69 across the codebase — ladder prices otherwise unchanged)
- CTA advances that camera's ladder (per-camera `state.cameraWaterfall`) + success toast; cam1 syncs the controller tier display. "ครบแล้ว" strip keeps its quiet toast. Escape / backdrop / close button all close; focus lands on the close button after `animationend` and returns to the trigger on close (`createFocusTrap` registered)
- Sheet is token-only and theme-native (TrueX Red only on price + CTA); card stays copy-diet clean

**P1 Contrast Fixes + Audit Round Written Down:**
- `.section-link`: new `--app-link` token — light `#db0d34` (3.85→5.1:1), dark keeps brand red (4.64:1 passes)
- "ใหม่" badges unified: `.product-card-badge.new` + `.product-list-badge` → fixed green `#047857` + white, both themes (light 3.77→5.48:1; dark 2.54→5.48:1 — the dark color-diet trade-off is resolved)
- `.dev-svc-pill.svc-elderly` light: → `var(--sev-safe-text)` (3.35→6.83:1); dark variant already passed
- Full 2026-09-13 audit round (aggregate numbers, before/after tables, remaining P2s: `.cam-upgrade-tag.tag-pet` 2.84:1, `.addon-status-pill.online` 3.58:1) written to `audit.md`

**Bento Grid — Truly Equal 124px Rows (content decision, not min-height):**
- All 1-column bento cards now share one 3-row anatomy: icon row / name / footer row
- AC + light cards: dropped the `.dev-info-sub` line and the card-level quick controls (AC ±stepper, read-only light bar — the bar duplicated the sub text); added a sensor-style footer: live-value chip (`24°C` / `สว่าง 80%`, neutral dot) when on, muted `ปิดอยู่` chip when off; AC keeps its mode as footer meta. Depth controls remain in the detail sheets; the top-row switch stays the quick toggle. Also removes two 24px sub-44px touch targets
- Footer classes renamed shared: `.dev-sensor-footer`→`.dev-card-footer`, `.sensor-state-chip`→`.dev-state-chip` (+ new `is-value`/`is-off` variants), `.sensor-time-ago`→`.dev-footer-meta`
- Root cause of the old 124-vs-145 mismatch was twofold: the control rows AND Thai device names wrapping to a 2nd line — bento names are now single-line ellipsized (with `title`), and the cam service strip was tightened (margin 8→5, padding 6→4) so camera content fits the 124px floor
- Measured: every 1-column card renders exactly 124px across presets 1/3/5/10 and 8 randomize draws (cam1-wide 105 and speaker 64 sit alone on their own rows); lone-hero (preset 1) untouched

**A11y & Hygiene (HANDOFF §16):**
- `aria-live="polite"` added to `#appAlertZone` and `#camCtrlStatus`; toast already had `role="status" aria-live="polite"`; critical motion pill already `role="alert"`
- Controller dark-mode item CLOSED with evidence: controller styling uses fixed `--ctrl-*` tokens — verified byte-identical across themes (region bg `rgb(15,23,42)` in both)
- New `scripts/check-dead-css.mjs` (plain Node, no deps): reports dead classes + dynamic-suspects; `--prune` removes rules whose selectors are 100% dead (fixpoint, comments preserved). Corpus = app.js + index.html + truexapp.html (it links styles.css too)
- Pruned 111 dead classes / ~1,040 CSS lines (138 was the earlier transcript estimate; 22 remain, all inside rules shared with used classes). Also deleted `.dev-svc-pill.svc-cloud` manually (confirmed zero generators) — this resolves the audit P2 "check if svc-cloud is dead": it was

**User Review Round (same day, still uncommitted) — "ขาย digital ทีละ service" + "กล้องควรมี area ใหญ่":**
- **No step dots anywhere** — the 4-dot ladder indicator is gone from the service strip and the pitch sheet head (one service is offered at a time; there is no visible ladder). Strip = `[icon] [service name] [›]`; dot CSS removed (`.cam-svc-steps/.cam-svc-step/.cam-svc-pitch-steps`). The ladder still exists only as the internal sequence for what to offer next (and the controller's ขั้น 1–5 sandbox), never as a visible progression.
- **Text pass (user picked option A)** — the service strip now carries the full service name + one muted benefit on a single line, e.g. `Cloud 7 วัน · บันทึกคลิปไว้ดูย้อนหลัง ›` (fits the wide card's 279px text room, measured). Covered state drops the arrow entirely (`ครบแล้ว` quiet text only — nothing to open). Camera Control's section title trimmed "บริการดิจิทัลสำหรับกล้องนี้" → "บริการดิจิทัล" (screen context already names the camera), and the non-AI soft tip shortened to one line: "ต้องการ AI? ใช้ร่วมกับกล้องรุ่น TrueX PRO AI". Prices stay sheet-only.
- **App-zone UX/UI audit round 2 (user-ordered, after "controller พัง" report):** ROOT-CAUSE FIXED — the controller breaking from "06 / ระบบไฟส่องสว่าง" down was an EXTRA `</div>` in the 05.3 card of index.html (shipped in `43b30e6`): the browser closed the `<aside>` early and sections 06–09 became `<body>` children. Also fixed: REC indicator permanently visible (`hidden` defeated by `display:flex` → global `[hidden]{display:none!important}`), violet camera toggles → neutral white, cam-control upsell badge shortened (service name was wrapping), home live-camera upsell ribbon (`renderHomeCameraUpsell`) unified to single active camera offer via `getCameraUpSellOffer` + `cameraServicePitch` (no rotating 3 services, prices match ladder, tapping opens pitch sheet). Full round recorded in `audit.md`. NOTE: a global `[hidden]` rule now exists — audit any markup that relied on `hidden` + CSS display overrides.
- **One service at a time, everywhere a camera sells digital services:**
  - Camera Control's services section no longer lists all supported services with prices (was a 3-service price menu). Now: owned services = non-clickable status rows ("ใช้งานอยู่", cloud row names the actual plan 7 วัน/Plus 30) + exactly ONE upsell card (the ladder's next offer, price badge) → opens `cameraServiceSheet`. Fully covered → one quiet "ครบทุกบริการของกล้องนี้แล้ว" row. `allServiceMeta` deleted.
  - Device-context sheet camera services now read the per-camera ladder state too (they wrongly showed `supportedServices` as subscribed): owned = status rows, plus ONE upsell row → closes context + opens the pitch sheet; covered → quiet covered row. Sensor's ai-security upsell row unchanged (not camera-attached).
  - The bento strip + pitch sheet already sold one at a time — unchanged. Camera Wall badges and capability pills are informational, not selling.
  - `openCameraServiceSheet` exported on `window.appAPI` for these entry points.
- **All four cameras are now full-width hardware tiles in Favorites** (were 1-col 124px for cam2/3/4): one generic `wideCamArtwork` branch renders cam1–cam4 with the cam1-style layout — product image + online dot, status badge (offline for cam3 via `connectionStatus`), room, ดูสด button + kebab, service strip. ~335×105 vs 163×124 before (~75% more area), and row rhythm for 1-col cards stays 124px.
  - Preset 10 repacked: speaker steps out (was forcing an odd 1-column count → grid hole); now 4 camera rows + 3 device pairs. Speaker stays in presets 6-default and randomize.
  - Randomizer made pack-proof by construction: picks 0–5 wide + an even count (2/4/6) of 1-column devices, wides first — verified zero holes in 10 draws (odd 1-col counts made half-empty rows possible before).

**Session Updates (2026-09-16) — Favorite Reorder, Ghost Frame & Layout Refinements:**
- **In-Place Favorite Devices Reorder System:**
  - Added "จัดเรียง" (Reorder) trigger button & badge in `#homeFavoritesSection`. Clicking activates reorder mode with "เสร็จสิ้น" (Done) and "คืนค่าเดิม" (Reset to Default) actions.
  - App focus mode (`#pane-home.reorder-focus-mode`): Fades and blurs non-favorites sections to center attention on layout customization.
  - Drag handles (`.fav-drag-handle`) and nudge step buttons (`.fav-nudge-btn`) embedded directly in card header bars.
  - User custom arrangement is persisted to `localStorage ('truex_fav_order')` and dynamically loaded on boot.
- **Ghost Frame Placeholder & Live Real-Time Grid Reflow:**
  - Replaced border indicator lines with an independent, dedicated Ghost Frame (`.fav-ghost-frame`) styled in TrueX Red with dashed border, pulsing breathing glow, center placement icon, and "วางอุปกรณ์ตรงนี้" label.
  - Dynamically sized: 1 column for standard sensors/lights/climate, 2 columns (`.is-wide`) for camera tiles.
  - While dragging, the Ghost Frame inserts into the grid DOM in real-time, instantly displacing all other cards so users see the exact final layout before releasing.
- **Sequential Row Flow (Independent Single Devices):**
  - Switched from `grid-auto-flow: dense;` to `grid-auto-flow: row;`.
  - 1-column cards sit sequentially; if a 1-column device is placed next to a wide 2-column card, it stays alone on its row with an empty slot, without dense auto-packing backfilling subsequent cards.
- **Anti-Clipping Height Fix:**
  - Cards in reorder mode automatically expand to `min-height: 154px; height: auto !important;`, preventing the addition of the reorder bar from clipping footer status chips and temperature details.
- **Visual Scroll Anchoring:**
  - Seamlessly captures viewport position of the active card when exiting reorder mode and compensates `scrollTop` for the layout contraction (154px → 124px), eliminating visual jumping.
- **Hierarchy & Layout Refinements:**
  - Relocated "โหมดคำสั่งลัด (Scenes)" above the Camera hero card for immediate home control access.
  - Streamlined Camera upgrade strip Style 3 to avoid bulkiness.
  - Maintained strict code parity between `index.html` and `truexapp.html`.

---

## 15.1 Known Issue & Priority Fix for Next Session: Drag Handle Card Disappearance

> ⚠️ **CRITICAL BUG REPORTED BY USER (2026-09-16):**
> In Reorder Mode (`โหมดจัดเรียง`), when clicking or pressing the drag handle button (`.fav-drag-handle`), the device card disappears from the grid entirely.

### Root Cause Analysis
1. In `app.js` (`setupFavoriteGridDnD`):
   - In `ondragstart` and `ontouchstart`:
     ```javascript
     card.style.display = 'none';
     ```
   - When a user simply clicks or taps the `.fav-drag-handle` without performing a drag move (or when HTML5 DnD aborts/cancels drag due to immediate layout changes), `card.style.display = 'none'` is triggered immediately.
   - If no valid drop occurs, or if the user simply clicks/taps to grab, the card is immediately removed from the visual flow and hidden, leaving an empty spot or ghost frame without restoring `display = ''`.
   - In Chromium/WebKit, calling `style.display = 'none'` on the source element inside `dragstart` can also prematurely terminate the drag session, preventing subsequent `dragover`, `drop`, or `dragend` events from firing reliably, which causes the card to stay permanently hidden until reload.

### Recommended Resolution (To implement in next session)
1. **Do NOT use `style.display = 'none'` on dragstart/touchstart.**
2. Instead of hiding the element from the DOM:
   - Use CSS opacity/scaling or a dedicated class:
     ```css
     .home-favorites-section.is-reordering .device-card.is-dragging {
       opacity: 0.35;
       transform: scale(0.96);
       /* Keep in DOM, do NOT hide with display: none */
     }
     ```
   - Only activate the Ghost Frame when actual pointer movement exceeds a movement threshold (e.g. `distance > 6px` or `pointermove`/`touchmove`), so a simple tap or click on the handle does not trigger reorder/disappear.
3. In `ontouchstart` / `ondragstart`, ensure robust cleanup:
   - On `ontouchend` / `ondragend` / `ondragleave`: Always ensure `card.style.display = ''` and `card.classList.remove('is-dragging')`.
   - If `ghost` was created but no move happened, remove `ghost` and keep the original card fully visible.
4. For cross-browser reliability, consider using pointer events (`onpointerdown`, `onpointermove`, `onpointerup`) with `setPointerCapture` on `.fav-drag-handle` rather than mixing raw touch and HTML5 drag-and-drop.

---

## 16. Next Recommended Work

1. **[P0 Fix] Fix drag handle card disappearance bug** (detailed in §15.1 above).
2. **P2 contrast batch**: `.cam-upgrade-tag.tag-pet` (2.84:1) and `.addon-status-pill.online` (3.58:1) — numbers + suggested fixes in `audit.md`
3. **Page transition animations**: Smooth tab switching
4. **Skeleton loading states**: For sections loading data
5. **Conversation history**: AI chat should persist during session
6. **Widget settings persistence**: Remember toggle state
7. **Remaining inline onclick handlers**: Migrate to addEventListener
8. **Dead CSS maintenance**: Re-run `node scripts/check-dead-css.mjs` after removing features; 22 dead classes remain inside rules shared with used classes (needs selector-level surgery, low priority)
9. **Touch targets**: 30/51 below 44px per the 2026-09-13 audit — tighten opportunistically when touching a component
