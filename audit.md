# TrueX Smart Home Hub — Design Audit

วันที่ตรวจ: 2026-08-21  
> **Historical audit.** Findings below describe the audited snapshot, not current UI. Current source-of-truth is `HANDOFF.md`, `CHANGELOG.md`, and `DESIGN_SYSTEM.md` (synced 2026-09-24).
ขอบเขต: `index.html`, `styles.css`, `app.js`, `HANDOFF.md`, `CONTEXT.md`, ADR, live preview ที่ desktop/tablet/mobile

## สรุปผล

Prototype มีโครงสร้างดีและลำดับข้อมูลหลักตรงกับ ADR: security/glance ก่อน, scenes ถัดมา, devices เป็นแกนหลัก. Lighthouse snapshot: Accessibility 96, Best Practices 100.

ปัญหาหลัก: ที่ tablet/mobile ตัว app preview อยู่หลัง prototype controller สูงประมาณ 1,900px ทำให้ customer UI ถูกซ่อนและต้อง scroll ผ่านเครื่องมือทดสอบก่อน.

เอกสาร design-system ปัจจุบันอยู่ที่ `DESIGN_SYSTEM.md`; audit round นี้เกิดก่อนเอกสารดังกล่าวถูกเพิ่ม.

---

## Phase 1 — Critical

### 1. App preview ถูกวางหลัง controller บน tablet/mobile

**Evidence**

- `@media (max-width: 900px)` เปลี่ยน workbench เป็นหนึ่งคอลัมน์
- `.controller-region` render ก่อน preview
- ที่ viewport 768px controller สูงประมาณ 1,908px และ preview เริ่มราว `y=1901px`

**ผลกระทบ**

Customer UI ไม่ใช่ interface หลักบนจอแคบ. ผู้ใช้ต้องผ่าน test controls ก่อนถึง app.

**แนวทางแก้**

ให้ preview อยู่ก่อน controller บนจอแคบ หรือยุบ controller เป็น disclosure/drawer:

```css
@media (max-width: 900px) {
  .workbench-container {
    display: flex;
    flex-direction: column;
  }

  .preview-region { order: 1; }
  .controller-region { order: 2; }
}
```

เปลี่ยนลำดับการแสดงผลเท่านั้น ไม่แตะ app logic.

### 2. Phone chassis ใช้ `position: fixed` นอก grid

`styles.css:502-515` กำหนด `top` และ `left` จาก viewport โดยตรง.

**ผลกระทบ**

ตำแหน่ง preview ขึ้นกับ viewport math, zoom และ aspect ratio. มีโอกาส overlap หรือหลุดจาก preview region.

**แนวทางแก้**

ใช้ normal flow และจัดกึ่งกลางด้วย `.preview-region`:

```css
.mobile-chassis {
  position: relative;
  top: auto;
  left: auto;
}
```

### 3. Home tab ยาวและแย่งความสนใจ

Home รวม alert, glance, camera, scenes, favorite devices, widgets, services และ products.

**ผลกระทบ**

Primary action เปลี่ยนตามตำแหน่ง scroll. Safety, control, service และ commerce แข่งกันใน feed เดียว.

**แนวทางแก้**

First viewport ควรมีเพียง:

1. Alert/glance
2. Scenes
3. Camera หรือ favorite devices

ย้าย services/products ไป secondary destination หรือทำเป็น collapsed sections.

### 4. Alert มี 4 visual architectures

Controller มี Dynamic Pill, Grouped Chips, Stacked Deck และ AI Marquee.

**ผลกระทบ**

ไม่มี production language เดียวสำหรับ severity, count, collapse และ action.

**แนวทางแก้**

เลือก pattern เดียวสำหรับ production: compact security summary card ที่มี severity, event count, latest event, `ดูทั้งหมด` และ collapse control. เก็บ 4 แบบไว้สำหรับ prototype testing เท่านั้น.

### 5. Prototype controller hierarchy ไม่ชัด

พบภาษาไทย/อังกฤษปะปน, section number `05` ซ้ำ, casing ของ `Alert`, `ALERT`, `TRUEX`, `SCENARIOS` ไม่สม่ำเสมอ และ technical test copy มีน้ำหนักใกล้ user-facing controls.

**แนวทางแก้**

จัด controller เป็น tooling hierarchy ชัดเจน: `Simulation`, `Theme`, `Preset`, `Security events`, `Devices`, `Scenes`. เพิ่ม label `Prototype only`, ใช้ language/casing เดียว และแก้เลข section ซ้ำ.

---

## Phase 2 — Refinement

### 6. ใช้ raw values มากกว่า design tokens

มี token spacing, typography, severity, touch, motion และ radius แล้ว แต่ component จำนวนมากยังใช้สี, shadow และ radius แบบ hardcoded.

