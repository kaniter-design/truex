# 📋 Session Handover: Home Alert Collapse/Expand & Glance Chip Integration

**บันทึกสถานะล่าสุดหลังเสร็จสิ้นการพัฒนาฟีเจอร์ ซ่อน/ขยาย Alert Banner และเชื่อมต่อกับ Glance Chip**

---

## 🎯 1. สรุปสิ่งที่ทำเสร็จสมบูรณ์ 100% (Completed Features)

1. ✅ **State `state.isAlertCollapsed`:** 
   - ค่าเริ่มต้นเป็น `false`
   - จัดการ state การยุบ/ขยาย และคืนค่าอัตโนมัติเมื่อมีการเปลี่ยนโหมดจำลอง (Simulation Mode) หรือเปลี่ยน Preset
2. ✅ **ปุ่มยุบ/ซ่อน (`∧` / ซ่อน) บน Alert Banner ทั้ง 4 รูปแบบ:**
   - **Style 1 (Dynamic Pill):** เพิ่มปุ่ม `.alert-pill-edge.collapse` ด้านขวาพร้อมไอคอน `ph-caret-up`
   - **Style 2 (Grouped Chips / Threat Matrix):** เพิ่มปุ่ม `.matrix-btn-collapse` ใน `.matrix-head-actions`
   - **Style 3 (Stacked Deck):** เพิ่มปุ่ม `.deck-btn-collapse` กลมมนข้างปุ่ม "ดูทั้งหมด"
   - **Style 4 (Live AI Feed):** เพิ่มปุ่ม `.live-feed-collapse-btn` ที่ส่วนหัว `.live-feed-header-right`
3. ✅ **เชื่อมโยง State กับ Glance Chip (`#chipGlanceSec`):**
   - **เมื่อกางอยู่ (Expanded):** Glance Chip แสดงสถานะสรุประบบความปลอดภัยปกติ (`บ้านปลอดภัย` หรือข้อมูลเหตุการณ์หลัก) และการคลิกจะเปิด Security Detail / Alert Hub Modal
   - **เมื่อ User กดยุบ (Collapsed):** Alert Zone จะหุบและซ่อนทันที คืนพื้นที่หน้า Home 100% และ Glance Chip จะเปลี่ยนเป็น:
     > `🟡 ซ่อน X การแจ้งเตือนไว้ • แตะขยาย ∨` (พร้อมคลาส `.chip-collapsed-badge` ขอบ dashed และไอคอน `ph-bell-ringing` / `ph-warning`)
4. ✅ **การแตะ Glance Chip เพื่อ Toggle:**
   - เมื่อ Alert ถูกซ่อนอยู่ การแตะ Glance Chip จะทำการขยาย (Expand) Alert Banner กลับคืนมาบนหน้า Home ทันที
5. ✅ **Global App API Exports:**
   - ส่งออก `collapseAlert`, `expandAlert`, `toggleAlertCollapse`, `handleGlanceSecClick` ใน `window.appAPI`
6. ✅ **CSS Styling & Theme Polish:**
   - รองรับทั้ง Light Mode และ Dark Mode คมชัด ไม่จม ตรงตามกฎ `.agents/rules/anti-ai-slop-ui.md`
7. ✅ **Git Commit:**
   - `f26b5a4` (`feat(alerts): add collapse/expand toggle on 4 alert styles and integrate with glance chip`)

---

## 📂 2. ไฟล์หลักที่ได้รับการอัปเดต (Updated Files)

| ไฟล์ | ฟังก์ชัน / Selector สำคัญ | รายละเอียด |
| :--- | :--- | :--- |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `state.isAlertCollapsed` | State ควบคุมการยุบ/ขยาย |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `renderSecurityAlerts()` | เรนเดอร์ Alert Banner 4 แบบพร้อมปุ่ม Collapse |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `renderSecurity()` | อัปเดต Glance Chip เมื่ออยู่ในสถานะ Collapsed/Expanded |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `handleGlanceSecClick()` | สลับขยาย Alert หรือเปิด Alert Hub Modal |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.app-alert-zone.collapsed` | จัดการซ่อนพื้นที่ Alert พร้อม transition |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.alert-pill-edge.collapse`, `.matrix-btn-collapse`, `.deck-btn-collapse`, `.live-feed-collapse-btn` | สไตล์ปุ่มยุบสำหรับทั้ง 4 ดีไซน์ |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.glance-chip.chip-collapsed-badge` | สไตล์ของ Glance Chip เมื่อมี Alert ซ่อนอยู่ |

---

## 🚀 3. คำแนะนำสำหรับการทดสอบ (Verification Steps)

1. เปิด `index.html` บนเบราว์เซอร์
2. ตรวจสอบ Alert Banner บนหน้า Home (ทดลองเปลี่ยนสไตล์ 1, 2, 3, 4 จากแผงควบคุมฝั่งซ้าย)
3. กดปุ่ม `∧` (หรือ "ซ่อน") บนการ์ด Alert ➜ การ์ด Alert จะยุบหายไป คืนพื้นที่ 100%
4. สังเกต Glance Chip ด้านบนจะเปลี่ยนเป็น `ซ่อน X การแจ้งเตือน • แตะขยาย ∨`
5. แตะที่ Glance Chip ➜ การ์ด Alert จะกางกลับออกมาบนหน้าแรกอย่างราบรื่น
