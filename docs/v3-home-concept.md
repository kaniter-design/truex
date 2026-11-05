# TrueX V3 — Home Concept

## One-line idea

**A home screen that shows what matters now, keeps live monitoring close, and makes the next useful action obvious.**

This is a fresh direction for an interactive prototype, not a requirement to preserve either existing Home layout. The existing app provides the product context and device types; V3 can explore a new information hierarchy.

## Design premise

A smart-home Home screen should help answer, in order:

1. **Is anything important happening at home?**
2. **Can I see or control it immediately?**
3. **What do I use often, and where is it?**

Lead with current context, not a static catalog of app features. Keep routine controls predictable; let context change emphasis, not navigation or device state without the user's knowledge.

## Proposed Home hierarchy

### 1. Home header

- Current home name and home switcher.
- Notifications entry with unread count.
- Search or add-device action, depending on prototype scope.
- Keep account/menu controls secondary to home operations.

### 2. “Now” — contextual home status and next action

A compact, state-aware summary at the top of the feed.

- **Normal state:** calm summary of the home; no fabricated warning or oversized success banner.
- **Attention state:** name the event, affected room/device, and time; provide a direct action such as **View camera**, **Check sensor**, or **Open device controls**.
- **Suggested action:** optionally offer one timely, dismissible suggestion with a short reason. Example: “You’re arriving home — turn on the entry light?”
- Do not silently run an AI suggestion. Make the reason and user choice visible.

This draws on current products that place contextual, actionable information at the top of Home, and can guide users from a one-time action toward an optional automation.[1]

### 3. Live View — visible, useful, not always dominant

Keep a live-camera entry point on Home. Its visual weight responds to context:

- **No active camera event:** show a compact camera preview or camera strip, with clear camera name and connection status. Tap to expand or switch cameras.
- **Relevant event:** promote the camera linked to that event and expose a direct review/control action.
- **Multiple cameras:** let users switch or browse without making the whole Home screen a stack of large feeds.
- **Unavailable camera:** show an explicit offline/loading/error state; never imply a static mock image is a live stream.

For this prototype, imagery and camera states are simulated. The UI should still make clear which state it represents.

### 4. Quick controls — user-chosen and immediately actionable

- A compact set of frequently used device controls and/or scenes.
- Include visible state and a clear interaction target; tapping a device should have one predictable result.
- Allow rearranging or editing the set in the prototype if time permits.
- Suggestions can recommend a favorite change, but must not reorder the user's controls without consent.

### 5. Rooms — spatial overview and drill-in

- Show rooms as scannable summaries: room name, notable status, and a few key device indicators.
- Tap a room to open its devices and controls.
- Keep the overview concise; do not turn Home into a full inventory list.

### 6. Secondary information

Place activity history, energy detail, services, and product discovery below primary monitoring and control, or in their own destinations. Surface them higher only when a current event makes them relevant.

## Interaction principles

- **Alert to action:** an alert opens the relevant camera, device, or room—not a generic screen that requires another search.
- **One tap, one expected result:** separate quick toggle from opening detailed controls when both are available.[4]
- **Explain suggestions:** show why a recommendation appeared; let users accept, dismiss, or inspect it.
- **Preserve stable controls:** contextual content may change, but core navigation and user-selected shortcuts stay in predictable places.
- **State is more than color:** pair status color with text or an icon; distinguish online, offline, loading, and error.
- **Accessible and touch-friendly:** clear hierarchy, readable text, visible focus/labels where applicable, and generous touch targets.

## Prototype scope

V3 is an **interactive prototype only**. Use mock home data, device states, camera images, events, and AI suggestions. Demonstrate key state changes and navigation locally. Do not imply real authentication, backend, AI inference, notifications, or device connectivity.

Useful prototype states:

1. Calm home, no active issue.
2. Security event with related camera preview and direct action.
3. Camera offline.
4. Contextual suggestion with accept/dismiss response.
5. Room drill-in and return to Home.

## Why this direction

This is a **context-first command center**: the “Now” area tells users what changed and what they can do; Live View keeps monitoring close; quick controls and rooms support routine use. It combines contextual action with stable favorites and spatial organization, rather than making one pattern carry every job.

