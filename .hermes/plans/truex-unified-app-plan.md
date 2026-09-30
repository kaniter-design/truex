# TrueX App Foundation & Modular Architecture Plan
## แผนการเริ่มต้นสร้างโครงสร้างแอป TrueX แบบรวมศูนย์ (First Beginning)

เอกสารนี้กำหนดแผนการเริ่มต้นสร้างแอป TrueX จากศูนย์ในรูปแบบ **Modular Monolith** เพื่อรองรับทุกฟีเจอร์ในอนาคต (Camera Cloud, Feature 87: AI Security, Feature 92: Touchpoints ฯลฯ) ให้ทำงานเชื่อมโยงกันเป็นแอปเดียว โดยแปลงจาก Figma มาเป็นโค้ด HTML/CSS ที่สะอาดและได้มาตรฐาน

---

## 1. เป้าหมายหลัก (Core Objectives)

1. **One Unified App:** เป็นเว็บแอปพลิเคชันมือถือขนาด `393 × 852 px` ชุดเดียวที่เชื่อมต่อทุกหน้าจอและฟีเจอร์ได้จริง
2. **Zero Dependency on Messy Figma Code:** ไม่คัดลอกโครงสร้างพิกัดดิบจาก Figma ที่เละเทะ แต่สร้าง Component ใหม่ด้วย Flexbox + TrueX Design Tokens
3. **Plug-and-Play Feature Modules:** โครงสร้างรองรับการเพิ่มฟีเจอร์ใหม่ๆ ทีละชิ้นโดยไม่กระทบหน้าจออื่น
4. **AI-Friendly Architecture:** โครงสร้างโฟลเดอร์และไฟล์เข้าใจง่าย ชัดเจน ทำให้โมเดล AI ทุกระดับ (รวมทั้งโมเดลราคาประหยัด) อ่านบริบทแล้วทำงานต่อได้ทันทีโดยไม่หลุดกรอบ

---

## 2. โครงสร้างโฟลเดอร์เริ่มต้น (`D:\Works\TrueX\TrueXApp\App\`)

```text
D:\Works\TrueX\TrueXApp\App\
├── index.html                  <-- จุดเข้าใช้งานหลัก (Main App Shell + Controller)
├── README.md                   <-- เอกสารอธิบายโครงสร้างและวิธีรัน
│
├── shared\                     <-- สิ่งที่ทุกหน้าจอใช้ร่วมกัน (Design System & Core)
│   ├── css\
│   │   ├── tokens.css          <-- ตัวแปรสี, gradients, typography, shadows
│   │   ├── reset.css           <-- ล้างค่ามาตรฐานของเบราว์เซอร์
│   │   └── shell.css           <-- กรอบมือถือ (393x852), Header Bar, Bottom Navigation Bar
│   ├── js\
│   │   ├── app-state.js        <-- State กลาง (User Profile, Subscriptions, Quota)
│   │   └── router.js           <-- ระบบสลับหน้าจอ (Navigation & Sheet Controller)
│   └── assets\
│       ├── fonts\              <-- ฟอนต์ IBM Plex Sans Thai
│       └── icons\              <-- ไอคอนมาตรฐาน (Back, Close, Check, Dots, Nav Icons)
│
└── features\                   <-- พื้นที่พัฒนาแต่ละฟีเจอร์แบบอิสระ
    ├── home\                   <-- หน้าหลัก Home Hub (Entry จุดรวมทุกบริการ)
    │   ├── home.html / .js     <-- ส่วนแสดงกล้อง, สภาพอากาศ, Touchpoints
    │   └── home.css
    │
    ├── camera-cloud\           <-- โมดูล Camera Cloud (ดึง Logic ที่พิสูจน์แล้วจาก InApp)
    │   ├── cloud-detail.html   <-- หน้ารายละเอียด Standard/Pro
    │   ├── cloud-assign.html   <-- หน้าผูกสิทธิ์กล้อง (Quota tracking)
    │   └── cloud.css
    │
    ├── ai-security\            <-- โมดูล Feature 87 (LT - AI Security Care)
    │   ├── security-detail.html<-- หน้าแพ็กเกจ (99 บ. vs 139 บ. + Free Trial 7 วัน)
    │   └── security.css
    │
    └── touchpoints\            <-- โมดูล Feature 92 (Purchase Touchpoints & Banners)
        ├── banners.html        <-- จุดแตะซื้อบน Live view, Alert, และ Services
        └── banners.css
```

---

## 3. แผนการดำเนินงาน 4 สเต็ปแรก (Phase-by-Phase Execution)

