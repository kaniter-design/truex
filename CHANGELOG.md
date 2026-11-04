# TrueX Smart Living — Changelog & Architecture Notes

## [Bundle & Legacy Host Sync] — 2026-11-04

- Added four single-file deployment/review bundles to the repo root: `index-legacy.html` (checkpoint `d1c72ff`), `index-current.html` (`main` at `33ec4e8`), `truexapp-legacy.html` (same legacy checkpoint after local sync from matching `index.html`), and `truexapp-current.html` (`main` at `33ec4e8`).
- Each bundle inlines its matching HTML host, CSS, JS and all 29 tracked assets from its snapshot as data URIs (some are not used by a particular host). Google Fonts, Phosphor Icons and mock camera/event imagery remain external; bundles still need network for those resources.
- Synced legacy `truexapp.html` mobile and controller subtrees from legacy `index.html`; restored Mini Apps (`05.2`), Favorites/Camera Waterfall (`05.3`), controller controls and `data-layout="inline"`; removed seven stale `.section-helper` lines. Legacy standalone shell remains host-specific.
- Verified all four bundles: local references embedded; CSS/JS match corresponding source after asset substitution; `node --check` passes. Opened both standalone bundles in browser; mobile app/controller and `appAPI` load, Mini Apps controls exist, with no duplicate IDs or broken local images.
- Current source cache query: `20260930d` in both HTML hosts. Legacy checkpoint query: `20260916g`.

## [Working Tree Updates] — 2026-09-30 (เมนูแฮมเบอร์เกอร์ + ปุ่ม Play กลางกล้อง Live)

- **Hamburger menu ปรับ 3 จุด (เฉพาะสถานะล็อกอิน):** (1) `อุปกรณ์และการเชื่อมต่อ` (`tab: addons`) เปลี่ยนเป็น `การจัดการการยินยอม` (`actionName: consent-settings`, icon `ph-shield-check`, detail `ความเป็นส่วนตัวและข้อเสนอภายนอก`) (2) `ศูนย์ช่วยเหลือ TrueX` ย้ายจากกลุ่ม `บ้านของคุณ` ลงไปต่อท้าย `โปรไฟล์ & สมาชิก TrueID` ก่อน `ออกจากระบบ` ในกลุ่ม `จัดการบัญชี` (3) ตัดเมนู `เพิ่มอุปกรณ์` ออกจากกลุ่ม `บ้านของคุณ` — เมนู guest (`เพิ่มอุปกรณ์ใหม่` gated) ไม่แตะ.
- **หน้าจอ `#consentScreen` (ใหม่):** โครงเหมือน `#settingsScreen` (`product-list-screen` + `service-screen-header`) ทั้งใน `index.html` และ `truexapp.html`; render ผ่าน `renderConsent()` เป็น 2 พาร์ต — *ความยินยอมด้านความเป็นส่วนตัว* (`usageInsight`, `personalization`) และ *ข้อเสนอภายนอก* (`partnerOffers`, `marketingChannels`) + `consent-note` ข้อถอนความยินยอม. State ใหม่ `state.consentPrefs`, toggle ผ่าน `setConsentPref()` (delegate จาก `#consentBody`), focus trap `trapConsentFocus`, nav stack เหมือน screen อื่น ๆ และ export `openConsentScreen/closeConsentScreen` ใน `appAPI`.
- **ปุ่ม Play กลางกล้อง Live (หน้าแรก) — ดีไซน์ใหม่มินิมัล แสดงค้างตลอด:** ปุ่ม `.cam-play-btn` + `.cam-play-btn-circle` กลาง `.camera-viewport` ทั้ง stacked และ single/zero-favorite template (มีเฉพาะสถานะ `online`) — **ไม่ซ่อนอีกต่อไป** (รอบแรกตั้งให้ซ่อนเองตอนภาพโหลดสำเร็จ เลยมองไม่เห็นและมีอาการ "แว็บๆ" ตอน re-render — ตัด `camLiveLoaded` Set + rule `.is-hidden` ทิ้งทั้งหมด). สถานะใหม่: วงกลมขาว `rgba(255,255,255,.94)` 48px ใน hit-area 60px, ขอบบาง `rgba(15,23,42,.08)`, เงานิ่ม `0 4px 14px`, ไอคอน `ph-fill ph-play` สี `--app-brand` (จัด optical center ด้วย `margin-left: 2px`) — hover ขยาย 1.06 + เงาลึกขึ้น, active ยุบ 0.96, focus ring ตาม `--focus-ring`. กดเพื่อ retry ภาพสดด้วย cache-bust (`&_live=<ts>`) ระหว่างโหลดสลับไอคอนเป็น `ph-arrows-clockwise` หมุน (`cam-play-spin`) แล้วคืน `ph-fill ph-play`, ไม่เปิด camera control (handler ที่ `setupCamPlayButtons()` stopPropagation + เพิ่ม `.cam-play-btn` ใน list `closest()` ของ viewport `onclick`).
- **Profile card ในแฮมเบอร์เกอร์ดีไซน์ใหม่ (สถานะล็อกอิน):** การ์ด `.drawer-profile-card` ปรับเป็น (1) **ชื่อโปรไฟล์แก้ไขได้** — ไม่ใช่ชื่อจริง, default `trueX_สมชาย`, แตะปุ่มชื่อเพื่อแก้ไขแบบ inline (`.drawer-profile-name-input`, Enter/blur = บันทึก, Esc = ยกเลิก, ผ่าน `startProfileNameEdit()` + `escapeHtml()`) (2) **รูปโปรไฟล์อัปโหลดได้** — ปุ่มกล้องทับมุม `.drawer-avatar-edit` เปิด `#drawerAvatarInput` แล้ว `readProfileAvatar()` ย่อเป็น 160×160 JPEG ก่อนเก็บ (ไม่ชนโควตา localStorage) (3) **บัญชีทรูเอ็กซ์ `109243xxx`** และ **บัญชีไอดีอีเมล `soxxx@txxx.net`** พร้อมปุ่ม eye ต่อแถว — mask ผ่าน `maskTruexAccount()` (6 หลักแรก + xxx) / `maskLoginId()` (2 ตัวเเรกของ local + host ตัวเเรก + xxx), กด eye สลับไอคอน `ph-eye`/`ph-eye-slash` + `aria-pressed` เเละค่าเต็ม. ค่าชื่อ/รูป persist ใน `localStorage['truex_profile']` (`state.profile`), **แถว ID ย้ายออกมานอก `.drawer-profile-meta`** (card เป็น `flex-wrap`) เพื่อให้ความกว้างเต็มการ์ด — เงา `soxxx@txxx.net` ตอน reveal ไม่โดนตัด. ลบ dead class `.drawer-profile-sub` (เบอร์โทร `089-123-4567 • TrueID`) ออก.
- **Bottom nav: `โหมด` → `คำสั่งด่วน`:** `<span>` + `aria-label` ของ `button[data-tab=scenes]` ใน **ทั้งสอง host** — ความกว้าง label 46px ในปุ่ม 54px ไม่ overflow, `switchTab('scenes')` -> `#pane-scenes` ทำงานเหมือนเดิม, หัวข้อในแท็บ `#scenesGridTitle` ("โหมดคำสั่งด่วน") ไม่แตะ. อัปเดตตารางแท็บใน `HANDOFF.md` และ `DESIGN_SYSTEM.md` ตามด้วย.
- **ตัด `True Black Card` ออกจาก profile card:** ลบ `.drawer-profile-tier` ทั้ง markup (ดึงข้อมูลจากระบบไม่ได้) และ CSS rule — การ์ดเหลือ ชื่อโปรไฟล์ (กึ่งกลางกับ avatar ผ่าน `align-items: center`) + แถรหัสบัญชี 2 แถว; `.drawer-profile-tier` เป็น dead class แล้ว (รอรอบ dead-CSS pass).
- **Dual-host parity + doc sync (รอบนี้):** รีดึง extraction เทียบ byte-for-byte — controller `<aside class="controller-region">` **0 diff**, `.mobile-chassis` inner content **0 diff** (เหลือเฉพาะ indentation ของ wrapper tag ซึ่งเป็น shell), แต่พบ whitespace ผิด 2 บรรทัดรอบ static play-button markup ใน `truexapp.html` (แท็บสลับที่กับ `index.html`) จึงปรับให้ตรง. Docs อัปเดตครบ: `HANDOFF.md` (ตาราง line count `index 1,975 / styles 12,710 / app 9,503 / truexapp 1,986`, เพิ่ม `consentScreen` ในตาราง Full-Screen Overlays, เพิ่ม §15.12), `DESIGN_SYSTEM.md` (กติกาปุ่ม play กลางกล้อง + การ์ดโปรไฟล์ใน drawer + key `truex_profile` ในตาราง persistence + ป้ายแท็บ `คำสั่งด่วน`), `CHANGELOG.md`.
- **Current cache version:** bump `styles.css?v=20260930d` และ `app.js?v=20260930d` ในทั้ง `index.html` และ `truexapp.html` (ตามกติกา §8 ของ DESIGN_SYSTEM เพราะแตะทั้ง JS และ CSS).
- **Verified:** `node --check app.js` + `git diff --check`; ในเบราว์เซอร์จริง — ลำดับเมนู 3 กลุ่มถูกต้อง, เปิด `#consentScreen` ได้จากเมนูและ toggle ค้างใน `state.consentPrefs`, ปุ่ม play แสดงค้างบนกล้อง online ทุกใบ (3/3 stacked, 1/1 single, opacity 1 visibility visible) กดแล้ว retry เปลี่ยน src พร้อม spinner (`ph-arrows-clockwise`) แล้วคืน `ph-fill ph-play` โดยไม่เปิด camera control, สถานะ `offline` ไม่ render ปุ่ม play (overlay เดิมแสดงแทน), profile card ทดสอบครบทั้งแก้ชื่อ (persist ข้าม reload), อัปโหลดรูป (DataTransfer -> dataURL 1.2KB แสดงจริง), eye toggle ทั้ง 2 แถว (reveal/ซ่อน + aria) และ reveal ไม่ตัดอักษร, แท็บ `คำสั่งด่วน` สลับเข้า `#pane-scenes` ได้ — ทั้ง 3 camera segment และทั้งสอง host ทำงานเหมือนกัน.

## [Current Working Tree Sync] — 2026-09-30