เพิ่ม token เหล่านี้:

```css
--surface-page
--surface-card
--surface-raised
--border-subtle
--border-strong
--text-primary
--text-secondary
--text-muted
--shadow-card
--shadow-overlay
--control-height
--section-gap
```

Map component ทั้ง app และ controller เข้ากับ token.

### 7. Typography scale คับเกินไป

ขนาด `11px`, `12px`, `13px`, `15px` อยู่ใกล้กันมาก และ Thai copy ต้องการ line-height มากขึ้น.

แนะนำ:

- metadata: `11–12px`
- body: `14px`
- supporting text: `13px`
- card title: `15–16px`
- section title: `18px`
- screen title: `22–24px`
- Thai body line-height ประมาณ `1.6`

### 8. Section header ซ้ำรูปแบบมากเกินไป

รูปแบบ title + helper + link ถูกใช้ซ้ำแทบทุก section.

เก็บ helper text เฉพาะส่วนที่อธิบายเหตุผลของ section. ลบ copy ที่ซ้ำกับ card content.

### 9. Bottom navigation ให้น้ำหนักทุก destination เท่ากัน

Home, Devices, AI, Activity และ Add-ons ได้พื้นที่เท่ากัน ทั้งที่ AI/Add-ons ไม่ใช่ core control.

ถ้า product scope อนุญาต ให้ย้าย Add-ons ไป menu หรือ Home secondary content. ถ้าต้องคง 5 tabs ให้ใช้ label สั้นลงและคง accessible label เต็ม.

**หมายเหตุ:** การเปลี่ยน IA ต้องผ่าน product approval.

### 10. Dark mode ครอบคลุมเฉพาะ app preview

`HANDOFF.md` ระบุว่า controller dark mode ยังไม่ครบ.

แนะนำระบุชื่อ control ให้ชัดว่า `App preview theme` หรือทำ controller theme tokens ให้ครบ. ห้ามทำให้ผู้ใช้เข้าใจว่าเป็น whole-page dark mode หากยังเปลี่ยนเฉพาะ phone preview.

### 11. Icon บางส่วนทำหน้าที่เป็น decoration มากกว่า meaning

เช่น `ph-sparkle`, `ph-broadcast`, `ph-arrows-merge`, `ph-puzzle-piece`.

ใช้ icon เฉพาะเมื่อสื่อ action, device type, status หรือ navigation. ลบ icon ตกแต่งจาก section label ที่ข้อความชัดอยู่แล้ว.

---

## Phase 3 — Polish

### 12. Loading states ยังไม่มี

เพิ่ม component-level skeleton สำหรับ camera image, device grid, activity feed และ notification list. ใช้ fixed heights ป้องกัน layout shift. ไม่ใช้ global spinner.

### 13. Empty states ยังไม่เป็นระบบเดียวกัน

ต้องกำหนด state สำหรับ Devices, Activity, Notifications, AI และ Add-ons. ทุก empty state ควรมีคำอธิบายสั้น, primary action เดียว และ secondary action เมื่อจำเป็น.

### 14. Motion audit ยังไม่ครบ

มี `prefers-reduced-motion` และ alert animation support แล้ว. ตรวจต่อที่ tab changes, sheets, camera transitions, alert collapse, toast และ active card scaling. เก็บ motion ที่อธิบาย spatial relationship; ลบ brightness/filter animation ที่เป็น decoration.

### 15. Dynamic announcements ต้องแบ่งขอบเขต

ใช้ `aria-live="polite"` กับ device/activity updates, `aria-live="assertive"` เฉพาะ critical security alert และหลีกเลี่ยง live region ครอบ container ใหญ่ที่ re-render บ่อย.

### 16. Inline event handlers ยังมีอยู่

พบ `onclick`, `onmousedown` และ touch handlers ใน `index.html`. ย้ายไป delegated listeners ใน `app.js` ภายหลังเพื่อให้ behavior test และ maintain ง่ายขึ้น โดยไม่เปลี่ยน behavior.

---

## Recommended build order

### Phase 1

1. วาง app preview ก่อน controller ที่ `max-width: 900px`
2. เอา fixed chassis positioning ออก
3. ลด density ของ Home first viewport
4. เลือก alert pattern เดียวสำหรับ production
5. แยกภาษาของ prototype controller ให้ชัด

### Phase 2

1. Normalize design tokens
2. ปรับ Thai typography
3. ลบ helper copy ที่ซ้ำ
4. ทบทวนน้ำหนัก bottom navigation
5. ระบุขอบเขต dark mode
6. ลบ icon ที่ไม่สื่อความหมาย

### Phase 3

1. เพิ่ม skeleton loading
2. ทำ empty-state system
3. ตรวจ motion ทั้งระบบ
4. ปรับ live-region announcements
5. ย้าย inline event handlers

