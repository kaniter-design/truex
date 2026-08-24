# TrueX Smart Living — Design System Specification

เอกสารอ้างอิงมาตรฐานด้านดีไซน์, โทเคน, คอมโพเนนต์ และหลักการออกแบบ (Design System) สำหรับ **TrueX Smart Living Prototype**

---

## 1. 🎨 Design Principles & Theme Overview

TrueX Smart Living ใช้รูปแบบ **Modern Dark Dashboard (TrueX Dark Theme)** ที่ให้ความรู้สึกพรีเมียม ปลอดภัย ทันสมัย และช่วยขับเน้นสถานะของอุปกรณ์อัจฉริยะ (Smart Devices) และการแจ้งเตือนความปลอดภัย (AI Security Alerts) ให้โดดเด่นและชัดเจนที่สุด

### Core Principles
1. **Clarity over Clutter (ความชัดเจนสูงสุด):** ข้อมูลความปลอดภัยและสถานะบ้านสำคัญที่สุด ต้องมองเห็นและเข้าใจได้ภายใน 3 วินาทีแรก (Glanceable UI)
2. **Honest & Direct Status:** สถานะเปิด/ปิด หรือเหตุการณ์ผิดปกติต้องสะท้อนสภาพจริงของฮาร์ดแวร์ ทั้งข้อความ, สี, และภาพจำลองอุปกรณ์ (Active Glow)
3. **Single-Frame Hierarchy:** หลีกเลี่ยงการซ้อนกรอบหรือการ์ดซ้ำซ้อน เนื้อหาที่เป็นส่วนหนึ่งของจอให้แสดงแบบ Flat/Muted ผสมผสานอย่างกลมกลืน
4. **Authentic Context Imagery:** สตรีมกล้องและคลิปเหตุการณ์ต้องใช้ภาพบรรยากาศจริงในบ้าน (House-scene) เพื่อสร้างประสบการณ์ที่สมจริง ไม่ใช้ภาพสินค้าในกรอบสตรีม
5. **Dual Shell Parity:** โครงสร้าง Markup ระหว่าง `index.html` (Desktop Workbench with Simulator) และ `truexapp.html` (Mobile Standalone Shell) ต้องตรงกัน 100%

---

## 2. 🌈 Color System & Design Tokens

### 2.1 Brand & Accent Colors
| Token Variable | Hex Code | Purpose / Usage |
| :--- | :--- | :--- |
| `--app-brand` | `#ff0036` | TrueX Primary Red — ปุ่มหลัก (Primary CTA), Active states, Badge |
| `--app-brand-orange` | `#ff7700` | TrueX Secondary Orange — ไฮไลต์, Gradient pairs, Energy status |
| `--truex-violet` | `#7900d9` | AI Pet Care Service, Special AI Tags, Ambient highlights |
| `--truex-pink` | `#ff007a` | AI Security Service, Emergency highlight |

### 2.2 Dark Theme Surfaces & Neutrals
| Token Variable | Hex Code | Purpose / Usage |
| :--- | :--- | :--- |
| `--app-bg` | `#090d16` | Background หลักของหน้าจอ / Controller panel |
| `--chassis-bg` | `#111827` | พื้นหลังของ Mobile Chassis และ Header/Footer |
| `--card-bg` | `#1a2333` | พื้นหลังการ์ดอุปกรณ์, Section container, Alert widgets |
| `--card-bg-hover` | `#222f46` | สถานะ Hover / Active ของการ์ดและปุ่มกด |
| `--border-color` | `#222f46` | เส้นขอบระดับปกติ (Subtle hairline) |
| `--border-strong` | `#334155` | เส้นขอบสำหรับ Input, Active control, Focused state |

### 2.3 Semantic & Severity Colors
| Level | Text / Solid | Background Fill | Semantic Meaning |
| :--- | :--- | :--- | :--- |
| **P0 Critical** | `#ef4444` | `rgba(239, 68, 68, 0.15)` | ตรวจพบบุคคลแปลกหน้า, อาวุธมีด, ประตูด้านนอกถูกเปิดทิ้งไว้ |
| **P1 Warning** | `#f59e0b` | `rgba(245, 158, 11, 0.15)` | ผู้สูงอายุล้ม, พฤติกรรมสัตว์เลี้ยงผิดปกติ, หน้าต่างเปิดอยู่ |
| **P2 Info / Safe** | `#10b981` | `rgba(16, 185, 129, 0.15)` | อุปกรณ์ทำงานปกติ, เซนเซอร์ปิดสนิท, โหมดความปลอดภัยเปิดทำงาน |
| **Neutral / Muted** | `#94a3b8` | `rgba(148, 163, 184, 0.1)` | บันทึกประวัติการทำงาน, เวลา, รายละเอียดอุปกรณ์ |