- **Camera section header chip removed (ทุกโหมด):** `#camLiveCountBadge` ถูกตัดออกจาก `#camSectionTitleWrap` ทั้ง stacked (`X กล้องสด`), zero-favorite dropdown (`สด` ข้าง `#camHeaderTriggerBtn`), และ single favorite (`สด` ใต้หัวข้อ) — เหตุผล: ซ้ำกับ badge `สด` บนภาพสตรีมแต่ละใบ หัวข้อจึงเหลือแค่ title (หรือ dropdown ชื่อกล้อง) + ปุ่ม "ดูกล้องทั้งหมด". ลบ markup ใน **ทั้งสอง host**, ตัด 3 template ใน `renderCamera()`, ลบตัวแปร `onlineCount` ที่ไม่มีผู้ใช้แล้ว (Camera Wall ยังมีของตัวเอง). CSS rule `.cam-live-count-badge` เป็น dead class แล้ว — รอรอบ dead-CSS pass.
- **Device room label ใน Devices tab:** เพิ่ม `.dev-info-room` ใต้ `.dev-info-name` ใน card branch ครบ 4 แบบ (lights / sensors / cameras / remotes) ผ่าน helper `roomLine(dev)` — **แสดงเฉพาะตอน filter ห้อง = `ทุกห้อง`** เพราะ pill ตัวกรองบอกห้องอยู่แล้ว. ลำดับใน `.dev-card-info` = ชื่อ → ห้อง → สถานะ; list view ใช้ override 11.5px, grid คง frosted capsule เดิม.
- **ไม่เพิ่มโดยเจตนา:** การ์ด Favorites bento (`.bento-medium` ตรึง `height: 124px` — เพิ่มบรรทัดที่สองจะทำลายจังหวะแถวที่วัดไว้), classic legacy favorites 2 การ์ด และ media bar ของลำโพง.
- **Lone hero แก้ hardcode:** `.dev-hero-room` แสดง `${ac.room}` แทนค่าตายตัว `ห้องรับแขก`.
- **Dual-host parity sync (`index.html` ↔ `truexapp.html`):** ทั้ง controller และ app content ถูก sync ให้ byte-identical — Controller ฝั่ง `truexapp.html` ขาด **Section 05.2 (Mini Apps)** และ **05.3 (Favorite Devices & Camera Waterfall)** ไป 119 บรรทัด (ปุ่ม `ctrlFavPreset*`, `ctrlWaterfallTier*`, `ctrlMiniAppPlacement*` ฯลฯ ไม่มีใน standalone host) จึงคัดลอก `<aside class="controller-region">` จาก `index.html` ทั้งก้อน; app region ลบ `<p class="section-helper">` เก่า 7 บรรทัดที่ copy diet เมื่อ 2026-09-13 ลบออกจาก `index.html` ฝั่งเดียว (รวม `#devicesRecommendSub`) และซิงก์ comment + `data-layout="inline"` ของ `#miniAppsContainer`. ผลต่างที่เหลือเป็นเฉพาะ shell (`<main class="preview-region">` ฝั่ง index / `.ctrl-drawer` ฝั่ง truexapp).
- **Docs sync:** อัปเดต `HANDOFF.md` (§1 header/ตารางไฟล์/§15.6/§15.9/เพิ่ม §15.11/§16), `DESIGN_SYSTEM.md` (กติกา device info + camera header), และ changelog นี้; นับ line count ใหม่ — `app.js` 9,196 · `styles.css` 12,549 · `index.html` 1,961 · `truexapp.html` 1,972 (หลัง parity sync).
- **Current cache version:** `styles.css?v=20260930a` และ `app.js?v=20260930a` ในทั้ง `index.html` และ `truexapp.html` (bump ตามกติกา §8 ของ DESIGN_SYSTEM). รอบ host parity นี้แตะเฉพาะ HTML ไม่กระทบ cache version ของ JS/CSS.
- **Verified:** `node --check app.js`, `git diff --check`, วงเล็บ CSS `2167/2167`, `check-dead-css` ไม่ flag `.dev-info-room`; Devices tab แสดงห้องครบ 10/10 ในทั้ง 3 view, filter ห้องซ่อน label ได้จริง, Favorites bento ยัง 124px ทุกใบ.
- **Note:** entry ของวันที่ 2026-09-24 ด้านล่างถูก commit พร้อมกันในรอบเดียวกัน (worktree ค้างมาตั้งแต่ `ee86d47`); เวอร์ชัน cache ที่ entry นั้นระบุ (`20260921h`) ถูกแทนด้วย `20260924a` แล้วก็ `20260930a` ในรอบนี้.

## [Previous Working Tree Sync] — 2026-09-24

- **Source-of-truth sync:** documentation now matches the uncommitted `main` worktree against `ee86d47`; no commit or push performed.
- **Home entry:** removed the top glance-chip rail; `#appAlertZone` is first content. Collapsed alerts render a count + latest-event strip with an expand action.
- **Notifications:** header uses numeric unread badge `#notiBadgeCount` (`1–9`, `9+`) instead of a static dot.
- **Camera live zone:** preview HUD is name/status/expand/telemetry only; no preview mic. Zero-favorite users with multiple cameras use the section-header dropdown. Favorited cameras render full-width stacked feeds.
- **Camera services:** per-camera docked service strip shows one next offer with type icon, benefit, action price/CTA, or covered status; no visible ladder dots.
- **Current cache version:** `styles.css?v=20260921h` and `app.js?v=20260921h` in both HTML hosts.
- **Known code follow-ups:** sanitize raw favorite IDs before deriving camera segment state; reset inline display state when switching camera upsell style back to `strip`.

## [Latest Release] — 2026-09-21

> **Historical note:** release entries below preserve the cache versions and class names from each implementation step. The 2026-09-24 worktree sync above is current source-of-truth.

### 🎭 Pure Translation Slide Animations (ตัด Alpha Fade ออกจาก Hamburger Menu และ Bottom Sheet ทั้งหมด)
- **Eliminate Alpha Fading on Drawers and Bottom Sheets (ยกเลิกการ Fade ความโปร่งใสของพาเนล):**
  - แก้ไขปัญหาเดิมที่ตัวเมนูแถบข้าง (`.drawer-panel`) และแผ่นชีตล่าง (`.modal-sheet`) มีอาการโปร่งแสงค่อยๆ ปรากฏ (Fade Alpha) ขณะกำลังเลื่อนเข้า/ออก
  - เปลี่ยนการทำงานของ `@keyframes backdropFadeIn` และ `@keyframes backdropFadeOut` บน `.modal-backdrop` จากเดิมที่ปรับแก้ `opacity: 0 -> 1` (ซึ่งส่งผลกระทบต่อ Child Elements ทั้งหมดใน Stacking Context ให้จางหายไปด้วย) ให้เปลี่ยนมาแอนิเมตเฉพาะ `background-color` (จากโปร่งใส `rgba(15, 23, 42, 0)` เป็นสีมืด `rgba(15, 23, 42, 0.65)`) และ `backdrop-filter` เท่านั้น
- **Solid Physical Sheet & Drawer Surfaces:**
  - กำหนดค่า `opacity: 1;` และ `will-change: transform;` บน `.drawer-panel` และ `.modal-sheet` ทุกชิ้น
  - ทั้ง Hamburger Menu และ Bottom Sheet (เช่น กล่องแจ้งเตือน, บันทึกคลิปด่วน, ตั้งค่าอุปกรณ์, การ์ดรายละเอียด ฯลฯ) เลื่อนเปิด/ปิดด้วย `transform` แนวแกน X / Y ล้วนๆ พื้นผิวทึบสนิท 100% สไตล์ Native App (iOS / Android) นุ่มนวลและไม่กระพริบ
- **Cache Busting:**
  - อัปเดต Cache Busting Query Param เป็น `v=20260921f` ทั้งใน `index.html` และ `truexapp.html` (snapshot ของ release นี้; worktree ปัจจุบันใช้ `h`)

### 📹 Section Header Dropdown Camera Switcher for Zero-Favorite Users (ย้ายปุ่มสลับกล้องขึ้น Header Dropdown แทนหัวข้อเดิม สำหรับกลุ่มไม่เคยตั้ง Favorite)
- **Header-Level Camera Switcher (`#camSectionTitleWrap`):**
  - **Zero-Favorite Customer Segment (`!hasFavorited && connectedCameras.length > 1`):** เปลี่ยนหัวข้อสถิตแบบเดิม `"กล้องวงจรปิด (Live)"` ให้กลายเป็นปุ่ม Dropdown Trigger สไตล์ Native App (`.cam-header-dropdown-btn`) แสดงชื่อกล้องปัจจุบันและไอคอน Caret ลง (เช่น `[ กล้องหน้าบ้าน Cube QHD ▾ ]`) เคียงข้างด้วยป้ายไฟสถานะ `[ • สด ]`
  - แตะที่ปุ่มหัวข้อเพื่อเปิดเมนูตัวเลือกลอยแบบ Frosted Glass (`.cam-header-dropdown-menu`) แสดงรายการกล้องที่เชื่อมต่อทั้งหมด พร้อมไอคอน, ชื่อรุ่น, ห้องที่ติดตั้ง, สถานะสตรีมสด และเครื่องหมายถูกกำกับกล้องที่กำลังแสดงผล
  - รองรับการสลับกล้องแบบเรียลไทม์ และมีตัวดักจับการแตะพื้นที่ภายนอก (Outside Click) เพื่อปิดเมนูดรอปดาวน์อย่างเป็นธรรมชาติ
- **100% Unobstructed Inside Preview (พื้นที่วิดีโอด้านในสะอาด โล่ง ไร้ปุ่มกีดขวาง):**
  - นำปุ่มดรอปดาวน์และแถบแท็บที่เคยอยู่ภายในตัวพรีวิววิดีโอหรือใต้การ์ดออกทั้งหมด ทำให้พื้นที่สตรีมสด 16:9 สว่างและเปิดรับสายตาผู้ใช้ได้เต็ม 100%
- **Favorited Multi-Camera Parity:**
  - กลุ่มที่มีการตั้งค่า Favorite กล้องตั้งแต่ 2 ตัวขึ้นไป (`hasFavorited && favoritedCameras.length > 1`) ยังคงแสดงหัวข้อมาตรฐาน `"กล้องวงจรปิด (Live)"` พร้อมป้ายจำนวนกล้องสด (เช่น `3 กล้องสด`) และแสดงการ์ดสตรีมแบบเรียงซ้อนเต็มความกว้าง (Stacked Feeds)
- **Customer Segment Simulation Controls in Prototype Panel (Section 05):**
  - เพิ่มปุ่มสลับกลุ่มผู้ใช้จริงใน Prototype Controller เพื่อการทดสอบและนำเสนอ:
    1. `⭐️ มี Favorite กล้อง (ซ้อน 3 ตัว)`: โหมดผู้ใช้ตั้ง Favorite กล้องหลายตัว
    2. `⚪️ ไม่เคย Favorite (Header Dropdown)`: โหมดผู้ใช้ไม่เคย Favorite แต่มีกล้องหลายตัว (แสดง Header Dropdown)
    3. `⭐️ Favorite 1 ตัว`: โหมดผู้ใช้เลือก Favorite กล้องตัวเดียว
- **Cache Busting & Dual Host Parity:**
  - อัปเดต Cache Busting Query Param เป็น `v=20260921e` ทั้งใน `index.html` และ `truexapp.html`

### 📹 Camera Live Preview Unobstructed Ghost HUD Redesign (ยกเครื่องดีไซน์ภายใน Live Preview แบบไร้สิ่งกีดขวาง สไตล์ Apple HomeKit)
- **Eliminate Clutter & Solid Obstructions (กำจัดปุ่มทึบและกล่องบดบังภาพทั้งหมด):**
  - นำปุ่มทึบแสง แคปซูลสีดำหนาเตอะ และกรอบเบลอที่เคยกินพื้นที่ทั้ง 4 มุมของภาพสตรีมออกทั้งหมด (`.cam-stacked-name-badge`, `.cam-badge-live` box, `.cam-osd-left` capsule box)
  - นำปุ่มไมโครโฟนกลมทึบ (`.cam-mic-btn`) ออกจากมุมขวาล่างของภาพพรีวิว ทำให้พื้นที่กล้อง 16:9 สว่าง โล่ง และมองเห็นเนื้อหาภาพได้ 100% เต็มตา (ผู้ใช้สามารถแตะเพื่อเปิดหน้าควบคุมกล้องเต็มจอเพื่อใช้งานระบบพูดคุยสองทางหรือปรับหมุนกล้อง PTZ ได้อย่างครบถ้วน)
- **Unobstructed Ghost HUD Typography (ข้อความลอยแบบคมชัดพร้อม Text Shadow ปราศจากกล่องทึบ):**
  - **Top-Left:** แสดงชื่อกล้อง (`.cam-feed-name`) ด้วยข้อความสีขาวคมชัด น้ำหนัก 700 พร้อมเงาตัวอักษร 2 ชั้น (`text-shadow`) ซ้อนบนตัววิดีโอโดยตรง ไม่ตัดทอนหรือบดบังรายละเอียด
  - **Top-Right:** ป้ายไฟสถานะสด (`.cam-feed-live`) เหลือเพียงจุดสีแดงกะพริบ (Pulse Dot) และคำว่า "สด" แบบใส พร้อมปุ่มขยายมุมมองแบบมินิมอล (`.cam-feed-expand-btn` ไอคอน `ph-corners-out`) ขนาด 24×24px โปร่งแสงกลมกลืน
  - **Bottom-Left:** ระบบ OSD Telemetry (`.cam-feed-osd`) แสดงไอคอน Wi-Fi สีเขียวและนาฬิกาดิจิทัลแบบเรียลไทม์ (อัปเดตทุกวินาที) ลอยอยู่เหนือขอบล่างอย่างนุ่มนวลโดยไม่มีกล่องแคปซูลมาบดบัง
- **Feather-Light Subtle Vignette Gradients (ลดเฉดมืดลง 60% คืนความสว่างสดใสให้ภาพ):**
  - ปรับลดความสูงของ Gradient Fade จากเดิม 54–60px (ซึ่งมืดกินพื้นที่ไปกว่าครึ่งภาพ) เหลือเพียง 24–28px ด้วยความเข้มระดับบางเบาเพียง 35% ช่วยให้อ่านตัวหนังสือสีขาวได้ชัดเจนทุกสภาพแสง ขณะที่ 90% ของภาพยังคงความสว่าง สีสัน และความคมชัดสูงสุด
