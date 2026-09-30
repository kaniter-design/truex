# 📋 Session Handover: Service Attribution + Service Homes + Alert/Clip Polish

> **Historical snapshot — 2026-08-23.** This file records an older session. Current project state lives in `HANDOFF.md`, `CHANGELOG.md`, and `DESIGN_SYSTEM.md` (synced 2026-09-24). References below to glance chips, old tab navigation, old camera HUD, and old cache versions are not current source-of-truth.

---

## 🎯 1. สิ่งที่ทำใน session นี้ (2026-08-23 #2)

### Part A — Controller 03/04 ประสานกัน + result ฝั่ง prototype
- `getSecurityEvents()` รื้อใหม่: sim mode คุมเฉพาะ mock baseline (multi/single/none) — live events (ประตู/หน้าต่าง/health/motion) ไหลแสดงผลทุกโหมดเสมอ (เดิม single ตัด live, none ลบทั้งหมดจนเถียงกับปุ่มการ์ด 04)
- Motion sim เดิมเขียน state แต่ไม่มี renderer อ่าน → ตอนนี้เป็น live event จริง (`live-motion`, ack ได้)
- Hub "รับทราบ" เดิม splice `mockAiAlerts` ถาวร + no-op กับ live id → ตอนนี้: mock ไป `state.dismissedAlertIds` (กดปุ่ม sim หรือ preset แล้วกลับมา), live แก้ที่ต้นทาง (ปิดเซนเซอร์/health ok/motion ack)
- Sheet ความปลอดภัย: เดิมอ่าน `event.detail`/`event.key` ที่ไม่มีอยู่จริง ("undefined") → ใช้ `description` + `key`, ปุ่ม ack เฉพาะ live events
- ปุ่ม sim การ์ด 03 disable เมื่อไม่มี security capability (เหมือนการ์ด 04)
- ปุ่ม preset เรียงตาม funnel: Onboarding → สถานะเริ่มต้น → เข้าสู่ระบบครั้งแรก → สถานะเต็ม

### Part B — Service attribution (บอก user ว่าแจ้งเตือนมาจากบริการที่ซื้อ)
- `getEventService(event)` + `serviceTagHtml()`: event มี `serviceId` ชัด หรือ มี `cameraId` → map ผ่าน `supportedServices` ของกล้อง → บริการใน `digitalServicesData` (sensor events = ไม่มี tag)
- แสดง tag ทุก surface: alert zone (pill/stack/marquee — chips เป็น aggregate จึงข้าม), hub rows, sheet, quick-clip (ประโยค "โดยบริการ … ที่คุณสมัครไว้"), notification bell ("ผ่านบริการ … •" prefix)
- CSS `.service-source-tag`: light surface = chip สี (ชมพู `#ff007a` security / ม่วง `#7900d9` pet), บนการ์ดสีทึบ = ขาวนุ่ม; มี margin กันชนกับ text
- Mock ใหม่: `al-pet` (พฤติกรรมสัตว์เลี้ยงผิดปกติ, cam2, serviceId ai-pet) + cam3 ได้ `supportedServices: ['ai-security']` (เดิมว่างทั้งที่มี AI event)
- ข้อมูล `ai-pet` sync กับหน้าจริง true.th/truex/aipetcare: desc/features จริง, price = "เลือกแพ็กเกจที่เหมาะกับคุณ", requirements note "ใช้ร่วมกับกล้อง PRO AI + Cloud Storage (จำหน่ายแยก)"

### Part C — Service home + Cloud moments (จาก การสมัครของฉัน)
- Screen ใหม่ `#serviceHomeScreen` (shell ซ้ำทั้ง 2 HTML, body เรนเดอร์จาก JS): status header / กล้องที่ใช้บริการ (แตะ → camera view ของตัวนั้น) / เหตุการณ์ล่าสุดจากบริการ (แตะ → quick clip) / Moments จากคลาวด์ / การชำระเงิน
- ปุ่ม "จัดการ" ในการ์ดบริการ → `openServiceHome(id)` (เดิมเปิด marketing sheet ผิด context)
- การ์ดที่ 3 **TrueX Cloud Storage** (฿49/เดือน, usage bar 18.2/50 GB) + cloud home (usage, ลิงก์ไปหน้าหลักทั้ง 2 บริการ, billing); รายรวม/ประวัติค่าบริการอัปเดตให้ตรง (277/198)
- `cloudMomentsData` (7 รายการ: security 4, pet 3, มีทั้ง video/photo — ภาพ house-scene ออนไลน์เท่านั้น); `openQuickClipModal` รับ event id / moment id / object ได้
- ไม่มี cloud → แถว upsell "เพิ่มแพ็กเกจ Cloud Storage…" ลิงก์ไป addons

