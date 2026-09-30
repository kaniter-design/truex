# TrueX Smart Home Prototype - Session Handoff

> **Historical snapshot — 2026-08-23.** Current project state lives in `HANDOFF.md`, `CHANGELOG.md`, and `DESIGN_SYSTEM.md` (synced 2026-09-24). Old camera HUD, glance-chip, tab, and badge-dot references below are retained for context only.

## Repository & Workspace
- **Workspace**: `D:\Works\TrueX\TrueX`
- **Git Remote**: `https://github.com/kaniter-design/truex.git` (`main`)
- **Technology Stack**: Plain HTML, CSS (`styles.css`), Vanilla JavaScript (`app.js`). Vector icons from Phosphor Icons (`ph-bold`). No external frontend frameworks or backends.

---

## Core Features & State Machine Updates

### 1. Hamburger Drawer (Slide from Left)
- **Position & Motion**: Custom drawer sliding in from the left (`drawerSlideRight 250ms`, max-width 320px, 82% viewport width) with backdrop.
- **Initial State (Unauthenticated / First-run)**:
  - Header displays "เมนูบ้าน"
  - Grouped Section: *เริ่มต้นใช้งาน* (เพิ่มอุปกรณ์, ช่วยเหลือการเริ่มต้น [disabled])
  - Prominent True Red Button: **"เข้าสู่ระบบด้วย TrueID"** (`https://identity.trueid.net/`)
- **Full State (Authenticated / Connected)**:
  - **User Profile Card**: Avatar Gradient, "คุณสมชาย มีสุข", TrueID phone number, 👑 True Black Card badge.
  - Grouped Section: *บ้านของคุณ* (จัดการบ้านและสมาชิก, เพิ่มอุปกรณ์)
  - Grouped Section: *การตั้งค่า* (อุปกรณ์และการเชื่อมต่อ -> Add-ons tab, การแจ้งเตือน -> Activity tab)
  - Grouped Section: *จัดการบัญชี* (โปรไฟล์ & สมาชิก TrueID, ออกจากระบบ -> resets to Initial state).

### 2. Auth Guard Dialog
- Restricts unauthenticated access in Initial State:
  - Triggered on: Add Device buttons, Add-ons AI Care cards, Family Sharing in menu.
  - Modal prompt with True Red CTA to `identity.trueid.net` or dismiss with "ภายหลัง".
  - AI Assistant tab displays dedicated Login CTA Banner in Initial State.

### 3. Notification Center Sheet (`#notificationsModal`)
- Triggered by header bell icon (`#btnNotifications`), features unread badge dot & count.
- Filter pills: **ทั้งหมด (All)**, **อุปกรณ์ในบ้าน (Home)**, **สิทธิพิเศษ & อัปเดต (Promotions/System Updates)**.
- Realtime simulated device alerts: AI Motion, Door Sensor open/close, AC temp, Lighting status.

### 4. Product Artworks & Device Card Refinements
- **3D Cutout Artworks** integrated from `assets/products/`:
  - `ac.png`: Living room AC
  - `speaker.png`: Living room Smart Speaker (replaced old TV item)
  - `device-bulb.png`: Hallway / Living room smart light bulbs
  - `device-camera-cube.png`: Cube QHD camera (Front door)
  - `device-camera-5pro.png`: 5 PRO AI camera (Living room)
  - `cctv-solar.png`: Outdoor 4G Solar CCTV (Garage)
  - `door-sensor1.png` & `door-sensor2.png`: Front door & Bedroom window sensors
- **Visual Card Specs**:
  - Artwork size: `height: 75%`, `top: 45%`
  - Sensors: Emerald badge `<i class="ph-check-circle"></i> ปิดสนิทปลอดภัย` for closed safe state; glowing red alert border + pulse for open state.
  - Cameras: Emerald status chip `<i class="ph-video-camera"></i> ออนไลน์`.
  - Toggle: Flat minimal True Red (`#ff1744`) toggle without glow shadow.

### 5. Full-Screen Onboarding Walkthrough (`#fullscreenOnboarding`)
- **First-Run Experience**: Full viewport overlay triggered via the **Onboarding** preset in the prototype controller.
- **4 Storytelling Slides**:
  1. *01 / ก้าวสู่บ้านอัจฉริยะ*: Ecosystem unification (Matter & Zigbee).
  2. *02 / ความปลอดภัยอัจฉริยะ*: 24/7 AI Security & Motion tracking.
  3. *03 / คำสั่งลัดอัจฉริยะ*: Scenarios & Energy savings.
  4. *04 / สิทธิประโยชน์เฉพาะคุณ*: TrueID integration & True Black Card tier.
- **Interactivity**: Direct dot-clicking navigation, "ถัดไป" (Next) advancing slides with animated glowing backgrounds, and persistent "ข้าม" (Skip) action.

### 6. Design System & Dark Mode
- **Dark Mode Palette**: Warm modern slate (`--app-bg: #1e293b`, `--app-surface: #334155`, `--app-border: #475569`).
- **Thai Typography (IBM Plex Sans Thai)**: Optimized vertical rhythm and line-heights (1.4 - 1.5) preventing Thai diacritics / tone mark collisions.

---

## Suggested Skills for Next Session
1. `design-audit`: For continual visual hierarchy, contrast, and layout audits.
2. `frontend-ui-engineering`: For adding new interactions, modals, or device capability logic.
3. `browser-testing-with-devtools`: For testing viewport responsiveness and touch targets.