- **Cache Busting & Dual Host Parity:**
  - อัปเดต Cache Busting Query Param เป็น `v=20260921d` ทั้งใน `index.html` และ `truexapp.html`
  - รองรับทั้งโหมดกล้องเดี่ยว (Single Camera Mode) และโหมดกล้องเรียงซ้อน (Stacked Cameras Mode) อย่างสมบูรณ์ทั้ง Light Mode และ Dark Mode

### 🎥 Camera Live Zone & Digital Service Strip Hardware-Software UI Polish (ยกเครื่องดีไซน์กล้องสดและการนำเสนอบริการดิจิทัล)
- **Docked Hardware-Software Digital Service Strip (`.cam-svc-strip`):**
  - ออกแบบแถบบริการดิจิทัลใต้กล้องใหม่ทั้งหมดเป็นแบบ **Docked Footer** แนบชิดกับเฟรมวิดีโอด้านล่างอย่างไร้รอยต่อ มีเส้นคั่นบาง (`border-top: 1px solid var(--app-border)`) แทนกล่องเทาลอยแบบเดิม
  - เพิ่ม **Category Icon Box (26×26px)** แยกโทนสีตามประเภทบริการชัดเจน:
    - **Cloud / Cloud Plus:** สีฟ้า Sky (`#0284c7`, พื้นหลังโปร่งแสง `rgba(14, 165, 233, 0.12)`) พร้อมไอคอน `ph-cloud-arrow-up` / `ph-cloud-check`
    - **AI Pet Care:** สีอำพัน Amber (`#d97706`, พื้นหลัง `rgba(245, 158, 11, 0.12)`) พร้อมไอคอน `ph-paw-print`
    - **AI Security Care:** สีน้ำเงินคราม Indigo (`#6366f1`, พื้นหลัง `rgba(99, 102, 241, 0.12)`) พร้อมไอคอน `ph-shield-check`
    - **Fully Covered:** สีเขียวมรกต Emerald (`#059669`, พื้นหลัง `rgba(16, 185, 129, 0.12)`) พร้อมไอคอน `ph-seal-check`
  - ป้าย Call-To-Action (CTA) ด้านขวาแบบไมโครพิลล์:
    - ข้อเสนออัปเกรด/ทดลอง: `[ ทดลองฟรี › ]`, `[ +฿39/ด. › ]`, `[ ฿79/ด. › ]`, `[ ฿99/ด. › ]` พร้อมแอนิเมชันเลื่อน chevron นุ่มนวลเมื่อ hover
    - บริการครบแล้ว: `[ ✓ ใช้งานอยู่ ]` เป็นสถานะสีเขียวมรกต เรียบหรู
- **Overlay Layout & Badging Collision Fix (`.cam-top-bar-row`):**
  - จัดระเบียบเลย์เอาต์ส่วนบนของสตรีมกล้องด้วย Flexbox แถวเดียว (`.cam-top-bar-row`):
    - ฝั่งซ้าย: ป้ายชื่อกล้องและห้องสไตล์ Frosted Capsule (`.cam-stacked-name-badge`)
    - ฝั่งขวา: กลุ่มป้ายสถานะและปุ่มขยาย (`.cam-top-right-group`) รวมป้ายสด (`.cam-badge-live`) และปุ่มขยายเต็มจอ (`.cam-expand-btn`)
  - **แก้ไขบั๊กป้ายทับซ้อน:** ป้ายสถานะสด (`.cam-badge-live`) ยกเลิกการใช้ `position: absolute; top: 10px; left: 10px` ทำให้ไม่ทับซ้อนกับป้ายชื่อกล้องอีกต่อไป
- **Eliminate Duplicate "สด" (LIVE) Tags:**
  - นำป้าย "สด" ซ้ำซ้อนที่ OSD มุมซ้ายล่างออก เหลือเพียงไอคอนสัญญาณ Wi-Fi สีเขียวและนาฬิกา Timestamp แบบดิจิทัลในแคปซูลโปร่งแสง สบายตาและดูเป็นมืออาชีพ
  - ย้ายปุ่มไมโครโฟน Push-to-Talk (`.cam-mic-btn`) จัดวางที่มุมขวาล่างอย่างสมดุล
- **Clean Stacked vs Single Camera Upsell Logic (กำจัดกล่องที่ 4 ที่ค้างอยู่ด้านล่าง):**
  - ในโหมดกล้องซ้อนกัน (Stacked Mode, มากกว่า 1 ตัว): ซ่อนคอมโพเนนต์ Upsell ภายนอก (`#camCapabilityBar`, `#camUpgradeStrip`, `#camStreamCapPill`) โดยสิ้นเชิง เนื่องจากแต่ละกล้องมี `.cam-svc-strip` ประจำตัวอยู่แล้ว ตัดปัญหาการ์ดที่ 4 ("ครบทุกบริการ · กล้องนี้สมัครครบทุกบริการดิจิทัลแล้ว") โผล่ลอยอยู่เหนือกึ่งกลางมินิแอป
  - ในโหมดกล้องเดี่ยว (Single Camera Mode): ควบคุมให้แสดงแถบของตัวการ์ดกล้องเพียงชุดเดียว ไม่เรนเดอร์ซ้อนทับกัน
- **Cache Busting & Dual Host Parity:**
  - อัปเดต Cache Busting Query Param เป็น `v=20260921b` ทั้งใน `index.html` และ `truexapp.html`
  - รองรับ Dark Mode เต็มรูปแบบ ทั้งเส้นขอบ, คอนทราสต์, สีป้าย และความโปร่งแสง

## [Previous Release] — 2026-09-16

### 🏛️ Home Screen Visual Hierarchy, Systematic Section Cadence & a11y (จัดระเบียบโครงสร้างหน้าแรก แยกแต่ละ Section ชัดเจน)
- **Systematic Section Cadence & Structural Dividers:**
  - แก้ไขปัญหา selector กฎเดิมที่ขาดการเชื่อมโยง ทำให้ Scenes → Camera → Mini-Apps → Favorites กลืนกันเป็นก้อนเดียว
  - เพิ่มเส้นแบ่งโครงสร้าง (`border-top: 1px solid var(--app-border)`) และจังหวะ Macro Spacing (18–22px) อย่างเป็นระบบในทุกโดเมนหลัก:
    - `Scenes → Camera Live`: เว้น 18px พร้อมเส้นแบ่ง
    - `Camera Live → Mini-Apps`: เว้น 12px ให้เป็นแถวทางลัดที่โปร่งสบายตา
    - `Mini-Apps → Favorites`: เว้น 18px พร้อมเส้นแบ่งชัดเจนก่อนเข้าสู่แผงควบคุมหลัก
    - `Favorites → Home Widgets`: เว้น 22px พร้อมเส้นแบ่ง
    - `Home Widgets → Services → Products`: เว้น 22px พร้อมเส้นแบ่ง
- **Typographic Scale & Visual Weighting:**
  - **Hero Title ("อุปกรณ์โปรด"):** ปรับขนาดเป็น **16px, weight 800, letter-spacing -0.02em** เพื่อทำหน้าที่เป็น Visual Anchor หลักของหน้าแรก
  - **Operational Titles (Scenes, กล้องวงจรปิด, ข้อมูลบ้าน):** ขนาด **14.5px, weight 700**
  - **Discovery Titles (บริการสำหรับบ้าน, สินค้า):** ขนาด **13.5px, weight 700**
  - สร้างลำดับชั้นทางสายตา (Visual Hierarchy) ทำให้สมองแยกแยะหน้าที่ของแต่ละเซกชันได้ในเสี้ยววินาที
- **Accessibility (a11y) & Touch Target Compliance:**
  - **Contrast Ratios (WCAG AA):** สีหัวข้อ `#0f172a` บนพื้นขาวได้อัตราส่วน **14.2:1** (โหมดมืด `#f8fafc` ได้ **15.1:1**), ลิงก์ `.section-link` ได้ **5.1:1** (สว่าง) และ **4.64:1** (มืด) ผ่านเกณฑ์ทุกจุด
  - **Touch Targets:** เพิ่ม `min-height: 36px` และ `padding: 6px 4px` ให้ปุ่มลิงก์หัวข้อ (`.section-link`) สัมผัสง่ายและไม่พลาด
  - คงคุณสมบัติ `:focus-visible` ชัดเจนสำหรับผู้ใช้คีย์บอร์ด

### 📱 Mini-Apps Ultra-Compact Tile Grid (สูงเพียง 40px ประหยัดพื้นที่ First Screen 60% พร้อมไอคอน Squircle ใหม่ & ป้าย "เปิดแอป")
- **Ultra-Compact Horizontal Tile Architecture (ความสูงลดลงจาก 104px เหลือเพียง 40px):**
  - ออกแบบเลย์เอาต์การ์ดมินิแอปใหม่เป็น Mini-Tile แนวนอน 3 คอลัมน์เท่ากัน (`repeat(3, 1fr)`, ช่องละ ~107px, gap 6px)
  - ประหยัดพื้นที่ความสูงบน First Screen ไปได้ถึง **64px (~60%)** ช่วยดึงโซน "อุปกรณ์โปรด" (Favorite Devices) ให้ลอยขึ้นมาอยู่ในสายตาเหนือขอบ Fold ได้อย่างลงตัว
  - ภายในแต่ละช่องจัดวางอย่างประณีต:
    - **ไอคอน Squircle 28×28px** ด้านซ้าย (ใช้ภาพไอคอนชุดใหม่ทั้ง 3 ตัวที่มีตัวอักษร "AI" เด่นชัด)
    - **คอลัมน์ข้อความ 2 บรรทัด** ด้านขวา:
      - บรรทัดบน: ชื่อบริการสั้นกระชับ (`Security`, `Pet Care`, `Elderly`) ฟอนต์ 11px น้ำหนัก 700
      - บรรทัดล่าง: สถานะแอ็กชัน (`เปิดแอป ↗`, `ลองฟรี`, `฿79/ด.`, `เร็วๆ นี้`) ฟอนต์ 9.5px
- **การปรับสถานะ & Micro Badge:**
  - แอปที่ซื้อแล้ว (Active): แสดง **"เปิดแอป ↗"** (`.sub-owned`)
  - แอปที่ยังไม่ซื้อ (Up-sell): แสดง `ลองฟรี` หรือ `฿79/ด.` (`.sub-upsell`)
  - แอป Coming Soon: แสดง `เร็วๆ นี้` (`.sub-soon`)
- **Parity Sync:**
  - เพิ่มส่วน `homeMiniAppsSection` และ `miniAppModal` ให้ตรงกันทั้งใน `index.html` และ `truexapp.html`

### 🔀 Spatial Drag Detection & Custom Row Break / Right Align (ขึ้นแถวใหม่และจัดชิดขวา "ซ้ายว่าง ขวาเต็ม" ด้วยการลาก 2D Spatial)
- **Zero-Button Spatial Intent & Empty Cell Targeting (ตรวจจับเจตนาจากพิกัดลาก X/Y โดยตรง):**
  - **ย้ายจากช่องซ้ายไปช่องขวาที่ว่าง (`ซ้ายว่าง ขวาเต็มแทน`):**
    - เมื่อผู้ใช้ลากการ์ดที่อยู่เดี่ยวๆ หรือการ์ดท้ายแถวไปยังคอลัมน์ 2 ของแถวนั้น (`X >= midX`) ตัว Ghost Frame จะปรับเป็น `.is-right` (`grid-column: 2 !important;`) ทำให้การ์ดไปอยู่คอลัมน์ขวา และเว้นคอลัมน์ซ้ายว่างไว้ (`[   ][ Card ]`)
    - หากลากกลับมาคอลัมน์ซ้าย (`X < midX`) การ์ดจะสลับกลับมาอยู่คอลัมน์ 1 ตามปกติ (`[ Card ][   ]`)
  - **ลากไปคอลัมน์ 2 ข้างการ์ดเดี่ยว (`X >= midX`):** ระบบตรวจจับเป็นการนำมาจับคู่ (`Pair Up`) อยู่ในแถวเดียวกันทันที
  - **ลากไปคอลัมน์ 1 ใต้การ์ดเดี่ยว (`X < midX`):** ระบบตรวจจับเป็นการสร้างแถวใหม่ (`New Row Break`) ให้การ์ดเริ่มที่ Column 1 ของแถวถัดไป
  - รองรับการจัดเลย์เอาต์ตามที่ผู้ใช้ต้องการได้ทุกรูปแบบอย่างอิสระ:
    - `[ 1 ][ 2 ]` / `[   ][ 3 ]` (ซ้ายว่าง ขวาเต็ม)
    - `[ 1 ]` / `[ 2 ][ 3 ]`
    - `[ 1 ]` / `[ 3 ][ 2 ]`
    - `[ 1 ]` / `[ 2 ]` / `[ 3 ]`
    - `[ 1 ][ 2 ]` / `[ 3 ]`
