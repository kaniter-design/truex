# 📋 Session Handover: Home Alert Collapse/Expand & Glance Chip Integration

**บันทึกสถานะล่าสุด: เพิ่ม Motion Choreography กาง/หุบสอดคล้องกับ Glance Chip, ปรับ UX ตำแหน่ง Alert ใต้ Glance Rail และดีไซน์ Glance Expand Pill ใหม่**

---

## 🎯 1. สรุปสิ่งที่ปรับปรุงล่าสุด (Latest UX & Motion Improvements)

1. ✅ **Choreographed Meaningful Motion (แอนิเมชันเปิด-ปิดที่มีความหมาย):**
   - **เมื่อกดยุบ/ซ่อน (`∧`):**
     - Alert Banner จะสไลด์และหดตัว **"มุ่งหน้าขึ้นไปหายังจุด Anchor ของ Glance Chip มุมบนซ้าย"** (`transform-origin: 32px 0; animation: alertFoldUp 230ms`)
     - พร้อมกันนั้น Glance Chip ด้านบนซ้ายจะแสดงเอฟเฟกต์ **"ดูดซับ (Absorb Pop Bounce)"** เบาๆ (`animation: glanceAbsorbPop 320ms`) เสมือนดึงการแจ้งเตือนเข้าไปเก็บไว้ในตัวมันเอง
   - **เมื่อกดขยาย (`∨`):**
     - Alert Banner จะคลี่สไลด์ **"สปริงตัวลงมาจากใต้ Glance Chip"** (`animation: alertUnfoldDown 300ms cubic-bezier(0.16, 1, 0.3, 1)`) ค่อยๆ ดันเลย์เอาต์ด้านล่างลงอย่างลื่นไหล
   - รองรับ `prefers-reduced-motion` เพื่อการเข้าถึง (Accessibility)

2. ✅ **ลำดับเลย์เอาต์ & ระยะชิดกระชับ (Visual Proximity & Hierarchy):**
   - `#appAlertZone` อยู่ **"ใต้"** แถบ `.glance-chips-rail` ด้วยระยะชิดกระชับ (~6-8px)

3. ✅ **ย้ายปุ่มยุบ/ซ่อน (`∧`) มาไว้ฝั่งซ้ายสุด (Left-Aligned):**
   - ทั้ง 4 รูปแบบ (Dynamic Pill, Threat Matrix, Stacked Deck, Live AI Feed) มีปุ่มซ่อนอยู่ฝั่งซ้ายบนตรงกับแนวของ Glance Chip

4. ✅ **ดีไซน์ปุ่มขยายบน Glance Chip (Solid High-Contrast Expand Pill):**
   - **เหตุการณ์ฉุกเฉิน (Critical / Red):** ผิวชิปแดงละมุน + ปุ่มขยายแดงทึบสด `#e11d48` พร้อมตัวหนังสือสีขาว `#ffffff`
   - **เหตุการณ์เฝ้าระวัง (Warning / Amber):** ผิวชิปอำพันละมุน + ปุ่มขยายส้มอำพันทึบสด `#d97706` พร้อมตัวหนังสือสีขาว `#ffffff`

5. ✅ **Git Commits:**
   - `8cb2cc3`: `feat(alerts): move collapse button to left, place alert zone below glance rail, and polish glance chip collapsed UI`
   - `fcebda2`: `fix(styles): ensure .alert-pill-edge resets button styling cleanly`
   - `90aef4b`: `style(alerts): tighten spacing between glance chips rail and alert banner`
   - `7e4d194`: `fix(glance): redesign expand pill with solid brand color and crisp white text`
   - `8607c9c`: `feat(motion): add meaningful directional collapse and spring-expand choreography for alert and glance chip`

---

## 📂 2. ไฟล์หลักและตำแหน่งสำคัญ (File References)

| ไฟล์ | ฟังก์ชัน / ตำแหน่ง | รายละเอียด |
| :--- | :--- | :--- |
| [`index.html`](file:///d:/Works/TrueX/TrueX/index.html) | `#pane-home` (~L370–L410) | จัดลำดับ `.glance-chips-rail` อยู่บน `#appAlertZone` |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `collapseAlert()`, `expandAlert()` | จัดการ Motion Choreography และ Absorb Reaction |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `@keyframes alertUnfoldDown`, `@keyframes alertFoldUp` | แอนิเมชันกางสปริงลง และหุบขึ้นไปหามุมซ้ายบน |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `@keyframes glanceAbsorbPop` | เอฟเฟกต์ Pop Bounce ของ Glance Chip ตอนดูดซับ/ปล่อย Alert |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.glance-chip.chip-collapsed-alert`, `.glance-expand-pill` | สไตล์ Glance Chip สถานะซ่อนเตือน แบบ Solid Accent |
