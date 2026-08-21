# 📋 Session Handover: Home Alert Collapse/Expand & Glance Chip Integration

**บันทึกสถานะล่าสุด: แก้ไขการตัดขอบ (Crop) แอนิเมชัน Bounce ของ Glance Chip, เพิ่ม Motion Choreography และดีไซน์ Glance Expand Pill ใหม่**

---

## 🎯 1. สรุปสิ่งที่ปรับปรุงล่าสุด (Latest UX & Motion Improvements)

1. ✅ **แก้ไขปัญหา Bounce โดนตัดขอบ (Fixed Overflow Clipping on Bounce):**
   - **สาเหตุเดิม:** แถบ `.glance-chips-rail` มี `overflow-x: auto` ซึ่งทำให้บราวเซอร์ตัดขอบในแนวแกน Y (บน-ล่าง) ไปด้วย เมื่อชิปขยายขนาดตัว (Scale Pop) ขอบบน-ล่างจึงถูก Crop
   - **วิธีแก้ไข:**
     - เพิ่ม Vertical Headroom ใน `.glance-chips-rail` ด้วย `padding: 6px 0;` ชดเชยด้วย `margin: -6px 0;`
     - ปรับ Scale จังหวะเด้งสูงสุดเป็น `1.04` (พอดีและไม่ล้นพื้นที่ Headroom)
     - กำหนด `position: relative; z-index: 2;` ให้ตัวชิปตอนเด้ง แสดงผลได้ลอยเด่นอย่างสมบูรณ์แบบโดยไม่ถูกตัดขอบแม้แต่พิกเซลเดียว

2. ✅ **Choreographed Meaningful Motion (แอนิเมชันเปิด-ปิดที่มีความหมาย):**
   - **เมื่อกดยุบ/ซ่อน (`∧`):** Alert Banner สไลด์และหดตัวขึ้นไปหายัง Glance Chip มุมบนซ้าย (`transform-origin: 32px 0; alertFoldUp 230ms`) พร้อมกระตุ้น Absorb Pop Reaction บน Glance Chip
   - **เมื่อกดขยาย (`∨`):** Alert Banner คลี่สปริงตัวลงมาจากใต้ Glance Chip (`alertUnfoldDown 300ms cubic-bezier(0.16, 1, 0.3, 1)`)

3. ✅ **ลำดับเลย์เอาต์ & ระยะชิดกระชับ (Visual Proximity & Hierarchy):**
   - `#appAlertZone` อยู่ **"ใต้"** แถบ `.glance-chips-rail` ด้วยระยะชิดกระชับ (~6-8px)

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

---

## 📂 2. ไฟล์หลักและตำแหน่งสำคัญ (File References)

| ไฟล์ | ฟังก์ชัน / ตำแหน่ง | รายละเอียด |
| :--- | :--- | :--- |
| [`index.html`](file:///d:/Works/TrueX/TrueX/index.html) | `#pane-home` (~L370–L410) | จัดลำดับ `.glance-chips-rail` อยู่บน `#appAlertZone` |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `collapseAlert()`, `expandAlert()` | จัดการ Motion Choreography และ Absorb Reaction |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.glance-chips-rail` | เพิ่ม Vertical Headroom ป้องกัน Crop ตอนขยายตัว |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `@keyframes alertUnfoldDown`, `@keyframes alertFoldUp` | แอนิเมชันกางสปริงลง และหุบขึ้นไปหามุมซ้ายบน |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `@keyframes glanceAbsorbPop` | เอฟเฟกต์ Pop Bounce ของ Glance Chip ตอนดูดซับ/ปล่อย Alert |
