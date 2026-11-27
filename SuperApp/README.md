# TrueX SuperApp — Living Prototype

<!-- SALES-DOC-SYNC -->
## Project status & documentation

**Current phase:** Phase 7.1k Final QA & Phase 8 Handoff complete (27 Nov 2026) — Core + Sales + 7.1i standardization + 7.1j meaningful interaction/motion polish verified in Headless Edge (`942/942` baseline + targeted/audit/stress suites). Ready for owner/team review; see [Checkpoint](docs/CHECKPOINT.md) for remaining native/human testing limits.
**Phase 6:** [Design Evaluation & Final Blueprint](docs/TrueX-SuperApp-Design-Evaluation-and-Final-Blueprint.html) ผ่านตามการเลือก A; ไม่ต้องอนุมัติซ้ำ.
**Phase 5:** เลือก A · Utility First เป็นทิศทางหลัก 26 พ.ย. 2026.
**Phase 4:** [Adaptive Content Strategy](docs/TrueX-SuperApp-Adaptive-Content-Strategy.html) อนุมัติแล้ว 26 พ.ย. 2026.
**Concept Lab:** [A/B/C](concepts/index.html) แยกจากแอปหลัก.
**Phase 3:** [Information Architecture & Home Experience Strategy](docs/TrueX-SuperApp-IA-and-Home-Strategy.html) อนุมัติแล้ว 26 พ.ย. 2026.  
**Implementation status:** Core + Care / Digital Service / Shopping mock flows integrated; NAV-5; 18 fixtures. ไม่ใช่ production/backend.

- [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md) — แผนและ Review Gates
- [Design Simplification & UX Pattern Plan](docs/COMPONENT_STANDARDIZATION_PLAN.md) — approved plan; next 7.1h–7.1k
- [Service & Commerce Integration Blueprint](../Compair/TrueX-SuperApp-Sales-Zones-Blueprint.html) — ข้อเสนอ Care, Digital Service, Shopping
- [CrossAI vs Master Report](../Compair/TrueX-CrossAI-vs-Master-Report.html) — หลักฐาน Core
- [Latest Core QA](docs/QA_REPORT.html) — ผล Headless QA ก่อนเพิ่ม Sales
- [Core Specification](docs/PRODUCT_SPEC.md) · [Core IA](docs/INFORMATION_ARCHITECTURE.md) · [Design Decisions](docs/DESIGN_DECISIONS.md)

**Scope lock:** Phase 3–6 ผ่านแล้ว; Phase 7 พร้อมเริ่มตาม approved A. ไม่แก้ต้นฉบับทั้งสามหรือ Concept Lab; ไม่ใช้ Computer Use; Phase 7 ปรับเฉพาะ SuperApp; ต้นฉบับและ Concept Lab ไม่ถูกเขียนทับ.

Living Prototype รุ่นสังเคราะห์หลักฐานจากการประเมิน Prototype เดิมทั้ง 3 เวอร์ชัน (`Legacy`, `Current`, `Mockup V2`) และรายงาน `TrueX-Master-Findings` / `TrueX-CrossAI-vs-Master-Report` โดยออกแบบภายใต้หลักการ **Awareness First · CCTV-First · Visual Calm · State Consistency** และรองรับเฉพาะสินค้าจริง 6 หมวดของ TrueX (กล้อง CCTV, หลอดไฟอัจฉริยะ, กลอนประตูดิจิทัล, ปลั๊กอัจฉริยะ, เซ็นเซอร์ควัน, เซ็นเซอร์น้ำรั่ว)

---

## 1. วิธีเปิดใช้งาน Prototype
1. เปิดไฟล์ `D:\Works\TrueX\TrueX\SuperApp\index.html` ในเว็บเบราว์เซอร์ได้โดยตรง (ไม่ต้องติดตั้ง `npm`, Build tool หรือ Backend)
2. บนหน้าจอ Desktop กรอบแอปมือถือ (`.phone`) จะอยู่ด้านซ้าย และเครื่องมือ **Prototype Lab** (`aside.demo`) จะอยู่ด้านขวาเพื่อไม่ให้บัง UI ของแอป
3. บนหน้าจอแคบ/มือถือ กรอบแอปจะแสดงเต็มจอ และ Prototype Lab จะเลื่อนลงไปอยู่ด้านล่าง

---

