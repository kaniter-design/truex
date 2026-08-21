# 📋 Session Handover: Home Alert Collapse/Expand & Glance Chip Integration

**บันทึกสถานะล่าสุด: ปรับปรุง UX ตำแหน่ง Alert ใต้ Glance Rail, ย้ายปุ่มซ่อนไว้ฝั่งซ้าย, ปรับระยะชิด และดีไซน์ Glance Expand Pill ใหม่เป็น Solid Color**

---

## 🎯 1. สรุปสิ่งที่ปรับปรุงล่าสุด (Latest UX Improvements)

1. ✅ **ลำดับเลย์เอาต์ & ระยะชิดกระชับ (Visual Proximity & Hierarchy):**
   - ย้าย `#appAlertZone` มาอยู่ **"ใต้"** แถบ `.glance-chips-rail` (Glance Chips Rail อยู่ด้านบนสุด)
   - ปรับระยะ Spacing ให้ **ชิดกระชับเข้าหาแถบ Glance Chips** (~6-8px) เพื่อสะท้อนความสัมพันธ์ว่าเป็นกลุ่มข้อมูลเดียวกันอย่างแนบเนียน
   - เมื่อ User กดปุ่ม `∧` (ชี้ขึ้น) บนการ์ด Alert ➜ การ์ด Alert จะหุบ **"ขึ้นไปรวมกับ Glance Chip ด้านบนซ้าย"**
   - เมื่อ User กดปุ่ม `∨` (ชี้ลง) บน Glance Chip ➜ การ์ด Alert จะกาง **"ลงมาด้านล่าง"** สอดคล้องกับทิศทางและตำแหน่งจริงอย่างเป็นธรรมชาติ 100%

2. ✅ **ย้ายปุ่มยุบ/ซ่อน (`∧`) มาไว้ฝั่งซ้ายสุด (Left-Aligned):**
   - **Style 1 (Dynamic Pill):** ปุ่ม `∧` อยู่ฝั่งซ้ายสุด (`.alert-pill-edge.collapse-left`) ส่วนปุ่มเปลี่ยนหน้า `❮` `❯` อยู่ฝั่งขวา
   - **Style 2 (Threat Matrix):** ปุ่ม `∧ ซ่อน` อยู่ฝั่งซ้ายบนของกรอบ (`.matrix-head-left`)
   - **Style 3 (Stacked Deck):** ปุ่ม `∧` อยู่ฝั่งซ้ายหัวการ์ด (`.deck-head-left`) ตรงกับตำแหน่ง Glance Chip
   - **Style 4 (Live AI Feed):** ปุ่ม `∧` อยู่หน้าชื่อกล้องและ Live dot ฝั่งซ้ายบน (`.live-feed-header-left`)

3. ✅ **ดีไซน์ปุ่มขยายบน Glance Chip ใหม่ (Solid High-Contrast Expand Pill):**
   - **แก้ปัญหาสีเทาจม/ขุ่น:** ยกเลิกการใช้ `rgba(0,0,0,0.09)` สีเทาจืด
   - **สไตล์สีสด คมชัด (Semantic Solid):**
     - **เหตุการณ์ฉุกเฉิน (Critical / Red):** พื้นผิวชิปแดงละมุน `#fff1f2` + ขอบแดง `#f43f5e` + ปุ่มขยายสีแดงทึบสด `#e11d48` พร้อมตัวหนังสือสีขาวสว่าง `#ffffff` คมชัด มีมิติ
     - **เหตุการณ์เฝ้าระวัง (Warning / Amber):** พื้นผิวชิปอำพันละมุน `#fffbeb` + ขอบส้ม `#f59e0b` + ปุ่มขยายสีอำพันทึบสด `#d97706` พร้อมตัวหนังสือสีขาวสว่าง `#ffffff`
     - **Dark Mode:** ปรับโทนพื้นหลังโปร่งแสงเข้มและใช้ปุ่ม Solid คมชัดพร้อม Soft Drop Shadow

4. ✅ **Git Commits:**
   - `8cb2cc3`: `feat(alerts): move collapse button to left, place alert zone below glance rail, and polish glance chip collapsed UI`
   - `fcebda2`: `fix(styles): ensure .alert-pill-edge resets button styling cleanly`
   - `90aef4b`: `style(alerts): tighten spacing between glance chips rail and alert banner`
   - `7e4d194`: `fix(glance): redesign expand pill with solid brand color and crisp white text`

---

## 📂 2. ไฟล์หลักและตำแหน่งสำคัญ (File References)

| ไฟล์ | ฟังก์ชัน / ตำแหน่ง | รายละเอียด |
| :--- | :--- | :--- |
| [`index.html`](file:///d:/Works/TrueX/TrueX/index.html) | `#pane-home` (~L370–L410) | จัดลำดับ `.glance-chips-rail` อยู่บน `#appAlertZone` |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `renderSecurityAlerts()` | ปรับปุ่ม Collapse ทั้ง 4 สไตล์มาอยู่ฝั่งซ้าย |
| [`app.js`](file:///d:/Works/TrueX/TrueX/app.js) | `renderSecurity()` | เรนเดอร์ Glance Chip แบบใหม่พร้อม Tag `ขยาย ∨` |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.app-alert-zone` | ปรับ margin-top กระชับชิดกับ glance-chips-rail |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.glance-chip.chip-collapsed-alert`, `.glance-expand-pill` | สไตล์ Glance Chip สถานะซ่อนเตือน แบบ Solid Accent |
| [`styles.css`](file:///d:/Works/TrueX/TrueX/styles.css) | `.collapse-left`, `.matrix-head-left`, `.deck-head-left` | สไตล์ปุ่มซ่อนฝั่งซ้ายของการ์ด Alert |
