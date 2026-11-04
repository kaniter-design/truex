# TrueX Smart Home Hub — Session Handoff

> **Last updated:** 2026-11-04
> **Branch:** `main` | **Latest source commit:** `33ec4e8`; latest local work: single-file bundles for legacy/current `index.html` and `truexapp.html` (four HTML artifacts) + legacy standalone sync at `d1c72ff`.
> **Repo:** https://github.com/kaniter-design/truex.git

---

## 1. Project Overview

Plain HTML + CSS + Vanilla JS prototype of a Thai smart home app called **TrueX Smart Living**. No frameworks, no build step, no backend. Phosphor Icons loaded via CDN.

### Files
| File | Purpose | Lines |
|------|---------|-------|
| `index.html` | Full markup: controller panel (left) + mobile app preview (right) | 1,975 |
| `styles.css` | All styling: design tokens, components, responsive, dark mode | 12,711 |
| `app.js` | State management, renderers, event bindings, app logic | 9,499 |
| `truexapp.html` | Standalone mobile preview markup (kept in parity) | 1,986 |
| `assets/` | Images, logos, product photos, onboarding graphics | — |

### Architecture Pattern
- Single IIFE in `app.js` — no modules, no bundler
- Central `state` object holds all app state
- `renderAll()` coordinates broad refreshes after simulation-level changes
- Narrow state actions call affected renderers directly
- `window.appAPI` exposes functions for generated inline HTML handlers
- Prototype controller (left panel) simulates hardware states
- Mobile preview (right panel) renders the actual app UI

---

## 2. Simulation Presets

Four simulation presets controlled from the prototype controller:

| Preset | `hasConnectedDevices` | Devices | Use Case |
|--------|----------------------|---------|----------|
| `initial` | false | None | First-run empty state |
| `firstLogin` | false | None | Authenticated first-login/add-device path |
| `onboarding` | false | None | Full-screen onboarding walkthrough |
| `full` | true | All connected devices | Default loaded state |

Default: **`full`** preset loaded on startup.

---

## 3. State Model