## 2. โครงสร้างไฟล์ Core App (`SuperApp/`)
- `index.html` — หน้าหลักของ Living Prototype พร้อม Prototype Lab Controller
- `css/tokens.css` — Design Tokens (TrueX Brand `#ff1744` / `#db0d34`, WCAG AA Contrast Light/Dark, Touch target `44px`, Font scale `≥12px`)
- `css/app.css` — Layout, Cards, Visual Calm styling, Responsive rules และ Accessibility states
- `js/app.js` — Central Mock State (`S`), Bilingual Dictionary (`TH/EN`), 8 Adaptive Home Presets, และ Interactive Flows
- `assets/` — โลโก้ TrueX, ฟอนต์ `BetterTogether`, ภาพสินค้าจริง 6 หมวด และภาพฉากกล้องจำลอง
- `docs/` — เอกสาร Specification ครบชุด:
  - `PRODUCT_SPEC.md`
  - `DESIGN_DECISIONS.md` (รวม Source Code Reuse Matrix)
  - `INFORMATION_ARCHITECTURE.md`
  - `USER_FLOWS.md`
  - `STATE_MATRIX.md`
  - `DESIGN_SYSTEM.md`
  - `ACCEPTANCE_CRITERIA.md`
  - `QA_REPORT.html` & `qa-results.json`
- `run-headless-qa.py`, `qa-viewport.html`, `qa-run.html`, `js/qa.js` — ชุดทดสอบอัตโนมัติผ่าน Headless Edge

---

## 3. วิธีเปลี่ยน Mock Use Cases (8 Adaptive Home States)
ใช้เมนู **"สถานการณ์หน้าบ้าน"** ในกล่อง **Prototype Lab** ด้านขวาเพื่อสลับดู 8 สถานการณ์:
1. **ลูกค้าใหม่ (0 อุปกรณ์)** — แสดง Hero Onboarding และปุ่มเพิ่มอุปกรณ์ชิ้นแรก
2. **กล้อง CCTV 1 ตัว** — แสดงสถานะ + กล้องหลัก 1 จอ (เข้า Live ใน 1 แตะ)
3. **กล้อง CCTV หลายตัว** — แสดงกล้องหลัก + ปุ่มสลับกล้อง + ปุ่มดูทั้งหมด (Multi-Cam)
4. **กล้องและอุปกรณ์ Smart Home** — แสดงสถานะ + กล้องหลัก + อุปกรณ์ควบคุมด่วน
5. **มีอุปกรณ์แต่ไม่มีกล้อง** — ซ่อนกรอบกล้องขนาดใหญ่ แสดงรายการอุปกรณ์และคำแนะนำเพิ่มกล้องขนาดกะทัดรัด
6. **มีอุปกรณ์ออฟไลน์** — แถบสถานะเปลี่ยนเป็น Warning ("ข้อมูลบ้านไม่ครบ") พร้อมปุ่มตรวจสอบอีกครั้ง
7. **มีเหตุการณ์สำคัญ (เซ็นเซอร์)** — แถบสถานะเปลี่ยนเป็น Critical ("มีเหตุที่ต้องตรวจสอบ")
8. **กำลังโหลด / ข้อมูลไม่ครบ** — แสดงสถานะรอตรวจสอบและ Skeleton

นอกจากนี้ยังมีปุ่มใน Prototype Lab สำหรับ:
- `จำลองคำสั่งถัดไปล้มเหลว` — ทดสอบ Command Failure & Retry
- `จำลองเหตุเซ็นเซอร์ (ควัน/น้ำ)` / `จำลองกล้องหลักออฟไลน์` / `คืนการเชื่อมต่อ`
- ปุ่มสลับด่วน `ภาษา: ไทย/EN`, `ธีม: สว่าง/มืด`, `อักษร: ปกติ/ใหญ่`

---

## 4. วิธีทดสอบแต่ละ User Flow
- **T1 (เข้าใจสถานะบ้านใน 3 วินาที):** ดูแถบสถานะบนสุดของหน้าแรก (แสดงจำนวนกล้องออนไลน์ ไฟ ปลั๊ก กลอน และเหตุล่าสุด โดยไม่อ้างว่าปลอดภัยเมื่อมีอุปกรณ์ออฟไลน์หรือมีเหตุ)
- **T2 (CCTV Live View):** กด `ดูภาพสด` บนการ์ดกล้อง → ทดสอบ `เปิดเสียง`, `พูดผ่านกล้อง`, `ซูม 1×/2×/3×`, `สลับกล้อง`, `ดูทั้งหมด` และ `ลองเชื่อมต่ออีกครั้ง` เมื่อกล้องออฟไลน์
- **T3 (ควบคุมอุปกรณ์ & State Consistency):** ไปที่แท็บ `อุปกรณ์` → กรองตามห้องหรือประเภท → เปิด/ปิด `หลอดไฟ` หรือ `ปลั๊ก` แล้วกลับหน้าแรกเพื่อดูตัวเลข Summary อัปเดตตรงกัน; กด `รายละเอียด` หลอดไฟเพื่อปรับความสว่าง; กด `ปลดล็อก` กลอนประตูเพื่อทดสอบ Confirmation Modal
- **T4 (Add Device):** เลือกสถานการณ์ `ลูกค้าใหม่ (0 อุปกรณ์)` หรือกด `+ เพิ่ม` บน Header → เลือกวิธี `สแกน QR` / `ค้นหาใกล้เคียง` / `เลือกด้วยตนเอง` → เลือกจาก 6 หมวด → ตั้งชื่อและเลือกห้อง → กดเชื่อมต่อ
- **Notifications & Settings:** ทดสอบตัวกรองแจ้งเตือน อ่านทั้งหมด (ไม่ล้างเหตุฉุกเฉินของเซ็นเซอร์) และทดสอบตั้งค่าชื่อบ้าน ห้อง สมาชิก สลับภาษา ไทย/English, Dark Mode และ Large Text