## Audit Round — 2026-09-13

วิธีวัด: เสิร์ฟโฟลเดอร์ด้วย static server แล้ววัด computed style + WCAG contrast จาก DOM จริง (คำนวณ composite พื้นหลังโปร่งใสจาก ancestor chain) ทั้งโหมดสว่างและโหมดมืด ก่อน/หลังแก้

### ตัวเลขรวมของรอบนี้ (จากการวัดเต็มรอบ 2026-09-13)

- Contrast ฝั่ง light: fail 14/74 ตัวอย่าง
- Touch targets: ต่ำกว่า 44px 30/51 จุด
- Dead CSS: 138 คลาสไม่มีผู้ใช้ (scan ด้วย `scripts/check-dead-css.mjs`)
- z-index: ไม่มีสเกลกลาง ค่ากระจัดกระจาย 1–9999

### P0 ที่แก้แล้วในรอบนี้ (dark mode)

- Waterfall CTA ขาวบนขาว 1.05:1 → พื้นแดง ตัวอักษรขาว
- toast / ชิปซีนที่เลือก / CTA ที่ใช้ `var(--app-text-primary)` เป็นพื้นหลัง (token กลับขั้วใน dark) → แก้เป็น token ขั้วตรง
- Dark color diet: bg 27→20, text 15→9, border 27→15; ลบ hue เฉพาะ dark (rose/violet/teal)

### P1 ฝั่ง light + ป้าย dark — แก้แล้ว (ตัวเลขก่อน/หลัง วัดจากหน้าจริง)

