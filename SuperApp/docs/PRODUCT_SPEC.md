# TrueX SuperApp — Product Specification (Phase 1)

<!-- SALES-DOC-SYNC -->
> **สถานะเอกสาร (26 พฤศจิกายน 2026):** เอกสารนี้เป็น Core baseline ที่ใช้กับ Prototype ปัจจุบัน; ขอบเขตเป้าหมายได้รับข้อกำหนดเพิ่ม Miniapp / Care, Digital Service และ Shopping แต่Phase 3–6 ผ่านแล้วและ A ถูกเลือก; Phase 7 พร้อมเริ่ม implementation.
> [Roadmap](DEVELOPMENT_ROADMAP.md) · [Sales Zones Blueprint](../../Compair/TrueX-SuperApp-Sales-Zones-Blueprint.html) · [Phase 3 IA & Home Strategy](TrueX-SuperApp-IA-and-Home-Strategy.html) · [Phase 4 Adaptive Content Strategy](TrueX-SuperApp-Adaptive-Content-Strategy.html) · [Phase 6 Final Blueprint](TrueX-SuperApp-Design-Evaluation-and-Final-Blueprint.html) · [Anti-Slop Design Gate](ANTI_SLOP_DESIGN_GATE.md)

**Version:** 1.0 (Evidence-Based Synthesis)  
**Stage:** Living Prototype (Frontend Interactive Mock State only — No Backend / IoT Hardware / Real Camera Stream)  
**Evidence Standard:** `[GT]` = Measured DOM/Click Ground Truth · `[SIM]` = Synthetic 100-Persona Model Output · `[REC]` = Design Recommendation · `[H]` = Unverified Hypothesis

---

## 1. Product Vision & Strategy
TrueX SuperApp รุ่นใหม่ถูกออกแบบจากการสังเคราะห์จุดแข็งและหลักฐานเชิงประจักษ์ของ Prototype ทั้ง 3 เวอร์ชัน (`Legacy`, `Current`, `Mockup V2`) ร่วมกับ `TrueX-Master-Findings` และ `TrueX-CrossAI-vs-Master-Report` (รวมการจำลอง 4 × 100 Personas) โดยมีเป้าหมายให้ **ลูกค้าใหม่ที่ไม่เคยใช้ Smart Home สามารถเข้าใจสถานะบ้าน เชื่อถือระบบ ควบคุมอุปกรณ์ และเพิ่มอุปกรณ์ชิ้นแรกได้ง่ายที่สุด**

แอปนี้ไม่ใช่ "Legacy 2.0", "Current 2.0" หรือ "Mockup V3" แต่เป็นการประกอบสถาปัตยกรรม **Awareness First + CCTV-First + Visual Calm + State Consistency** เข้าด้วยกันภายใต้ขอบเขตสินค้าจริงของ TrueX

---

## 2. Supported Product Lineup (Strict 6 Categories)
รองรับเฉพาะสินค้าจริงที่ TrueX จำหน่ายใน Core App Scope เท่านั้น:

| # | Category ID | ชื่อภาษาไทย | English Label | Core Capabilities (Mock) |
|---|---|---|---|---|
| 1 | `camera` | กล้องวงจรปิด | CCTV Camera | Live View (จำลอง), Switch Camera, Multi-Camera Grid, Sound Toggle, Push-to-Talk (จำลอง), Digital Zoom (1×/2×/3×), Snapshot/Event Log, Online/Offline + Retry |
| 2 | `bulb` | หลอดไฟอัจฉริยะ | Smart Bulb | On/Off Toggle, Brightness Slider (1–100%), Room Assignment, Online/Offline |
| 3 | `lock` | กลอนประตูดิจิทัล | Smart Digital Door Lock | Locked/Unlocked Status, Lock Action, Unlock with Confirmation Dialog, Command Success/Failure, Online/Offline |
| 4 | `plug` | ปลั๊กอัจฉริยะ | Smart Plug | On/Off Toggle, Online/Offline |
| 5 | `smoke` | เซ็นเซอร์ควัน | Smoke Sensor | Normal / Smoke Detected (Critical Alert), Event History, Online/Offline + Retry |
| 6 | `leak` | เซ็นเซอร์น้ำรั่ว | Water Leak Sensor | Normal / Water Leak Detected (Critical Alert), Event History, Online/Offline + Retry |

### Explicitly Excluded (Out of Scope)
- **ห้ามแสดงอุปกรณ์ที่ TrueX ไม่ได้ขาย:** เครื่องปรับอากาศ (AC), IR Remote, Smart Speaker, เครื่องวัดอุณหภูมิ, ความชื้น, PM2.5 Sensor `[GT: M07, CrossAI §1]`
- **ขอบเขต Core baseline (Phase 1):** ยังไม่แสดง Miniapp / บริการเสริมภายนอก เช่น AI Cloud Plus, Pet Care, Security Care, Elderly Care, Commerce/Coupons ใน Prototype ปัจจุบัน. ขอบเขต Sales ใหม่อยู่ใน Roadmap และ Sales Zones Blueprint; อนุมัติ A แล้ว; Phase 7 ยังไม่ได้ implement.
- **Scenes / Automation:** ลดความสำคัญออกจากหน้า Home (ไม่แย่งพื้นที่กล้องและสถานะบ้าน) และไม่ยึดสล็อตหลักบน Bottom Navigation `[REC: M08, Master §5]`