---

## 5. ข้อจำกัดของ Living Prototype & สิ่งที่ต้องทำต่อก่อนเชื่อม Backend จริง
- **ข้อจำกัดปัจจุบัน:** สถานะทั้งหมดเก็บในหน่วยความจำฝั่ง Frontend (รีเซ็ตเมื่อโหลดหน้าใหม่); ภาพกล้องเป็นภาพนิ่งตัวอย่าง; เสียงพูดคุย การสแกน QR การค้นหาอุปกรณ์ใกล้เคียง และระบบแจ้งเตือน Push เป็นการจำลองเท่านั้น
- **สิ่งที่ต้องพัฒนาเพิ่มเติมก่อนเชื่อม Backend / Native App:**
  1. เชื่อมต่อ WebRTC / RTSP Stream จริงสำหรับกล้อง CCTV และ Two-Way Audio Permission ระดับ OS
  2. เชื่อมต่อระบบ Authentication (เช่น TrueID OAuth), IoT Device Provisioning (BLE/Wi-Fi/Matter/QR Pairing) และ Real-time MQTT/WebSocket State Sync
  3. เชื่อมต่อ Push Notification Service (APNs / FCM) และบันทึก Event History บน Cloud
  4. ทำ Usability Test กับผู้ใช้จริง 5–8 คน และทดสอบ Screen Reader (VoiceOver / TalkBack) บนอุปกรณ์ iOS / Android จริง

## High-fidelity refinement
The latest prototype has a refined Home hierarchy, camera and controls, product cards, onboarding, settings/notifications and navigation. No replacement of the existing functionality or original files. Offline counts explicitly show unknown status. Scene commands skip offline devices and preserve state on a simulated failure; removing a room retains device assignment.

- Visual evidence: docs/visual-preview.png and docs/visual-home.png.
- Latest QA: docs/QA_REPORT.html. Core regression 52 × 3 and supplemental regression 20 × 3 in headless Edge. Core uses accelerated mock timers for test only. Reproduce with python run-refinement-qa.py; supplemental screenshot harness qa-extra-frame.html. Previous reports and timeout logs retained.

## Final handoff presentation (planned)
เมื่อ Final SuperApp ผ่าน Review และ QA ใน Phase 8 จะจัดทำ `docs/TrueX-SuperApp-Final-Presentation.html` เป็น Executive Product Design Presentation ตาม [Roadmap](docs/DEVELOPMENT_ROADMAP.md) โดยอ้างอิงหลักฐานและภาพจากแอป Final จริง. จัดทำ candidate presentation แล้วสำหรับ final review; ยังไม่อ้าง human usability หรือ production readiness.

### Final presentation evidence
เก็บและเชื่อมโยง Decision Log, evidence sources, alternatives/trade-offs, screenshot จาก Final Prototype และ QA results ตั้งแต่ Phase 3–8. แยก observed / recommendation / hypothesis / validation และไม่อ้าง conversion หรือ human usability ที่ยังไม่ได้วัด.

## Visual quality gate
[Anti-Slop Visual Design Gate](docs/ANTI_SLOP_DESIGN_GATE.md) — Design references and acceptance rules for Phase 7–8; preserve A Utility First.

## Integrated A+ review candidate
- [Integrated QA](docs/TrueX-SuperApp-Integrated-QA.html) (`942/942` baseline + Phase 7.1i/7.1j headless suites across 3 exact viewports; [JSON](docs/phase71k-qa-results.json)).
- [Developer Handoff](docs/DEVELOPER_HANDOFF.md)
- [Executive Presentation](docs/TrueX-SuperApp-Final-Presentation.html)
- [Design System](docs/DESIGN_SYSTEM.md)
- Lab: 18 Sales fixtures + F13/F14/F17 transitions.

## Phase 7.1 — Visual refinement
[Visual Craftsmanship Plan](docs/VISUAL_CRAFTSMANSHIP_PLAN.md). Existing A+ application and 942 assertions are pre-refinement baseline; Phase 8 Handoff/Presentation must be refreshed after visual improvements. No new approval of A required.

- Phase 7.1 visual layer: css/craft.css (loaded after app.css and commerce.css); [visual craftsmanship report](docs/TrueX-SuperApp-Visual-Craftsmanship.html).





