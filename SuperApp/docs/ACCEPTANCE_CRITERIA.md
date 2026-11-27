# Acceptance Criteria & QA Validation Plan

<!-- SALES-DOC-SYNC -->
> **สถานะเอกสาร (26 พฤศจิกายน 2026):** เกณฑ์นี้เป็น Core baseline ไม่ใช่ acceptance สำหรับ Sales zones. Commercial acceptance ใหม่จะกำหนดหลัง Phase 3–6; ผล QA ล่าสุดยังไม่ครอบคลุมบริการ/ร้านค้า.
> [Roadmap](DEVELOPMENT_ROADMAP.md) · [Sales Zones Blueprint](../../Compair/TrueX-SuperApp-Sales-Zones-Blueprint.html) · [Phase 3 IA & Home Strategy](TrueX-SuperApp-IA-and-Home-Strategy.html) · [Phase 4 Adaptive Content Strategy](TrueX-SuperApp-Adaptive-Content-Strategy.html) · [Phase 6 Final Blueprint](TrueX-SuperApp-Design-Evaluation-and-Final-Blueprint.html) · [Anti-Slop Design Gate](ANTI_SLOP_DESIGN_GATE.md)

## 1. Functional Acceptance Criteria (Core Scope)
- [ ] **AC-01 (6 Categories Only):** ระบบรองรับเฉพาะ `camera`, `bulb`, `lock`, `plug`, `smoke`, `leak` เท่านั้น ไม่มี AC, IR Remote, Speaker, Temp, Humidity, PM2.5, ใน Core baseline; Miniapp ภายนอกยังไม่ถูก implement ในแอปปัจจุบัน
- [ ] **AC-02 (8 Adaptive Home States):** สามารถสลับและตรวจสอบครบทั้ง 8 สถานะ (`empty`, `one`, `multi`, `mixed`, `smart`, `offline`, `alert`, `loading`) โดยหน้า Home แสดงผลสอดคล้องกับอุปกรณ์จริงใน State
- [ ] **AC-03 (Trustworthy Status):** สถานะบน Home ห้ามแสดง "ปลอดภัย" หรือ "ไม่พบเหตุผิดปกติ" เมื่อมีอุปกรณ์ Offline, กำลังโหลด, ประตูไม่ได้ล็อก, หรือเซ็นเซอร์ตรวจพบเหตุ
- [ ] **AC-04 (CCTV Live & Controls):** เข้า Live View ได้ใน 1 แตะจาก Home; ทดสอบเปิด/ปิดเสียง, พูดคุย, ซูม 1×–3×, สลับกล้อง, ดูหลายกล้อง (Multi-Cam Grid), และ Retry เมื่อ Offline ได้จริง
- [ ] **AC-05 (Shared State Consistency):** การเปลี่ยนสถานะอุปกรณ์ (เปิด/ปิดไฟ, ปรับความสว่าง, เปิด/ปิดปลั๊ก, ล็อก/ปลดล็อกประตู) จากหน้าใดก็ตาม ต้องอัปเดต Home Summary, Devices Grid, และ Detail View ตรงกันทันที
- [ ] **AC-06 (Lock Safety Confirmation):** การปลดล็อก Smart Digital Door Lock ต้องเปิด Confirmation Dialog ก่อนเสมอ และรองรับการจำลองคำสั่งล้มเหลว
- [ ] **AC-07 (Add Device Flow):** สามารถเริ่มจากบ้าน 0 อุปกรณ์ หรือปุ่ม `+ เพิ่ม` บน Header → เลือก 3 วิธี (QR / ใกล้เคียง / เพิ่มเอง) → เลือกจาก 6 หมวด → ตั้งชื่อ/เลือกห้อง → จำลอง Pairing สำเร็จ (เพิ่มเข้า State จริง) และล้มเหลว (Retry ได้)
- [ ] **AC-08 (Notifications):** กรองได้ตาม `ทั้งหมด`, `ยังไม่อ่าน`, และหมวดอุปกรณ์; กดอ่านเปลี่ยนสถานะ Read/Unread และเปิด Event Detail ได้โดยไม่ล้างสถานะเหตุฉุกเฉินของเซ็นเซอร์
- [ ] **AC-09 (Settings):** แก้ไขชื่อบ้าน, เพิ่ม/ลบห้อง, เพิ่ม/ลบสมาชิก, เปิด/ปิดแจ้งเตือน, สลับภาษา **ไทย / English**, เปิด/ปิด Dark Mode และ Large Text Mode ได้จริง

---

## 2. Ergonomics, Visual & Accessibility Criteria (Headless QA)
ตรวจสอบบน 3 Mobile Viewports: **`360×780`**, **`390×844`**, **`430×932`**

- [ ] **A11Y-01 (No Horizontal Overflow):** `scrollWidth <= clientWidth` ในทุกหน้าจอและทุก Preset บนทั้ง 3 Viewports
- [ ] **A11Y-02 (Touch Targets):** 100% ของ interactive buttons/controls ที่มองเห็นได้ มีขนาด `width >= 44px` และ `height >= 44px`
- [ ] **A11Y-03 (Font Size):** 0% ของ leaf text elements ที่มองเห็นได้ มี `fontSize < 12px`
- [ ] **A11Y-04 (Home Scroll Ratio):** หน้า Home ในสถานการณ์ `mixed` มีความยาว `scrollHeight / clientHeight <= 1.6` (เป้าหมาย ≤ 1.5 จอ)
- [ ] **A11Y-05 (No Controller Overlap):** Prototype Lab Controller อยู่นอกกรอบ `.phone` และไม่มี Element ใดทับซ้อนปุ่มในแอป
- [ ] **A11Y-06 (Contrast):** คู่สีหลักทั้งหมดใน Light และ Dark Mode ผ่านเกณฑ์ `>= 4.5:1`
- [ ] **A11Y-07 (No Color-Only Status):** ทุกสถานะอุปกรณ์มีข้อความกำกับชัดเจน

---

## 3. Evaluation Ethics & Reporting Rules
- รายงาน `QA_REPORT.html` ต้องแยกชัดเจนระหว่าง **Machine-Verified Assertions** (Headless Edge DOM/Layout/Interaction checks) กับ **Unvalidated Real-User Metrics**
- ห้ามสร้างคะแนนความพึงพอใจจากผู้ใช้จริงที่ไม่ได้ทดสอบจริง และห้ามอ้างว่า Prototype ใหม่ชนะหรือดีกว่าเดิมในเชิงสถิติประชากรโดยไม่มี Usability Test กับผู้ใช้จริง