### Step 1: สร้าง Core Shell และ Shared Tokens (วันแรก)
* **สร้าง Directory:** `D:\Works\TrueX\TrueXApp\App\` พร้อมโฟลเดอร์ย่อย `shared/` และ `features/`
* **ดึง Design Tokens สู่ `tokens.css`:**
  * สีแบรนด์: Gradient ส้ม-แดง-ม่วง (`#F7A41D`, `#ED1C24`, `#653DFF`)
  * ฟอนต์: `IBM Plex Sans Thai` และ `IBM Plex Sans`
  * ขนาด Canvas มือถือ: กว้าง `393px`, สูง `852px`, `border-radius: 40px` (Phone Mockup Frame)
* **สร้าง Base Shell ใน `index.html`:**
  * Status Bar ด้านบน (เวลา `9:41`, Battery, Wifi)
  * Viewport ตรงกลางสำหรับโหลดหน้าฟีเจอร์
  * Bottom Tab Bar ด้านล่าง (บ้าน, อุปกรณ์, บริการ, โปรไฟล์)

### Step 2: สร้างระบบจัดการ State และการเปลี่ยนหน้า (Router & State Hub)
* **`app-state.js`:** จัดการข้อมูลสิทธิ์กลาง เพื่อให้ทุกฟีเจอร์มองเห็นข้อมูลเดียวกัน:
  ```javascript
  const AppState = {
    user: { name: "ไข่ต้มพิฆาษ" },
    cameras: [
      { id: "c1", name: "Gen5Pro", room: "ห้องนั่งเล่น", model: "Gen5", cloud: null },
      { id: "c2", name: "กล้องห้องรับแขก", room: "ห้องรับแขก", model: "Gen4", cloud: null },
      { id: "c3", name: "กล้องห้องครัว", room: "ห้องครัว", model: "Outdoor", cloud: null }
    ],
    subscriptions: {
      cameraCloud: null,    // { tier: 'standard', quota: 2, cycle: 'month' }
      aiSecurity: null      // { bundleCloud: false, trialUsed: false }
    }
  };
  ```
* **`router.js`:** ควบคุมการเปิด-ปิดหน้าจอ (Modal Sheets / Full Screens) ผ่าน Hash หรือ Event Bus

### Step 3: วางหน้า Home (Entry Hub) และเชื่อม Feature 92 (Touchpoints)
* วางการ์ดกล้องและเมนูบริการดิจิทัลใน `features/home/`
* ใส่ **Purchase Touchpoints จาก Feature 92** เช่น:
  * จุดแตะซื้อบนการ์ดกล้องหน้า Home (ปุ่ม `...` และแบนเนอร์ส้มเตือนสิทธิ์)
  * Shortcut ในแถบ Digital Services

### Step 4: เชื่อมต่อ Feature 87 (AI Security Care) เข้าสู่ App
* แกะข้อมูลจาก Figma Feature 87 (`32825:53778`):
  * สกัด Text ภาษาไทย, ราคา, เงื่อนไข Free trial 7 วัน
  * ดาวน์โหลดไอคอน/ภาพประกอบ
* สร้างหน้าจอ `features/ai-security/security-detail.html`
* เชื่อมโยง: เมื่อกดป้าย AI Security จากหน้า Home หรือ Digital Services ให้เปิดหน้านี้ขึ้นมา พร้อมเช็กเงื่อนไขกล้องที่รองรับ

---

## 4. มาตรฐานทางเทคนิคสำหรับคนและ AI ที่มาทำต่อ (Developer Guidelines)

1. **ห้ามใช้ Inline Styles แบบกระจัดกระจาย:**
   * ใช้ CSS Classes ที่อิงตาม Semantic Token ใน `tokens.css`
2. **ห้ามใช้พิกัดสัมบูรณ์แบบลอย (No Blind Absolute Positioning):**
   * ใช้ Flexbox หรือ CSS Grid สำหรับจัดวางเนื้อหาภายในจอ `393 × 852 px`
3. **การเข้าถึง State ข้ามฟีเจอร์:**
   * ทุกฟีเจอร์ต้องอ่านและเขียนข้อมูลสถานะผ่าน `AppState` กลางเท่านั้น ห้ามสร้าง State จำลองแยกส่วน
4. **ความเข้ากันได้กับ Figma Tools:**
   * กรอบของแต่ละหน้าต้องมีขนาด `393 × 852 px` พอดีเสมอ เพื่อให้สามารถใช้ `mcp__figma__generate_figma_design` ยิงกลับเข้า Figma เป็น Flow ได้ทันทีทุกเมื่อที่ต้องการ