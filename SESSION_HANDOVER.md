# 📋 Session Handover: Home Alert Collapse/Expand & Glance Chip Integration

**บันทึกสถานะล่าสุด: รวมการควบคุมเปิด/ปิดไว้ที่ Glance Chip จุดเดียว (Master Toggle 'ขยาย ∨' ⇄ 'ซ่อน ∧') และเคลียร์ปุ่มซ้ำซ้อนออกจาก Alert Banner ทั้ง 4 รูปแบบ**

---

## 🎯 1. สรุปสิ่งที่ปรับปรุงล่าสุด (Latest UX & Motion Improvements)

1. ✅ **Glance Chip เป็น Master Toggle ศูนย์กลางเปิด/ปิดเพียงจุดเดียว (Symmetric Interaction):**
   - **เมื่อ Alert Banner หุบอยู่ (Collapsed):**
     - Glance Chip แสดง: `[🔔 ไอคอน] มี X การแจ้งเตือน` + ปุ่ม Tag ขวา: `[ ขยาย ∨ ]`
     - กดแล้ว: สั่งกาง Alert Banner สปริงตัวลงมา + สลับ Tag เป็น `[ ซ่อน ∧ ]`
   - **เมื่อ Alert Banner กางอยู่ (Expanded):**
     - Glance Chip แสดง: `[🔔 ไอคอน] มี X การแจ้งเตือน` + ปุ่ม Tag ขวา: `[ ซ่อน ∧ ]`
     - กดแล้ว: สั่งหุบ Alert Banner สไลด์กลับขึ้นไปรวมที่ Glance Chip ทันที
   - **เมื่อบ้านปลอดภัยปกติ (0 เหตุการณ์):**
     - Glance Chip แสดง: `[🛡️ ไอคอน] บ้านปลอดภัย` (ไม่มีปุ่ม Tag)
     - กดแล้ว: เปิดหน้าจัดการความปลอดภัย Arm/Disarm (`openSecurityDetail()`)

2. ✅ **เคลียร์ปุ่ม `∧` ซ้ำซ้อนออกจาก Alert Banner ทั้ง 4 รูปแบบ (Clean & Streamlined):**
   - **Style 1 (Dynamic Pill):** เอาปุ่ม `∧` ฝั่งซ้ายออก ➜ ปรับ Padding ให้อ่านง่าย โปร่งตา คงไว้เฉพาะปุ่มเลื่อน `❮ ❯` ฝั่งขวา
   - **Style 2 (Threat Matrix):** เอาปุ่ม `∧ ซ่อน` ฝั่งซ้ายออก ➜ หัวการ์ดแสดง Beacon Label คู่กับ Badge จำนวนรายการเฝ้าระวังอย่างสะอาดตา
   - **Style 3 (Stacked Deck):** เอาปุ่ม `∧` วงกลมออก ➜ หัวการ์ดแสดงไอคอน + ชื่องาน + ปุ่ม "ดูทั้งหมด"
   - **Style 4 (Live AI Feed):** เอาปุ่ม `∧` ออก ➜ แสดงไฟ Live + ชื่อกล้อง และเวลาอย่างเรียบหรู

3. ✅ **Subtle Micro-expansion + Brightness Glow + Bell Shake (ไร้ปัญหาขอบตัด 100%):**
   - ขยายตัวละเอียดอ่อน (~2px) ด้วย `scale: 1.018` + แสงวาบ `brightness(1.08)` + กระดิ่งสั่น `bellRingShake` ภายในชิป
   - ขยาย Headroom บน Rail เป็น `padding: 8px 6px; margin: -8px -6px;`

4. ✅ **Git Commits:**
   - `8cb2cc3`: `feat(alerts): move collapse button to left, place alert zone below glance rail, and polish glance chip collapsed UI`
   - `fcebda2`: `fix(styles): ensure .alert-pill-edge resets button styling cleanly`
   - `90aef4b`: `style(alerts): tighten spacing between glance chips rail and alert banner`
   - `7e4d194`: `fix(glance): redesign expand pill with solid brand color and crisp white text`
   - `8607c9c`: `feat(motion): add meaningful directional collapse and spring-expand choreography for alert and glance chip`
   - `574560f`: `fix(glance): add headroom padding on rail to prevent chip bounce from being cropped by overflow`
   - `890d34e`: `fix(glance): expand breathing room and prevent inner button bounds clipping`
   - `4a3ce4e`: `feat(glance): apply subtle 2px micro-expansion with brightness pulse and bell shake`
   - `2a4b5f1`: `fix(glance): unify glance chip click to open Multi-Alert Hub modal when alerts exist`
   - `c920307`: `feat(ux): unify glance chip as master toggle with 'ซ่อน ∧'/'ขยาย ∨' and streamline 4 alert designs`

---

## 📂 2. ไฟล์หลักและตำแหน่งสำคัญ (File References)

| ไฟล์ | ฟังก์ชัน / ตำแหน่ง | รายละเอียด |
| :--- | :--- | :--- |
| [`index.html`](file:///d:/Works/TrueX/TrueX/index.html) | `#pane-home` (~L370–L410) | จัดลำดับ `.glance-chips-rail` อยู่บน `#appAlertZone` |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `renderSecurity()` | สลับสถานะ Glance Chip เป็น `[ ขยาย ∨ ]` ⇄ `[ ซ่อน ∧ ]` |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `renderSecurityAlerts()` | เคลียร์ปุ่มซ่อนออกจาก Alert Banner ทั้ง 4 รูปแบบ |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `handleGlanceSecClick()` | สลับ Expand / Collapse เมื่อคลิกที่ Glance Chip |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.alert-pill-center`, `.glance-collapse-pill` | สไตล์ padding ของ Pill และแอนิเมชันลูกศรชี้ขึ้น |
