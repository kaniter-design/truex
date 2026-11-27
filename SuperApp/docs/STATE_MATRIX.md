# Adaptive Home State Matrix & Central Mock State Specification

<!-- SALES-DOC-SYNC -->
> **สถานะเอกสาร (26 พฤศจิกายน 2026):** Matrix นี้เป็น 8 Core Adaptive Home states ปัจจุบัน. Entitlement, eligibility, offer และ catalogue กำหนดข้อเสนอแล้วใน Phase 4 หลัง IA Approval; ผ่าน Review Gate แล้ว; Phase 7 ยังไม่ได้ implement.
> [Roadmap](DEVELOPMENT_ROADMAP.md) · [Sales Zones Blueprint](../../Compair/TrueX-SuperApp-Sales-Zones-Blueprint.html) · [Phase 3 IA & Home Strategy](TrueX-SuperApp-IA-and-Home-Strategy.html) · [Phase 4 Adaptive Content Strategy](TrueX-SuperApp-Adaptive-Content-Strategy.html) · [Phase 6 Final Blueprint](TrueX-SuperApp-Design-Evaluation-and-Final-Blueprint.html) · [Anti-Slop Design Gate](ANTI_SLOP_DESIGN_GATE.md)

## 1. Adaptive Home States (8 Required Scenarios)
หน้า Home ต้องไม่แสดงโครงสร้างตายตัวเหมือนกันทุกสถานการณ์ แต่ต้อง Derive จาก `state.devices`, `state.loading`, และ `state.events` โดยตรง:

| # | Preset ID | Scenario | Summary Banner State | CCTV Module | Devices Module | Primary CTA / Recovery |
|---|---|---|---|---|---|---|
| 1 | `empty` | **ลูกค้าใหม่ (0 อุปกรณ์)** | ซ่อน (ไม่แสดงสถานะบ้านปลอดภัยปลอม) | ซ่อน | ซ่อน | Hero Onboarding Card + ปุ่ม **"เพิ่มอุปกรณ์ชิ้นแรก"** |
| 2 | `one` | **มีกล้อง CCTV 1 ตัว** | Safe/Info: "ไม่พบเหตุผิดปกติจากอุปกรณ์" + ชิป `กล้องออนไลน์ 1/1` | แสดง 1 กล้องหลัก + ปุ่มดูภาพสด (1 Tap) | ซ่อน (ไม่แสดงกรอบว่าง) | — |
| 3 | `multi` | **มีกล้อง CCTV หลายตัว** | Safe/Info + ชิป `กล้องออนไลน์ N/N` | แสดง 1 กล้องหลัก + ปุ่ม **สลับกล้อง** + ปุ่ม **ดูทั้งหมด (N)** | ซ่อน | สลับกล้อง / Multi-Cam Grid |
| 4 | `mixed` | **มีกล้องและ Smart Home Devices** | Safe/Info (หรือ Warn ถ้าประตูยังไม่ล็อก) + ชิป `กล้องออนไลน์`, `ไฟเปิด X ดวง`, `ปลั๊กเปิด X จุด` | แสดง 1 กล้องหลัก (+ สลับ / ดูทั้งหมด) | Grid อุปกรณ์สำคัญ (Bulb, Plug, Lock, Smoke, Leak) กดคุมได้ตรง | ดูอุปกรณ์ทั้งหมด (`devices`) |
| 5 | `smart` | **มี Smart Home แต่ไม่มีกล้อง** | Safe/Info + ชิปไฟ/ปลั๊ก/ประตู (ไม่มีชิปกล้อง) | **ซ่อน** (ไม่บังคับแสดงกรอบกล้องว่างขนาดใหญ่) | Grid อุปกรณ์ทั้งหมดที่มี | การ์ดแนะนำขนาดกะทัดรัด: "เพิ่มกล้องเพื่อดูภาพจากบ้าน" |
| 6 | `offline` | **มีกล้องหรืออุปกรณ์ Offline** | **Warning (Amber):** "ข้อมูลบ้านไม่ครบ" + จำนวนอุปกรณ์ออฟไลน์ (ห้ามแสดงคำว่าปลอดภัย) | หากกล้องหลัก Offline → แสดง Placeholder ออฟไลน์ + ปุ่ม Retry | การ์ดอุปกรณ์ออฟไลน์แสดงสถานะ "ออฟไลน์" + ปิดสวิตช์ | ปุ่ม **"ตรวจสอบอีกครั้ง"** (Retry) |
| 7 | `alert` | **มีเหตุการณ์ผิดปกติ / แจ้งเตือนสำคัญ** | **Critical (Red):** "มีเหตุที่ต้องตรวจสอบ" + ชื่ออุปกรณ์ที่เกิดเหตุ (เช่น เซ็นเซอร์ควัน / น้ำรั่ว) | แสดงตามอุปกรณ์ที่มี | อุปกรณ์ที่เกิดเหตุแสดงป้าย Critical ชัดเจน | ปุ่ม **"ดูเหตุการณ์"** → `notifications` |
| 8 | `loading` | **สถานะข้อมูลไม่ครบ / กำลังโหลด** | **Warning/Neutral:** "กำลังตรวจสอบข้อมูล · ยังไม่สามารถยืนยันสถานะได้" | แสดง Skeleton / กำลังโหลด | ซ่อนหรือรอโหลดเสร็จ | ปุ่ม **"ตรวจสอบอีกครั้ง"** (หรือรอจำลองโหลด) |

---

## 2. Central Mock State Schema
ทุกหน้าจอ (`home`, `devices`, `detail`, `live`, `allcams`, `notifications`, `settings`, `add`) อ้างอิง `Store` เดียวกัน:

```javascript
state = {
  homeName: "บ้านของฉัน",
  rooms: ["ห้องนั่งเล่น", "หน้าบ้าน", "ห้องนอน", "ห้องครัว"],
  members: ["ฉัน (เจ้าของบ้าน)"],
  devices: [
    // Supported types ONLY: 'camera' | 'bulb' | 'lock' | 'plug' | 'smoke' | 'leak'
    { id, type, name, room, online, on, brightness, locked, triggered, photo, lastSeen }
  ],
  events: [
    { id, deviceId, type, text, textEn, critical, read, at }
  ],
  prefs: {
    alerts: true,
    language: "th", // 'th' | 'en'
    dark: false,
    large: false
  },
  loading: false,
  failNext: false, // Controlled by Prototype Lab outside phone frame
  pendingId: null,
  liveSession: { sound: false, talk: false, zoom: 1 },
  nextId: 100
}
```

---

## 3. State Consistency & Feedback Rules
1. **Single Source of Truth:** เมื่อปิดไฟบนหน้า `devices` หรือ `detail` ตัวเลข `ไฟเปิด X ดวง` บน `home` และสถานะบนทุกการ์ดต้องอัปเดตทันที
2. **Command Lifecycle:** ทุกคำสั่งควบคุม (`toggle`, `brightness`, `lock`, `unlock`, `retry`, `pair`) ต้องผ่านสถานะ `Pending` → `Success` หรือ `Failure` (เมื่อเปิด `failNext` ใน Prototype Lab)
3. **No Fake Toast-Only Controls:** ห้ามใช้ Toast เพื่อหลอกว่าทำงานสำเร็จโดยไม่เปลี่ยน State
4. **Read vs Resolved:** การกดอ่านแจ้งเตือน (`read = true`) ใน `notifications` จะลด Unread Badge แต่ **ไม่ล้าง** `device.triggered` ของเซ็นเซอร์ควัน/น้ำรั่วจนกว่าเหตุจะคลี่คลายจริง
