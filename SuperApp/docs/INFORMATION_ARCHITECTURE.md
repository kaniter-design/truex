# Information Architecture (IA) & Navigation Specification

<!-- SALES-DOC-SYNC -->
> **สถานะเอกสาร (26 พฤศจิกายน 2026):** IA นี้อธิบาย Core prototype 4 แท็บที่มีอยู่จริง ไม่ใช่ IA ที่อนุมัติแล้วสำหรับ Sales scope. Phase 3 จัดทำและ self-review แล้ว: NAV-5 เป็นตัวเลือกหลัก NAV-4 เป็น fallback; Phase 3 อนุมัติแล้ว 26 พ.ย. 2026; NAV-5 เป็น candidate ไม่ใช่ final layout.
> [Roadmap](DEVELOPMENT_ROADMAP.md) · [Sales Zones Blueprint](../../Compair/TrueX-SuperApp-Sales-Zones-Blueprint.html) · [Phase 3 IA & Home Strategy](TrueX-SuperApp-IA-and-Home-Strategy.html) · [Phase 4 Adaptive Content Strategy](TrueX-SuperApp-Adaptive-Content-Strategy.html) · [Phase 6 Final Blueprint](TrueX-SuperApp-Design-Evaluation-and-Final-Blueprint.html) · [Anti-Slop Design Gate](ANTI_SLOP_DESIGN_GATE.md)

## 1. Navigation Philosophy
ออกแบบตามหลัก **Task-First** และ **Progressive Disclosure** โดยลดความซับซ้อนจาก 5 แท็บเดิม (ที่มีแท็บ AI และ Scenes/Activity แย่งพื้นที่) และแก้จุดบอดของ Mockup V2 (ที่ไม่มีแท็บ "อุปกรณ์" บน Bottom Nav)

---

## 2. Primary Bottom Navigation (4 Persistent Tabs)

| Slot | Route ID | ไทย | English | Badge | Mental Model & Justification |
|---|---|---|---|---|---|
| 1 | `home` | **หน้าแรก** | Home | — | ศูนย์รวม Awareness (สถานะบ้าน 3 วินาที) + CCTV-First Live Entry + อุปกรณ์สำคัญ (หรือ Onboarding เมื่อ 0 อุปกรณ์) |
| 2 | `devices` | **อุปกรณ์** | Devices | — | งานหลัก T3: จัดการและควบคุมอุปกรณ์ทั้งหมด กรองตามห้องและหมวดสินค้า (6 หมวด) + ปุ่มลัดเข้า Automation/Scenes ระดับรอง |
| 3 | `notifications` | **แจ้งเตือน** | Alerts | Unread Count (1–9+) | งานตรวจสอบเหตุผิดปกติจากกล้องและเซ็นเซอร์ กรองตามยังไม่อ่าน/ประเภท/อุปกรณ์ |
| 4 | `settings` | **ตั้งค่า** | Settings | — | จัดการบ้าน ห้อง สมาชิก การแจ้งเตือน ภาษา (TH/EN) และการเข้าถึง (Dark Mode / Large Text) |

### Why Camera & Automation are NOT Separate Bottom Tabs
- **Camera Access:** กล้อง CCTV เป็นพระเอกบนหน้า `home` อยู่แล้ว (เข้า Live View ได้ใน 1 แตะ และมีปุ่ม "ดูทั้งหมด" ไปยัง Multi-Camera View) การแยกแท็บกล้องซ้ำซ้อนจะกินสล็อตหลักโดยไม่จำเป็น `[H7]`
- **Automation / Scenes:** ลูกค้า Smart Home ส่วนใหญ่ไม่ค่อยตั้ง/กด Scenes บ่อยเท่าดูกล้องและเปิด-ปิดอุปกรณ์ จึงย้าย Automation/Scenes ไปเป็น **Secondary Entry** ภายในหน้า `devices` (การ์ด/ปุ่ม "โหมดอัตโนมัติ") เพื่อไม่ให้รกหน้า Home `[REC: M08]`

---

## 3. Complete Route Hierarchy

```text
TrueX SuperApp
├── [Tab 1] home (หน้าแรก)
│   ├── → live/:cameraId (ดูภาพสดกล้อง CCTV)
│   ├── → allcams (ดูกล้องทั้งหมด / Multi-Camera View)
│   ├── → detail/:deviceId (รายละเอียดและควบคุมอุปกรณ์)
│   ├── → add (เพิ่มอุปกรณ์ — จาก Header "+ เพิ่ม" หรือ Empty CTA)
│   └── → notifications (จากปุ่มดูเหตุการณ์บนแถบสถานะ)
├── [Tab 2] devices (อุปกรณ์)
│   ├── Room Filters (ทั้งหมด / ห้องนั่งเล่น / หน้าบ้าน / ห้องนอน / ห้องครัว / ...)
│   ├── Category Filters (ทั้งหมด / กล้อง / หลอดไฟ / กลอนประตู / ปลั๊ก / ควัน / น้ำรั่ว)
│   ├── → detail/:deviceId
│   ├── → live/:cameraId
│   ├── → automation (โหมดอัตโนมัติ / Scenes — Secondary Route)
│   └── → add
├── [Tab 3] notifications (แจ้งเตือน)
│   ├── Filters (ทั้งหมด / ยังไม่อ่าน / ตามหมวดอุปกรณ์)
│   └── → event/:eventId (รายละเอียดเหตุการณ์ → ลิงก์ไปอุปกรณ์ต้นทาง)
└── [Tab 4] settings (ตั้งค่า)
    ├── → setting/homeName (จัดการบ้าน)
    ├── → setting/rooms (จัดการห้อง)
    ├── → setting/members (จัดการสมาชิก)
    ├── → devices (ทางลัดจัดการอุปกรณ์)
    ├── → setting/prefs (การตั้งค่าการแจ้งเตือน)
    ├── → setting/language (ภาษา: ไทย / English)
    └── → setting/display (การเข้าถึงและการแสดงผล: Dark Mode / Large Text)
```

---

## 4. Header & Safe-Area Rules
- **Root Tabs (`home`, `devices`, `notifications`, `settings`):** ไม่มีปุ่ม Back; แสดงชื่อบ้าน (เฉพาะ `home` พร้อมโลโก้ TrueX) หรือชื่อหน้า (อีก 3 แท็บ); `home` และ `devices` มีปุ่ม `+ เพิ่ม` / `+` (≥44×44px) บน Header ขวา
- **Sub-Pages (`live`, `allcams`, `detail`, `add`, `event`, `setting/*`, `automation`):** แสดงปุ่มย้อนกลับ (≥44×44px) ด้านซ้ายของ Header และซ่อน/คงความชัดเจนของการนำทาง
- **Prototype Lab (Controller):** อยู่นอกกรอบ `.phone` เสมอ (ด้านขวาบน Desktop, ด้านล่างบนจอแคบ) ห้ามวาง Floating Action Button (FAB) ทับบนหน้าจอแอป `[M17]`
