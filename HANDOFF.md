# TrueX Smart Home Hub — Session Handoff

> **Last updated:** 2026-08-20
> **Branch:** `main` | **Latest commit:** `8aa173c`
> **Repo:** https://github.com/kaniter-design/truex.git

---

## 1. Project Overview

Plain HTML + CSS + Vanilla JS prototype of a Thai smart home app called **TrueX Smart Living**. No frameworks, no build step, no backend. Phosphor Icons loaded via CDN.

### Files
| File | Purpose | Lines |
|------|---------|-------|
| `index.html` | Full markup: controller panel (left) + mobile app preview (right) | ~1085 |
| `styles.css` | All styling: design tokens, components, responsive, dark mode | ~4354 |
| `app.js` | State management, renderers, event bindings, app logic | ~2550 |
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
  language: 'th' | 'en',
  homeName: 'บ้านของฉัน',
  activeTab: 'home' | 'devices' | 'ai' | 'activity' | 'addons',
  simulationPreset: 'initial' | 'onboarding' | 'full' | null,
  activeScenario: 'arrive' | 'leave' | 'night' | 'movie' | null,
  hasConnectedDevices: boolean,
  securityHealthIssue: boolean,
  connectedDeviceIds: string[],

  sensors: { frontDoor, bedroomWindow },
  motion: { alertActive, acknowledged, location, timestamp },
  cameras: {
    activeId: string,
    list: [{ id, name, room, model, status, connectionStatus, url }]
  },
  lights: { hallway, livingRoom },
  remotes: { livingAc, speaker },
  conditions: { pm25, temp, humidity },
  homeWidgets: { visible: string[], available: { pm25, temperature, humidity, energy } },
  deviceFilters: { room: 'all' | string, category: 'all' | string },
  activities: [{ id, text, time, category }]
}
```

### Camera Connection Status
Each camera has `connectionStatus: 'online' | 'offline' | 'loading' | 'error'`
- `loading` auto-resolves to `online` after 1.5s
- Prototype panel button cycles: online → loading → offline → error → online
- Camera Wall shows skeleton shimmer (loading), offline badge, error overlay
- Hero camera card shows offline/error overlay
- Device list badges reflect connection status

### Security Events
- `getSecurityEvents()` — derives events from motion, sensors, health
- `getSecurityStatus()` — returns status summary with primary event
- Events are sorted by severity: critical > warning
- Acknowledging events does NOT change physical sensor state (intentional)

---

## 4. Tab Destinations

| Tab | ID | Content |
|-----|----|---------|
| หน้าแรก | `pane-home` | Alert banner, glance chips, scenarios, camera hero, favorite devices, home widgets, services gallery, product gallery |
| อุปกรณ์ | `pane-devices` | Room/category filters, camera wall link, full device grid |
| AI | `pane-ai` | AI assistant with preset chips, chat responses, text input |
| ประวัติ | `pane-activity` | Activity filter pills, chronological event feed |
| บริการเสริม | `pane-addons` | Hero banner, network cards, digital services (AI Care), TrueX Solutions |

---

## 5. All Interactive Flows (Working)

### Home Tab
- [x] Alert banner: acknowledge single / view all → opens security detail sheet
- [x] Glance chips: tap security → security detail; tap lights → devices tab filtered; tap AC → devices tab; tap PM2.5 → devices tab
- [x] Scenarios: tap chip → activates preset (changes lights, AC, motion)
- [x] Scenario "ปรับแต่ง" → opens scenario settings sheet with all 4 scenarios
- [x] Camera hero: tap viewport → camera detail sheet (PTT mockup)
- [x] Camera switcher tabs → switches active camera
- [x] "ดูกล้องทั้งหมด" → Camera Wall screen
- [x] Favorite devices: tap switch → toggles light/AC; tap card → opens detail sheet
- [x] Home widgets: tap energy widget → energy detail screen
- [x] Widget settings: edit button → toggle widgets on/off
- [x] Services gallery "ดูทั้งหมด" → Add-ons tab
- [x] Product gallery "ดูทั้งหมด" → Product list screen

### Devices Tab
- [x] Room filter pills → filters device grid by room
- [x] Category filter pills → filters by device type
- [x] Camera wall link → opens Camera Wall
- [x] Device cards: dual-zone (switch toggle + card tap to detail)
- [x] "+ เพิ่มอุปกรณ์" → opens Add Device sheet

### AI Tab
- [x] Preset chips: tap → auto-sends command
- [x] Text input + send button → mock AI response
- [x] Enter key submits
- [x] Commands: ปิดไฟทั้งหมด, เปิดไฟทางเดิน, เปิดแอร์, ปิดแอร์, สถานะบ้าน
- [x] Unknown commands get generic response

### Activity Tab
- [x] Category filter: ทั้งหมด / ความปลอดภัย / พลังงาน / อัตโนมัติ
- [x] Chronological feed with color-coded dots

### Add-ons Tab
- [x] Digital services: tap AI Security Care / AI Pet Care → service detail screen
- [x] AI Elderly Care → disabled (เร็วๆ นี้)
- [x] Solution cards → auth guard or external link

### Modals/Sheets (all with focus trap, Escape close, backdrop dismiss)
- [x] Home selector sheet
- [x] Scenario settings sheet
- [x] Notification center
- [x] Global menu drawer (slide from left)
- [x] Auth guard modal
- [x] Device detail sheet (light, AC, camera, security)
- [x] Add device sheet
- [x] Widget settings sheet
- [x] Service detail screen (full page)
- [x] Product list screen (full page)
- [x] Energy detail screen (full page)
- [x] Camera Wall screen (full page)

---

## 6. All Interactive Flows (NOT Working / Missing)

- [ ] Home selector: selecting a different house doesn't persist visually (toast shows but no real state change)
- [ ] Product list cards: tapping shows toast but no detail page
- [ ] Service gallery first card "AI Security Care" → doesn't open service detail (only works from Add-ons tab)
- [ ] Activity filter: "ตัวกรอง" button in section head has no handler (filter pills below it work)
- [ ] Notification items: tapping individual notification has no action
- [ ] Camera OSD buttons (speaker, fullscreen) in hero card are non-functional icons
- [ ] Onboarding guide card (hidden by default) not fully wired
- [ ] Global menu "จัดการบ้านและสมาชิก" → auth guard only, no real page
- [ ] Pull-to-refresh / swipe gestures not implemented
- [ ] Page transitions between tabs are instant (no animation)
- [ ] No skeleton loading states for async-like content

---

## 7. CSS Architecture

### Design Tokens (`:root`)
```
--app-bg, --app-surface, --app-border, --app-text-primary/secondary/muted
--app-brand (TrueX Red #ff1744), --app-brand-tint
--motion-fast: 150ms, --motion-standard: 180ms
--ease-out: cubic-bezier(0.23, 1, 0.32, 1)
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)
--touch-min: 44px, --focus-ring: 2px solid var(--truex-orange)
```

### Theme System
- Light mode: `.theme-light` on `.mobile-chassis`
- Dark mode: `.theme-dark` on `.mobile-chassis`
- Controller panel always dark (`--ctrl-bg: #0f172a`)
- Theme switch via `setTheme()` function