- **Ghost Frame Preview & Live CSS Auto-Placement:**
  - เพิ่มคลาส `.fav-align-right` (`grid-column: 2 !important;`) และ `.fav-ghost-frame.is-right`
  - คลาส `.fav-new-row` (`grid-column: 1 !important;`) และ `.fav-ghost-frame.is-new-row`
  - ขณะลาก Ghost Frame จะขยับสลับตำแหน่งระหว่างคอลัมน์ 1 และคอลัมน์ 2 ทันทีตามตำแหน่งเมาส์/นิ้ว
  - มีการยกเว้นการ์ดขนาดใหญ่ (กล้องวงจรปิด, ลำโพงมีเดียบาร์) เพื่อคงคุณสมบัติเต็ม 2 คอลัมน์ไว้อย่างสมบูรณ์
- **Persistence & Clean Reset:**
  - บันทึกสถานะชิดขวาลงใน `localStorage ('truex_fav_align')` และสถานะขึ้นแถวใหม่ใน `localStorage ('truex_fav_new_rows')`
  - เมื่อกดปุ่ม "คืนค่าเดิม" (Reset) ในโหมดจัดเรียง ระบบจะล้างค่าและจัดกลุ่มอุปกรณ์แบบ Auto-pack กลับคืนสู่สภาพเริ่มต้นโดยอัตโนมัติ

### ✨ 0.0 Favorites Reorder FLIP Smooth Motion & Anti-Jitter Hysteresis (ลื่นไหล ไม่กระตุกสลับไปมา)
- **Anti-Jitter Hysteresis & Ghost Bounding Guard (แก้ปัญหาการ์ดสลับไปมารัวๆ):**
  - **Ghost Frame Bounding Box Guard:** หากตัวชี้ (Cursor/Finger) ยังอยู่ภายในกรอบของ Ghost Frame ระบบจะล็อกตำแหน่งทันที (Hold Position) ไม่ยอมให้ Ghost Frame หนีไปไหน ป้องกันกรณีที่การ์ดที่กำลังสไลด์หลบถูกตรวจจับซ้ำซ้อนจนเกิดการเด้งสลับไปมา
  - **Hysteresis Decision Band (35% / 65% Deadband):** ยกเลิกเส้นแบ่งกึ่งกลาง 50% แบบเดิมที่ทำให้เกิดอาการคร่อมจุดตัดสินใจ เปลี่ยนมาใช้ระยะปลอดภัย (Deadband): หาก Ghost อยู่ด้านหน้าแล้ว จะต้องลากเกิน 65% จึงจะยอมย้ายไปด้านหลัง และหาก Ghost อยู่ด้านหลังแล้ว จะต้องลากขึ้นเหนือ 35% จึงจะยอมย้ายกลับมาด้านหน้า
  - **Move Dwell Debounce (120ms):** จำกัดความถี่การเปลี่ยนช่องของ Ghost Frame ไม่ให้เปลี่ยนช่องถี่เกิน 120ms ป้องกันการสั่นไหว (Jitter) ในระดับ Frame-by-Frame
- **FLIP Animation on Grid Reorder (First-Last-Invert-Play):**
  - แก้ไขปัญหาการ์ด "วาร์ป" (Teleport) ข้ามช่องทันทีจนผู้ใช้ดูไม่ออกว่าอุปกรณ์ไหนย้ายไปไหน
  - เพิ่มระบบ FLIP Motion ด้วย Web Animations API (WAAPI) ที่ทำงานบน GPU ลื่นไหลระดับ 60–120fps
  - **Selective Animation Gating (เลือกแสดงเฉพาะจังหวะที่จำเป็น):**
    - **ตอนกดเข้าโหมดจัดเรียง:** ไม่แสดงแอนิเมชัน การ์ดอยู่กับที่อย่างมั่นคง ไม่บินหรือขยับเปลี่ยนขนาดให้เวียนหัว
    - **ตอนปล่อยมือจากการลาก (Mouse Release):** การ์ดเข้าประจำที่ในช่องนั้นทันทีโดยสมบูรณ์ ไม่เล่นแอนิเมชันซ้ำซ้อนอีกรอบ เนื่องจากผู้ใช้เห็นการจัดวางล่วงหน้าขณะลากแล้ว
    - **ตอนกดปุ่มเลื่อนขั้น (◀ / ▶ Nudge):** การ์ดที่ถูกเลื่อนและการ์ดข้างเคียงสไลด์สลับตำแหน่งกันอย่างนุ่มนวล (260ms, `--ease-out`) พร้อมยกเลเยอร์ `z-index: 3` และเงาชั่วขณะ
    - **ตอนกด "คืนค่าเดิม" (Reset):** การ์ดทั้งหมดสไลด์กลับตำแหน่งเริ่มต้นอย่างเป็นระเบียบ
  - **Live Drag Reflow Animation:** ขณะลากย้าย การ์ดในกริดจะค่อยๆ สไลด์หลบเพื่อเปิดช่องว่างให้ Ghost Frame อย่างเป็นธรรมชาติ
  - **Immune to Scroll & Transform Interruption:** คำนวณพิกัดจากเลย์เอาต์ที่แท้จริง (`offsetTop` / `offsetLeft` และตำแหน่งสัมพันธ์กับ Scroll Container) ป้องกันการสั่นไหว (Jitter) ระหว่างอนิเมชัน
  - **Respects Reduced Motion:** ปิดการเลื่อนตำแหน่งอัตโนมัติเมื่อผู้ใช้เปิด `prefers-reduced-motion: reduce`

### 🧹 0. Favorites Reorder Simplification (ยกเลิกปุ่มจัดชิดขวา)
- **Retire Right-Align Button & Logic (ยกเลิกปุ่มจัดชิดขวาและเว้นช่องซ้าย):**
  - ลบปุ่ม `.fav-align-btn` ออกจากแถบเครื่องมือของการ์ดในโหมดจัดเรียงตามความต้องการของผู้ใช้ เพื่อให้ UI กระชับ สะอาดตา และไม่สับสน
  - คงไว้เฉพาะ **Drag Handle** (`.fav-drag-handle`) ทางด้านซ้าย และ **ปุ่มเลื่อนลำดับทีละขั้น** (`.fav-nudge-group` ลูกศร ◀ / ▶) ทางด้านขวา
  - ลบสถานะ `favoriteAlign`, คลาส `.fav-align-right`, `.fav-ghost-frame.is-right`, และฟังก์ชัน `toggleFavoriteAlign` ออกจาก `app.js` และ `styles.css`
  - ฟังก์ชัน "คืนค่าเดิม" (Reset) ทำการล้างค่า `localStorage ('truex_fav_align')` ให้สะอาดอัตโนมัติ

### 🚀 0.1 Next Recommended Improvements Delivered
- **Speaker 2-Column Ghost Frame:** ปรับปรุง Ghost Frame ของ Speaker (`.device-card-media-bar` / `speaker`) ให้ขยายเต็ม 2 คอลัมน์ (`.is-wide`) เหมือนการ์ดกล้องวงจรปิด รองรับขนาดจริง 2 คอลัมน์อย่างถูกต้อง
- **Classic 1:1 Layout Guard:** ซ่อนปุ่ม "จัดเรียง" (`#favReorderToggleBtn`) อัตโนมัติเมื่อผู้ใช้สลับไปใช้เลย์เอาต์ Classic 1:1 (เนื่องจาก Classic ใช้การจัดเรียงตายตัว) และออกจากโหมดจัดเรียงอัตโนมัติหากมีการสลับเลย์เอาต์ขณะจัดเรียง
- **Camera Wall Text Labels:** เพิ่มป้ายกำกับข้อความให้อ่านง่ายชัดเจน (`Security`, `Pet Care`) บน Capability Badges ใน Camera Wall
- **Sticky Reorder Spacing:** ปรับระยะห่างของแถบหัวข้อ Sticky (`.section-head`) ขณะอยู่ในโหมดจัดเรียงให้กระชับ แนบสนิท ไม่ทับซ้อนกับการ์ดด้านล่าง
- **Localized Add-ons Title:** เปลี่ยนชื่อหัวข้อ Add-ons Section 2 เป็น `บริการดิจิทัล` ในทั้ง `index.html` และ `truexapp.html` เพื่อความเป็นภาษาไทยที่สอดคล้องกับ Camera Control
- **Speaker Subtitle Truncation:** ปรับลด padding และขนาดฟอนต์ของข้อความ subtitle บนแถบมีเดีย ลำโพง ป้องกันข้อความถูกตัดบนหน้าจอมือถือ
- **Widget Settings Persistence:** เพิ่มการบันทึกสถานะการเปิด/ปิดวิดเจ็ตบ้านลงใน `localStorage ('truex_widgets_visible')`
- **AI Chat History & User Bubbles:** บันทึกประวัติการแชท AI ใน session พร้อมกล่องข้อความฝั่งผู้ใช้ (`.ai-msg-user`) ข้อความไม่หายเมื่อสลับแท็บ
- **Smooth Tab Page Transitions:** เพิ่ม CSS animation `tabPaneFadeIn` เมื่อสลับแท็บเมนูด้านล่าง
- **Ghost Frame Placement (เฟรมผีอิสระ):**
  - ยกเลิกเส้นไกด์บนตัวการ์ด (`::before`/`::after`) เปลี่ยนมาใช้ **Ghost Frame** (`.fav-ghost-frame`) ที่เป็นสล็อตว่างสีแดง TrueX Red แยกเป็นอิสระ มีแอนิเมชัน Pulse Breathing และไอคอนระบุจุดวางชัดเจน
  - ปรับความกว้างอัตโนมัติตามประเภทอุปกรณ์ (1 คอลัมน์สำหรับอุปกรณ์ทั่วไป, 2 คอลัมน์ `.is-wide` สำหรับการ์ดกล้อง)
- **Live Grid Reflow (การขยับจัดวางตำแหน่งล่วงหน้าแบบ Real-time):**
  - ขณะลากอุปกรณ์ผ่าน Grid ตัว Ghost Frame จะแทรกตัวเข้าตำแหน่งที่กำลังเล็ง และผลักการ์ดตัวอื่นๆ ให้สลับที่ล่วงหน้าทันที ทำให้ผู้ใช้เห็นเลย์เอาต์ผลลัพธ์ก่อนปล่อยมือ 100%
- **Natural Grid Flow & Independent Single Devices (ไม่บังคับจับคู่อุปกรณ์เล็ก):**
  - เปลี่ยนจาก `grid-auto-flow: dense;` เป็น `grid-auto-flow: row;` (ลำดับธรรมชาติ)
  - หากอุปกรณ์ขนาดเล็กตัวเดียวอยู่ติดกับการ์ดกล้องขนาดใหญ่ จะวางอยู่เดี่ยวๆ ในแถว และเว้นว่างอีกคอลัมน์ไว้ ไม่ดึงการ์ดอื่นมาถมช่องว่าง
- **Card Sizing in Reorder Mode:**
  - เพิ่ม `min-height: 154px; height: auto !important;` ให้การ์ด 1 คอลัมน์ขณะอยู่ในโหมดจัดเรียง เพื่อไม่ให้เนื้อหาชิปสถานะและอุณหภูมิด้านล่างตกขอบจากการมีแถบแฮนเดิลด้านบน
- **Visual Scroll Anchoring on Exit:**
  - เพิ่มระบบตรวจจับการ์ดที่อยู่ในระดับสายตา และชดเชยค่า `scrollTop` ทันทีที่การ์ดยุบตัวกลับขนาด 124px ป้องกันหน้าจอกระตุกหรือดีดหนีสายตา