---

## 3. ✍️ Typography & Spacing Scale

### 3.1 Font Family
```css
font-family: 'Prompt', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
```

### 3.2 Type Scale
* **Display / Hero Value:** `28px – 32px` (Semi-bold / Bold, เช่น ตัวเลขการใช้พลังงาน หรืออุณหภูมิแอร์)
* **Title Large (Screen Titles):** `18px – 20px` (Semi-bold, เช่น หัวข้อหน้าจอ, Bottom sheet title)
* **Title Medium (Card Titles):** `15px – 16px` (Medium / Semi-bold, เช่น ชื่ออุปกรณ์, ชื่อบริการ)
* **Body Regular:** `13px – 14px` (Regular / 400, ข้อความทั่วไป, คำอธิบายสถานะ)
* **Meta / Captions:** `11px – 12px` (Medium / 500, เวลา, แท็กบริการ, เปอร์เซ็นต์แบตเตอรี่)

### 3.3 Spacing Grid (8pt Baseline)
* `--space-1`: `4px` (Tight padding, Badge margins)
* `--space-2`: `8px` (Icon gaps, Item spacing)
* `--space-3`: `12px` (Card inner padding small, Button paddings)
* `--space-4`: `16px` (Standard container padding, Section gaps)
* `--space-5`: `20px` (Main scroll-body edge padding)
* `--space-6`: `24px` (Major section separators)

---

## 4. 🧩 Core Component Specifications

### 4.1 Mobile Chassis & Responsive Shell
- **Desktop Workbench:** แชสซีมือถือขนาดกว้างคงที่ `390px` พร้อมกรอบเงา (Glow shadow) และ Controller Panel ด้านซ้าย
- **Mobile (< 900px):** แชสซีปรับขนาดอัตโนมัติตามหน้าจอ (Fluid full width) และเลื่อน Controller Panel ไปไว้ด้านล่าง

### 4.2 Alert Zone Variants (4 สไตล์)
1. **แบบ 1: Banner Pill** — แถบแจ้งเตือนแนวนอนกระชับ พร้อมตัวบอกจำนวนและ Pager `‹ 1/N ›`
2. **แบบ 2: Aggregate Chips** — ชิปสรุปเหตุการณ์แยกตามประเภท (ความปลอดภัย, กล้อง, เซนเซอร์)
3. **แบบ 3: Stacked Deck** — การ์ดเรียงซ้อนแบบ Deck แสดงเหตุการณ์สำคัญที่สุดด้านบน
4. **แบบ 4: AI Live Marquee** — แถบเหตุการณ์สตรีมสด เลื่อนแบบไดนามิกพร้อมปุ่มดูคลิปด่วน

### 4.3 Device Cards (Grid & List View)
- **State Feedback:** เมื่อเปิดใช้งาน (`on: true` หรือ `power: true`) การ์ดจะสว่างขึ้น มีเส้นขอบ Accent และ Artwork จะมีเงาเรืองแสง (Active Glow)
- **Interactive Controls:** มีปุ่ม Toggle ด่วนตรงการ์ด หรือแตะที่ตัวการ์ดเพื่อเปิด Device Control Sheet

### 4.4 Service Source Tags (`.service-source-tag`)
- แสดงที่มาของเหตุการณ์ว่ามาจากบริการใด (เช่น `AI Security Alert` หรือ `AI Pet Care`)
- ปรับสีตาม Palette ของบริการ (ชมพูสำหรับ Security, ม่วงสำหรับ Pet Care)

---

## 5. 🛠️ State Management & Data Guidelines

- **Centralized Reactive State:** ตัวแปร `state` ใน `app.js` เป็น Single Source of Truth
- **Persistence:** ข้อมูลอุปกรณ์, สถานะไฟ, เซนเซอร์, และโหมดจำลอง (Simulations) ซิงค์ผ่านฟังก์ชัน `renderApp()`
- **Activity Logging:** ทุกการกระทำของผู้ใช้ (เปิด/ปิดไฟ, สลับห้อง, ปลดล็อก, เปิดซีน) จะถูกบันทึกลงใน Activity Timeline อัตโนมัติ
