# 📋 Session Handover: First-Login State + Init-Page Honesty + Visual Hierarchy

**บันทึกสถานะล่าสุด (2026-08-23): งานทั้งหมด merge อยู่บน `main` และ push แล้ว — `main` อยู่ที่ `a71f819`** (`05d1f7b` + `a71f819`)

---

## 🎯 1. สิ่งที่ทำใน session นี้ (2026-08-23)

### Part A — Init-page audit + content honesty (`05d1f7b`)
ผู้ใช้ให้ตรวจหน้า "สถานะเริ่มต้น" หา function/content ที่แสดงไม่ได้หรือขัดแย้งกัน เจอและแก้:
- **Mock AI alerts โผล่บนบ้านที่ไม่มีอุปกรณ์**: `getSecurityEvents()` เดิม gate แค่ `alertSimulationMode` (default 'multi') — ตอนนี้ return `[]` เมื่อ `!state.hasConnectedDevices` (จุดเดียวครอบคลุม alert zone, chip click, alert hub, quick-clip)
- `notificationsData.getHomeAlerts()` gate เปลี่ยนจาก `preset==='initial'` → `!state.hasConnectedDevices` (เดิมพลาด onboarding preset)
- `openSecurityDetail()` empty state ตอนไม่มีอุปกรณ์ = "ยังไม่มีอุปกรณ์ความปลอดภัย / เพิ่มเซนเซอร์หรือกล้องที่รองรับเพื่อเริ่มปกป้องบ้าน" (ไม่อ้าง "บ้านปลอดภัย")
- ลบ dead code: branch `#onboardingGuideCard` ใน `renderFirstRunState()`, double click-binding บน `#firstRunAddBtn` (เหลือ delegation `[data-pairing-start]` อย่างเดียว)

### Part B — First-login state (`05d1f7b`)
Preset ใหม่ `firstLogin` = "เข้าสู่ระบบครั้งแรก" (login แล้ว, ยังไม่มีอุปกรณ์):
- `state.isLoggedIn` (flag จริง) แทนการเช็ค `preset==='initial'` ใน auth gates ทั้ง 4 จุด: `handleAddDeviceRequest`, service subscribe, global menu guest card, addon cards — presets ประกาศ `loggedIn` เอง (`initial`/`onboarding` = false, `firstLogin`/`full` = true)
- ปุ่ม ctrl "เข้าสู่ระบบครั้งแรก" (`#ctrlPresetFirstLogin`) ในทั้ง 2 HTML, ถัดจาก "สถานะเริ่มต้น" + active toggle ใน `renderControllerState()`
- **Auth guard login ใช้งานได้จริง**: `<a>` external → `<button type="button">` (ทั้ง 2 HTML) — click แล้ว `applySimulationPreset('firstLogin')` + toast ต้อนรับ "ยินดีต้อนรับ คุณสมชาย มีสุข" + ถ้าเปิด guard จากปุ่ม pairing จะจำ `state.pendingPairingMethod` แล้วเปิด add-device sheet ต่อให้อัตโนมัติ (ล้าง pending ใน `closeAuthGuard` กัน stale)
- Guest menu "เข้าสู่ระบบด้วย TrueID" ตอนนี้ไป `firstLogin` (เดิมกระโดดไป `full` เลย)
- AI summary banner มี 3 สถานะ: มีอุปกรณ์ → AI summary / login แล้วไม่มีอุปกรณ์ → "เชื่อมต่ออุปกรณ์เครื่องแรกเพื่อเปิดใช้งาน TrueX AI" + ปุ่ม "เพิ่มอุปกรณ์เครื่องแรก" / ยังไม่ login → TrueID banner
- Funnel ที่ demo ได้ครบ: สถานะเริ่มต้น → แตะ สแกน QR → auth guard → login → first-login state + QR sheet เปิดอยู่เลย

