# 📋 Session Handover: Home Alert Collapse/Expand & Glance Chip Integration

**บันทึกสถานะล่าสุด: เชื่อมโยง Glance Chip เข้ากับ Multi-Alert Hub Modal เป็นหนึ่งเดียว, ปรับใช้ Subtle 2px Micro-expansion และ Bell Shake**

---

## 🎯 1. สรุปสิ่งที่ปรับปรุงล่าสุด (Latest UX & Motion Improvements)

1. ✅ **รวมประสบการณ์ Bottom Sheet เป็นหนึ่งเดียว (Unified Modal Experience):**
   - **เมื่อมีแจ้งเตือน (`events.length > 0`):** การกดที่ **Glance Chip** จะเปิด **AI Multi-Alert Hub Bottom Sheet (`openAlertHubModal()`)** ซึ่งเป็น Modal ตัวเดียวกันกับที่กดจากการ์ด Alert Banner 100%
   - **เมื่อบ้านปลอดภัยปกติ (`events.length === 0`):** การกด Glance Chip จะเปิด **Security System Overview Modal (`openSecurityDetail()`)** เพื่อดูการควบคุมโหมด Arm/Disarm ตามปกติ

2. ✅ **Subtle Micro-expansion + Brightness Glow + Bell Shake (ไร้ปัญหาโดนตัดขอบ 100%):**
   - **ขยายตัวแบบละเอียดอ่อน (~2px):** ปรับ Scale เหลือเพียง `1.018` (เทียบเท่าการขยายเบาๆ เพียง ~1.5 ถึง 2px)
   - **Brightness Glow Pulse:** เพิ่มเอฟเฟกต์แสงวาบ (`filter: brightness(1.08)`) ในจังหวะที่ดูดซับ
   - **Micro-shake Bell Icon:** ไอคอนกระดิ่ง (`ph-bell-ringing`) จะสั่นดุ๊กดิ๊กเบาๆ (`bellRingShake`) ภายในตัวชิป
   - **ขยาย Headroom บน Rail:** ปรับ `.glance-chips-rail` เป็น `padding: 8px 6px; margin: -8px -6px;`

3. ✅ **ขยายพื้นที่ Breathing Room ภายในตัวปุ่ม Glance Chip:**
   - กำหนด `min-height: 38px;` และ `padding: 6px 8px 6px 14px;` (gap: 10px) พร้อม `overflow: visible;`
   - ปรับปุ่มย่อย `[ ขยาย ∨ ]` เป็น `padding: 4px 10px; line-height: 1;` สวยงามได้สัดส่วน

4. ✅ **Choreographed Meaningful Motion (แอนิเมชันเปิด-ปิดที่มีความหมาย):**
   - **เมื่อกดยุบ/ซ่อน (`∧`):** Alert Banner สไลด์และหดตัวขึ้นไปหายัง Glance Chip มุมบนซ้าย (`transform-origin: 32px 0; alertFoldUp 230ms`)
   - **เมื่อกดขยาย (`∨`):** Alert Banner คลี่สปริงตัวลงมาจากใต้ Glance Chip (`alertUnfoldDown 300ms cubic-bezier(0.16, 1, 0.3, 1)`)

5. ✅ **Git Commits:**
   - `8cb2cc3`: `feat(alerts): move collapse button to left, place alert zone below glance rail, and polish glance chip collapsed UI`
   - `fcebda2`: `fix(styles): ensure .alert-pill-edge resets button styling cleanly`
   - `90aef4b`: `style(alerts): tighten spacing between glance chips rail and alert banner`
   - `7e4d194`: `fix(glance): redesign expand pill with solid brand color and crisp white text`
   - `8607c9c`: `feat(motion): add meaningful directional collapse and spring-expand choreography for alert and glance chip`
   - `574560f`: `fix(glance): add headroom padding on rail to prevent chip bounce from being cropped by overflow`
   - `890d34e`: `fix(glance): expand breathing room and prevent inner button bounds clipping`
   - `4a3ce4e`: `feat(glance): apply subtle 2px micro-expansion with brightness pulse and bell shake`
   - `2a4b5f1`: `fix(glance): unify glance chip click to open Multi-Alert Hub modal when alerts exist`

---

## 📂 2. ไฟล์หลักและตำแหน่งสำคัญ (File References)

| ไฟล์ | ฟังก์ชัน / ตำแหน่ง | รายละเอียด |
| :--- | :--- | :--- |
| [`index.html`](file:///d:/Works/TrueX/TrueX/index.html) | `#pane-home` (~L370–L410) | จัดลำดับ `.glance-chips-rail` อยู่บน `#appAlertZone` |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `handleGlanceSecClick()` | สลับเปิด `openAlertHubModal()` เมื่อมี Alert หรือ `openSecurityDetail()` เมื่อปกติ |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `collapseAlert()`, `expandAlert()` | จัดการ Motion Choreography และ Absorb Reaction |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.glance-chip.chip-absorb` | แอนิเมชันขยาย 2px + Brightness Glow + Bell Shake |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.glance-chips-rail` | เพิ่ม Headroom Padding 8px x 6px รอบทิศทาง |
