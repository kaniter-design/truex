# User Flows Specification (Phase 1)

<!-- SALES-DOC-SYNC -->
> **สถานะเอกสาร (26 พฤศจิกายน 2026):** เอกสารนี้เป็น flow ที่มีอยู่จริงของ Core App. T5 Care, T6 Digital Service และ T7 Shopping ยังเป็น flow ที่เสนอใน Sales Zones Blueprint; ยังไม่ได้พัฒนา.
> [Roadmap](DEVELOPMENT_ROADMAP.md) · [Sales Zones Blueprint](../../Compair/TrueX-SuperApp-Sales-Zones-Blueprint.html) · [Phase 3 IA & Home Strategy](TrueX-SuperApp-IA-and-Home-Strategy.html) · [Phase 4 Adaptive Content Strategy](TrueX-SuperApp-Adaptive-Content-Strategy.html) · [Phase 6 Final Blueprint](TrueX-SuperApp-Design-Evaluation-and-Final-Blueprint.html) · [Anti-Slop Design Gate](ANTI_SLOP_DESIGN_GATE.md)

## 1. CCTV Flow (T2)
1. **Entry:** จากหน้า Home (การ์ดกล้องหลัก) หรือ Devices → แตะ "ดูภาพสด" / ตัวการ์ดกล้อง (1 Tap) → เปิดหน้า `live`
2. **Controls on Live View:**
   - **เปิด/ปิดเสียง (`sound`):** สลับสถานะเสียงจำลอง พร้อมแสดงสถานะชัดเจน (ข้อความ + ไอคอน)
   - **พูดคุยผ่านกล้อง (`talk`):** สลับโหมดพูดคุยจำลอง แสดง Banner/Indicator "กำลังพูดผ่านกล้อง (จำลอง)"
   - **ซูมภาพกล้อง (`zoom`):** ซูมเฉพาะกรอบวิดีโอ `1× → 2× → 3× → 1×` (ไม่กระทบ UI Zoom ของแอป)
   - **สลับกล้อง (`switch`):** เปลี่ยนไปยังกล้องตัวถัดไปใน `state.devices` (เมื่อมี ≥ 2 กล้อง)
   - **ดูหลายกล้อง (`allcams`):** เปิดมุมมองรวมกล้องทุกตัวใน Grid/Stack พร้อมสถานะ Online/Offline ของแต่ละตัว
   - **ดูเหตุการณ์ล่าสุด:** ลิงก์ไปยัง `notifications` ที่กรองเฉพาะกล้องตัวนั้น
3. **Offline & Error Recovery:**
   - หากกล้อง `online: false` → ไม่แสดงปุ่ม Play/ภาพสดปลอม แสดงสถานะ "ออฟไลน์" + เวลาล่าสุด + ปุ่ม **"ลองเชื่อมต่ออีกครั้ง"**
   - กด Retry → จำลองการเชื่อมต่อ (สำเร็จ: กลับมา Online แสดงภาพจำลอง; ล้มเหลวเมื่อเปิด Fail Toggle: แสดง Feedback ชัดเจนและให้ลองใหม่ได้)

---

## 2. Smart Bulb Flow (T3)
1. **Quick Toggle (Home / Devices):** แตะปุ่ม เปิด/ปิด (≥44×44px) → สถานะเข้าสู่ `Pending` → สำเร็จ: อัปเดต `on`, ข้อความ "เปิดอยู่/ปิดอยู่", และตัวเลข "ไฟเปิด X ดวง" บน Home Summary ทันที
2. **Detail Control (`detail`):**
   - เปิด/ปิดหลอดไฟ
   - ปรับ **ความสว่าง (1–100%)** ด้วย Slider (Disabled เมื่อหลอดไฟปิดหรือออฟไลน์)
   - แก้ไขชื่ออุปกรณ์และย้ายห้อง

---

## 3. Smart Plug Flow (T3)
1. **Quick Toggle (Home / Devices):** แตะปุ่ม เปิด/ปิด (≥44×44px) → `Pending` → สำเร็จ: อัปเดต `on`, ข้อความ "เปิดอยู่/ปิดอยู่" (ไม่ใช้สีอย่างเดียว) และตัวเลข "ปลั๊กเปิด X จุด" บน Home Summary
2. **Detail Control:** เปิด/ปิด, แก้ไขชื่อ/ห้อง, Retry หากออฟไลน์

---

## 4. Smart Digital Door Lock Flow (T3)
1. **Status Inspection:** แสดงสถานะชัดเจน ("ล็อกแล้ว" / "ไม่ได้ล็อก" / "ออฟไลน์") บน Summary, Card และ Detail
2. **Lock Action:** หากประตูไม่ได้ล็อก (`locked: false`) → แตะ "ล็อกประตู" → `Pending` → เปลี่ยนเป็น `locked: true`
3. **Unlock Action (Safety Confirmation):**
   - หากประตูล็อกอยู่ (`locked: true`) → แตะ "ปลดล็อก" → เปิด **Confirmation Modal** ("ยืนยันการปลดล็อกประตู?") พร้อมปุ่ม "ยืนยันปลดล็อก" และ "ยกเลิก"
   - เมื่อยืนยัน → `Pending` → หากสำเร็จ: `locked: false` + อัปเดต Summary เตือน "มีประตูที่ยังไม่ได้ล็อก" + บันทึก Event; หากจำลองล้มเหลว: แสดง Error Feedback และคงสถานะ `locked: true`