- **In-App Reorder Focus Mode:**
  - เพิ่มเอฟเฟกต์เฟดและเบลอเซกชันอื่นในหน้า Home (`#pane-home.reorder-focus-mode`) ช่วยดึงโฟกัสมาที่การปรับแต่งอุปกรณ์โปรด
- **Quick Nudge Steppers & LocalStorage Persistence:**
  - มีปุ่มลูกศรซ้าย/ขวาสำหรับคลิกสลับตำแหน่งทีละขั้น และบันทึกลำดับแบบกำหนดเองลง `localStorage ('truex_fav_order')` พร้อมปุ่ม "คืนค่าเดิม"

### 📐 2. Visual Hierarchy & Home Layout Updates
- **Scenes Relocation:** ย้ายโซน "โหมดคำสั่งลัด (Scenes)" ขึ้นมาอยู่เหนือโซนกล้องวงจรปิด เพื่อลำดับการควบคุมบ้านที่เข้าถึงง่ายที่สุด
- **Streamlined Camera Upgrade Strip (Style 3):** ปรับปรุงแถบเสนอขายบริการ AI กล้องสไตล์ที่ 3 ให้เรียบหรู กระชับ และไม่กินพื้นที่
- **Bento Concept for Home Environment Widgets:** ปรับปรุงข้อมูลบ้านด้านล่างให้สอดคล้องกับแนวคิด Adaptive Bento

### 🧲 3. Favorite Reorder — ยกเครื่อง Drag ด้วย Pointer Events, จัดชิดขวา, Auto-Scroll ขอบจอ และหัวโซนแบบ Sticky
- **ปิดบั๊ก P0: แตะแฮนเดิลแล้วการ์ดหาย (เคสใน HANDOFF §15.1):**
  - ลบโค้ด HTML5 Drag & Drop และ touch ดิบทั้งหมด (`ondragstart`/`ondragover`/`ondrop`/`ondragend` และ `ontouchstart`/`ontouchmove`/`ontouchend`) รวมถึงการเขียน `card.style.display = 'none'` ทั้ง 2 จุด ที่ทำให้การ์ดหายจากกริดจนต้องรีเฟรชหน้า
  - `setupFavoriteGridDnD()` กลายเป็นตัวควบคุม Pointer Events ที่ผูกครั้งเดียว (`_favDndBound`) ใช้ `setPointerCapture` และมีทางออกครบทุกกรณี (pointerup / pointercancel / lostpointercapture / blur / visibilitychange / ก่อน re-render ทุกครั้ง) ผ่าน `abortFavDrag()` ตัวเดียวที่เป็น idempotent
  - ต้องขยับเกิน 5px (เมาส์/ปากกา) หรือ 8px (นิ้ว) จึงเริ่มลาก — แตะแฮนเดิลเฉยๆ หรือขยับนิดเดียว ไม่เกิดอะไรขึ้นเลย และไม่เลื่อนหน้า
  - การ์ดต้นทางอยู่ใน DOM และในเลย์เอาต์ตลอดเวลา หม่นลงด้วย `.is-dragging` (opacity 0.35 + scale 0.96) แทนการซ่อน — เมาส์ลากได้ทั้งการ์ด (ปุ่มเลื่อนทีละขั้น/จัดชิดขวายังกดได้) แต่นิ้วต้องลากที่แฮนเดิล เพื่อให้ปัดบนตัวการ์ดยังเลื่อนหน้าได้ตามปกติ
- **ช่องว่างลากวางได้จริง (Empty-Cell Targeting):**
  - เดิมกฎ "ชี้ไม่โดนการ์ด → ยึดตำแหน่งเดิม" ทำให้ช่องว่างทุกช่องวางไม่ได้ (ทั้งช่องข้างการ์ดเดี่ยวและช่องที่การ์ดกล้องเต็มแถวเว้นไว้) ปล่อยแล้วการ์ดไปตกที่เดิม
  - ตอนนี้คำนวณจากเรขาคณิต: จัดการ์ดที่เหลือเป็นแถวตามค่า `top`, เลือกแถวใต้จุดชี้ (หรือแถวใกล้สุดเมื่ออยู่ระหว่างแถว) แล้วเลือกซ้าย/ขวาจากตำแหน่ง X — ต่ำกว่าแถวล่างสุดคือต่อท้ายแถว
- **จัดอุปกรณ์ชิดขวาแบบเว้นช่องซ้ายว่าง (Right-Align):**
  - เพิ่มปุ่ม `.fav-align-btn` บนการ์ด 1 คอลัมน์ (มี `aria-pressed`) ใช้ `grid-column: 2` ตรึงการ์ดไว้ช่องขวา และเว้นช่องซ้ายของแถวนั้นว่างจริง (auto-placement จะข้ามไปเริ่มการ์ดถัดไปที่แถวใหม่)
  - ลากวางมุมขวาล่างของกริดเป็นการตั้งค่าเดียวกัน (Ghost Frame แสดงตัวอย่างด้วย `.is-right`) ส่วนวางที่อื่นจะล้างค่าให้การ์ดนั้น บันทึกแยกที่ `localStorage ('truex_fav_align')` และ "คืนค่าเดิม" ล้างทั้งลำดับและการจัดชิด
- **Auto-Scroll ขอบจอ ขณะลากกริดที่สูงเกิน 1 หน้าจอ:**
  - เพิ่ม rAF loop ตัวเดียว (`favDragFrame`) ที่ถือเรขาคณิตของการลากทั้งหมด — เข้าโซน 64px จากขอบบน/ล่างของ scrollport แล้วเลื่อนอัตโนมัติ สูงสุด 800px/วินาที แบบ `t²` และจำกัด `dt` ที่ 32ms เพื่อไม่ให้จอรีเฟรชสูงเลื่อนเร็วเกิน
  - การเลื่อนถูกจำกัดให้อยู่เฉพาะช่วงของกริด (`min` = ขอบบนกริด − ความสูงหัวโซน − 8, `max` = ขอบล่างกริดตามเลย์เอาต์หลังวาง − ความสูง scrollport) และถ้ากริดพอดีจอจะไม่เลื่อนเลย พฤติกรรมเดิมคงอยู่ 100%
  - พิกัดตัวชี้เป็นพิกัด viewport เนื้อหาจึงเลื่อนผ่านใต้จุดชี้โดยที่ Ghost Frame เปลี่ยนตำแหน่งเป้าหมายเองตามการ์ดจริง — ไม่ต้องมีตรรกะหาเป้าหมายชุดที่สอง (ทดสอบแล้ว trail เป็น monotonic ทั้งขาขึ้นและขาลง)
- **Anchor หลังปล่อยการ์ด ไม่ให้การ์ดเด้งหนีสายตา:**
  - ตอนปล่อย สล็อตเดิมของการ์ดต้นทางยุบตัว เลย์เอาต์ทั้งบล็อกจึงขยับขึ้น (วัดได้ 164px ในการลากไกล) การ์ดที่วางแล้วไปโผล่สูงกว่าที่ Ghost Frame บอกไว้
  - เพิ่มการชดเชย `scrollTop` หลัง render ให้การ์ดที่ย้ายไปอยู่ตำแหน่งเดียวกับที่ Ghost Frame แสดงเป๊ะ (วัดหลังแก้: 0px ทั้ง `index.html` และ `truexapp.html`) โดยชดเชยเฉพาะกรณีที่ Ghost Frame อยู่ในจอตอนปล่อย
- **หัวโซนอุปกรณ์โปรดแบบ Sticky ขณะจัดเรียง:**
  - `.home-favorites-section.is-reordering .section-head` เป็น `position: sticky; top: 0` — ปุ่ม "เสร็จสิ้น"/"คืนค่าเดิม" (ทางออกเดียวของโหมดนี้) จึงไม่หลุดจอตอนลากอุปกรณ์ในกริดยาว

### 🎨 4. P1 UI Pass — คุมโทนสีทั้งระบบ, แก้คอนทราสต์กลุ่มป้ายเล็ก, ภาพสินค้าสีขาว และขนาดปุ่มจัดเรียง
- **ปิดโซนสีรุ้งสุดท้าย (แท็บบริการเสริม + แท็บอุปกรณ์):**
  - `--truex-gradient` เดิมเป็น `พีงก์ → แดง → ส้ม → ม่วง` เปลี่ยนเป็นเรนจ์สีแดงล้วน (`#ff1744 → #d61138 → #a80c2c`) และ `header.shell-header::after` เรียกใช้ตัวแปรแทนการเขียน gradient ซ้ำ
  - `--truex-violet` / `--truex-violet-tint` / `--truex-pink` ชี้ไปที่ `--sev-info-*` และ brand accent แล้ว ทุกองค์ประกอบที่เคยได้ม่วง (กล่อง Matter, AI Pet, Enterprise, ยูทิลิตี้, ร้านค้า, ป้ายยอดนิยม, override โหมดมืด) จึงกลายเป็นเทา slate ในที่เดียว
  - `.addon-solution-icon.sol-*`, `.cam-cap-tag.tag-*`, `.cam-pill-chip.tag-*`, `.cam-ctrl-svc-icon.ai-*` และ `.glow-*` ยุบจาก 3 ตัวแปรสีต่อกลุ่มเหลือกลุ่มละ 1 กฎ
  - แท็บอุปกรณ์: ป้าย Cloud สีฟ้า และ AI Pet สีม่วง → `--sev-info-*`, AI Security → tint แดงแบรนด์, ไอคอนแบตเตอรี่/พลังงานสีเหลืองอำพัน → `--app-text-secondary`, `.drawer-avatar` และ `.product-card-badge` เข้าเรนจ์แดงแบรนด์, `.tab-nav-btn.active` ใช้ `--app-link` (3.85 → **5.10:1**)
- **แก้คอนทราสต์ตัวอักษรเล็ก (ป้าย/แบดจ์):**
  - `cam-cap-tag.tag-cloud` 2.88 → **9.45:1**, `miniapp tag-pop` 3.36 → **5.14**, `cam-cap-action` 3.51 → **5.55**, แบดจ์เซนเซอร์แจ้งเตือน **7.30**, `tag-soon` / `sensor-battery-pill` / standby (โหมดสว่าง) **9.45**, `product-card-badge` **6.08**, `.addon-status-pill.online` 3.58 → **7.29**
  - เพิ่มโทเคน `--app-link-soft` สำหรับ "แดงบนพื้นผิวที่ยกขึ้นมา" ซึ่งแดงแบรนด์เดิมไม่ผ่าน: `#c40d33` โหมดสว่าง / `#ff9aa5` โหมดมืด — `energy-meta-cost` 3.68 → **5.81** (สว่าง) และ 3.80 → **7.26** (มืด), `cam-cap-action` 2.69 → **5.14** (มืด), ป้าย standby โหมดมืด 4.04 → **6.97**
  - ตรวจ 14 องค์ประกอบตัวอักษรเล็ก/แบดจ์ที่ตั้งเป้าไว้: ค่าต่ำสุด **4.51:1 โหมดสว่าง / 4.64:1 โหมดมืด** ไม่มีตัวใดต่ำกว่า 4.5
- **แยกภาพสินค้าสีขาวออกจากพื้นการ์ด (โหมดสว่าง):**
  - สุ่มตัวอย่างพิกเซลจริง: `ac.png` เฉลี่ย `rgb(211,212,214)`, `device-bulb.png` `rgb(203,231,189)` — แยกจากพื้น `#f8fafc` เพียง **1.42:1 / 1.28:1** (speaker.png ได้ 10.72:1 เพราะเป็นภาพเข้ม จึงดูไม่มีปัญหา)
  - ทั้งภาพใหญ่ `.dev-card-artwork` และภาพเล็ก `.dev-card-squircle-img` ได้ `drop-shadow` ขอบคม ~0.5px ที่ 55% + เงาซอฟต์ ทำให้เส้นขอบอยู่ราว **3.4:1** (โหมดมืดมีเงาขอบสว่างของตัวเอง)
  - ข้อควรระวัง: `.device-card.is-active .dev-card-squircle-img` ตั้ง `filter` ของตัวเองทับ กฎ `.dev-card-squircle-img` เปล่าๆ จะไม่มีผล — ต้องเขียนให้ specificity สูงกว่าทั้งสอง state
