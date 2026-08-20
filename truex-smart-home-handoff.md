# TrueX Smart Home Handoff

## Project
- Workspace: `D:\Works\TrueX\TrueX`
- Plain HTML/CSS/JavaScript prototype. No React, build tool, server, backend, persistence, auth, or real device API.
- Workspace is not a Git repository.

## Current IA & Destinations
5 Bottom destinations:
1. **หน้าแรก (Home)**
2. **อุปกรณ์ (Devices)**
3. **AI (Assistant)**
4. **ประวัติ (Activity)**
5. **บริการเสริม (Add-ons & Services)**

### Home Structure (Strict Order):
1. Conditional Security Alert Banner
2. **First-run Setup Card** (แสดงเฉพาะตอน Initial state: "เชื่อมต่อบ้านของคุณกับ TrueX" + ปุ่มสแกน QR, ค้นหาใกล้เคียง, เพิ่มเอง)
3. Compact Top Glance Chips (แสดงเฉพาะเมื่อมี capability ที่รองรับ: Security, Lights, Climate, PM2.5)
4. Quick Scenarios (แสดงเมื่อมีอุปกรณ์ที่ควบคุมได้)
5. Primary Camera Hero (แสดงเมื่อมีกล้องเชื่อมต่อ)
6. Favorite Devices
7. Custom Home Environment Widgets (`#homeWidgets` พร้อมปุ่ม "แก้ไข" ปรับแต่ง add/remove)
8. Digital Service Gallery
9. Product Gallery (เต็มความกว้างขอบจอ สีแดง TrueX `#ff1744`, รูปสินค้าไร้เงา)

---

## State Simulation Presets (Controller Region)
แผงควบคุมด้านซ้ายมีระบบจำลอง 2 โหมด:
1. **Initial state (First-Run)**:
   - จำลองผู้ใช้เพิ่งเปิดแอปครั้งแรก ไม่มีอุปกรณ์ใดๆ เชื่อมต่อ
   - ซ่อน Glance chips, Camera hero, Favorites, Scenarios, Widgets
   - หน้าแรกแสดงเป็น Setup Home พร้อม CTA "+ เพิ่มอุปกรณ์"
   - แท็บ AI และ Activity แสดงข้อความต้อนรับและพร้อมเริ่มใช้งาน
   - Controller ปิดการทำงานของปุ่มสั่งการฮาร์ดแวร์ชั่วคราว
2. **Full state (Connected Demo)**:
   - แสดงอุปกรณ์จำลองครบถ้วน (กล้อง 3 ตัว, ไฟ 2 ดวง, แอร์, เซนเซอร์)
   - ปลดล็อกการควบคุมทุกฟังก์ชันแบบเรียลไทม์

---

## Latest UI/UX Refinements (Current Session)

### 1. Device Cards (`.device-card`)
- **Visual Style**: การ์ดไร้เส้นขอบ (`border: none;`), พื้นหลังสีเทาอ่อนนุ่มนวล `#f8fafc` เท่ากันทั้ง 2 สถานะ
- **Hero Artwork (~75% Visible, 90% Height)**:
  - ด้านซ้ายของการ์ดมีภาพสินค้า 3D Cutout ขนาดใหญ่ (`height: 90%`) ชิดซ้ายและล้นขอบเล็กน้อยเพื่อให้เห็นตัวสินค้า ~75%
  - เมื่อเปิด (`is-active`): รูปสินค้าสว่างคมชัด 100%
  - เมื่อปิด (`inactive`): รูปสินค้าหรี่ Opacity 0.35 + Grayscale
- **Frosted Glass Info Capsule (`.dev-card-info`)**:
  - กล่องข้อความด้านล่างเป็นกระจกฝ้าโปร่งแสง (`backdrop-filter: blur(16px) saturate(180%); background: rgba(255,255,255,0.45);`)
  - เว้นระยะห่างจากขอบการ์ดแม่ 6px รอบด้าน (ซ้าย, ขวา, ล่าง) ดูกว้างเต็มฐานการ์ด
  - ไร้ไอคอนเล็กด้านบน (เอา `.dev-icon-box` ออก) คงเหลือเฉพาะสวิตช์ Toggle สีแดง TrueX (`#ff1744`) มุมขวาบน

### 2. Add-ons Tab (`#pane-addons`)
- **Hero Ecosystem Banner (`.addon-hero-card`)**: Gradient TrueX พรีเมียม
- **Network & Connectivity (2-Col Grid)**: Matter & Thread (พร้อมใช้), Zigbee Hub (สแตนด์บาย)
- **Digital Services (Grouped Single Card)**:
  - รวม 3 บริการในการ์ดใบเดียวพร้อมเส้นคั่น:
    1. `AI Security Care` (แนะนำ • ตรวจจับความผิดปกติ แจ้งเตือน 24 ชม.)
    2. `AI Pet Care` (ยอดนิยม • ติดตามกิจกรรมและพฤติกรรมสัตว์เลี้ยง)
    3. `AI Elderly Care` (สุขภาพ • ดูแลความปลอดภัยและตรวจจับการหกล้ม)
- **TrueX Solutions (2x2 Bento Grid)**:
  - `X Home` (ดูแลบ้าน)
  - `X Entertainment` (ความบันเทิง)
  - `X Utility` (ประหยัดพลังงาน)
  - `X Shopping` (ช้อปสุดคุ้ม)

### 3. Motion & Transitions (Emil Kowalski Guidelines)
- กำจัด `transition: all` ออกทั้งหมด แทนที่ด้วย property-specific transitions
- กำหนด Motion Tokens: `--ease-out`, `--ease-drawer`, `--motion-fast: 150ms`, `--motion-standard: 180ms`
- กัก Hover effects ให้อยู่เฉพาะ `@media (hover: hover) and (pointer: fine)`
- รองรับ `@media (prefers-reduced-motion: reduce)` อย่างถูกต้อง

### 4. Brand Palette & Imagery Rules
- ห้ามใช้สีส้มเก่า (`#f04e23`, `#d93d14`, `#ff6a00`, `#ff7800`)
- TrueX Palette: `#ff007a`, `#ff1744`, `#ff3b16`, `#7900d9`
- UI Font: `IBM Plex Sans Thai` | Telemetry: `JetBrains Mono`
- ห้ามใช้ `Better Together` กับ UI
- กล้อง Camera Feed ต้องใช้ House scene preview เสมอ ห้ามเอารูปสินค้าตัวกล้องไปใส่ในช่อง Feed

---

## Verification State
- `node --check app.js` ผ่าน
- HTML parse ผ่าน
- ไม่พบสีเก่าตกค้างใน primary files
- Responsive ทดสอบผ่านที่ 320px, 375px, 390px, 768px, 1920px

## Suggested Skills for Next Agent
- `design-audit`: ตรวจสอบ UX hierarchy, accessibility, และ consistency
- `frontend-ui-engineering`: ตรวจสอบ component behavior และ state transitions
- `browser-testing-with-devtools`: ทดสอบบนเบราว์เซอร์จริง
- `impeccable`: ขัดเกลา visual polish และ micro-details
