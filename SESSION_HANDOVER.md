# 📋 Session Handover: Home Alert Collapse/Expand & Glance Chip Integration

**บันทึกสำหรับเริ่ม Session ถัดไปเพื่อทำงานต่อได้ทันที 100% โดยไม่ต้องค้นหาใหม่**

---

## 🎯 1. สรุปโจทย์สำหรับ Session ถัดไป (Next Session Task)

> **โจทย์:** เมื่อ User รู้สึกว่า Alert Banner บนหน้า Home รกหรือกินพื้นที่ ต้องการให้สามารถ **"ซ่อน / ยุบ"** การ์ด Alert ได้ โดยยุบรวมเข้าไปเชื่อมโยงกับ **Glance Chip ("บ้านปลอดภัย")** และสามารถแตะ Glance Chip เพื่อ **"ขยายกลับมาแสดงใหม่"** ได้อย่างราบรื่น

### 🔑 Requirement สำคัญ:
1. **เพิ่มปุ่มยุบ/ซ่อน (`∧` / `✕`):** บน Alert Banner ทั้ง 4 รูปแบบ (Pill, Matrix, Deck, Live Feed)
2. **เชื่อมโยง State กับ Glance Chip:**
   - **เมื่อกางอยู่ (Expanded):** Glance Chip แสดงสถานะสรุประบบปกติ หรือสถานะแจ้งเตือน
   - **เมื่อ User กดยุบ (Collapsed):** Alert Banner หุบเก็บคืนพื้นที่ 100% และ Glance Chip เปลี่ยนข้อความแสดงเป็น:
     > `🟡 ซ่อน X การแจ้งเตือนไว้ • [แตะเพื่อขยาย ∨]`
3. **การแตะ Glance Chip เพื่อ Toggle:** แตะที่ Glance Chip แล้ว Alert Banner จะสไลด์กางกลับออกมาบนหน้า Home
4. **ความปลอดภัย:** หากมีเหตุการณ์ระดับ **Critical (ฉุกเฉิน)** เกิดขึ้นใหม่ ระบบจะขยายการ์ดออกมาเตือนอัตโนมัติ

---

## 🏗️ 2. สิ่งที่ทำเสร็จสมบูรณ์แล้วใน Session ปัจจุบัน (Current State)

- ✅ **4 Home Alert Styles (Solid Theme):** รองรับ 3 ระดับสีคมชัด (🔴 แดง `#e11d48`, 🟡 อำพัน `#d97706`, ⚪ เทา Slate `#334155`) ไม่จมใน Dark Mode
- ✅ **Alert Style 3 (Stacked Deck):** การ์ดหน้า Solid ทึบ + การ์ดหลังโปร่งแสงมีมิติ พร้อมปุ่ม "ดูทั้งหมด" (บนขวา) และ "ใบถัดไป" (ล่างขวา)
- ✅ **Alert Style 4 (Live Feed):** ปุ่ม "▶ ดูคลิปเหตุการณ์" สีขาวเด่น (ซ้าย) + Pager (ขวา)
- ✅ **Alert Hub Bottom Sheet:** ข้อมูลผสมกล้อง+เซนเซอร์, แถว Action กางเต็มความกว้าง 100%, Scrollbar ลื่นไหล และตัวกรอง Filter ทำงานได้ 100%
- ✅ **Anti-AI Slop Rule:** บันทึกหลักการที่ `.agents/rules/anti-ai-slop-ui.md`
- ✅ **Git Commit:** `c147575` (`feat(alerts): polish 4 home alert styles, unified alert hub bottom sheet, and solid aesthetic system`)

---

## 📂 3. ไฟล์หลักและตำแหน่งสำคัญ (File References)

| ไฟล์ | ฟังก์ชัน / Selector สำคัญ | รายละเอียด |
| :--- | :--- | :--- |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `renderAiSecurityAlertZone()` (~L620–L750) | เรนเดอร์ Alert Banner ทั้ง 4 สไตล์บนหน้า Home |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `updateGlanceBar()` (~L1580–L1650) | ฟังก์ชันอัปเดตข้อความและสีของ Glance Chip |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `state.homeAlerts` | State จัดการเหตุการณ์บนหน้า Home |
| [`index.html`](file:///d:/Works/TrueX/TrueX/index.html) | `#homeSecurityGlance` (~L210–L230) | Markup ของ Glance Chip บริเวณหัวของ Home Zone |
| [`index.html`](file:///d:/Works/TrueX/TrueX/index.html) | `#homeAiAlertSection` (~L235–L260) | Container สำหรับ Alert Banner ทั้ง 4 แบบ |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.alert-pill-capsule`, `.alert-matrix-container`, `.alert-stacked-deck`, `.alert-live-feed-card` (~L712–L1250) | สไตล์ของ Alert ทั้ง 4 รูปแบบ |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.glance-chip` (~L1350–L1400) | สไตล์ของ Glance Chip |

---

## 🚀 4. แผนงานสำหรับ Session ถัดไปทีละขั้นตอน (Step-by-Step Execution Plan)

### Step 1: เพิ่ม State `state.isAlertCollapsed` ใน `app.js`
- ค่าเริ่มต้นเป็น `false`
- เมื่อ User กดยุบ ให้เปลี่ยนเป็น `true` และบันทึกลง Session/Local State

### Step 2: เพิ่มปุ่ม Collapse (`∧` หรือ `✕`) บน Alert Banner ทั้ง 4 สไตล์
- **Style 1 (Pill):** เพิ่มปุ่มไอคอนยุบขนาดกะทัดรัดที่ฝั่งขวา
- **Style 3 (Stacked Deck):** เพิ่มปุ่มยุบข้างปุ่ม "ดูทั้งหมด"
- **Style 4 (Live Feed):** เพิ่มปุ่มยุบที่ส่วนหัว `.live-feed-header-right`
- **Style 2 (Matrix):** เพิ่มปุ่ม `∧ ยุบการ์ด` ที่ส่วนหัว `.alert-matrix-head`

### Step 3: เขียนฟังก์ชัน Animation สไลด์เปิด-ปิด
- เพิ่ม CSS Class `.alert-section-collapsed` ที่มี `max-height: 0; opacity: 0; pointer-events: none; transition: all 260ms cubic-bezier(0.16, 1, 0.3, 1);`

### Step 4: เชื่อมโยงกับ Glance Chip (`#homeSecurityGlance`)
- เมื่อ `state.isAlertCollapsed === true`:
  - Glance Chip จะเปลี่ยนเป็นปุ่มคลิกได้ (Interactive Pill)
  - แสดงไอคอนแจ้งเตือนสีเหลือง/แดง + ข้อความ: `มี X เหตุการณ์ที่ซ่อนอยู่ • [แสดง ∨]`
  - เมื่อคลิก Glance Chip ➜ จะสั่งเปิด Alert Banner กลับมา (`state.isAlertCollapsed = false`) และเรนเดอร์ใหม่ทันที

### Step 5: ทดสอบ Verification
- ทดสอบการกด ซ่อน ➜ สลับเป็น Glance Chip ➜ กดขยาย ➜ กางกลับมา
- ทดสอบการเปลี่ยนโหมด Light / Dark
- ตรวจสอบ `node --check app.js`