- **เลย์เอาต์และขนาดเป้าหมายการกด:**
  - `#fullDevicesList:not(.devices-list):not(.devices-list-no-img) { align-items: stretch }` — ขอบล่างการ์ดในแถวเดียวกันเท่ากันแล้ว (วัดได้ 163/163 ต่อแถว เดิม 171 คู่กับ 188 เมื่อการ์ดออฟไลน์ไม่มีแถวชิปบริการ)
  - ปุ่มจัดเรียง 24×24 → **32×32** (`.fav-drag-handle`, `.fav-nudge-btn`, `.fav-align-btn`) พร้อม `:focus-visible` ให้ตรงกับส่วนอื่นของระบบ

### 🛠️ 5. Next Recommended Polish & Persistence
- **ลำโพง Smart Speaker ได้ Ghost Frame 2 คอลัมน์สมบูรณ์:**
  - ปรับปรุงการตรวจสอบ `isWide` ให้ครอบคลุม `.device-card-media-bar` และรหัส `speaker` ขณะลากสลับตำแหน่ง Ghost Frame จะขยายเต็ม 2 คอลัมน์เหมือนการ์ดกล้อง
- **ซ่อน/ปิดกั้นปุ่ม "จัดเรียง" ใน Classic 1:1 Mode:**
  - ซ่อนปุ่ม `#favReorderToggleBtn` อัตโนมัติเมื่ออยู่ในโหมดจัตุรัสเดิม และหากสลับโหมดออกจาก Bento ขณะกำลังจัดเรียง ระบบจะออกจากโหมดจัดเรียงโดยอัตโนมัติ
- **ป้ายบริการบน Camera Wall มีข้อความชัดเจน:**
  - ปรับการแสดงผลป้ายบริการ (`.cam-wall-svc-badge`) ใน Camera Wall ให้มีทั้งไอคอนและป้ายข้อความกำกับ (`Security`, `Pet Care`) ไม่เป็น icon-only อีกต่อไป
- **ลดช่องว่างหัวข้อจัดเรียงแบบ Sticky:**
  - ปรับแต่งระยะ margin และ padding ของ `.home-favorites-section.is-reordering .section-head` ตัดช่องว่าง 22px ด้านบน ให้การ์ดแถวแรกแนบกระชับพอดี
- **แปลหัวข้อบริการดิจิทัลในแท็บบริการเสริม:**
  - แปลง `Digital Services` เป็น `บริการดิจิทัล` ให้เข้าชุดภาษาไทยกับหัวข้ออื่นทั้งใน `index.html` และ `truexapp.html`
- **แก้การตัดคำของ Subtitle ลำโพง (17px):**
  - ปรับ padding ของ Media Bar เป็น 10px 12px ลด gap และปรับขนาดตัวอักษรเป็น 10px พร้อม letter-spacing ให้ข้อความ "TrueID Music • Acoustic Chill" และ "พักการเล่น (สแตนด์บาย)" ไม่ล้นหรือถูกตัดขอบ
- **บันทึกสถานะเปิด/ปิด ข้อมูลบ้าน (Home Widgets):**
  - บันทึกการเลือก widget ลงใน `localStorage ('truex_widgets_visible')` และโหลดค่าเดิมกลับมาใช้งานทันทีเมื่อเปิดแอป
- **ระบบประวัติ AI Chat & Bubble ข้อความผู้ใช้:**
  - รองรับ `state.aiChatHistory` บันทึกบทสนทนาตลอด session พร้อม render บับเบิลข้อความฝั่งผู้ใช้ (`.ai-msg-user`) ควบคู่กับคำตอบของ TrueX AI และคงประวัติการคุยไว้แม้สลับแท็บไปมา
- **Smooth Tab Page Transitions:**
  - เพิ่มแอนิเมชันเปิดแท็บใหม่อย่างนุ่มนวล (`@keyframes tabPaneFadeIn`, 180ms ease-out) พร้อม fallback สำหรับ `prefers-reduced-motion`

---

## [Previous Release] — 2026-09-13

### 🎨 1. System-Wide Color Audit & Minimalist Discipline (การคุมโทนสีมินิมอลทั้งระบบ)
- **ปัญหาเดิมที่ได้รับการแก้ไข:** การ์ดอุปกรณ์เดิมมีสี Tint สว่างและแสงเรืองนีออนคนละสี (แอร์ฟ้า, ไฟส้ม, ลำโพงม่วง, เซนเซอร์เขียว, กล้องแดง/เหลือง) แถบ Up-sell มีสีตาม Tier 5 สี และโซนมินิแอปมีป้ายหลากสี ทำให้ภาพรวมดูเหมือน "สวนสนุกสายรุ้ง" เสียความพรีเมียม สุขุม และ Minimalist ของแอป Smart Living ระดับ Flagship
- **Monochromatic Surface Philosophy:**
  - ยกเลิกคลาส `.tint-ac`, `.tint-light`, `.tint-speaker`, `.tint-sensor` และแสงเรืองนีออน (`box-shadow: 0 0 12px rgba(...)`) ทั้งหมด
  - ปรับกล่องไอคอน Squircle Product Box ทุกชิ้น (แอร์, ไฟ, ลำโพง, เซนเซอร์, กล้อง) ให้ใช้วัสดุพื้นผิว Neutral Slate (`var(--app-surface-hover)`) สีเดียวกันทั้งหมด สะอาดตาในแบบฉบับ Apple / Dieter Rams ให้ตัวสินค้าจริงเป็นตัวบอกอัตลักษณ์เอง
- **Luxury Minimal Waterfall Ribbon:**
  - แถบเสนอขายบริการเสริมของกล้องได้รับการจัดระเบียบใหม่เป็น Footer หรูหรา เรียบสุขุม ขอบคมชัด ตัวอักษรสีเข้มชัดเจน คัดสรรสีแดง TrueX Red มาใช้เฉพาะจุดปุ่ม Call-to-Action และตัวเลขราคาเท่านั้น
- **Unified Mini-Apps Launcher (Section 05.2):**
  - ปรับไอคอนมินิแอปทุกตัวเป็น Neutral Slate ให้ความรู้สึกสะอาดตา ป้าย "พร้อมใช้" ปรับเป็นโทนสีเข้มสุขุม ไม่ใช้สีเขียวสะท้อนแสง ป้ายบริการเสริมใช้ขอบประและสีแบรนด์บางเบา
- **Enforced Semantic Color Rule:** หน้าจอมีเพียงพื้นหลัง ขาว/เทา/สเลท และใช้ **TrueX Red** เฉพาะจุดที่ต้องการเน้น Action สำคัญหรือแจ้งเตือนเหตุการณ์จริงเท่านั้น

---

### 📐 2. Sizing & Grid Rhythm Harmony (แก้ปัญหาอุปกรณ์เล็กดูลอยในโซนใหญ่)
- **ปัญหาเดิมที่ได้รับการแก้ไข:** เซนเซอร์เดิมถูกบีบเป็น Micro Card แบนๆ สูงเพียง 62px เมื่อวางเทียบกับแอร์หรือไฟที่สูง 136px จะดูลอยเคว้ง และเวลาเซนเซอร์เหลือเศษ 1 ชิ้นแล้วถูกสั่งยืด 2 คอลัมน์ จะกลายเป็นแท่งยาวแบนๆ ที่มีพื้นที่สีเทาว่างเปล่า 200 กว่าพิกเซลอยู่ทางขวา ("สินค้าเล็กในโซนใหญ่ เลยดูลอยไม่เข้ากับใครเลย")
- **ยกระดับเซนเซอร์เป็น Full 1-Column Card (สูง 124px เท่ากันทั้งหมด 100%):**
  - ทุกอุปกรณ์ขนาด 1 คอลัมน์ (แอร์, ไฟโถง, ไฟรับแขก, เซนเซอร์ประตู, เซนเซอร์หน้าต่าง, ตรวจจับควัน, กล้อง 5Pro, กล้อง Solar) มีความสูง **124px เท่ากันทั้งหมด**
  - การ์ดเซนเซอร์จัดวางโครงสร้างสมบูรณ์แบบ:
    - **ด้านบน (Top):** กล่อง Squircle ไอคอนขนาด 40x40px + ป้ายสถานะแบตเตอรี่แบบเข็มกลัด + เมนู 3 จุด
    - **ตรงกลาง (Body):** ชื่ออุปกรณ์ตัวหนาชัดเจน + ข้อความสถานะการตรวจจับ
    - **ด้านล่าง (Footer):** ชิปสถานะความปลอดภัย `[ 🟢 ปลอดภัย / ปิดสนิท ]` พร้อมเวลาอัปเดตล่าสุด (`เช็กล่าสุด 10 น.`)
  - ขอบบน ขอบล่าง และระนาบข้อความต่อกันเป็นระเบียบเป๊ะ 0 ช่องว่าง 0 การดูลอย
- **Executive Climate Hub สำหรับ Preset 1 ชิ้น (`bento-lone-hero`):**
  - เมื่อมีอุปกรณ์เพียงชิ้นเดียว (แอร์) ตัวการ์ดจะไม่ใช่การ์ดยืดที่มีที่ว่างโบ๋ แต่กลายเป็นแผงควบคุมอุณหภูมิห้องตัวจริง มีตัวเลขอุณหภูมิใหญ่ `24°C`, ชิปบอกโหมดปัจจุบัน และปุ่มปรับสเต็ปเปอร์ที่จัดวางอย่างสมดุลสวยงาม
- **ลบ `.bento-lone-sensor`:** ไม่มีเซนเซอร์ที่เป็นแถบยาวโล่งๆ อีกต่อไป (ลบ rule CSS ออกพร้อมกับพารามิเตอร์ `isLoneSensor` ที่ไม่มีใครเรียกใช้แล้ว)

---

### 🎛️ 3. Favorite Device Presets & Auto-Packing Engine (ระบบจำลองอุปกรณ์โปรด 1, 3, 5, 10 ชิ้น)
- **Preset 1 ชิ้น:** 1 แถว (Executive Climate Hub เต็มความกว้าง 2 คอลัมน์)
- **Preset 3 ชิ้น:** 2 แถว (กล้อง Cube 2-Col + [แอร์ 1-Col + ไฟ 1-Col])
- **Preset 5 ชิ้น:** 3 แถว (กล้อง Cube 2-Col + [แอร์ + ไฟ] + [ประตู + หน้าต่าง] สูง 124px เสมอกัน)
- **Preset 10 ชิ้น:** 6 แถว (กล้อง Cube 2-Col + [แอร์ + ไฟโถง] + [ไฟรับแขก + กล้อง 5Pro] + ลำโพง Media Bar 2-Col + [ประตู + หน้าต่าง] + [ตรวจจับควัน + กล้อง Solar])
- **ปุ่ม 🎲 สุ่มคละอุปกรณ์ & ลำดับ (Random Auto-Pack):** ใช้ CSS Grid Dense ร่วมกับ Card Sizing 124px เท่ากัน ทำให้ไม่ว่าจะสุ่มเจออุปกรณ์ชิ้นไหน ลำดับใด การ์ดจะลงตัวเข้าคู่กันเสมอ 100%

---

### 📹 4. Redesign Camera Tile in Favorites (การ์ดกล้องแบบฮาร์ดแวร์แท้ + Waterfall Up-sell)
- **ตัด Live Stream View ซ้ำซ้อน:** กล้องใน Favorite Devices ไม่ฝังหน้าจอวิดีโอสดซ้ำซ้อนกับ Hero Camera ด้านบน
- **Hardware Device Tile:** แสดงภาพอุปกรณ์กล้อง Cube QHD ในกรอบ Squircle + ป้าย `🟢 ออนไลน์` + ชื่อห้อง + ปุ่มลัด `[ 📹 ดูสด ]` (แตะเพื่อเปิดหน้าควบคุมกล้องเต็มจอ)
- **Integrated Waterfall Up-sell Ribbon (1 Slot Max):** ท้ายการ์ดกล้องมีแถบเสนอขายบริการเสริมกล้องเพียง 1 สล็อต ปรับเปลี่ยนอัตโนมัติตามสถานะการซื้อของลูกค้า (Tier 1: Cloud 7 วัน → Tier 2: Cloud 30 วัน → Tier 3: AI Security → Tier 4: AI Pet Care → Tier 5: VIP All-In-One)

---

