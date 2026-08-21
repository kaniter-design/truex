# TrueX Smart Home Hub — Design Audit

วันที่ตรวจ: 2026-08-21  
ขอบเขต: `index.html`, `styles.css`, `app.js`, `HANDOFF.md`, `CONTEXT.md`, ADR, live preview ที่ desktop/tablet/mobile

## สรุปผล

Prototype มีโครงสร้างดีและลำดับข้อมูลหลักตรงกับ ADR: security/glance ก่อน, scenes ถัดมา, devices เป็นแกนหลัก. Lighthouse snapshot: Accessibility 96, Best Practices 100.

ปัญหาหลัก: ที่ tablet/mobile ตัว app preview อยู่หลัง prototype controller สูงประมาณ 1,900px ทำให้ customer UI ถูกซ่อนและต้อง scroll ผ่านเครื่องมือทดสอบก่อน.

เอกสารที่ต้องใช้ตาม audit แต่ไม่พบใน repo: `DESIGN_SYSTEM.md`, `FRONTEND_GUIDELINES.md`, `APP_FLOW.md`, `PRD.md`, `TECH_STACK.md`, `progress.txt`, `LESSONS.md`.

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

## Scope note

ไฟล์นี้เป็น audit เท่านั้น. ยังไม่มีการแก้ code หรือ functionality.