---

## 5. Smoke Sensor & Water Leak Sensor Flow (T3)
1. **Normal State:** แสดงสถานะ "ปกติ" (Safe badge + icon + text)
2. **Triggered State (Simulated Hazard):**
   - แสดงสถานะ **"ตรวจพบควัน"** หรือ **"ตรวจพบน้ำรั่ว"** (Critical Alert สี + ไอคอน + ข้อความ)
   - Home Summary เปลี่ยนเป็น Critical Banner ทันที ห้ามแสดง "ปลอดภัย"
   - สร้าง Event ใน `notifications` และเพิ่ม Unread Badge
   - ผู้ใช้สามารถกด **"รับทราบ / ตรวจสถานะ"** หรือเข้าไปดูรายละเอียดอุปกรณ์และเหตุการณ์ได้
3. **Offline State:** แสดง "ออฟไลน์" + ปุ่ม Retry

---

## 6. Add Device Flow (T4)
1. **Entry Points:**
   - บ้าน 0 อุปกรณ์: Hero CTA **"เพิ่มอุปกรณ์ชิ้นแรก"** บนหน้า Home
   - บ้านมีอุปกรณ์แล้ว: ปุ่ม **"+ เพิ่ม"** บน Header (Home / Devices) หรือปุ่ม "เพิ่มกล้อง" เมื่อบ้านไม่มีกล้อง
2. **Step 1 — เลือกวิธีเพิ่ม (3 Methods):**
   - `สแกน QR (จำลอง)` — แสดงกรอบสแกน QR จำลอง + ปุ่มจำลองผลสแกน
   - `ค้นหาใกล้เคียง (จำลอง)` — แสดงแอนิเมชัน/สถานะกำลังค้นหาอุปกรณ์ใกล้เคียง แล้วแสดงรายการที่พบ
   - `เลือกอุปกรณ์ด้วยตนเอง` — แสดงเฉพาะ **6 หมวดสินค้าจริงของ TrueX**
3. **Step 2 — เลือกประเภท (6 หมวด):** Camera, Smart Bulb, Smart Digital Door Lock, Smart Plug, Smoke Sensor, Water Leak Sensor
4. **Step 3 — ตั้งค่าอุปกรณ์:** ตั้งชื่ออุปกรณ์ (มีค่าเริ่มต้นตามหมวด) + เลือกห้องจากรายการห้องในบ้าน
5. **Step 4 — เชื่อมต่อ (Pairing Simulation):**
   - แสดงสถานะ "กำลังเชื่อมต่อ…" (`aria-live="polite"`)
   - **Success:** เพิ่มอุปกรณ์ใหม่ลงใน `state.devices` จริง + แสดงปุ่มไปหน้าอุปกรณ์หรือหน้าแรก
   - **Failure (เมื่อเปิด Fail Toggle):** แสดงข้อความเชื่อมต่อไม่สำเร็จ + ปุ่ม **"ลองอีกครั้ง"** และปุ่มเปลี่ยนวิธี

---

## 7. Notifications Flow
1. แสดงรายการแจ้งเตือนทั้งหมดเรียงตามเวลาล่าสุด พร้อมตัวกรอง: `ทั้งหมด`, `ยังไม่อ่าน`, และแยกตามหมวดอุปกรณ์ (`กล้อง`, `กลอนประตู`, `ควัน`, `น้ำรั่ว`, ฯลฯ)
2. แสดงสถานะ **ยังไม่อ่าน / อ่านแล้ว** ชัดเจน และปุ่ม **"อ่านทั้งหมด"**
3. แตะรายการ → เปลี่ยนเป็น `read: true` และเปิดหน้า **Event Detail** ซึ่งระบุชัดว่า: หากเป็นเหตุ Critical การกดอ่าน **ไม่ใช่การยืนยันว่าเหตุการณ์สิ้นสุด** จนกว่าเซ็นเซอร์จะกลับสู่ภาวะปกติ + ปุ่มลิงก์ไปยังอุปกรณ์ต้นทาง
4. **Empty State:** แสดงข้อความ "ไม่มีการแจ้งเตือนในหมวดนี้" เมื่อไม่มีรายการ

---

## 8. Settings Flow
1. **จัดการบ้าน:** แก้ไขชื่อบ้าน → อัปเดต Header หน้าแรกทันที
2. **จัดการห้อง:** ดูรายการห้อง เพิ่มห้องใหม่ ลบห้องที่ไม่มีอุปกรณ์ → อัปเดตตัวกรองหน้า Devices และ Add Device ทันที
3. **จัดการสมาชิก:** ดูและเพิ่ม/ลบสมาชิกในบ้าน (จำลอง)
4. **จัดการอุปกรณ์:** ทางลัดไปยังหน้า Devices
5. **การตั้งค่าการแจ้งเตือน:** เปิด/ปิดการแจ้งเตือนจำลอง
6. **ภาษา:** สลับ **ภาษาไทย (TH)** / **English (EN)** → แปล UI ทั้งแอปทันทีแบบ Real-time
7. **การเข้าถึงและการแสดงผล:** สลับ **Light / Dark Mode** และ **ขนาดตัวอักษร ปกติ / ใหญ่ (Large Text)**