### Modal Pattern
- `.modal-backdrop.open` shows the modal (display: flex)
- `.modal-sheet` slides up with `sheetSlideUp` keyframe
- `.drawer-panel` slides from left with `drawerSlideRight` keyframe
- Full-screen screens use `[hidden]` attribute

---

## 8. Animation & Motion (Current State)

### What's Good
- `--ease-out` custom curve used consistently on most interactions
- `scale(0.95-0.98)` on `:active` for press feedback
- `prefers-reduced-motion` properly handled
- `@media (hover: hover) and (pointer: fine)` gates hover transforms
- Toggle switch uses iOS-like snap curve

### Known Issues (from design review)
1. **`transition: all 0.15s`** on `.ai-preset-chip` and `.activity-filter-pill` — should specify exact properties
2. **`ease` fallback** on hover states (camera-stream-img, device-card, service-card, product-card, dev-icon-box, tab-nav-btn, security-summary-card) — should use `var(--ease-out)`
3. **`.energy-bar { transition: height 0.4s }`** — duration too long, animates layout property
4. **`floatPoster` keyframe** — 4.5s infinite loop decorative animation, heavy
5. **Missing `:active`** on `.first-run-primary` and `.first-run-method` buttons
6. **No stagger animations** on widget cards, notification items, or feature cards
7. **Keyframes on sheets/drawers** — not interruptible; `@starting-style` transitions would be better

### Decision: **Approve with minor fixes** — prototype-quality animation code

---

## 9. Inline Styles Remaining

### In `index.html` (controller panel — ~15 places)
Controller panel has inline styles for grid layouts, labels, separators. These are lower priority since the controller is a testing surface, not the app UI.

### In `app.js` (dynamically generated HTML — ~5 places)
- Sensor card conditional `opacity`/`filter`/`color` in `renderDeviceCards()`
- `sheetBrightVal` hidden div in light detail
- Some minor `margin`/`padding` in AI summary templates

### Migrated to CSS classes (done)
- Add device form labels → `.add-device-label`
- Shell logo → `.shell-brand-logo`
- Header caret → `.app-home-selector .ph-caret-down`
- Add device description → `.sheet-description`
- Controller labels → `.ctrl-env-label`, `.ctrl-range-group`, etc.
- Detail sheets → `.detail-sheet`, `.detail-center`, `.detail-cam-preview`, etc.

---

## 10. Key Functions Reference

### Renderers
| Function | Purpose |
|----------|---------|
| `renderAll()` | Master render — calls all sub-renderers |
| `renderControllerState()` | Syncs prototype panel UI with state |
| `renderSecurity()` | Security chip, alert banner, glance updates |
| `renderCamera()` | Hero camera card, switcher tabs |
| `renderDeviceCards()` | Favorite grid + full device list |
| `renderCameraWall()` | Multi-camera grid/list view |
| `renderHomeWidgets()` | Widget cards including energy |
| `renderActivityView()` | Activity feed with filter |
| `renderNotifications()` | Notification center content |
| `renderGlobalMenu()` | Global menu drawer content |