### 📦 5. Removal of Background Cutout Images
- ยกเลิกภาพตัดขอบสินค้าขนาดใหญ่ที่เป็น Background ซ้อนอยู่ด้านหลังการ์ด **เฉพาะใน Favorite Devices** (โหมด Bento Grid) ซึ่งเป็นจุดที่ภาพไปทับตัวอักษรและปุ่มควบคุม
- เปลี่ยนมาใช้ **Modern Squircle Product Box** สะอาด เป็นระเบียบ สำหรับการ์ด Favorite ทุกใบ
- **หมายเหตุ:** `.dev-card-artwork` ยังคงใช้งานอยู่ต่อไปใน **แท็บ Devices (grid/list)** และในการ์ด Classic 1:1 เพราะโหมดนั้นต้องการภาพสินค้าเต็มใบเป็นตัวหลักของการ์ด ไม่ถือเป็นโค้ดตาย

---

### 🧹 6. Code Health & Documentation Sync (2026-09-13)
- **ลบ CSS ที่ตายแล้ว:** ถอด rule `.devices-grid.bento-grid > .device-card-compact.bento-lone-sensor` ออก เพราะไม่มี renderer ใดสร้างคลาสนี้อีก (สอดคล้องกับที่ `.bento-lone-sensor` ถูกยกเลิกไปแล้ว)
- **รวม rule `.bento-lone-hero` ให้เหลือชุดเดียว:** เดิมมีนิยามซ้ำ 2 ที่ โดยชุดเก่าเล็ง `.dev-bento-top` / `.dev-info-name` / `.dev-card-quick-actions` ซึ่งไม่มีอยู่ใน markup ของการ์ด hero จริง (hero ใช้ `.dev-hero-*` + `.dev-bento-actions`) ลบชุดเก่าทิ้งทั้ง 4 rule และคงชุดที่ใช้งานจริงไว้ที่ `min-height: 124px` เท่ากับการ์ด 1 คอลัมน์ (`.bento-medium`) ตามหลัก Sizing Rhythm ที่ระบุไว้ในหัวข้อ 2
- **ตัดพารามิเตอร์ที่ค้าง:** `renderBentoCardForDevice(devId, totalCount, idx, isLoneDevice)` — ถอด `isLoneSensor` ที่ไม่มีผลต่อการ render ออก
- **ซิงก์เอกสารกับโค้ด:** อัปเดต `HANDOFF.md` (วันที่อัปเดต, commit ล่าสุด, จำนวนบรรทัดไฟล์จริง, สถานะ inline styles) ให้ตรงกับสถานะโค้ดปัจจุบัน

---

### 📉 7. Copy Reduction & Minimal Text Pass (2026-09-13)
- ตัดบรรทัดอธิบายใต้หัวข้อทั้ง 8 จุด — เหลือ first-run headline เดียว, ทุก `.section-head` เหลือ `<h3>` อย่างเดียว
- การ์ดเซนเซอร์ (ประตู/หน้าต่าง/ควัน): ตัดแถวกลางที่พูดสถานะซ้ำกับชิป — เหลือ ชื่อ + ชิปสถานะ + เวลาเช็กล่าสุด
- ตัดคำที่ซ้ำบริบท: คำนำ "เปิดอยู่ •", ชื่อห้องนำหน้าค่า, บรรทัดแหล่งข้อมูล widget, toast ควัน "ตัวตรวจจับควันไฟ: ปกติ ปลอดภัย" → "ปกติ"
- Ribbon ขายกล้อง 4 ชั้นข้อความ → 3 ชั้น (ต่อมาถูกแทนที่ทั้งแถบด้วย Service Slot ในหัวข้อ 9)
- ตัดของตายพร้อมข้อความ: `#devicesRecommendSub`, `.dev-cam-upsell-badge`, `offer.badge`
- **ผลวัดหน้าแรก:** ข้อความ 1,037 → 802 ตัวอักษร (−23%), text node 78 → 69

---

### 🌙 8. Dark Mode Color Diet (2026-09-13)
- จาก UI audit ที่วัดจากแอปจริง: dark mode ใช้สีมากกว่า light (bg 27 vs 23, text 15 vs 11) และมี hue ที่โหมดสว่างไม่มี (rose/violet/teal เฉพาะ dark)
- ลบ hue เฉพาะ dark ทั้งหมด — มินิแอปรับ treatment เดียวกับโหมดสว่าง
- รวมเขียวทั้งระบบเข้า `--sev-safe-*` (9 จุด) และอำพันเข้า `--sev-warning-solid` (2 จุด) — แก้ปัญหา 4 เฉดเขียวคำว่า "ปลอดภัย"
- แก้ token กลับขั้ว 3 จุด (toast, ชิปซีนที่เลือก, CTA) ที่ใช้ `var(--app-text-primary)` เป็นพื้นหลัง → แก้บั๊กขาวบนขาว 1.05:1 ของปุ่ม CTA พร้อมกัน
- ไอคอน widget (PM2.5/อุณหภูมิ/ความชื้น) เปลี่ยนจากแดงเป็นกลาง — การ์ดไม่ใช่การแจ้งเตือนไม่ควรใช้สีเตือน
- `#e2e8f0` → `--app-text-secondary`
- **ผลวัด dark mode:** bg 27→20, text 15→9, border 27→15 — เหลือกลาง + แดง + เขียวเท่านั้น

---

### 📹 9. Per-Camera Service Ladder (Minimal Redesign, 2026-09-13)
- **ปัญหาเดิม:** ส่วนขายบริการดิจิทัลของกล้องมีแค่ cam1 · cam2/cam3 ไม่มีสล็อต · **cam4 ไม่มี render branch** (คืนค่า `''` = ช่องว่าง) · แถบเดิมซ้อน 5 ชิ้น (ไอคอนกล่อง + badge + ราคา + ชื่อเรื่อง + CTA แดง) และถ้าทุกกล้องมีแถบแบบเดิม ลูกค้า 4 กล้องจะเจอโฆษณาซ้ำ 4 รอบ
- **ดีไซน์ใหม่ — Service Slot บรรทัดเดียวต่อกล้อง:** `[ไอคอน] Cloud 30   ●○○○   ›` — สูง 32px, ใช้ token เท่านั้น ไม่มีแดง/ราคา/ปุ่ม CTA, จุด 4 จุด = บันไดขั้นถัดไป (ทึบ = ซื้อแล้ว), ครบทุกขั้นยุบเป็น "ครบแล้ว" เงียบ ๆ
- **ลำดับบันไดใหม่ตาม product:** Cloud → Cloud Plus → Pet Care → Security Care → ครบแล้ว (สลับจากเดิมที่ Security มาก่อน Pet)
- **ไล่ขั้นแยกรายกล้องจริง:** `state.cameraWaterfall[camId]` — ทดสอบแล้ว cam1 ครบแล้ว ขณะ cam2 Cloud 30 และ cam3/cam4 Cloud, ปุ่ม tier ใน controller เดินต่อรายกล้อง
- ราคา/โปรโมชันย้ายออกจากการ์ดไปอยู่ใน aria-label + toast ตอนแตะ ("จำลองซื้อ: Cloud Plus 30 วัน +฿39/ด.") — การ์ด 1 คอลัมน์แคบเกินกว่าจะใส่ข้อความยาว (เคยตัดคำ "Pet Car…")
- เพิ่ม cam4 เข้า Favorite + preset 10 + ชุดสุ่ม → preset 10 demo กล้องได้ 4 ตัว
- ลบ CSS `.dev-cam-upsell` ทั้ง 13 rule, ตัดปุ่ม "เปิดดูสด" ของ cam2 ที่ซ้ำกับการแตะการ์ด
- แก้จุด dots มองไม่เห็นทั้งสองธีม (สีขอบ = พื้นหลังพอดี) — ทึบ `--app-text-primary`, จาง `--app-text-muted` 40%

---

### 🧭 10. Status & Known Open Items (2026-09-13)
- ยังไม่เก็บใน `audit.md`: ตัวเลข audit เต็ม (contrast 14/74 fail ฝั่ง light, touch targets 30/51 ต่ำกว่า 44px, dead CSS 138 คลาส, z-index ไร้สเกล) — อยู่ใน transcript เท่านั้น *(→ บันทึกแล้วในหัวข้อ 11)*
- ความสูงการ์ดจริงไม่เท่ากัน: เซนเซอร์ ~124px vs แอร์/ไฟ ~145px (แถวปุ่มควบคุม) — ถ้าจะเสมอกันจริงต้องตัดสินใจเชิงคอนเทนต์ ไม่ใช่ไล่แก้ min-height *(→ แก้แล้วในหัวข้อ 11)*
- ป้ายบริการ (`.svc-cloud`, `.svc-elderly`, `.svc-pet`, `.promo`) ยังถือสีประจำตัว — เป็นสีแบรนด์ฟีเจอร์ ตัดสินใจเชิงผลิตภัณฑ์แยกต่างหาก *(→ `.svc-cloud` พบว่าไม่มีตัวสร้าง markup เลย ลบเป็น dead CSS แล้ว, ที่เหลือคงสีประจำตัวตามเดิม)*
- ป้าย "ใหม่" ใน dark mode ตอนนี้เขียว token = contrast ~2.5:1 (เดิม ~3.4) — ยอมรับคร่าว ๆ เพื่อความ minimal ถ้าไม่โอเคแก้เป็นตัวหนังสือเข้มบนเขียว *(→ แก้แล้วในหัวข้อ 11)*
- คำขายเต็ม (ราคา + ประโยชน์) ยังไม่มีที่อยู่ชัดเจนในหน้าควบคุมกล้อง *(→ มีบ้านแล้ว: `cameraServiceSheet` ในหัวข้อ 11)*

---

### 📄 11. Service Pitch Sheet + P1 Contrast + Bento 124px + A11y/Dead-CSS (Second Batch, 2026-09-13)

**Bottom Sheet ขายบริการกล้อง (แตะ Service Slot → ราคา + ประโยชน์เต็ม):**
- แตะสล็อตบริการของกล้องใน Favorite แล้วเปิด `cameraServiceSheet` — หัวไทเออร์ (ไอคอน + ชื่อแพ็กเกจ + ชื่อกล้อง), บรรทัดราคาสีแดง, หมายเหตุทดลองใช้, ประโยชน์ 3–4 ข้อพร้อมเช็กเขียว, ปุ่มเดียว "สมัครรับบริการ (จำลอง)" *(จุด 4 จุดถูกถอดออกในหัวข้อ 12)*
- ก่อนหน้านี้การแตะ = toast จำลองซื้อทันที (ราคาซ่อนอยู่ใน aria-label) — ตอนนี้ toast จำลองซื้อย้ายมาเป็น CTA ในชีต, ขั้น "ครบแล้ว" ยังกลบเงียบ ๆ ด้วย toast เดิม
- คอปี้ประโยชน์รวบจากข้อมูลบริการเดิมในโค้ด (`digitalServicesData`, `cameraDigitalServices`, โปโมชันทดลองฟรี) — ราคาบันไดคงเดิม (+฿39/ด., ฿79/ด., ฿99/ด.) ยกเว้น Cloud 7 วันระบุราคาหลังทดลอง ฿49/ด. (เดิมโค้ดมี 3 ตัวเลขปนกัน 39/49/69)
- a11y ครบแบบชีตอื่น: focus trap, focus ปุ่มปิดหลัง animationend, คืน focus ที่ trigger ตอนปิด, ปิดด้วย Escape/แตะฉากหลัง/ปุ่มปิด
- ธีมเดียวทั้ง light/dark (token ล้วน แดงเฉพาะราคา+CTA) — วัดจากหน้าจริงทั้งสองธีม

**แก้ P1 Contrast ฝั่ง light + ป้าย dark (วัดก่อน/หลังจากหน้าจริง):**
- `.section-link` 3.85 → **5.1:1** — token ใหม่ `--app-link` (light ใช้แดงเข้ม `#db0d34`, dark คง `--app-brand` เพราะผ่านอยู่แล้ว 4.64:1)
- ป้าย "ใหม่" รวมเป็นเขียวกลาง `#047857` ตัวขาว ทั้งสองธีม — light 3.77 → **5.48:1**, dark 2.54 → **5.48:1** (ปิด trade-off จากหัวข้อ 8; ป้ายลอยบนรูปสินค้าจึงต้องพื้นทึบคงที่)
- `.product-list-badge` เขียวเดียวกัน (เดิมแดง 3.9:1 และไม่ตรงกับการ์ด)
- `.dev-svc-pill.svc-elderly` 3.35 → **6.83:1** — สีตัวอักษรเปลี่ยนเป็น `var(--sev-safe-text)` (dark ผ่านอยู่แล้ว 9.09:1)
- ตัวเลข audit รอบ 2026-09-13 (รวม, ก่อน/หลัง, P2 ค้าง) ลง `audit.md` แล้ว — ไม่ต้องไปตาม transcript อีก