### Part D — Alert/Clip UI polish
- Sheet เหตุการณ์ความปลอดภัย (จาก glance/detail): summary + severity dots, แถวมี left stripe ตาม severity, sev pill, meta line (service tag + location • time), icon 40px
- Alert hub (bt sheet จาก alert zone ทั้ง 4 แบบ): ลบ double hairline (filter/group, group/footer), body padding 10px, pill 13px + ลดขนาด capsule, count chip 12px
- Pill (แบบ 1): pager กลมสไตล์ marquee อยู่ท้ายแถว meta (subtext + service tag + `‹ 1/8 ›`), ระยะห่าง header-subtext 7px, subtext opacity .68 — และ **ทั้ง 4 แบบ** ลดความเด่น subtext (.matrix-card-sub .68 / .deck-sub, .live-feed-desc .78)
- Quick-clip modal redesign: poster จริง + veil + play FAB, title สั้นลง + headline แยกบรรทัด, badge pills รวมรูปแบบ (ลบ emoji "🔴 P0"), duration ผูกข้อมูล
- ปุ่มคลิปเฉพาะ camera events: marquee play button เดิมโชว์กับ sensor 事件 → ตอนนี้ gate ด้วย `cameraId` (hub/bell เดิมถูกแล้ว)
- ปุ่ม "สตรีมสดเต็มจอ": เดิมเปิด camera wall + hub ค้างใต้ → ตอนนี้เปิด camera control ของกล้องที่ทำคลิป + ปิด hub/clip ก่อน
- Glance chip: ไฟดับทั้งหมด = "ไม่มีไฟเปิดอยู่"

### Part E — Bug fixes
- **truexapp shift ซ้าย 50%**: media ≤900px ใส่ `translateX(-50%)` จัดกึ่งกลาง chassis แต่ inline override ของ truexapp บังคับ `left: 0` โดยไม่ล้าง transform → เพิ่ม `transform: none !important` ใน inline override (verified 390px: chassis left 0)
- **Devices list view ภาพไม่ reflect on/off**: `.devices-grid.devices-list .dev-card-artwork` มี `opacity/filter !important` ทับ state → ลบทิ้ง ให้ state rules ของ grid ใช้ร่วม (verified toggle ไฟ/เซนเซอร์/ออฟไลน์ + glow กลับมา)

---

## 📂 2. ไฟล์หลักและตำแหน่งสำคัญ

| ไฟล์ | รายละเอียด |
| :--- | :--- |
| `app.js` | `getSecurityEvents()`, `getEventService()`, `serviceTagHtml()`, `state.dismissedAlertIds`, `cloudMomentsData`, `openServiceHome/closeServiceHome/openServiceCamera/renderServiceHome`, `getSubscriptions()` (+cloud), `renderSubscriptionPage` (usage bar), `openQuickClipModal` (id/moment/object), `dismissAlertItem`/`acknowledgeSecurityEvent(+All)` (resolve ต้นทาง), `btnClipLive` (→ camera control), `activeQuickClipEvent` |
| `index.html` / `truexapp.html` | `#serviceHomeScreen` shell, quick-clip modal (poster/headline/badges), preset order, inline transform fix (truexapp) |
| `styles.css` | `.service-source-tag` (+context สี), `.svc-home-*`, `.sev-badge`/`.ai-confidence-badge`/`.sheet-sub`/`.sheet-title-group` (เดิมไม่มี CSS เลย), `.clip-poster/-veil/-play-fab`, `.alert-pill-nav-btn/-text`, alert hub spacing, `.noti-pill` 13px, devices-list artwork fix |

---

## 🔜 3. งานที่เสนอต่อ (ยังไม่ทำ — รอผู้ใช้ตัดสินใจ)

1. ปุ่ม "ทดสอบโหมด" ใน scene editor — รัน scene ครั้งเดียวไม่ปิด sheet (ตกทอด)
2. Trigger/เวลาทำงานอัตโนมัติใน scene builder (ตกทอด)
3. Device icon ในแถว action ของ editor (ตกทอด)
4. Conflict warning เมื่อ scene ปิดระบบรักษาความปลอดภัย (ตกทอด)
5. Nit เก่า: dead binding `#whyTruexHelpBtn` (app.js ~4091), CSS `.first-run-primary` ไม่มี element ใช้
6. Nit ใหม่จาก session นี้: ปุ่ม "5 เหตุการณ์" ของการ์ด 03 เขียนเลขค้าง (mock จริง 8 รายการ หลังบวก al-pet) — ควรเปลี่ยนเป็น "หลายเหตุการณ์" หรืออัปเดตเลข; bell icon ของ warning/info events ตกประเภท `type-device` สีเขียว (pet paw สีเขียว); `app-scroll-body` มี `margin-right: -5px` (scrollbar hack) ทำ scrollWidth เกิน 5px — มองไม่เห็นเพราะ overflow-x hidden
7. จาก audit เก่า: mobile ordering (<900px controller มาก่อน preview), docs ที่ยังขาด (DESIGN_SYSTEM.md ฯลฯ)
8. Local branch `feat/energy-settings-scenes` ยังอยู่ (merge แล้ว) — ผู้ใช้ยังไม่ตอบว่าจะลบไหม

---

## ⚠️ 4. กฎ session ที่ต้องรับไปใช้ต่อ

- ตอบภาษาอังกฤษเสมอ (ห้าม mirror ภาษาไทย)
- Caveman mode (full) ยัง active จนกว่าผู้ใช้จะสั่ง off
- Audit scope: root prototype เท่านั้น; browser MCP เฉพาะเมื่อผู้ใช้สั่ง (session นี้ใช้ตอน debug shift 50% + verify fix ตาม order ผู้ใช้ — ถือเป็นกรณีเฉพาะ)
- Handoff docs แก้เฉพาะเมื่อผู้ใช้สั่ง
- Markup parity 2 ไฟล์ HTML ด้วยมือทุกครั้ง
- Empty state = primary CTA อย่างเดียว; ห้าม step-based onboarding; หนึ่งจอ = กรอบเดียว (informational = flat/muted)
- Camera/clip preview ใช้ภาพ house-scene ออนไลน์เท่านั้น ห้ามภาพสินค้า