---

## 3. Core App Scope & 4 Primary Tasks
ขอบเขตหน้าจอ: Home, Navigation, CCTV Live View (+ Multi-Cam), Device Management & Control, Add Device (+ Onboarding / Empty State), Notifications, Settings

| Task | Description | Target Outcome |
|---|---|---|
| **T1** | เข้าใจสถานะบ้านภายใน 3 วินาที | เห็นสรุปสถานะที่ระบบตรวจสอบได้จริง (กล้องออนไลน์, ประตู, ไฟ/ปลั๊ก, เหตุผิดปกติ) ทันที Above the Fold โดยไม่อ้างว่า "บ้านปลอดภัย" หากมีอุปกรณ์ Offline หรือข้อมูลไม่ครบ `[GT/REC: M01, M03, M11]` |
| **T2** | เปิดดูภาพสดจากกล้อง CCTV | เข้าสู่หน้า Live View จำลองได้ใน 1 แตะจากหน้า Home พร้อมสลับกล้อง ดูหลายจอ เปิด/ปิดเสียง พูดคุย ซูมภาพ และ Retry เมื่อ Offline `[GT/REC: M09, A06]` |
| **T3** | ตรวจสอบและควบคุมอุปกรณ์ | ควบคุม หลอดไฟ ปลั๊ก กลอนประตู และตรวจสถานะเซ็นเซอร์ควัน/น้ำรั่ว ได้จริงจาก Home และ Devices โดย State อัปเดตตรงกันทุกหน้า `[GT/REC: M12, M19, A02]` |
| **T4** | เพิ่มอุปกรณ์ชิ้นแรก (Onboarding & Add) | เมื่อบ้านมี 0 อุปกรณ์ แสดง Onboarding CTA ชัดเจน; รองรับ 3 วิธี (QR, ค้นหาใกล้เคียง, เพิ่มเอง) เฉพาะ 6 หมวด ตั้งชื่อ/เลือกห้อง และเพิ่มเข้า Mock State จริง (พร้อมจำลองสำเร็จ/ล้มเหลว) `[GT/REC: M21, A01, A07]` |

---

## 4. Non-Negotiable Native App & Accessibility Rules
1. **No Pinch-Zoom Dependency:** ตัวแอปจะพัฒนาเป็น Native App จึงไม่พึ่งการซูมหน้าแอปเพื่อแก้ปัญหาตัวเล็ก `[M27]` (ซูมได้เฉพาะภาพวิดีโอจากกล้อง CCTV เท่านั้น)
2. **Minimum Touch Target:** ทุกปุ่มและจุดแตะต้องมีขนาดไม่น้อยกว่า **44 × 44 logical px** ทั้งกว้างและสูง `[M05, M27]`
3. **Typography:** หลีกเลี่ยงฟอนต์เล็กกว่า **12px** (Body 14–15px, Metadata ขั้นต่ำ 12px) และรองรับการปรับขนาดตัวอักษรใหญ่ (Large Text / Dynamic Type) `[M06, M27]`
4. **Contrast:** ข้อความปกติผ่านเกณฑ์ **WCAG AA ≥ 4.5:1** ทั้ง Light Mode และ Dark Mode `[M18, A03]`
5. **No Color-Only Status:** สถานะสำคัญทุกจุดต้องมีทั้ง **ข้อความ (Text Label) + ไอคอน/รูปทรง + สี** ห้ามใช้สีเพียงอย่างเดียว `[T3 V2 Plug finding]`
6. **Visual Calm & Hierarchy:** ลด Gradient, Glassmorphism, Backdrop Blur และ Shadow ที่ฟุ่มเฟือย ใช้พื้นผิวขาว/เทา/แดง TrueX ที่นิ่งและคมชัด `[M18, Master §5]`
7. **Thai-First with Optional EN:** ภาษาไทยชัดเจน 100% เป็นค่าเริ่มต้น (ไม่มีศัพท์อังกฤษกำกวม เช่น QHD/IR/Peace.) พร้อมตัวเลือกสลับภาษา English ใน Settings สำหรับ Non-Target / Expat `[M04, A04]`

---

## 5. Evidence & Limitations Notice
- รายงาน 100 Personas ทั้ง 4 ฉบับ (`Original`, `GPT Live`, `Buffy`, `GLM`) เป็น **Synthetic Simulation (`[SIM]`)** ไม่ใช่การทดสอบกับมนุษย์จริง 400 คน
- การเปรียบเทียบความยาวหน้าจอและสัดส่วนระหว่าง Legacy/Current (`390×844`) กับ Mockup V2 (`360×780`) ใช้ **Normalized Ratio** เท่านั้น ไม่เทียบพิกัดพิกเซลข้ามกรอบ
- Living Prototype นี้จำลองสถานะฝั่ง Frontend เท่านั้น การยืนยัน Task Time และ Usability จริงยังต้องทดสอบกับผู้ใช้จริง 5–8 คนในขั้นถัดไป `[H: Master §7]`