**การ์ด Bento สูงเท่ากันจริง 124px ทุกแถว (ตัดสินใจเชิงคอนเทนต์):**
- ทุกการ์ด 1 คอลัมน์ใช้กายวาง 3 แถวเดียวกัน: แถวไอคอน / ชื่อ / แถวสถานะล่าง
- แอร์/ไฟ: ตัดบรรทัดย่อย + แถวควบคุมบนการ์ด (สเต็ปเปอร์ ± ของแอร์, แถบความสว่างอ่านอย่างเดียวของไฟที่ซ้ำกับข้อความ) — เปลี่ยนเป็นฟุตเตอร์แบบเซนเซอร์: ชิปค่า live (`24°C` / `สว่าง 80%` จุดกลาง) ตอนเปิด, ชิปเทา "ปิดอยู่" ตอนปิด; แอร์แถบโหมดเป็น meta ขวา. สวิตช์บนการ์ดยังอยู่, ควบคุมลึกอยู่ในชีตรายละเอียดเหมือนเดิม — แถมตัด touch target 24px ที่ต่ำกว่าเกณฑ์ออก 2 จุด
- สาเหตุที่แท้ของความสูงไม่เท่ามี 2 ชั้น: แถวควบคุม + **ชื่อไทยตัดบรรทัดที่สอง** (เช่น "กล้องสัตว์เลี้ยง 4 PRO AI") — ชื่อใน bento ตอนนี้เป็นบรรทัดเดียวพร้อม ellipsis (+title), ส่วนสล็อตบริการของกล้องบีบระยะ (margin 8→5, padding 6→4) ให้เนื้อหาต่ำกว่าพื้น 124px
- ผลวัดจากหน้าจริง: การ์ด 1 คอลัมน์ทุกใบ = **124px เป๊ะ** ใน preset 1/3/5/10 และสุ่ม 8 รอบ (cam1-wide 105 และลำโพง 64 อยู่แถวเต็มความกว้างของตัวเอง), hero เดี่ยว (preset 1) ไม่ถูกแตะ
- เปลี่ยนชื่อคลาสฟุตเตอร์เป็นชื่อกลาง: `.dev-card-footer`, `.dev-state-chip` (+`is-value`/`is-off`), `.dev-footer-meta`

**A11y + ความสะอาดของโค้ด:**
- `aria-live="polite"` เพิ่มที่ `#appAlertZone` และ `#camCtrlStatus` (toast มี `role="status"` อยู่แล้ว, pill แจ้งเตือนวิกฤตมี `role="alert"` แล้ว)
- ปิดข้อ "controller dark mode" ใน HANDOFF §16 ด้วยหลักฐาน: controller ใช้ `--ctrl-*` ค่าตายตัว วัดแล้วเหมือนกันทุกไบต์ทั้งสองธีม (พื้น `rgb(15,23,42)`)
- สคริปต์ใหม่ `scripts/check-dead-css.mjs` (Node ล้วน ไม่มี deps): รายงานคลาสตาย + คลาสที่ประกอบแบบ dynamic; `--prune` ลบ rule ที่ตายทั้ง selector (fixpoint, คงคอมเมนต์, corpus รวม truexapp.html ด้วยเพราะลิงก์ styles.css)
- ลบ dead CSS จริง **111 คลาส / ~1,040 บรรทัด** (ตัวเลข 138 จาก transcript เป็นค่าประมาณ; เหลือตาย 22 คลาสที่อยู่ใน rule ที่แชร์กับคลาสที่มีชีวิต) + ลบ `.dev-svc-pill.svc-cloud` แยกต่างหาก (ไม่มีตัวสร้าง markup — ยืนยันแล้ว)
- ตรวจ smoke หลังลบ: preset ทั้งหมด, dark mode, onboarding (ขอบเขตห้ามแตะ — ยังเดิม), toast, controller

**ยังค้าง (ถัดไป):** P2 contrast `.cam-upgrade-tag.tag-pet` 2.84:1 และ `.addon-status-pill.online` 3.58:1 (ตัวเลข+วิธีแก้ใน audit.md), touch targets 30/51 จุด, z-index scale, 22 dead classes ที่ต้องแก้ระดับ selector

---

### 🩺 13. App-zone Audit Round 2 — แก้ controller พัง + 4 P0 (2026-09-13)

- **แก้แผง controller พังตั้งแต่ "06 / ระบบไฟส่องสว่าง" ลงไป** (ที่มาจาก user): `</div>` เกิน 1 ตัวในการ์ด 05.3 ของ index.html (จากงานบันไดกล้อง session ก่อน) ทำให้ browser ปิด `<aside>` ก่อนเวลา ส่วน 06–09 หลุดเป็นลูก `<body>` ทั้งชุด → ลบตัวเกิน ยืนยันด้วย HTML parser + ภาพจริง (truexapp.html ไม่กระทบ)
- **ป้าย ● REC ติดค้าง**: `hidden` attribute ถูก `display:flex` กลบ → เพิ่ม global `[hidden]{display:none!important}` ทดสอบ record round-trip แล้ว
- **Toggle หน้าควบคุมกล้อง active สีม่วง** → neutral ขาว (คุมโทน mono+แดง+เขียว)
- **Badge การ์ดขายในหน้าควบคุมกล้อง** "สมัคร ทดลองฟรี 30 วัน" ยาวจนชื่อตัดบรรทัด → เหลือ "ทดลองฟรี 30 วัน"
- **Ribbon ใต้กล้อง Live บนหน้าแรก** (`renderHomeCameraUpsell`): เชื่อมกับ active camera offer (`getCameraUpSellOffer` + `cameraServicePitch`) ขาย service เดียวของกล้องที่กำลังดู แตะเปิด `cameraServiceSheet` ตรงกัน และหยุด timer หมุนวน
- **ตั้งข้อสังเกตไว้ใน audit.md Round 2** (ยังไม่แก้ รอตัดสินใจ): banner "บริการแนะนำ" ใช้โพสเตอร์มืดทั้งสองธีม (ต้องการ light variant); badge "ขายดี" ขาวบนแดง 3.9:1

---

### 🎥 12. ขายบริการกล้องทีละตัว + การ์ดกล้องเต็มแถว (User Review Round, 2026-09-13)

**ไม่มี dot — ไม่มีภาพบันได 4 ขั้นบนหน้า UI:**
- จุด 4 จุด (ตำแหน่งบันได) ถอดออกจากสล็อตบริการบนการ์ดกล้องและหัวชีตขายทั้งหมด — เหลือ `[ไอคอน] [ชื่อบริการ] ›` เท่านั้น เพราะโมเดลคือขาย service เดียวในตอนนี้ ไม่ใช่ขั้นบันไดให้ไล่กด
- บันไดยังอยู่แค่ในเชิง logic (ตัวบอกว่าถัดไปควรเสนออะไร + ปุ่ม ขั้น 1–5 ใน controller สำหรับทดสอบ) — ไม่เคยแสดงเป็น progress บนหน้า UI อีก; ลบ CSS `.cam-svc-steps` / `.cam-svc-step` / `.cam-svc-pitch-steps`

**ผ่าน text รอบแรก (ผู้ใช้เลือกแบบ A):**
- สล็อตใต้กล้องเปลี่ยนจากคำย่อ `Cloud ›` (คลุมเครือ) เป็น **ชื่อเต็ม + ประโยชน์จาง 1 วลี บรรทัดเดียว**: `Cloud 7 วัน · บันทึกคลิปไว้ดูย้อนหลัง ›`, `Cloud Plus 30 · เก็บคลิปย้อนหลัง 30 วัน ›`, `Pet Care · เฝ้าสัตว์เลี้ยง 24 ชม. ›`, `Security Care · แจ้งเตือนผิดปกติทันที ›` — วัดพื้นที่ข้อความการ์ดเต็มแถว 279px รับได้ทุกข้อความ; ราคายังอยู่ชีตเท่านั้น
- สถานะ "ครบแล้ว" ตัดลูกศรทิ้ง (เดิม `ครบแล้ว ›` แต่แตะได้แค่ toast — ลูกศรชวนเปิดสิ่งที่ไม่มี)
- หัวข้อในหน้าควบคุมกล้อง "บริการดิจิทัลสำหรับกล้องนี้" → "บริการดิจิทัล" (บริบทชื่อกล้องมีอยู่แล้วทั้งจอ)
- กล่องเกร็ดความรู้ PRO AI (โชว์เฉพาะกล้องไม่มี AI) ย่อจาก 2 บรรทัดเต็ม เหลือบรรทัดเดียว: "ต้องการ AI? ใช้ร่วมกับกล้องรุ่น TrueX PRO AI"

**หลักการใหม่: digital ที่ขายกับกล้องมาทีละ service เท่านั้น — ทุกจุดที่ขาย:**
- **หน้าควบคุมกล้อง** เดิมแสดง "เมนูราคา" ทุกบริการที่กล้องรองรับพร้อมกัน (3 การ์ดราคา = ขายพร้อมกันหลายตัว) → ใหม่: บริการที่ซื้อแล้วเป็นแถวสถานะเงียบ ๆ ("ใช้งานอยู่", แถว Cloud บอกแพ็กเกจจริง 7 วัน/Plus 30) + **การ์ดขายตัวเดียว** = ขั้นถัดไปของบันได (ราคา + ประโยชน์บรรทัดแรก → แตะเปิด `cameraServiceSheet`); ครบทุกขั้น = แถวเงียบ "ครบทุกบริการของกล้องนี้แล้ว" ลบ `allServiceMeta` ทิ้ง
- **ชีตเมนู 3 จุดของกล้อง** เดิมอ่าน `supportedServices` มาโชว์เป็น "subscribed" (ผิด model) → อ่านจากบันไดรายกล้อง `state.cameraWaterfall` เหมือนกันทุกพื้นที่: ซื้อแล้ว = แถวสถานะ + ขายเพิ่มได้แค่ตัวเดียว (แตะ → ปิดเมนู → เปิดชีตขายเต็ม)
- สล็อตบนการ์ด + ชีตขายเดิมขายทีละตัวอยู่แล้ว; ป้ายบน Camera Wall / capability pills เป็นข้อมูล ไม่ใช่การขาย — คงเดิม
- เส้นทางใหม่: ชีตเมนู/หน้าควบคุม → `openCameraServiceSheet(camId)` (export แล้ว)

**การ์ดกล้องใน Favorite เป็นการ์ดเต็มแถวทั้ง 4 ตัว (area ใหญ่ขึ้น ~75%):**
- cam2/cam3/cam4 เลิกเป็นการ์ด 1 คอลัมน์ 124px → ใช้เลย์เอาต์ hardware tile เต็มแถวแบบ cam1 (ภาพสินค้า + จุดออนไลน์, ป้ายสถานะ — cam3 ออฟไลน์ตาม `connectionStatus`, ห้อง, ปุ่มดูสด + kebab, สล็อตบริการ) ~335×105 ต่อใบ; rhythm 124px ของการ์ด 1 คอลัมน์ไม่ถูกรบกวน (กล้องอยู่แถวของตัวเองเสมอ)
- **Preset 10 จัดแพ็กใหม่:** ลำโพงออกจาก preset (เดิมทำจำนวนการ์ด 1 คอลัมน์เป็นเลขคี่ → เกิดโหว่ครึ่งแถว) — ใหม่ = 4 แถวกล้องเต็มแถว + คู่อุปกรณ์ 3 แถวพอดี; ลำโพงยังอยู่ใน default 6 และปุ่มสุ่ม
- **ปุ่มสุ่มกันโหว่เชิงโครงสร้าง:** สุ่ม wide 0–5 ตัว + การ์ด 1 คอลัมน์เฉพาะจำนวนคู่ (2/4/6) แล้ววาง wide ก่อน — แถวเต็มเสมอ วัดแล้ว 10 สุ่มไม่มีโหว่ (เดิมสุ่มได้จำนวนคี่ → ครึ่งแถวโหว่ได้ ~50%)