### Core State Shape
```js
state = {
  theme: 'light' | 'dark',
  language: 'th',
  homeName: 'บ้านของฉัน',
  activeTab: 'home' | 'devices' | 'ai' | 'scenes' | 'addons',
  simulationPreset: 'initial' | 'firstLogin' | 'onboarding' | 'full',
  activeScenario: 'arrive' | 'leave' | 'night' | 'movie' | null,
  hasConnectedDevices: boolean,
  securityHealthIssue: boolean,
  connectedDeviceIds: string[],

  // Security & Sensors
  sensors: { frontDoor, bedroomWindow, smokeDetect } — { id, name, room, type, capabilities, open, safe?, battery }
  motion: { alertActive, acknowledged, location, timestamp }

  // Cameras
  cameras: {
    activeId: string,
    list: [{ id, name, room, capabilities, model, status, connectionStatus, supportedServices[], url }]
  }
  // connectionStatus: 'online' | 'offline' | 'loading' | 'error'
  // supportedServices: ['ai-security'] | ['ai-security', 'ai-pet'] | ['ai-security', 'ai-pet', 'cloud']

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
  // widgets persist through localStorage 'truex_widgets_visible'

  // Camera customer segments
  favoriteCameras: string[],
  cameraWaterfall: { [camId]: { cloudPlan, aiSecurity, aiPet } },

  // Favorites (home grid) — order, layout, reorder session
  favoriteLayoutMode: 'bento' | 'classic',
  favoritePreset: '1' | '3' | '5' | '10' | 'random',
  favoriteCustomList: string[] | null,  // device ids; overrides the preset
  favoriteNewRows: { [devId]: boolean }, // custom row breaks (start col 1 of next row)
  favoriteRightAlign: { [devId]: boolean }, // right-aligned single items (col 2, col 1 empty)
  favoriteReorderMode: boolean,
  // persisted: localStorage 'truex_fav_order', 'truex_fav_new_rows', 'truex_fav_align'

  // Device filters and views
  deviceFilters: { room: 'all' | string, category: 'all' | string },
  deviceViewMode: 'grid' | 'list' | 'list-no-img',

  // Notification and Activity
  notificationPrefs: { master, security, devices, services },
  activities: [{ id, text, time, category }],
  aiChatHistory: []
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
| หน้าแรก | `pane-home` | Alert zone, first-run CTA when applicable, camera live zone, mini-apps, favorites, widgets, services, products |
| อุปกรณ์ | `pane-devices` | Device grid with room/category filters, cross-sell, service recommendations |
| AI | `pane-ai` | AI Assistant chat (hidden without devices), login CTA in initial state |
| คำสั่งด่วน | `pane-scenes` | Quick scenes, custom scene builder, automations |
| บริการเสริม | `pane-addons` | Network, Digital Services (AI Care), TrueX Solutions |

Activity is available through the Notification Center activity filter, not a persistent bottom tab.

### Full-Screen Overlays
| Screen | ID | Trigger |
|--------|-----|---------|
| Onboarding walkthrough | `fullscreenOnboarding` | Onboarding preset |
| Camera Wall | `cameraWallScreen` | "ดูกล้องทั้งหมด" button, fullscreen btn in Camera Control |
| Camera Control | `cameraControlScreen` | Camera preview, device card, kebab menu, expand btn |
| Service Detail | `serviceDetailModal` | Service cards in Add-ons tab, kebab menu |
| Product List | `productListScreen` | "ดูทั้งหมด" in product gallery |
| Energy Detail | `energyDetailScreen` | Energy widget "ดูพลังงานทั้งหมด" button |
| Consent Management | `consentScreen` | Hamburger menu → "การจัดการการยินยอม" |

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
- ✅ Alert zone: four prototype alert variants; click opens the relevant alert flow; collapse/expand keeps a visible count + latest-event strip
- ✅ Camera preview: click or expand button → Camera Control (preview has no PTT mic)
- ✅ Camera header dropdown: zero-favorite users switch connected cameras without adding controls inside the video
- ✅ "ดูกล้องทั้งหมด" → opens Camera Wall
- ✅ Favorite device cards: toggle switch + click → detail sheet
- ✅ Favorite reorder mode: "จัดเรียง" → Pointer Events drag (mouse: card body, touch: handle), ghost frame, spatial row placement, nudge controls, edge auto-scroll → "เสร็จสิ้น" / "คืนค่าเดิม"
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

### Activity / Notifications
- ✅ Notification Center filters: All / Home / Promotions / Activity
- ✅ Activity entries from `state.activities` appear under the Activity filter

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
| 3 | ~~Widget settings: doesn't persist after close~~ | **Closed 2026-09-16** — visibility persists in `localStorage ('truex_widgets_visible')` |
| 4 | Camera detail sheet (openCamDetail): still accessible but deprioritized | Legacy |
| 5 | Page transition animations between tabs | Implemented (`tabPaneFadeIn`, 180ms, reduced-motion aware) |
| 6 | Skeleton loading states | Not started |
| 7 | ~~Conversation history in AI chat~~ | **Implemented for session** — `state.aiChatHistory` restores on tab return; no remote persistence |

---

## 7. CSS Architecture

### Design Tokens
```
--app-bg, --app-surface, --app-surface-hover, --app-surface-active
--app-text-primary, --app-text-secondary, --app-text-muted
--app-border
--status-alert, --status-safe, --status-warning      (solid/bg/text triad each)
--sev-critical|warning|info|safe-solid|-bg|-border|-text
--app-link      red text on the page surface  (light #db0d34, dark brand)
--app-link-soft red text on a raised surface  (light #c40d33, dark #ff9aa5)
--truex-gradient, --truex-app-accent, --truex-app-accent-hover
--text-xs, --text-sm, --text-body, --text-lg
--radius-card, --radius-pill, --space-2..5
--ease-out: cubic-bezier(0.23, 1, 0.32, 1)
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)
--motion-fast: 150ms, --motion-standard: 180ms
```

**Current palette:** monochrome slate surfaces + TrueX Red for primary actions and alerts + `--sev-safe` / `--sev-warning` for status. `--truex-violet` and `--truex-pink` are compatibility aliases; `--truex-gradient` is red-family only. Status text uses `-text` tokens, never solid severity colors.

### Theme System
- `.mobile-chassis.theme-light` / `.mobile-chassis.theme-dark`
- Dark mode: swaps token values on `.theme-dark`
- Controller panel: permanently dark by design through fixed `--ctrl-*` tokens (not a light-only exception)

### Modal Pattern
- `.modal-backdrop` → `.modal-sheet` → `.sheet-handle` + `.sheet-head` + content
- `.modal-backdrop.open` → `display: flex` (was broken in CSS, now fixed)
- Sheet animation: `sheetSlideUp` 220ms with `--ease-drawer`
- Full-screen sections use `[hidden]` attribute

### Key Component Classes
- `.device-card` — device card with `.dev-card-top`, `.dev-card-info`, `.dev-card-kebab`
- `.cam-wall-tile` — camera wall grid tile
- `.cam-control-screen` — full-screen camera control
- `.home-widget-bento-wide`, `.home-widget-bento-compact` — environment data cards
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
- `renderSecurity()` / `renderSecurityAlerts()` — alert variants and collapse/expand state
- `renderHomeWidgets()` — environment data cards
- `renderCamera()` — stacked/single/zero-favorite camera zone
- `renderDeviceCards()` — favorites + full device grid
- `renderScenesTab()` — Modes destination content
- `renderNotifications()` — notification list, numeric header badge, and activity filter
- `renderGlobalMenu()` — menu drawer; profile card supports editable profile name, avatar upload (downscaled to 160px JPEG), and masked TrueX / login IDs with eye reveal
- `renderConsent()` — consent management screen rows (privacy + external offers)
- `setupCamPlayButtons(scope)` — binds center play/retry button on live camera viewports
- `renderCameraWall()` — camera wall grid
- `renderWidgetSettings()` — widget settings sheet

### State Actions
- `toggleLight(key)`, `setBrightness(key, val)`, `setColorTemp(key, temp)`
- `toggleRemote(key)`, `adjustTemp(key, delta)`, `setAcMode(key, mode)`
- `toggleSensor(key)`, `triggerMotion()`, `acknowledgeMotion()`
- `toggleSecurityHealth()`
- `cycleCameraConnectionStatus()`
- `toggleHomeWidget(id, visible)`
- `selectHome(name)`
- `sendAiMessage()`
- Favorite reorder (drag controller): `onFavPointerDown()`, `onFavPointerMove()`, `onFavPointerUp()`, `onFavPointerCancel()`, `abortFavDrag()`, `favDragFrame()`, `positionFavGhost()`, `favDragScrollRange()`, `favEdgeScrollSpeed()`, `favScrollContainer()`, `commitFavoriteMove()`, `nudgeFavoriteItem()`, `toggleFavoriteReorder()`, `resetFavoriteOrder()`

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
- `openSettingsScreen()` / `closeSettingsScreen()`
- `openConsentScreen()` / `closeConsentScreen()` — การจัดการการยินยอม (ความเป็นส่วนตัว + ข้อเสนอภายนอก)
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
All actions exposed on `window.appAPI` are available to generated or inline handlers. Core renderer names remain private unless an action needs a public bridge.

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
- **Camera live cards:** one docked per-camera service strip; one offer only, with inline CTA/price. Covered state shows status; tap gives completion toast without opening a pitch sheet.
- **Camera Control screen:** owned-service status rows plus exactly one next-offer card → `cameraServiceSheet`
- **Device context sheet:** owned status rows plus exactly one next-offer row for camera services
- **Camera Wall tiles:** informational named service badges (Security/Pet Care), not a sales menu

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

**Current state:** `index.html` contains 25 static `style=` attributes and 53 static `onclick=` handlers; `truexapp.html` contains 12 static `style=` attributes and 53 static `onclick=` handlers. Most styles are controller-only or CSS custom properties; inline handlers remain accepted for this prototype. Recounted 2026-09-24.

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

## 15. Current Worktree Addendum — 2026-09-24

- Removed Home glance-chip rail; alert zone is first content.
- Added numeric notification badge `#notiBadgeCount`.
- Replaced camera preview HUD with name/status/expand/telemetry and moved zero-favorite camera switching to section header.
- Added per-camera docked service strip with one action offer or covered status.
- Synced current line counts, cache version `20260921h`, and five-tab destination names (historical snapshot).
- Added follow-ups: sanitize raw favorite camera IDs; reset `display` when switching upsell style to `strip`; remove old camera selector/switcher remnants.

---

## 15. Historical Session Records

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
- Activity filter (All / Home / Promotions / Activity)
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
  - Drag handles (`.fav-drag-handle`) and nudge step buttons (`.fav-nudge-btn` ◀ / ▶) embedded directly in card header bars (right-align button retired for UI simplicity).
  - User custom arrangement is persisted to `localStorage ('truex_fav_order')`; loaded on boot and cleared by "คืนค่าเดิม" (which also purges legacy `'truex_fav_align'`).
- **FLIP Animation & Anti-Jitter Hysteresis on Grid Reorder:**
  - Eliminated abrupt layout jumping ("warping") using the First-Last-Invert-Play (FLIP) pattern via native Web Animations API (WAAPI).
  - **Zero Oscillation / Anti-Flutter Guarantees:**
    - **Ghost Bounding Guard:** While pointer is inside `ghost.getBoundingClientRect()`, `positionFavGhost()` returns immediately (Hold Position), eliminating false re-triggers while neighbor cards slide away.
    - **Hysteresis Thresholds (35% / 65% Deadband):** Moving past a card requires crossing 65% when already before it, and 35% when already after it — completely eliminating midpoint boundary jitter.
    - **Move Dwell Debounce (120ms):** Restricts slot changes from firing at 60Hz reflow rates.
  - Selectively applied only where user needs visual tracking:
    - **Entering/Exiting Reorder:** No animation — cards remain still and stable while toggling headers.
    - **Mouse Release (Drop):** Zero replay animation — card settles directly and instantaneously into the previewed slot.
    - **Nudge (◀ / ▶):** Cards smoothly glide and swap places (260ms, `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`) with `z-index: 3` and temporary drop shadow.
    - **Reset to Default:** Cards glide back to their original slots.
  - During live pointer drag, neighbor cards fluidly slide aside (`animateGridReflow`) to make room for the ghost frame without sudden pops.
  - Layout calculations rely on true offset coordinates (`gridRect.top + card.offsetTop`), preventing jitter during in-flight transforms. Full reduced-motion gating (`prefers-reduced-motion: reduce`) included.
- **Drag Gesture Rewrite — Pointer Events, no `display:none` (§15.1 P0 fix):**
  - `setupFavoriteGridDnD()` is now a bind-once Pointer Events controller (`favGrid._favDndBound`). Every HTML5 DnD handler (`ondragstart`/`ondragover`/`ondrop`/`ondragend`) and raw touch handler (`ontouchstart`/`ontouchmove`/`ontouchend`) was deleted, along with both `card.style.display = 'none'` writes that made a tapped card vanish.
  - A press stays inert until the pointer travels 5px (mouse/pen) or 8px (touch) — a tap on the handle starts nothing and never moves the page.
  - Mouse/pen can grab anywhere on the card (nudge buttons keep working); touch must grab the handle, so swiping the card body still scrolls the page.
  - The source card stays in the DOM and in the layout, dimmed via `.is-dragging` (opacity 0.35 + scale 0.96). `abortFavDrag()` is the one idempotent cleanup path — pointerup, pointercancel, lostpointercapture, window blur, visibilitychange, and any pre-render rebuild — and it also removes the ghost, cancels the rAF loop, and sweeps legacy inline `display` off every card.
- **Empty-Cell Drop Targeting (ช่องว่างที่ลากวางได้จริง):**
  - The old "pointer is not over a card → hold position" rule made every empty cell undroppable (the hole beside a lone card, or the slot a full-width camera leaves behind), so a drop landed wherever the ghost already sat.
  - `positionFavGhost()` now resolves the slot from geometry: group the remaining cards into rows by shared `top`, take the row under the pointer (or the nearest row when the pointer sits in the gap between rows), then pick the side by X against that row's cards; below the lowest row appends to the end.
- **Edge Auto-Scroll for Grids Taller Than the Screen:**
  - One rAF loop (`favDragFrame`) now owns all drag geometry. Holding the pointer within 64px of the scrollport edge scrolls the page — 800px/s ceiling, `t²` falloff, `dt` clamped to 32ms so 120Hz+ displays don't scroll faster.
  - Scrolling is clamped to the grid (`min` = grid top − pinned head height − 8, `max` = post-drop grid bottom − scrollport height) and stays completely inert when the grid already fits, so short-grid drags behave exactly as before.
  - Pointer coordinates are viewport coordinates, so content sliding under a stationary pointer re-derives the drop target through the unchanged `positionFavGhost()` — no separate targeting path.
- **Sticky Reorder Head & Drop Re-Anchor:**
  - `.home-favorites-section.is-reordering .section-head` is `position: sticky; top: 0` — "เสร็จสิ้น"/"คืนค่าเดิม" (the only exit from reorder mode) stay reachable while dragging a tall grid.
  - Releasing a card now re-anchors `scrollTop` on the dropped card so it lands exactly where the ghost frame showed it: the source slot collapsing used to shift the layout 164px on a long drag (measured 0px after the fix, both hosts). The anchor only applies when the ghost was on screen at release.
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
  - The same technique now covers the drop itself (see "Drop Re-Anchor" above), so a card released far from where it was picked up lands where the ghost frame promised.
- **Hierarchy & Layout Refinements:**
  - Relocated "โหมดคำสั่งลัด (Scenes)" above the Camera hero card for immediate home control access.
  - Streamlined Camera upgrade strip Style 3 to avoid bulkiness.
  - Maintained strict code parity between `index.html` and `truexapp.html`.

### P1 UI Pass (2026-09-16, `styles.css` only — both HTML hosts untouched)

**Palette discipline completed (Add-ons + Devices tabs):**
- `--truex-gradient` / `--truex-gradient-diagonal` were `#ff007a → #ff1744 → #ff3b16 → #7900d9` (pink, red, orange, violet); now `#ff1744 → #d61138 → #a80c2c`. `header.shell-header::after` uses the token instead of its own literal gradient copy.
- `--truex-violet` / `--truex-violet-tint` / `--truex-pink` resolve to `--sev-info-*` / brand accent, so every element that used to inherit violet (Matter box, AI Pet, Enterprise, utility, shop solutions, ความนิยม badges, dark-mode overrides) became neutral slate in one place. `.addon-solution-icon.sol-*`, `.cam-cap-tag.tag-*`, `.cam-pill-chip.tag-*`, `.cam-ctrl-svc-icon.ai-*` and `.glow-*` collapsed from three hue variants each into one consolidated rule.
- Devices tab: blue Cloud pills and violet AI-Pet pills → `--sev-info-*`; AI Security pills → brand tint; amber battery/energy icons → `--app-text-secondary`; recommend icons, `.energy-dot-camera`, `.svc-home-usage-bar`, `.drawer-avatar` gradient, `.product-card-badge` → brand family; `.tab-nav-btn.active` → `--app-link` (3.85 → **5.10:1**).

**Small-text contrast cluster (audit P1 item 4):**
- `cam-cap-tag.tag-cloud` 2.88 → **9.45:1**, `miniapp tag-pop` 3.36 → **5.14**, `cam-cap-action` 3.51 → **5.55**, sensor alert badge **7.30**, `tag-soon` / `sensor-battery-pill` / `addon-status-pill.standby` (light) **9.45**, `product-card-badge` **6.08**, `.addon-status-pill.online` 3.58 → **7.29**.
- New `--app-link-soft` token covers red text on a *raised* surface, where brand red fails: `#c40d33` light / `#ff9aa5` dark. `energy-meta-cost` 3.68 → **5.81** (light) and 3.80 → **7.26** (dark), `cam-cap-action` 2.69 → **5.14** (dark), dark standby pill 4.04 → **6.97**.
- Measured floor across 14 targeted small-text/badge elements: **4.51:1 light / 4.64:1 dark**, zero below 4.5.

**Product art separation (audit P1 item 5):**
- Canvas-sampled the renders: `ac.png` averages `rgb(211,212,214)`, `device-bulb.png` `rgb(203,231,189)` — **1.42:1 / 1.28:1** against the `#f8fafc` light card surface (speaker.png is 10.72:1, which is why dark renders looked fine).
- Both the large `.dev-card-artwork` layer and the 26px `.dev-card-squircle-img` now carry `drop-shadow(0 0 0.5px rgba(15,23,42,.55)) drop-shadow(0 1px 3px rgba(15,23,42,.25))`, putting the immediate boundary near 3.4:1. Dark keeps its own light-rim variant.
- Gotcha: `.device-card.is-active .dev-card-squircle-img` sets its own `filter`, so a plain `.dev-card-squircle-img` rule is dead — the light rules must out-specify both state rules.

**Layout + targets:**
- `#fullDevicesList:not(.devices-list):not(.devices-list-no-img) { align-items: stretch }` — Devices grid rows now bottom out evenly (measured 163/163 within each row, previously 171 next to 188 when an offline tile dropped its service-pill row).
- Reorder controls 24×24 → **32×32** (`.fav-drag-handle`, `.fav-nudge-btn`, `.fav-align-btn`) plus a `:focus-visible` ring matching the rest of the sheet.

**Editing incident (for the record):** a batch-edit script corrupted eight rules mid-pass (chopped selector names, a swallowed `.energy-trend` block, stray fragments). Repaired from HEAD text and then verified structurally: HEAD 1934 rule selectors vs 1935 now, every delta intended, braces 2044/2044.

---

## 15.1 Favorite Reorder — Implementation Reference (2026-09-16)

> ✅ **RESOLVED.** The drag-handle disappearance reported here (tapping `.fav-drag-handle` removed the card from the grid until reload) was fixed in the same session by the Pointer Events rewrite described below. This section is now the reference for how reordering works and which invariants must not be reintroduced.

### Original Defect (for the record)
`setupFavoriteGridDnD()` set `card.style.display = 'none'` inside `ondragstart` (deferred by `setTimeout(..., 0)`) and inside `ontouchstart`. A bare tap/click — or a Chromium drag session that aborted during start — left the card hidden with no `dragend`/`touchend` to restore it, and nothing re-rendered while the user stayed in reorder mode. The touch path was worse: hiding the card inside `touchstart` detached the touch target, and there was no `touchcancel` handler at all. Triggering was also too broad (the whole card was a native drag source) and the ghost width was inferred from `.device-card-wide` only.

### Current Architecture
All of this lives in `app.js`, favorites-reorder block (~L2263–L2580). `favDragState` holds one object per in-flight gesture: `pointerId`, `origin` (handle for touch, card for mouse), `card`, `devId`, `isWide`, start/last coords, `active`, `ghost`, `pendingPos`, `scroller` + cached scroll rect + `viewH`, `_acc`, `_lastFrame`, `_loop`.

- `setupFavoriteGridDnD(favGrid)` — bind-once (`favGrid._favDndBound`): a single `pointerdown` listener plus window `pointerup`/`pointercancel` and `blur`/`visibilitychange` safety nets. No HTML5 DnD, no raw touch handlers.
- `onFavPointerDown()` → `favPointerThreshold()` (5px mouse/pen, 8px touch) → `beginFavDrag()` (ghost inserted at the source slot, `favScrollContainer()` resolved, rAF loop started) → `favDragFrame(now)`.
- `favDragFrame(now)` — the single rAF loop while a drag is live, and the only place that touches geometry: edge auto-scroll via `favEdgeScrollSpeed()` + `favDragScrollRange()`, then `positionFavGhost()` when it scrolled, the pointer moved, or the container moved by other means (mouse wheel over a stationary pointer).
- `positionFavGhost()` — drop-slot resolution: over a card → before/after its vertical midpoint; over an empty cell → group the other cards into rows by shared `top`, take the row under the pointer (nearest row when between rows), then pick the side by X; below the lowest row → append to the end; hovering the dragged card → hold position.
- `moveGhostBefore()` / `moveGhostAfter()` — ghost placement helpers.
- `onFavPointerUp()` → `commitFavoriteMove(devId, targetIdx, anchorTop)`, which is also shared by the nudge buttons. `onFavPointerCancel()` and `lostpointercapture` are cleanup-only and never commit.
- `abortFavDrag()` — the single idempotent cleanup path (pointerup, pointercancel, lostpointercapture, window blur, visibilitychange, and before any `renderDeviceCards()` rebuild): detaches listeners, releases capture, removes the ghost, cancels the rAF loop, and sweeps `.is-dragging` plus any legacy inline `display` off every card.

### Invariants To Preserve
1. Never hide a card with inline `display` or remove it from the layout — dim it with `.is-dragging` (opacity 0.35 + scale 0.96) only.
2. Every gesture exit path funnels through `abortFavDrag()`; it is idempotent and also stops the loop.
3. `positionFavGhost()` runs at most once per animation frame, called from the loop — never directly from a pointermove handler (reflow feedback otherwise flips the ghost front↔end).
4. Pointer coordinates are viewport coordinates: scrolling moves the drop target under a stationary pointer with no extra targeting code. Keep it that way.
5. Edge auto-scroll stays clamped to the grid and stays inert when the grid fits the scrollport (`favDragScrollRange()` returns `null` → identical behaviour to pre-auto-scroll).
6. Touch may only grab the handle (`.fav-drag-handle` is `touch-action: none`), so swiping the card body still scrolls the page.
7. The ghost frame is `pointer-events: none`, so it is never the `elementFromPoint()` result — the hit-test can therefore rely on cards only.

### Verification (2026-09-16, `index.html` + `truexapp.html`, server `127.0.0.1:8137`)
- Tap on the handle and sub-threshold moves: no ghost, no scroll, no order change.
- Mouse drag from the card body and touch drag from the handle both commit; touch on the card body is rejected.
- Ghost index trail is monotonic in both directions (down `3→5→6→8`, up `8→4→2→0`) — no front↔end oscillation.
- Edge auto-scroll: one-frame latency, 585px/s measured against a 570px/s target at 116fps (`dt` clamped to 32ms); saturates exactly at the clamp bounds (`min` 490, `max` 1153–1154 in the 9-card layout) and freezes the moment the gesture ends.
- `pointercancel`, window `blur`, and a mid-drag re-render all clean up with no commit, no stuck card, no leftover inline styles; console clean; `node --check`, `git diff --check`, CSS braces balanced (2050/2050).
- Drop re-anchor: a 164px post-drop layout jump before the fix → **0px** after, on both hosts.
- Sticky reorder head: pinned at the scrollport top, exit button hit-testable mid-grid, and a real click exits reorder mode.
- Right-alignment: toggling moved a card from `left=517` to `left=689` and pushed its neighbour to the next row's left cell; the flag survives reload; the bottom-right drop sets it and any other drop clears it.
- Short-grid regression: with a grid that fits (3 cards, 317px in a 660px scrollport) both bands scroll nothing while the drag and ghost keep working.

---

## 15.2 Next Recommended Work Completed (2026-09-16)

1. **Favorite Reorder Polish:**
   - **Speaker 2-Column Ghost Frame:** Updated `isWide` evaluation in `onFavPointerDown` to check `.device-card-media-bar` and `speaker`. Dragging the speaker now correctly renders a 2-column Ghost Frame spanning the full row width.
   - **Classic Layout Guard:** `#favReorderToggleBtn` is automatically hidden when `state.favoriteLayoutMode !== 'bento'`, and switching layout mode to Classic auto-exits reorder mode.
2. **UI & P2 Polish:**
   - **Camera Wall Capability Badges:** Capability badges now display full text alongside icons (`Security` and `Pet Care`) with responsive pill styling.
   - **Sticky Reorder Head Spacing:** Removed the 22px artificial gap above the grid by tightening margins/padding (`margin-top: -4px; margin-bottom: 6px; padding: 6px 0;`).
   - **Section 2 Title Localization:** In `index.html` and `truexapp.html`, changed English `Digital Services` to `บริการดิจิทัล` matching the rest of the Thai navigation hierarchy.
   - **Speaker Subtitle Truncation:** Tuned `.device-card-media-bar` padding (`10px 12px`), gaps, and subtitle typography so "TrueID Music • Acoustic Chill" and "พักการเล่น (สแตนด์บาย)" fit cleanly without being clipped.
3. **Session Persistence & Motion Polish:**
   - **Widget Settings Persistence:** `state.homeWidgets.visible` persists to `localStorage ('truex_widgets_visible')` and restores on boot.
   - **AI Chat History & User Bubbles:** Added `state.aiChatHistory` tracking both user bubbles (`.ai-msg-user`) and AI response bubbles (`.ai-chat-response`). Preserved across tab navigation via `renderAiChatHistory()`.
   - **Tab Page Transitions:** Added smooth `@keyframes tabPaneFadeIn` (180ms ease-out) to `.tab-pane.active` with `prefers-reduced-motion` compliance.

---

## 15.3 Spatial Drag Intent: Row Breaks & Right-Align ("ซ้ายว่าง ขวาเต็ม") (2026-09-16)

### Design & Behavior
- **Zero-Button Spatial Intent:** Retired the explicit `.fav-align-btn` in the card header. All placement decisions (pairing, new rows, right alignment) are made via 2D pointer coordinates during live dragging.
- **Empty Cell Targeting & Right-Align (`[   ][ Card ]` — ซ้ายว่าง ขวาเต็มแทน):**
  - When dragging a card across into Column 2 (`X >= midX`) of an empty row or an empty slot, `positionFavGhost()` attaches `.is-right` (`grid-column: 2 !important;`) to the Ghost Frame.
  - On release, `commitFavoriteMove()` records `state.favoriteRightAlign[devId] = true` and persists to `localStorage ('truex_fav_align')`.
  - Dragging back to Column 1 (`X < midX`) strips `.is-right` and reverts to left-aligned column 1 flow.
- **Custom Row Breaks (`New Row Break`):**
  - Dropping below a single card into Column 1 (`X < midX`) assigns `.fav-new-row` (`grid-column: 1 !important;`).
  - Supports flexible asymmetric layouts: `[ 1 ]` / `[ 2 ][ 3 ]`, `[ 1 ]` / `[ 3 ][ 2 ]`, `[ 1 ]` / `[ 2 ]` / `[ 3 ]`, and `[ 1 ][ 2 ]` / `[   ][ 3 ]`.
- **Wide Cards Invariant:** Full-width camera cards (`cam1..4`) and the media bar speaker are strictly exempted from both `fav-new-row` and `fav-align-right` so they always preserve their 2-column span (`grid-column: span 2` / `1 / -1`).
- **Clean Reset:** Clicking "คืนค่าเดิม" (Reset) clears both `truex_fav_align` and `truex_fav_new_rows`, wiping `state.favoriteRightAlign = {}` and `state.favoriteNewRows = {}` and triggering a smooth FLIP glide back to default layout.
- **Host Sync:** Script tags in both `index.html` and `truexapp.html` bumped to `app.js?v=20260916e` to eliminate browser stale cache.

---

## 15.4 Mini-Apps Ultra-Compact Tile Grid (2026-09-16)

### Problem Solved
- Previously, mini-apps used horizontal scrollable pills whose total width (~500px) exceeded viewport width (~335px), hiding `AI Elderly Care` off-screen to the right. Furthermore, a tall vertical card (~104px) occupied excessive vertical real estate on the first screen fold.

### Architecture & UI Updates
- **Ultra-Compact 3-Column Horizontal Mini-Tile Layout (`repeat(3, 1fr)`):**
  - Reduced component height from **104px down to exactly 40px** (~60% reduction in vertical footprint).
  - Recovers **64px of first-screen fold space**, allowing the "อุปกรณ์โปรด (Favorite Devices)" section to sit prominently in the immediate viewport on app load.
  - Zero horizontal overflow (`scrollWidth === clientWidth === 335px`). All 3 apps (`Security`, `Pet Care`, `Elderly`) fit simultaneously without scrolling.
- **Custom Squircle Gradient Icons:**
  - Integrated 3 vibrant user-provided app icons: `icon-miniapp-security.png`, `icon-miniapp-pet.png`, and `icon-miniapp-elderly.png`.
  - Sized compactly at 28×28px on the left of each mini-card with 8px rounded corners and subtle drop shadows (`.miniapp-launcher-img`).
- **Typography & Action Status:**
  - Right-hand side stack:
    - Line 1: Service Name (`Security`, `Pet Care`, `Elderly`) — 11px font-weight 700.
    - Line 2: Sub-action text:
      - Active / Subscribed: **"เปิดแอป ↗"** (`.sub-owned`, slate text with arrow).
      - Unsubscribed / Upsell: `ลองฟรี` or `฿79/ด.` (`.sub-upsell`, soft brand accent).
      - Coming Soon: `เร็วๆ นี้` (`.sub-soon`, muted slate).
- **Parity & Modals:**
  - Synced `#homeMiniAppsSection` and `#miniAppModal` into `truexapp.html`, ensuring identical rendering and functionality between preview hosts.
- **Host Sync:** Script and style tags in both `index.html` and `truexapp.html` bumped to `v=20260916g`.

---

## 15.5 Home Screen Visual Hierarchy, Systematic Section Cadence & a11y (2026-09-16)

### Problem Solved
- When scrolling through the Home destination (`#pane-home`), users felt that "they could not distinguish between sections" because the page background was uniformly flat white, macro-spacing was compressed (3–8px), legacy adjacent-sibling divider rules were broken, and every section header shared the exact same typographic weight.

### Architecture & UI Updates
- **Systematic Section Cadence & Structural Dividers:**
  - Standardized macro spacing across all primary domains:
    - `Scenes → Camera Live`: 18px margin-top, 16px padding-top with `border-top: 1px solid var(--app-border)`.
    - `Camera Live → Mini-Apps`: 12px vertical buffer, presenting Mini-Apps as a clean launcher row.
    - `Mini-Apps → Favorites`: 18px margin-top, 18px padding-top with `border-top: 1px solid var(--app-border)` before the primary control hub.
    - `Favorites → Home Widgets`: 22px margin-top, 18px padding-top with structural divider.
    - `Home Widgets → Services → Products`: 22px margin-top, 18px padding-top with structural dividers.
- **Typographic Scale & Visual Weighting:**
  - Primary Hero Title ("อุปกรณ์โปรด"): **16px, weight 800, letter-spacing -0.02em** for immediate prominence.
  - Operational Section Titles (Scenes, Camera, Widgets): **14.5px, weight 700**.
  - Discovery Titles (Digital Services, Products): **13.5px, weight 700**.
- **Strict Accessibility (a11y) Verification:**
  - Contrast ratios verified: `#0f172a` on `#ffffff` = **14.2:1** (Light), `#f8fafc` on `#0f172a` = **15.1:1** (Dark).
  - Red action link (`--app-link`): **5.1:1** (Light), **4.64:1** (Dark) — all above WCAG AA 4.5:1.
  - Touch targets: `.section-link` enforced with `min-height: 36px` and `padding: 6px 4px`.
  - Seamless Dark Mode parity across all new borders, padding, and titles.

---

## 15.6 Home Scenes Migration, Favorite Devices Camera Exclusion & Full-Width Stacked Cameras (2026-09-18)

> **Historical implementation note:** this section records the transition to stacked cameras. Current camera HUD, service-strip action pills, and zero-favorite header selector are documented in §15.7–§15.9.

### Problem Solved
- **Scene Mode Duplication:** Scene mode was already fully built in Tab 4 (`#pane-scenes`), rendering `.home-scenes-section` on the Home screen redundant and taking up valuable vertical space.
- **Cameras in Favorite Devices:** Camera devices are video streaming feeds, not simple toggle widgets. Having them mixed into the favorite devices bento grid caused layout awkwardness and blurred product boundaries.
- **Mobile Camera Visibility:** A 2-column camera grid made video viewports too small on mobile. Full-width, prominent 16:9 cards stacked vertically ("กล้องใหญ่ยาวๆ ลงมาเลย") allow clear live monitoring.

### Architecture & UI Updates
- **Scenes Removed from Home Screen:**
  - Removed `<section class="home-scenes-section">` from `#pane-home` in both `index.html` and `truexapp.html`.
  - Scene mode lives exclusively in Tab 4 (`#pane-scenes`) with Quick Scenes tiles, running scenes status banner, and automated routines.
- **Cameras Excluded from Favorite Devices Grid:**
  - Updated `getActiveFavoriteList()` in `app.js` to filter out camera IDs (`cam1`–`cam4`).
  - Rebalanced presets `1`, `3`, `5`, and `10` with non-camera appliances and sensors (`livingAc`, `hallway`, `livingRoom`, `frontDoor`, `bedroomWindow`, `speaker`, `smokeDetect`).
  - Added camera sanitizer filter to cached `favoriteCustomList` (`localStorage ('truex_fav_order')`).
- **Full-Width Stacked Live Cameras (`.home-cam-stack`):**
  - When customer favorites 2+ cameras (`state.favoriteCameras`), renders full-width 16:9 `.camera-card` items stacked vertically with 12px gap.
  - Each stacked card features:
    - Top bar: Left = glassmorphic camera name + room badge, Right = live badge (`สด` + green pulse dot) / offline badge + expand button (`ph-corners-out`).
    - Video viewport: 16:9 aspect ratio with top/bottom gradient fades for contrast.
    - Bottom OSD: Real-time clock timestamp, Wi-Fi signal, and interactive push-to-talk mic button (`.cam-mic-btn`).
    - 1-tap on viewport opens full-screen control (`openCameraControl(cam.id)`).
- **Zero-Favorite Fallback:**
  - If a user has never favorited any camera (`favoriteCameras` is empty or null), cleanly falls back to single hero camera view with switcher tabs (`.cam-switcher-row`) and compact dropdown selector (original default behavior).
- **Header & Navigation:**
  - Simplified `.camera-card-section` header: Title ("กล้องวงจรปิด (Live)"), live count badge (`X กล้องสด`), and "ดูกล้องทั้งหมด" button leading to Camera Wall matrix. *(The count badge was removed on 2026-09-30 — see §15.11.)*
- **Parity & Cache Busting:**
  - Maintained 1:1 structural parity between `index.html` and `truexapp.html`.
  - Bumped script and stylesheet tags to `v=20260918a`.

---

## 15.7 Camera Live Zone & Digital Service Strip Hardware-Software UI Polish (2026-09-21)

> **Historical UI snapshot:** class names, inline mic placement, and cache version below describe intermediate work. Current HUD, service action pill, and cache `20260921h` are documented in §15.8–§15.10 and the 2026-09-24 addendum.

### Problem Solved
- **Overlapping Badge Glitch:** `.cam-badge-live` had `position: absolute; top: 10px; left: 10px`, which caused it to directly collide and overlap with `.cam-stacked-name-badge` ("กล้องหน้าบ้าน Cube QHD ทางเข้าหน้าบ้าน") on the top left of each video feed.
- **Duplicate "สด" (LIVE) Indicators:** Both top-right (pill badge) and bottom-left (OSD tag) displayed "สด" with a red pulsing dot simultaneously within the same camera viewport, creating awkward visual repetition.
- **Orphaned 4th Upsell Banner:** Legacy `#camCapabilityBar` rendered underneath the 3rd camera card ("ครบทุกบริการ · กล้องนี้สมัครครบทุกบริการดิจิทัลแล้ว") while in stacked mode, creating a disconnected 4th element right above the mini-apps zone.
- **Unpolished Digital Service Strip:** `.cam-svc-strip` was styled as a generic floating gray box with plain outline, lacking cohesive hardware-software integration.

### Architecture & UI Updates
- **Docked Hardware-Software Digital Service Strip (`.cam-svc-strip`):**
  - Completely integrated as a docked footer card seamlessly attached to the camera viewport (`border-top: 1px solid var(--app-border)`), eliminating loose margins and forming a cohesive smart camera unit.
  - Added service-specific **Category Icon Box (26×26px)** with tinted pastel fills:
    - **Cloud / Cloud Plus:** Sky blue tint (`#0284c7`, background `rgba(14, 165, 233, 0.12)`) with `ph-cloud-arrow-up` / `ph-cloud-check`.
    - **AI Pet Care:** Amber tint (`#d97706`, background `rgba(245, 158, 11, 0.12)`) with `ph-paw-print`.
    - **AI Security Care:** Indigo tint (`#6366f1`, background `rgba(99, 102, 241, 0.12)`) with `ph-shield-check`.
    - **Fully Covered:** Emerald tint (`#059669`, background `rgba(16, 185, 129, 0.12)`) with `ph-seal-check`.
  - Interactive Action Pill (`.cam-svc-pill-action`): Distinct micro-pills (`[ ทดลองฟรี › ]`, `[ +฿39/ด. › ]`, `[ ฿79/ด. › ]`, `[ ฿99/ด. › ]`, `[ ✓ ใช้งานอยู่ ]`) with subtle hover slide animations.
- **Dedicated Top Bar Flex Row (`.cam-top-bar-row`):**
  - Created `.cam-top-bar-row` with absolute positioning (`top: 10px; left: 10px; right: 10px`) and `justify-content: space-between`.
  - Left: Frosted glass camera name & room tag capsule (`.cam-stacked-name-badge`).
  - Right: `.cam-top-right-group` holding the Live pulse badge (`.cam-badge-live`) and full-screen control button (`.cam-floating-btn.cam-expand-btn`). Completely resolves the badge collision.
- **Clean Bottom OSD:**
  - Removed duplicate bottom-left live tag. Kept bottom-left clean with green Wi-Fi signal and digital timestamp in a semi-transparent frosted capsule (`.cam-osd-left`).
  - Positioned floating push-to-talk microphone button (`.cam-mic-btn`) cleanly at bottom right.
- **Clean Stacked vs Single Camera Upsell State Management:**
  - In stacked mode (`favoritedCameras.length > 1`): Strictly hide external upsell widgets (`#camCapabilityBar`, `#camUpgradeStrip`, `#camStreamCapPill`) to eliminate the orphaned 4th bar.
  - In single camera mode: Unified with the developer controller upsell selector (`bar` -> docked card strip, `pill` -> in-stream glass pill, `strip` -> carousel strip, `none` -> clean feed), ensuring zero duplicate bars.
- **Cache Busting & Dual Host Parity:**
  - Bumped stylesheet and script tags to `v=20260921b` in both `index.html` and `truexapp.html`.
  - Verified visual quality in both light mode and dark mode via headless browser testing.

---

## 15.8 Camera Live Preview Unobstructed Ghost HUD Redesign (2026-09-21)

> **Historical transition note:** this section records the old obstructions and the first HUD pass. Current preview has `.cam-feed-name`, `.cam-feed-status-wrap`, `.cam-feed-expand-btn`, `.cam-feed-osd`, no preview mic, and no compact in-feed selector.

### Problem Solved
- **Heavy UI Obstructions Across the Live Stream:** The interior of `.camera-viewport` was filled with chunky, solid dark capsules (`rgba(15, 23, 42, 0.65)`), pills, borders, and circular buttons in all 4 corners (`.cam-stacked-name-badge`, `.cam-badge-live`, `.cam-floating-btn.cam-expand-btn`, `.cam-osd-left`, `.cam-floating-btn.cam-mic-btn`).
- **Dimming from Heavy Black Gradient Overlays:** 54px top and 60px bottom black gradients shrouded more than 55% of the video in a dark haze, obscuring clear camera vision.
- **Corner Mic Button Clutter:** The floating 28px circular microphone button in the bottom right corner blocked critical lower-right stream details.

### Architecture & UI Updates
- **Ghost HUD Typography (Apple HomeKit & Tesla Style):**
  - Completely replaced bulky dark background pills with crisp, high-contrast white typography (`font-weight: 700; text-shadow: 0 1px 3px rgba(0,0,0,0.9), 0 2px 8px rgba(0,0,0,0.75)`).
  - Top-left: Camera name (`.cam-feed-name`) rendered directly on top of the live video with zero boxes or borders. Removed redundant duplicate room suffix.
  - Top-right: Minimalist live indicator (`.cam-feed-live`) with pulsing red dot (`#ef4444`) and "สด" text, plus a subtle 24×24px translucent ghost expand button (`.cam-feed-expand-btn` with `ph-corners-out`).
- **Cleaned Telemetry & Removed Corner Mic Button:**
  - Bottom-left: Ghost OSD telemetry (`.cam-feed-osd`) showing green Wi-Fi glyph and real-time clock timestamp without any pill/capsule background.
  - Bottom-right: Removed the bulky floating microphone button from the preview feed. Users can tap anywhere on the viewport to launch the full Camera Control sheet (`openCameraControl()`), which provides full Two-Way Talk / Intercom, PTZ controls, and quality settings.
- **Feather-Light Vignette Gradients:**
  - Reduced top and bottom gradient fades to 28px and 24px respectively, with subtle 35% opacity. 90% of the live feed is completely bright, crisp, and 100% visible.
- **Single & Stacked Camera Parity:**
  - Applied the clean Ghost HUD across both Multi-Camera Stacked Mode and Single Camera Mode.
  - Streamlined dropdown camera selector button (`.cam-compact-btn`) in Single Camera fallback mode to a lightweight glass pill.
---

## 15.9 Section Header Dropdown Camera Switcher for Zero-Favorite Segment (2026-09-21)

> **Current section-header selector:** zero-favorite mode with multiple connected cameras uses `#camHeaderTriggerBtn` / `#camHeaderDropdown`; generated single-camera markup does not render the old compact in-feed selector or bottom switcher.

### Problem Solved
- **Two Distinct Customer Segments:**
  1. **Favorited Group:** Users who customized their favorites to show 2+ cameras (`state.favoriteCameras.length > 1`). They want all their chosen cameras prominently stacked ("กล้องใหญ่ยาวๆ ลงมาเลย") under the general header `"กล้องวงจรปิด (Live)"`.
  2. **Zero-Favorite Group:** Users who own cameras but *never* explicitly favorited any (`!state.favoriteCameras.length`). For this group, the app displays a single live camera stream, but previously had selectors inside the stream or tabs below that cluttered the view.
- **Header Placement Request:** The user requested replacing the static header text `"กล้องวงจรปิด (Live)"` with a dropdown trigger button directly at the section header level, freeing the inside of the video preview entirely.

### Architecture & UI Updates
- **Dynamic Section Header (`#camSectionTitleWrap`):**
  - In Zero-Favorite mode with 2+ cameras (`!hasFavorited && connectedCameras.length > 1`):
    - Replaces static `<h3>` with `.cam-header-dropdown-wrap`.
    - Dropdown button (`#camHeaderTriggerBtn` / `.cam-header-dropdown-btn`): Displays current active camera name (`#camHeaderTitle`, e.g. `[ กล้องหน้าบ้าน Cube QHD ▾ ]`) with an animated rotating caret icon (`.cam-header-caret`).
    - No badge sits beside it anymore — the pulsing `[ • สด ]` chip was removed on 2026-09-30 (§15.11).
    - Clicking the button opens `#camHeaderDropdown` (`.cam-header-dropdown-menu`), a luxury frosted-glass floating list positioned directly under the header button.
    - Each dropdown item displays the camera hardware icon, model name, room tag, online/offline status, and a checkmark for the currently active feed.
    - Automatically closes on item selection or click outside (`_onCamHeaderOutsideClickBound`).
  - In Favorited mode (`hasFavorited && favoritedCameras.length > 1`):
    - Renders `<h3 class="section-title">กล้องวงจรปิด (Live)</h3>` only; the `X กล้องสด` count chip was removed on 2026-09-30 (§15.11).
  - In Single Favorited mode (`hasFavorited && favoritedCameras.length === 1`):
    - Renders `<h3 class="section-title">${cameraName}</h3>` only; no header live chip (§15.11).
- **100% Unobstructed Inside Preview:**
  - Removed all duplicate dropdowns and compact buttons (`.cam-compact-cam-selector`) from inside the video viewport.
  - Removed bottom switcher tabs (`.cam-switcher-row`).
  - Top row of viewport only displays clean room subtitle, subtle pulsing live tag, and 24×24px minimal expand button.
- **Prototype Controller Simulation Buttons (Section 05):**
  - Added dedicated segment switch buttons in both `index.html` and `truexapp.html`:
    - `[ ⭐️ มี Favorite กล้อง (ซ้อน 3 ตัว) ]` (`#ctrlCamGroupFavorited`)
    - `[ ⚪️ ไม่เคย Favorite (Header Dropdown) ]` (`#ctrlCamGroupZeroFav`)
    - `[ ⭐️ Favorite 1 ตัว ]` (`#ctrlCamGroupSingleFav`)
  - Wired in `renderControllerState()` to sync active button styles with state.
- **Dual Host Parity & Cache Busting:**
  - Strict 1:1 parity maintained across `index.html` and `truexapp.html`.
  - Bumped cache buster query string to `v=20260921f`.

---

## 15.10 Pure Translation Slide Animations — Zero Alpha Fading on Hamburger Menu & Bottom Sheets (2026-09-21)

> **Current cache version is `20260930d`.** Older cache versions below are historical snapshots.

### Problem Solved
- **Ghostly Alpha Fading During Slide Animations:** Previously, opening the Hamburger Menu (`#globalMenu .drawer-panel`) or any Bottom Sheet (`.modal-sheet`, such as notifications, device details, quick clips, and widget settings) suffered from an artificial "fade alpha" effect where the panel body appeared semi-transparent and faded in from `opacity: 0` to `1` as it translated.
- **Root Cause:** The parent backdrop container `.modal-backdrop` had `@keyframes backdropFadeIn` that animated `opacity: 0 -> 1`. In CSS, container-level opacity multiplies across all children in the stacking context, inadvertently fading the white/dark surface of the drawer and bottom sheet.

### Architecture & UI Updates
- **Eliminate Opacity from `.modal-backdrop` Animations:**
  - Updated `@keyframes backdropFadeIn` and `@keyframes backdropFadeOut` to animate strictly `background-color` (from transparent `rgba(15, 23, 42, 0)` to `rgba(15, 23, 42, 0.65)`) and `backdrop-filter: blur()`.
  - `.modal-backdrop` container opacity remains `1` at all times.
- **Solid Physical Panels (`opacity: 1; will-change: transform;`):**
  - Both `.drawer-panel` and `.modal-sheet` now maintain full 100% solid opacity throughout their entire lifecycle.
  - Motion is 100% pure physical translation:
    - Hamburger side drawer translates purely along X: `translateX(-100%)` ↔ `translateX(0)` (250ms `--ease-drawer` enter, 100ms exit).
    - Bottom sheets translate purely along Y: `translateY(100%)` ↔ `translateY(0)` (220ms `--ease-drawer` enter, 100ms exit).
  - Background scrim smoothly dims behind the solid panel without washing out the drawer or sheet surface.
- **Dual Host Parity & Cache Busting:**
  - Strict 1:1 parity maintained across `index.html` and `truexapp.html`.
  - Bumped cache buster query string to `v=20260921f`.

---

## 15.11 Camera Header Chip Removal, Device Room Labels & Doc Sync (2026-09-30)

> **Current state:** the camera section header carries no count/live chip, Devices tab cards carry a room line while browsing all rooms, and both asset cache versions are `20260930d`.

### Camera section header — chips removed in every mode
- `#camLiveCountBadge` is gone from `#camSectionTitleWrap` in all three header states: stacked/favorited (`X กล้องสด`), zero-favorite dropdown (`สด` next to `#camHeaderTriggerBtn`), and single favorite (`สด` under the title).
- Markup deleted from **both** hosts (`index.html`, `truexapp.html`); the three generated templates were trimmed inside `renderCamera()`; the now-unused `onlineCount` local in the stacked branch was removed (Camera Wall keeps its own `onlineCount`).
- Header now renders title (or the camera-name dropdown) + the "ดูกล้องทั้งหมด" button only.
- **Kept on purpose:** per-feed `.cam-feed-live` / `#camTopLiveBadge`, Camera Control badges, and Camera Wall badges — the header chip duplicated them.
- **Leftover:** the `.cam-live-count-badge` rule in `styles.css` is now dead (flagged by `check-dead-css`); prune it in the next dead-CSS pass.

### Device room labels (Devices tab)
- New `.dev-info-room` line under `.dev-info-name` in all four `#fullDevicesList` branches (lights, sensors, cameras, remotes) through the `roomLine(dev)` helper.
- Rendered **only while `state.deviceFilters.room === 'all'`** — the active room filter pill already names the room, so the label is suppressed instead of duplicated.
- Order inside `.dev-card-info`: name → room → status sub. List views use an 11.5px override; grid keeps the frosted capsule.
- **Deliberately not added** to Favorites bento (`.bento-medium` is fixed `height: 124px` with `space-between`; a second line would break the measured row rhythm), the classic legacy favorites pair, or the speaker media bar.
- Lone hero is now data-driven: `.dev-hero-room` renders `${ac.room}` instead of a hard-coded `ห้องรับแขก`.

### Verification
- `node --check app.js`, `git diff --check`, and CSS brace balance `2167 / 2167` all pass; `check-dead-css` does not flag `.dev-info-room`.
- Devices tab: room labels present in grid, list, and list-no-img (10/10 connected devices) with zero clipped cards; room filter `ห้องรับแขก` hides every label (0) and `ทุกห้อง` restores them (10).
- Favorites untouched: every `.bento-medium` measured 124px on the default preset and on preset 1 (lone hero); no `.dev-info-room` inside favorites.

### Dual-host parity sync (`index.html` ↔ `truexapp.html`)
- Compared both hosts by extracting the controller (`<aside class="controller-region">`) and the app region (inside `.mobile-chassis`) and diffing them byte-for-byte.
- **Controller:** `truexapp.html` was missing **Section 05.2 (Mini Apps)** and **Section 05.3 (Favorite Devices & Camera Waterfall)** — 119 lines, so `#ctrlMiniAppPlacement*`, `#ctrlMiniAppPreset*`, `#ctrlFavLayout*`, `#ctrlFavPreset*`, `#ctrlWaterfallTier*`, `#ctrlAdvanceWaterfall`, and `#ctrlLaunch*MiniApp` did not exist in the standalone host. Its `<aside>` is now a byte-identical copy of `index.html`'s.
- **App region:** removed 7 stale `<p class="section-helper">` lines that the 2026-09-13 copy diet deleted from `index.html` only (widgets, services, `#devicesRecommendSub`, device recommend, and the three Add-ons headers), and synced the mini-apps comment plus `data-layout="inline"` on `#miniAppsContainer`. The chassis inner content is now a byte-identical copy of `index.html`'s.
- **Remaining differences are shell-only:** `index.html` wraps the app in `<main class="preview-region">`; `truexapp.html` wraps the controller in `.ctrl-drawer` (drawer header + close button) and keeps its own `chassis` indent. Both hosts keep CRLF line endings.
- Verified in the standalone host: boots clean (no console errors), no duplicate ids, all 12 controller cards present, 4 shared `section-helper` lines, and `node scripts/check-dead-css.mjs` unaffected. `git diff --check` passes.

### Cache & parity
- Bumped `styles.css?v=` and `app.js?v=` to `20260930a` in both `index.html` and `truexapp.html`.

## 15.12 Consent Menu, Profile Card, Center Play Button & Host/Doc Sync (2026-09-30)

### Hamburger menu
- Logged-in menu now has three groups: **บ้านของคุณ** (`จัดการบ้านและสมาชิก`, `การสมัครของฉัน`), **การตั้งค่า** (`การตั้งค่าแอป`, `การจัดการการยินยอม`), **จัดการบัญชี** (`โปรไฟล์ & สมาชิก TrueID`, `ศูนย์ช่วยเหลือ TrueX`, `ออกจากระบบ`). `อุปกรณ์และการเชื่อมต่อ` (was `tab: addons`) became `actionName: consent-settings`; `เพิ่มอุปกรณ์` was removed; `ศูนย์ช่วยเหลือ` moved directly above `ออกจากระบบ`.
- Guest menu is untouched (`เพิ่มอุปกรณ์ใหม่` gated entry remains).

### Consent screen (`#consentScreen`)
- Mirrors `#settingsScreen` markup; body rendered by `renderConsent()` with two blocks — privacy (`usageInsight`, `personalization`) and external offers (`partnerOffers`, `marketingChannels`) plus the withdrawal note.
- State `state.consentPrefs`, toggle handler `setConsentPref()` delegated from `#consentBody`, focus trap `trapConsentFocus`, nav-stack push/pop like every other screen, exported as `openConsentScreen` / `closeConsentScreen`.

### Drawer profile card
- Profile name is customer-editable (inline input via `startProfileNameEdit()`, Enter/blur saves, Esc cancels, escaped through `escapeHtml()`), avatar uploads through `#drawerAvatarInput` → `readProfileAvatar()` which downscales to a 160×160 JPEG before storage.
- Two masked ID rows with their own eye buttons: TrueX account `109243xxx` (`maskTruexAccount()` = first 6 digits + `xxx`) and login ID `soxxx@txxx.net` (`maskLoginId()` = 2 chars of local + first char of host + `xxx`). Eye toggles `is-revealed`, swaps `ph-eye`/`ph-eye-slash`, updates `aria-pressed`, and reveals the full value in link color.
- Name + avatar persist in `localStorage['truex_profile']` (`state.profile`). The rows live **outside** `.drawer-profile-meta` (card is `flex-wrap`, rows get `flex: 1 0 100%`) so revealed values never clip.
- **`True Black Card` tier badge was removed** (no data source) — `.drawer-profile-tier` markup and CSS are gone and became a dead class.

### Camera center play button
- `.cam-play-btn` + `.cam-play-btn-circle` render in the middle of every `online` viewport (stacked and single/zero-favorite templates) and **stay visible permanently** — the first pass auto-hid them once the image loaded, so they only flashed during load and were invisible afterwards; the `camLiveLoaded` set and `.is-hidden` rule were removed.
- Minimal spec: 48px white `rgba(255,255,255,.94)` circle in a 60px hit area, 1px `rgba(15,23,42,.08)` border, soft `0 4px 14px` shadow, `ph-fill ph-play` in `--app-brand` (2px optical offset); hover scales 1.06, active 0.96, focus uses `--focus-ring`.
- Click retries the stream with a `&_live=<ts>` cache-bust while the icon spins as `ph-arrows-clockwise` (`cam-play-spin`), then restores `ph-fill ph-play`; the handler stops propagation and `.cam-play-btn` was added to the viewport `onclick` `closest()` exclusion list, so Camera Control never opens from the play button. Offline/error viewports render no play button (`.cam-offline-overlay` owns those states).

### Bottom navigation
- `button[data-tab=scenes]` label and `aria-label` changed from `โหมด` / `โหมดคำสั่งลัด` to `คำสั่งด่วน` in both hosts (46px label inside a 54px button, no overflow). `#pane-scenes` content and `#scenesGridTitle` ("โหมดคำสั่งด่วน") were intentionally left unchanged.

### Dual-host parity + docs
- Re-ran the byte-for-byte extraction: controller `<aside class="controller-region">` **0 diff lines**, `.mobile-chassis` inner content **0 diff lines** (only the wrapper tag indentation differs, which is shell). Fixed two stray whitespace-only lines around the static play-button markup in `truexapp.html` that the manual insertion had left one tab off.
- Docs synced: HANDOFF file line counts + overlays table + this section; DESIGN_SYSTEM camera-play rule, profile-card rule, `truex_profile` persistence key, bottom-nav label; CHANGELOG entries for every round.

### Verification
- `node --check app.js`, `git diff --check` pass; console clean on both hosts.
- Measured in-browser: play buttons `opacity: 1 / visibility: visible` on 3/3 stacked feeds and 1/1 single feed; click sets `_live=` and returns the play icon without opening Camera Control; offline state renders 0 play buttons; profile card edit/persist/upload/eye-toggle all work across reload; `คำสั่งด่วน` switches to `#pane-scenes`.

---

## 16. Single-file HTML bundles & legacy sync (2026-11-04)

### Bundle artifacts
| Host | Legacy source | Current source | Artifact path |
|---|---|---|---|
| Desktop workbench | checkpoint `d1c72ff` | `main` source commit `33ec4e8` | `index-legacy.html`, `index-current.html` |
| Standalone mobile | checkpoint `d1c72ff` + local standalone sync from same legacy `index.html` | `main` source commit `33ec4e8` | `truexapp-legacy.html`, `truexapp-current.html` |

- All four upload-ready HTML artifacts are in repo root `D:\Works\TrueX\TrueX`; each embeds its matching host HTML, `styles.css`, `app.js`, and all 29 tracked local assets as `data:` URIs (including assets unused by that host). They are generated artifacts, not canonical source. Do not hand-edit; rebuild from the matching source version.
- Legacy `truexapp.html` was locally synced from legacy `index.html` before bundling. Its provenance meta marks base checkpoint `d1c72fff7750689cac9adfc20248bc51d33a117e` and separately notes local uncommitted sync; it is not a separate Git commit. Legacy worktree contains that sync.
- CSS/JS cache query in current source hosts: `20260930d`; legacy checkpoint hosts: `20260916g`.
- Bundles keep Google Fonts (`fonts.googleapis.com`), Phosphor Icons (`unpkg.com`) and mock camera/event imagery (`images.unsplash.com`) external; network needed for those resources. Each bundle is ~9.3–9.4 MB before Git compression. Check Cloudflare Pages per-file upload/hosting limits before deployment.
- Verified all four: referenced local paths embedded; inline CSS/JS match pinned sources after asset substitution; `node --check` passes. Opened both standalone bundles: mobile app/controller render, `appAPI` exists, Mini Apps controls present, no broken local images or duplicate IDs.
- Git status: four bundles and `.zcodeignore` untracked on `main`; `.zcodeignore` was pre-existing and left untouched. Docs updated locally; no commit/push performed.

### Legacy standalone parity
- `D:\Works\TrueX\TrueX-legacy-d1c72ff\truexapp.html` synced from legacy `index.html` mobile `.mobile-chassis` and controller `.controller-region` subtrees. This restores sections `05.2` (Mini Apps) and `05.3` (Favorites/Camera Waterfall), controls, `data-layout="inline"`, and removes seven stale `.section-helper` lines.
- Verified legacy functional subtrees now have zero DOM differences against matching `index.html`; `git diff --check` passes. Standalone shell/head/FAB/drawer remain standalone-specific; CSS/JS/assets are from the same `d1c72ff` checkpoint.

### Current source counts and versions (2026-11-04)
- `index.html`: 1,975 lines; `truexapp.html`: 1,986; `styles.css`: 12,711; `app.js`: 9,499.
- Current source CSS and JS cache query: `20260930d` in both HTML hosts.

## 17. Remaining Future Work

1. **Home information architecture**: re-check first-screen priority between alert, camera, mini-apps, favorites, and discovery rails. Product decision.
2. **Skeleton loading states**: for camera, devices, activity, and notifications.
3. **Inline handler migration**: current static HTML has 53 `onclick` handlers per host; generated handlers also use inline callbacks.
4. **Dead CSS cleanup**: current scanner reports 55 dead selectors and 32 dynamic suspects — including the orphaned `.cam-live-count-badge` left behind by §15.11; prune only with live regression checks.
5. **Touch targets and z-index scale**: review minor controls below 44px and consolidate z-index values.
6. **Known code follow-ups**: sanitize raw favorite camera IDs; reset inline `display` when switching camera upsell style to `strip`; remove stale compact-camera selector/switcher references.
7. **Pairing method switch**: still only changes copy text; add real state flow when scope is approved.