### State Actions
| Function | Purpose |
|----------|---------|
| `setTheme(theme)` | Switch light/dark |
| `toggleLight(key)` | Toggle light on/off + toast |
| `toggleRemote(key)` | Toggle AC/speaker + toast |
| `setBrightness(key, val)` | Set light brightness |
| `adjustTemp(delta)` | Adjust AC temperature |
| `setScenario(sc)` | Activate scenario preset |
| `toggleSensor(key)` | Toggle door/window sensor |
| `triggerMotion()` | Simulate motion detection |
| `acknowledgeMotion()` | Acknowledge motion alert |
| `acknowledgeSecurityEvent(key)` | Acknowledge single event + toast |
| `acknowledgeAllSecurityEvents()` | Acknowledge all + toast |
| `cycleCameraConnectionStatus(id)` | Cycle camera states |

### Modal/System
| Function | Purpose |
|----------|---------|
| `showToast(message, type)` | Show toast notification (info/success/warning) |
| `openHomeSelector()` / `closeHomeSelector()` | Home selector sheet |
| `openScenarioSettings()` / `closeScenarioSettings()` | Scenario customize sheet |
| `openEnergyDetail()` / `closeEnergyDetail()` | Energy detail screen |
| `openProductList()` / `closeProductList()` | Product list screen |
| `openCameraWall()` / `closeCameraWall()` | Camera Wall screen |
| `openServiceDetail(id)` / `closeServiceDetail()` | Service detail screen |
| `sendAiMessage()` | AI chat mock response |
| `createFocusTrap(id, closeFn, opts)` | Reusable focus trap factory |

### Window API (exposed for inline handlers)
All functions above plus device-specific openers (`openLightDetail`, `openAcDetail`, `openCamDetail`, `openSecurityDetail`) are exported on `window.appAPI`.

---

## 11. Prototype Controller Sections

| # | Section | Controls |
|---|---------|----------|
| 01 | สภาพแวดล้อมและธีม | Theme (light/dark), home name, PM2.5, temp, humidity |
| 02 | สถานะจำลอง | Initial / Onboarding / Full presets |
| 03 | ระบบความปลอดภัย | Door, window, security health, motion trigger/ack |
| 04 | สตรีมกล้องวงจรปิด | Camera select, name, connection status toggle |
| 05 | ระบบไฟส่องสว่าง | Hallway/Living light toggle + brightness sliders |
| 06 | รีโมทอินฟราเรด | AC power toggle, temperature +/- |
| 07 | โหมดคำสั่งลัด | 4 scenario triggers |

---

## 12. Remaining Recommended Work

### Priority 1 — Polish
- [ ] Apply animation fixes from design review (transition: all, ease → ease-out, stagger)
- [ ] Add page transition animation when switching tabs
- [ ] Home selector: make selection actually persist and change title
- [ ] Wire service gallery first card to service detail

### Priority 2 — Completeness
- [ ] Add skeleton loading states for content sections
- [ ] Add pull-to-refresh mockup gesture
- [ ] Notification items should navigate to relevant detail on tap
- [ ] Camera OSD buttons should have mock actions
- [ ] Product list cards should show detail mockup

### Priority 3 — Quality
- [ ] Remaining inline styles in app.js dynamic HTML
- [ ] Controller panel inline styles (lower priority)
- [ ] Dark mode audit for hardcoded colors
- [ ] Test at viewport widths: 320, 360, 375, 390, 420, 768px

### Priority 4 — Future
- [ ] Consider moving product gallery out of Home tab
- [ ] Energy monitoring: add weekly/monthly historical data mockup
- [ ] AI assistant: add conversation history persistence
- [ ] Multi-language support: English translations for all labels

---

## 13. Verification Commands

```bash
# Syntax check
node --check app.js

# Whitespace check
git diff --check

# Commit & push
git add app.js index.html styles.css
git commit -m "Description"
git push origin main
```

---

## 14. Important Gotchas

1. **Camera Wall grid classes** — `.camera-wall-scroll` owns flex/scroll/padding, `.cam-wall-grid` owns grid columns. Never assign both to same element.
2. **`renderCamera()` dynamically creates `.cam-offline-overlay`** — removed when camera returns online.
3. **`createFocusTrap` uses `useOpenClass` option** — some modals use `classList.contains('open')` instead of `hidden` attribute.
4. **Toast system** — `showToast(msg, type)` with auto-dismiss after 2.6s.
5. **AI chat wraps original functions** — `toggleLight`, `toggleRemote`, `acknowledgeSecurityEvent` are wrapped to add toast feedback. Originals stored as `origXxx`.
6. **Optimized asset PNGs/JPGs** in working tree — do NOT commit these unless explicitly requested.
7. **Phosphor Icons** — loaded from unpkg CDN, use `ph-bold ph-*` classes, active tabs use `ph-fill`.