### Part C — สิ่งที่ผู้ใช้สั่ง revert/ปรับหลังดูของจริง
- **Activation checklist (3 steps)** สร้างเสร็จแล้วถูก revert ทั้งหมด ("ไม่เอา step... เราแค่ต้องการให้ลูกค้าเชื่อมต่ออุปกรณ์ชิ้นแรก สรุปกลับไปเป็นแบบเดิม") — ไม่มีโค้ด/markup/CSS หลงเหลือ ห้ามเสนอแบบ step/wizard/coach marks ซ้ำ
- **Glance chip "พร้อมเริ่มต้น" ถูกลบ** ("ไม่มีประโยชน์ + กินพื้นที่มาก") — ไม่มีอุปกรณ์ = ซ่อน glance-chips rail ทั้งแถบ (`glanceRail.hidden = !state.hasConnectedDevices` ใน `renderFirstRunState()`) และ chip logic ใน `renderSecurity()` กลับเป็น capability-based
- **Visual hierarchy หน้า init** (`a71f819`, styles.css): Why TrueX ไม่มีกรอบแล้ว (เอา background/border/radius ของ `.why-truex-section.init-compact .why-truex-grid` ออก, เหลือ hairline separators), icon เบาลง (32px tile, tint 5%, color-mix brand 72% + muted), section `padding: var(--space-3)` รอบทิศ — pairing card เป็นกรอบเดียวบนจอ = จุดโฟกัสเดียว

---

## 📂 2. ไฟล์หลักและตำแหน่งสำคัญ

| ไฟล์ | รายละเอียด |
| :--- | :--- |
| `app.js` | `state.isLoggedIn`, `state.pendingPairingMethod`, `simulationPresets.firstLogin` (+ `loggedIn` ทุก preset), `handleAddDeviceRequest()` (auth gate + pending), auth-guard login handler (bindings ~4210), `getSecurityEvents()` gate, `getHomeAlerts()` gate, `openSecurityDetail()` empty state, glance-rail hide ใน `renderFirstRunState()` |
| `index.html` / `truexapp.html` | `#ctrlPresetFirstLogin` (ctrl panel), `#authGuardLoginBtn` เป็น `<button>` แล้ว |
| `styles.css` | `.why-truex-section.init-compact` (unframed + muted icons + padding) |

---

## 🔜 3. งานที่เสนอต่อ (ยังไม่ทำ — รอผู้ใช้ตัดสินใจ)

1. ปุ่ม "ทดสอบโหมด" ใน scene editor — รัน scene ครั้งเดียวไม่ปิด sheet (ตกทอดจาก session ก่อน)
2. Trigger/เวลาทำงานอัตโนมัติใน scene builder (ตกทอด)
3. Device icon ในแถว action ของ editor (ตกทอด)
4. Conflict warning เมื่อ scene ปิดระบบรักษาความปลอดภัย (ตกทอด)
5. Nit เล็กที่รู้จัก: dead binding `#whyTruexHelpBtn` (app.js ~4091, element ไม่มีจริง — ปุ่มจริงคือ `#whyTruexLearnMoreBtn` ที่ใช้ inline onclick ซึ่งเปราะ) และ CSS `.first-run-primary` ที่ไม่มี element ใช้
6. จาก audit เก่า: mobile ordering (<900px controller มาก่อน preview), docs ที่ยังขาด (DESIGN_SYSTEM.md ฯลฯ)
7. Local branch `feat/energy-settings-scenes` ยังอยู่ (merge แล้ว) — ผู้ใช้ยังไม่ตอบว่าจะลบไหม

---

## ⚠️ 4. กฎ session ที่ต้องรับไปใช้ต่อ

- ตอบภาษาอังกฤษเสมอ (permanent memory มีแล้ว — อย่า mirror ภาษาไทยของผู้ใช้)
- Caveman mode (full) ยัง active จนกว่าผู้ใช้จะสั่ง off
- Audit scope: root prototype เท่านั้น, ไม่ใช้ browser MCP เว้นแต่ผู้ใช้สั่ง
- Handoff docs แก้เฉพาะเมื่อผู้ใช้สั่ง
- Markup parity 2 ไฟล์ HTML ด้วยมือทุกครั้ง
- **Empty state = primary CTA อย่างเดียว**: ห้าม placeholder status chip ("พร้อมเริ่มต้น") หรือข้อมูลทำเทียบใน state ที่ไม่มีอุปกรณ์ — ซ่อน surface นั้นทิ้ง
- **ห้าม step-based onboarding** (checklist/wizard/coach marks) —  funnel มีหน้าที่เดียว: พาลูกค้าเชื่อมต่ออุปกรณ์ชิ้นแรก
- **หน้าจอหนึ่งจอ = กรอบเดียว**: element ที่เป็น primary action เท่านั้นที่ได้ box/border — สิ่งที่เป็น informational ต้อง flat/muted
