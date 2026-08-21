# 📋 Session Handover: Home Alert Collapse/Expand & Glance Chip Integration

**บันทึกสถานะล่าสุด: ขยายพื้นที่ Breathing Room ของ Glance Chip, แก้ไขการตัดขอบ (Crop) แอนิเมชัน และดีไซน์ Solid Expand Pill**

---

## 🎯 1. สรุปสิ่งที่ปรับปรุงล่าสุด (Latest UX & Motion Improvements)

1. ✅ **ขยายพื้นที่ Breathing Room & ปลดล็อก Bounds ของ Glance Chip:**
   - **เพิ่ม Min-height & Padding:** กำหนด `min-height: 38px;` และ `padding: 6px 8px 6px 14px;` (gap: 10px) ให้องค์ประกอบภายใน (ไอคอนกระดิ่ง + Label + ปุ่มขยาย) มีพื้นที่หายใจอย่างอิสระ ไม่เบียดชิดขอบตัวปุ่ม
   - **ปลดล็อก Clipping:** เพิ่ม `overflow: visible;` ให้ตัวปุ่ม Glance Chip เพื่อไม่ให้ Shadow หรือ Micro-interactions ถูกตัดขอบโดยตัวกล่อง `<button>` เอง
   - **ปรับขนาดปุ่มย่อย `[ขยาย ∨]`:** กำหนด `padding: 4px 10px; line-height: 1; margin-left: 2px;` ให้สัดส่วนสวยงามลงตัวระดับพิกเซล
   - **เพิ่ม Soft Ambient Shadow:** เสริมเงาสีอ่อนตามโทนสีของสถานะ (`box-shadow: 0 2px 8px ...`) ช่วยขับให้ชิปดูลอยเด่นมีมิติ

2. ✅ **แก้ไขปัญหา Bounce โดนตัดขอบจาก Scroll Rail (Fixed Rail Overflow Crop):**
   - เพิ่ม Vertical Headroom ใน `.glance-chips-rail` ด้วย `padding: 6px 0;` ชดเชยด้วย `margin: -6px 0;`
   - กำหนด `position: relative; z-index: 2;` ให้ตัวชิปตอนเด้ง แสดงผลได้ลอยเด่นอย่างสมบูรณ์แบบโดยไม่ถูกตัดขอบ

3. ✅ **Choreographed Meaningful Motion (แอนิเมชันเปิด-ปิดที่มีความหมาย):**
   - **เมื่อกดยุบ/ซ่อน (`∧`):** Alert Banner สไลด์และหดตัวขึ้นไปหายัง Glance Chip มุมบนซ้าย (`transform-origin: 32px 0; alertFoldUp 230ms`) พร้อมกระตุ้น Absorb Pop Reaction บน Glance Chip
   - **เมื่อกดขยาย (`∨`):** Alert Banner คลี่สปริงตัวลงมาจากใต้ Glance Chip (`alertUnfoldDown 300ms cubic-bezier(0.16, 1, 0.3, 1)`)

4. ✅ **ดีไซน์ปุ่มขยายบน Glance Chip (Solid High-Contrast Expand Pill):**
   - **Critical (Red):** ผิวชิปแดงอ่อนละมุน + ปุ่มขยายแดงทึบสด `#e11d48` พร้อมตัวหนังสือสีขาว `#ffffff`
   - **Warning (Amber):** ผิวชิปอำพันอ่อนละมุน + ปุ่มขยายส้มอำพันทึบสด `#d97706` พร้อมตัวหนังสือสีขาว `#ffffff`

5. ✅ **Git Commits:**
   - `8cb2cc3`: `feat(alerts): move collapse button to left, place alert zone below glance rail, and polish glance chip collapsed UI`
   - `fcebda2`: `fix(styles): ensure .alert-pill-edge resets button styling cleanly`
   - `90aef4b`: `style(alerts): tighten spacing between glance chips rail and alert banner`
   - `7e4d194`: `fix(glance): redesign expand pill with solid brand color and crisp white text`
   - `8607c9c`: `feat(motion): add meaningful directional collapse and spring-expand choreography for alert and glance chip`
   - `574560f`: `fix(glance): add headroom padding on rail to prevent chip bounce from being cropped by overflow`
   - `890d34e`: `fix(glance): expand breathing room and prevent inner button bounds clipping`

---

## 📂 2. ไฟล์หลักและตำแหน่งสำคัญ (File References)

| ไฟล์ | ฟังก์ชัน / ตำแหน่ง | รายละเอียด |
| :--- | :--- | :--- |
| [`index.html`](file:///d:/Works/TrueX/TrueX/index.html) | `#pane-home` (~L370–L410) | จัดลำดับ `.glance-chips-rail` อยู่บน `#appAlertZone` |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `collapseAlert()`, `expandAlert()` | จัดการ Motion Choreography และ Absorb Reaction |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.glance-chip.chip-collapsed-alert` | ขยาย padding, min-height, overflow visible และเงา |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.glance-chips-rail` | เพิ่ม Vertical Headroom ป้องกัน Crop ตอนขยายตัว |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `@keyframes alertUnfoldDown`, `@keyframes alertFoldUp` | แอนิเมชันกางสปริงลง และหุบขึ้นไปหามุมซ้ายบน |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `@keyframes glanceAbsorbPop` | เอฟเฟกต์ Pop Bounce ของ Glance Chip ตอนดูดซับ/ปล่อย Alert |
