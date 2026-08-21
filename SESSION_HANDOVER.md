# 📋 Session Handover: Home Alert Collapse/Expand & Glance Chip Integration

**บันทึกสถานะล่าสุด: ปรับปรุง Counter Badge ของ Alert Style 3 ให้กระชับแสดงเฉพาะเลขหน้า (1/7), รวมการควบคุมไว้ที่ Glance Chip และเคลียร์ปุ่มซ้ำซ้อน**

---

## 🎯 1. สรุปสิ่งที่ปรับปรุงล่าสุด (Latest UX & Motion Improvements)

1. ✅ **ปรับลดความซ้ำซ้อนของ Counter ใน Style 3 (Stacked Deck):**
   - ตัดข้อความ `+X รายการ` ออก เหลือเพียงตัวเลขนับหน้ากระชับ สะอาดตา เช่น `1/7`
   - ทำให้แถบ Action ด้านล่างของการ์ด Stacked Deck ดูเรียบร้อยและไม่อัดแน่นจนเกินไป

2. ✅ **Glance Chip เป็น Master Toggle ศูนย์กลางเปิด/ปิดเพียงจุดเดียว (Symmetric Interaction):**
   - **เมื่อ Alert Banner หุบอยู่ (Collapsed):**
     - Glance Chip แสดง: `[🔔 ไอคอน] มี X การแจ้งเตือน` + ปุ่ม Tag ขวา: `[ ขยาย ∨ ]`
     - กดแล้ว: สั่งกาง Alert Banner สปริงตัวลงมา + สลับ Tag เป็น `[ ซ่อน ∧ ]`
   - **เมื่อ Alert Banner กางอยู่ (Expanded):**
     - Glance Chip แสดง: `[🔔 ไอคอน] มี X การแจ้งเตือน` + ปุ่ม Tag ขวา: `[ ซ่อน ∧ ]`
     - กดแล้ว: สั่งหุบ Alert Banner สไลด์กลับขึ้นไปรวมที่ Glance Chip ทันที
   - **เมื่อบ้านปลอดภัยปกติ (0 เหตุการณ์):**
     - Glance Chip แสดง: `[🛡️ ไอคอน] บ้านปลอดภัย` (ไม่มีปุ่ม Tag)
     - กดแล้ว: เปิดหน้าจัดการความปลอดภัย Arm/Disarm (`openSecurityDetail()`)

3. ✅ **เคลียร์ปุ่ม `∧` ซ้ำซ้อนออกจาก Alert Banner ทั้ง 4 รูปแบบ (Clean & Streamlined):**
   - **Style 1 (Dynamic Pill):** เอาปุ่ม `∧` ฝั่งซ้ายออก ➜ ปรับ Padding ให้อ่านง่าย โปร่งตา คงไว้เฉพาะปุ่มเลื่อน `❮ ❯` ฝั่งขวา
   - **Style 2 (Threat Matrix):** เอาปุ่ม `∧ ซ่อน` ฝั่งซ้ายออก ➜ หัวการ์ดแสดง Beacon Label คู่กับ Badge จำนวนรายการเฝ้าระวังอย่างสะอาดตา
   - **Style 3 (Stacked Deck):** เอาปุ่ม `∧` วงกลมออก ➜ หัวการ์ดแสดงไอคอน + ชื่องาน + ปุ่ม "ดูทั้งหมด"
   - **Style 4 (Live AI Feed):** เอาปุ่ม `∧` ออก ➜ แสดงไฟ Live + ชื่อกล้อง และเวลาอย่างเรียบหรู

4. ✅ **Subtle Micro-expansion + Brightness Glow + Bell Shake (ไร้ปัญหาขอบตัด 100%):**
   - ขยายตัวละเอียดอ่อน (~2px) ด้วย `scale: 1.018` + แสงวาบ `brightness(1.08)` + กระดิ่งสั่น `bellRingShake` ภายในชิป
   - ขยาย Headroom บน Rail เป็น `padding: 8px 6px; margin: -8px -6px;`

5. ✅ **Git Commits & Remote Sync:**
   - `1791dda`: `refactor(alerts): simplify Style 3 counter badge to show only page index`
   - Push to GitHub `origin/main` สำเร็จเรียบร้อย

---

## 📂 2. ไฟล์หลักและตำแหน่งสำคัญ (File References)

| ไฟล์ | ฟังก์ชัน / ตำแหน่ง | รายละเอียด |
| :--- | :--- | :--- |
| [`index.html`](file:///d:/Works/TrueX/TrueX/index.html) | `#pane-home` (~L370–L410) | ลำดับเลย์เอาต์ Glance Rail เชื่อมต่อ Alert Zone |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `renderSecurityAlerts()` | ปรับ Badge Style 3 แสดงเฉพาะ `${current + 1}/${total}` |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `renderSecurity()` | สลับสถานะ Glance Chip เป็น `[ ขยาย ∨ ]` ⇄ `[ ซ่อน ∧ ]` |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `handleGlanceSecClick()` | สลับ Expand / Collapse เมื่อคลิกที่ Glance Chip |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.alert-pill-center`, `.glance-collapse-pill` | สไตล์ padding ของ Pill และแอนิเมชันลูกศรชี้ขึ้น |