Recent products provide useful signals, not a universal standard: SmartThings Now places contextual cards and immediate controls at the top of Home and can suggest turning a repeated action into a routine.[1] Google Home's redesigned app emphasizes a consolidated Home, camera access, activity, and actionable notification entry points.[2][3] Home Assistant's 2026 mobile Home places summary cards before favorites and areas.[4] V3 can test a deliberate blend for TrueX rather than copy any one product.

## Team pitch

> **V3 Home is context-first:** show the home's current state and the most relevant next action, keep Live View one tap away, then provide stable quick controls and room-based browsing. Promote a camera when an event makes it relevant; keep it compact when the home is calm. AI may explain and suggest, but the user remains in control. This is a simulated interactive prototype, not a connected smart-home service.

## V3 Interactive Prototypes & Implementation Status (November 2026)

Two interactive prototypes have been built and verified in isolated directories without modifying root legacy files:

### 1. `v3-d1`: Contextual “Now” + Spatial Rooms
- **URL:** `http://127.0.0.1:8137/v3-d1/index.html`
- **Key UX Architecture & Design Refinements:**
  - **Compact Glanceable Calm State:** When the home is safe, the Now card renders as a sleek, low-profile status bar (~60px) showing safe shield, brief metrics, and a fast Arm Away pill button. Saves 72% vertical screen space.
  - **Unified Alert Hero Card:** Consolidates incident notification and live video into a single red card with embedded 16:9 feed, eliminating redundant competing red frames and button conflict.
  - **Perimeter Situational Awareness:** During active security events, secondary cameras remain visible in a horizontal rail below the hero card with explicit `🟢 ปกติ` badges, preventing tunnel vision and allowing quick multi-angle checking.
  - **Structured AI Context Suggestions:** Stacked full-width reason pill explaining GPS trigger and regular routines, paired with unconstrained horizontal actions (`[ เปิดแอร์และไฟทันที ]` + `[ ไม่ต้องการ ]`).
  - **Ecosystem Discovery Parity:** Fully preserves and displays the Mini-Apps Shelf (`#homeMiniAppsSection`), Digital Service Gallery (`.service-gallery`), and TrueX Hardware Showcase (`.product-gallery`).

### 2. `v3-d2`: Camera-First Security Canvas
- **URL:** `http://127.0.0.1:8137/v3-d2/index.html`
- **Key UX Architecture & Polish:**
  - **Pinned Hero Camera Canvas:** Widescreen 16:9 stream with dynamic docked pill that adapts to home state.
  - **Adaptive Emergency Operator Actions:** In intrusion state, docked pill expands with 3 direct operator actions (`[ ดูสดและพูดคุย ]`, `[ ไซเรนเตือน ]`, `[ รับทราบแล้ว ]`); in AI detect mode, offers `[ ดูคลิปพัสดุ ]` and `[ รับทราบแล้ว ]`.
  - **Perimeter Situational Awareness Chips:** `#v3CamChips` displays live status badges on each camera chip (`🔴 ตรวจพบ` at incident camera, `🟢 ปกติ` at others) preventing tunnel vision.
  - **Security Mode Switcher:** Direct Home, Away, Disarm switcher.
  - **Categorical 2×2 Quick Tiles & Timeline:** Quick device categories and recent incident clip playback.
  - **Ecosystem Discovery Parity:** Fully preserves and displays Digital Service Gallery (`.service-gallery`) and TrueX Hardware Showcase (`.product-gallery`).

## References

[1] Samsung Global Newsroom, [SmartThings Now and redesigned Home tab](https://news.samsung.com/global/samsung-introduces-smartthings-now-in-new-platform-update-that-brings-more-intuitive-user-experiences), October 2026.

[2] Google, [A new Google Home app, redesigned for Gemini](https://blog.google/products-and-platforms/devices/google-nest/google-home-app-gemini-redesign/), October 2025.

[3] Google, [What's new with Google Home](https://blog.google/products-and-platforms/devices/google-nest/home-updates/), May 2026.

[4] Home Assistant, [2026.1: Home is where the dashboard is](https://www.home-assistant.io/blog/2026/01/07/release-20261/), January 2026.