| ตัวเลือก | ก่อน | หลัง | วิธีแก้ |
|---|---|---|---|
| `.section-link` (12px) | 3.85:1 (`#ff1744` บนขาว) | **5.1:1** | token ใหม่ `--app-link`: light = `--truex-app-accent-hover` (#db0d34), dark คง `--app-brand` (4.64:1 ผ่านอยู่) |
| `.product-card-badge.new` light | 3.77:1 (ขาวบน `--sev-safe-solid` #059669) | **5.48:1** | พื้นเขียวเข้มคงที่ `#047857` + ตัวขาว ทั้งสองธีม |
| `.product-card-badge.new` dark | 2.54:1 (ขาวบน #10b981 ที่ token กลับขั้ว) | **5.48:1** | rule เดียวกับข้างบน (แก้ trade-off เดิมของ dark color diet) |
| `.product-list-badge` light | 3.9:1 (ขาวบน `--app-brand`) | **5.48:1** | รวมเป็นเขียว `#047857` เดียวกับ badge "ใหม่" ของการ์ดสินค้า |
| `.dev-svc-pill.svc-elderly` (9.5px) light | 3.35:1 (`#059669` บน tint เหนือ `--app-surface`) | **6.83:1** | สีตัวอักษร → `var(--sev-safe-text)` (#065f46); ฝั่ง dark ผ่านอยู่แล้ว (9.09:1) |

หมายเหตุ badge "ใหม่": badge ลอยบนรูปสินค้า จึงต้องใช้พื้นทึบ และ `--sev-safe-solid` เป็น token ที่กลับขั้ว (light #059669 → dark #10b981) ทำให้ตัวขาวพังใน dark จึงล็อกเป็นเขียวกลาง #047857 คงที่ทั้งสองธีมแทน

### P2 ที่วัดแล้ว ยังไม่แก้ (โทนสีประจำตัวของฟีเจอร์ ตัดสินใจแยก)

| ตัวเลือก | ค่า | ข้อเสนอแก้ |
|---|---|---|
| `.cam-upgrade-tag.tag-pet` (9.5px) | 2.84:1 (`#d97706` บน tint อำพัน) | ใช้ `--sev-warning-text` (#92400e) |
| ~~`.dev-svc-pill.svc-cloud`~~ | 3.78:1 | แก้แล้วแบบต่างเป้าหมาย: ไม่มี generator สร้าง markup นี้เลย → ลบเป็น dead CSS แล้ว |
| `.addon-status-pill.online` (11px) | 3.58:1 (#059669 บน `--sev-safe-bg`) | ใช้ `--sev-safe-text` เป็นสีตัวอักษร |

### สรุปสถานะ

- P0 dark mode: ปิดแล้วทั้งหมด (รอบเดียวกัน ก่อนหน้าส่วนนี้)
- P1 ที่ระบุข้างต้น: ปิดแล้วทั้ง 4 รายการ (วัดหลังแก้ผ่าน AA ทั้งสองธีม)
- ค้าง: P2 3 รายการ + touch targets + z-index สเกล + dead CSS (ทำเป็น batch แยก)

---

## App-zone UX/UI Audit — 2026-09-13 (Round 2, กวาดครบโซนแอป ทั้งสองธีม)

วิธี: เสิร์ฟ static server → เดิน Home/อุปกรณ์/AI/ประวัติ/บริการเสริม + Camera Wall, หน้าควบคุมกล้อง ทั้ง light/dark → ภาพจริง + computed style + HTML parser

### P0 — พังจริง แก้แล้วในรอบนี้

1. **แผง controller พังตั้งแต่ "06 / ระบบไฟส่องสว่าง" ลงไป** (ที่มา: user) — `</div>` เกิน 1 ตัวในการ์ด 05.3 ของ `index.html` (ฝังมาตั้งแต่งานบันไดกล้อง commit `43b30e6`) ทำให้ browser ปิด `<aside>` ก่อนเวลา แล้วส่วน 06–09 (ไฟ / IR / Scenes / Energy) หลุดออกนอกแผงไปเป็นลูก `<body>` ทั้งชุด (ยืนยันด้วย html.parser: `</div>@311 implicitly closed aside@41`, `</aside>@392 STRAY`) → ลบตัวเกิน; parser ยืนยัน 01–09 อยู่ใน aside ครบ (หมายเหตุ: truexapp.html ไม่เป็น — controller ฝั่งนั้นเป็นชุดเก่าไม่มีการ์ด 05.3)
2. **ป้าย ● REC โชว์ตลอด** ทั้งที่ไม่ได้อัด — markup ใส่ `hidden` แต่ `.cam-ctrl-rec-indicator { display:flex }` กลบ attribute (กลไกเดียวกับ gotcha เดิมเรื่อง hidden) → เพิ่ม global `[hidden] { display: none !important; }` และทดสอบ record round-trip: ซ่อน → โชว์ตอนอัด → ซ่อน ถูกต้อง
3. **Toggle หน้าควบคุมกล้องสีม่วง** (`.cam-ctrl-toggle[aria-pressed="true"]` = violet border/glow #8b5cf6) — hue ที่โทน mono+แดง+เขียวไม่มี → เปลี่ยน active เป็น neutral ขาว
4. **ชื่อบริการในการ์ดขายของหน้าควบคุมกล้องตัดบรรทัด** — badge "สมัคร ทดลองฟรี 30 วัน" ยาวจนชื่อ "TrueX Cloud 7 วัน" ขึ้นสองบรรทัด → badge เหลือ "ทดลองฟรี 30 วัน" (การ์ดเองคือปุ่มสมัครอยู่แล้ว), ชื่อกลับมาบรรทัดเดียว
5. **Ribbon ใต้กล้อง Live บนหน้าแรก** (`renderHomeCameraUpsell`) — เดิมหมุน carousel 3 บริการขัดกฎขายทีละตัวและราคาเก่า (69/99) → แก้แล้ว: เชื่อมกับ active camera offer (`getCameraUpSellOffer` + `cameraServicePitch`) ขาย service เดียวของกล้องที่กำลังดู แตะเปิด `cameraServiceSheet` ตรงกัน และหยุด timer หมุนวน

### P1 — เจอแล้ว ยังไม่แก้ (ตัดสินใจเชิงผลิตภัณฑ์)

6. **Banner "บริการแนะนำ" ท้ายหน้าแรก** ใช้ภาพเดียว (`assets/truex-ai-security-care.jpg`, โพสเตอร์พื้นมืด) ทั้งสองธีม — ขัดกฎ theme-native promo → ต้องการภาพ light variant (ผู้ใช้ generate เองตามเคย)

### P2 — ค้างสะสม

- badge "ขายดี" ขาวบนแดง `#ff1744` 3.9:1 (10px) — ตระกูลเดียวกับที่แก้แล้ว
- touch targets ต่ำกว่า 44px 30/51 จุด, z-index ไม่มีสเกล, 22 dead classes ใน rule ที่แชร์กับคลาสมีชีวิต
- pills ความสามารถบน Camera Wall เป็น icon-only (มีแค่ title attr)

### ผ่าน (ตรวจแล้วไม่เจอปัญหา)

- หน้าแรก: glance chips, ฉาก, การ์ดกล้องเต็มแถว + สล็อตขาย, widgets, energy, ป้าย "ใหม่" เขียวใหม่ถูกต้อง
- แท็บอุปกรณ์ (Solar ออฟไลน์เทา + ป้ายแดง ตรงสถานะ), แท็บ AI, แท็บบริการเสริม, Camera Wall (LIVE/ออฟไลน์ตรงจริง), ธีมมืดทั้งโซน

---

## Scope note

ไฟล์นี้เป็น audit เท่านั้น. ยังไม่มีการแก้ code หรือ functionality. *(หมายเหตุ: ใช้กับรอบ 2026-08-21 — รอบ 2026-09-13 ข้างบนมีการแก้จริงตามตาราง P0/P1 ที่ระบุ)*
