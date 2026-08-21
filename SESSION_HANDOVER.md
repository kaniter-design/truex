# 📋 Session Handover: Home Alert Collapse/Expand & Glance Chip Integration

**บันทึกสถานะล่าสุด: ปรับใช้แนวทาง Subtle 2px Micro-expansion ร่วมกับ Brightness Pulse & Bell Icon Micro-shake ไร้ปัญหาขอบตัด 100%**

---

## 🎯 1. สรุปสิ่งที่ปรับปรุงล่าสุด (Latest UX & Motion Improvements)

1. ✅ **Subtle Micro-expansion + Brightness Glow + Bell Shake (ไร้ปัญหาโดนตัดขอบ 100%):**
   - **ขยายตัวแบบละเอียดอ่อน (~2px):** ปรับ Scale เหลือเพียง `1.018` (เทียบเท่าการขยายเบาๆ เพียง ~1.5 ถึง 2px) ซึ่งพอดีกับ Headroom ภายใน Scroll Container อย่างปลอดภัย ไม่ดันชนกรอบตัด
   - **Brightness Glow Pulse:** เพิ่มเอฟเฟกต์แสงวาบ (`filter: brightness(1.08)`) ในจังหวะที่ดูดซับ ทำให้ตัวชิปดูตื่นตัวและมีชีวิตชีวา
   - **Micro-shake Bell Icon:** ไอคอนกระดิ่ง (`ph-bell-ringing`) จะสั่นดุ๊กดิ๊กเบาๆ (`bellRingShake`) ภายในตัวชิป ดึงดูดสายตาอย่างเป็นธรรมชาติและไม่รบกวนกรอบ Layout ภายนอก
   - **ขยาย Headroom บน Rail:** ปรับ `.glance-chips-rail` เป็น `padding: 8px 6px; margin: -8px -6px;` เพิ่มพื้นที่ปลอดภัยรอบทิศทาง

2. ✅ **ขยายพื้นที่ Breathing Room ภายในตัวปุ่ม:**
   - กำหนด `min-height: 38px;` และ `padding: 6px 8px 6px 14px;` (gap: 10px) พร้อม `overflow: visible;`
   - ปรับปุ่มย่อย `[ ขยาย ∨ ]` เป็น `padding: 4px 10px; line-height: 1;` สวยงามได้สัดส่วน

3. ✅ **Choreographed Meaningful Motion (แอนิเมชันเปิด-ปิดที่มีความหมาย):**
   - **เมื่อกดยุบ/ซ่อน (`∧`):** Alert Banner สไลด์และหดตัวขึ้นไปหายัง Glance Chip มุมบนซ้าย (`transform-origin: 32px 0; alertFoldUp 230ms`)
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
   - `4a3ce4e`: `feat(glance): apply subtle 2px micro-expansion with brightness pulse and bell shake`

---

## 📂 2. ไฟล์หลักและตำแหน่งสำคัญ (File References)

| ไฟล์ | ฟังก์ชัน / ตำแหน่ง | รายละเอียด |
| :--- | :--- | :--- |
| [`index.html`](file:///d:/Works/TrueX/TrueX/index.html) | `#pane-home` (~L370–L410) | จัดลำดับ `.glance-chips-rail` อยู่บน `#appAlertZone` |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `collapseAlert()`, `expandAlert()` | จัดการ Motion Choreography และ Absorb Reaction |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.glance-chip.chip-absorb` | แอนิเมชันขยาย 2px + Brightness Glow |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `bellRingShake` | แอนิเมชันกระดิ่งสั่นเตือนเบาๆ ภายในตัวชิป |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.glance-chips-rail` | เพิ่ม Headroom Padding 8px x 6px รอบทิศทาง |
