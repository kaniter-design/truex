# Design Decisions & Source Code Reuse Matrix

<!-- SALES-DOC-SYNC -->
> **สถานะเอกสาร (26 พฤศจิกายน 2026):** การ REMOVE/DISCARD ด้าน commercial ในตารางเดิมหมายถึง Core scope หรือ placement ที่รบกวนงานหลัก ไม่ใช่การปฏิเสธ Sales requirements ใหม่. Reuse/Refactor เฉพาะส่วนที่เหมาะสมได้เสนอใน Phase 3 และจะตรวจสอบต่อใน Phase 4–6.
> [Roadmap](DEVELOPMENT_ROADMAP.md) · [Sales Zones Blueprint](../../Compair/TrueX-SuperApp-Sales-Zones-Blueprint.html) · [Phase 3 IA & Home Strategy](TrueX-SuperApp-IA-and-Home-Strategy.html) · [Phase 4 Adaptive Content Strategy](TrueX-SuperApp-Adaptive-Content-Strategy.html) · [Phase 6 Final Blueprint](TrueX-SuperApp-Design-Evaluation-and-Final-Blueprint.html) · [Anti-Slop Design Gate](ANTI_SLOP_DESIGN_GATE.md)

## 1. Evidence Synthesis (Keep / Improve / Remove / Create / Validate)

| Domain | KEEP (จุดแข็งที่มีหลักฐาน) | IMPROVE / REMOVE (แก้หรือตัด) | CREATE (สิ่งที่ยังขาด) | VALIDATE (สมมติฐาน `[H]`) |
|---|---|---|---|---|
| **Home Hierarchy** | Legacy: แถบสรุปสถานะบนสุด `[GT: M01]`<br>Current: CCTV ขึ้นก่อนเหนือพับ `[GT: M09, A06]`<br>V2: Layout กระชับ 1–1.5 จอ `[GT: M02]` | **Remove:** AC/IR/PM2.5/Temp `[M07]`, Cloud/Pet upsell `[M22]`, Scenes เด่นบน Home `[M08]`<br>**Improve:** ห้ามขึ้น "บ้านปลอดภัย" เมื่อ Offline/มีเหตุ `[M11]` | **Adaptive Home (8 States):** ปรับเนื้อหาตามอุปกรณ์ที่มีจริง + สถานะจริง `[REC]` | `[H1]` การวาง Status → 1 Primary Camera (+Switch) → Top Devices ช่วยให้ทำ T1–T3 เร็วกว่าเรียงกล้อง 3 จอ |
| **CCTV Live & Multi-Cam** | Current: เข้า Live ใน 1 แตะ `[GT: T2 80–89% SIM]`<br>Legacy: แนวคิดกล้องหลัก + ตัวสลับกล้อง `[REC: M25]` | **Improve:** ขยายปุ่ม Expand/Play/Back ให้ ≥ 44×44px (เดิม 24×24 / 32×32 / 36×36) `[M05]`<br>**Remove:** กล้อง 3 ใบแนวตั้งดันอุปกรณ์หลุดจอ `[M02]` | **Simulated Controls จริง:** เปิด/ปิดเสียง, พูดคุย (PTT toggle + indicator), ซูม 1×/2×/3×, ดูหลายจอ (Multi-Cam Grid), Retry เมื่อ Offline | `[H2]` ปุ่มสลับกล้อง + ดูหลายจอ ตอบโจทย์บ้านมีหลายกล้องโดยไม่ทำให้หน้า Home ยาวเกิน 1.5 จอ |
| **Devices & Control** | Legacy/Current: แท็บ "อุปกรณ์" โดยตรง + สวิตช์ไฟมีข้อความยืนยัน `[GT: M19]`<br>V2: Room Filter Pills + การ์ดโค้งมนสะอาด `[GT: M24]` | **Remove:** อุปกรณ์นอก 6 หมวด (AC, Speaker, IR) `[M07, M13]`<br>**Improve:** V2 Plug toggle ที่ใช้สีอย่างเดียว `[Buffy T3]`, Room tabs ที่ล้นขอบ/แตะไม่เปลี่ยน `[M15]` | **ครบ 6 หมวดจริง:** Bulb (+Brightness), Plug, Digital Door Lock (+Confirm Unlock Modal), Smoke & Water Leak Sensors + State ตรงกันทุกหน้า `[M12, A02]` | `[H3]` การแยก Room Filter + Category Filter บนหน้า Devices ทำให้หาอุปกรณ์เจอแม้มีหลายห้อง |
| **Add Device & Empty State** | Current: 0-Device Onboarding + 3 วิธี (QR / ใกล้เคียง / เพิ่มเอง) `[GT: M21]`<br>V2: Device Catalogue ครบหมวด `[GT: A01]` | **Improve:** รวมขั้นตอนจาก 5 จอให้กระชับและชัดเจน; ตัด TrueID Login Mock ที่ขวางการทดสอบ Pairing `[A07]`<br>**Remove:** ตัวเลขค้าง "11 รายการ" ตอนบ้านว่างของ Legacy `[GT: Buffy]` | **Dedicated Add Flow:** เลือก 3 วิธี → แสดงเฉพาะ 6 หมวดจริง → ตั้งชื่อ & เลือกห้อง → จำลอง Pairing (สำเร็จ/ล้มเหลว/Retry) → เพิ่มเข้า State จริง | `[H4]` ปุ่ม "+ เพิ่ม" ที่มีข้อความกำกับบน Header + Empty Hero CTA ลดอาการสับสนของลูกค้าใหม่ |
| **Notifications** | Legacy/Current: Alert Hub + ตัวกรอง + ปุ่มปิด ≥44px `[GT]`<br>V2: แยกแจ้งเตือนตามอุปกรณ์ `[A05]` | **Remove:** ข้อความขาย Cloud/Pet Care ที่ปะปนใน Feed `[M22]` | **Event Center:** กรองตาม ยังไม่อ่าน / ประเภท / อุปกรณ์, แสดง Read/Unread, หน้า Event Detail ที่กดดูอุปกรณ์ต้นทางได้, Empty state เมื่อไม่มีแจ้งเตือน | `[H5]` การแยกสถานะ "อ่านแล้ว" ออกจาก "เหตุการณ์ยังไม่คลี่คลาย" ป้องกันการเข้าใจผิดว่าเหตุอันตรายจบแล้ว |
| **Settings** | Legacy/Current: เมนูจัดการบ้าน ห้อง ภาษา หน้าจอ การแจ้งเตือน `[GT]` | **Remove:** รายการพาณิชย์/คูปอง/TrueID TV แบบ V2 `[Buffy]` | **Working Sub-routes:** จัดการชื่อบ้าน, เพิ่ม/ลบห้อง, เพิ่มสมาชิก, ทางลัดจัดการอุปกรณ์, ตั้งค่าแจ้งเตือน, **สลับภาษา ไทย/EN**, Dark Mode, Large Text | `[H6]` การมีสลับภาษา TH/EN จริงช่วยให้ Non-Target (Expat) ใช้งานได้โดยไม่กระทบผู้ใช้ไทย |
| **Navigation** | Legacy/Current: มีแท็บ "อุปกรณ์" ตรงบน Bottom Nav `[GT]`<br>V2: 4 แท็บสะอาดตา `[REC: M24]` | **Remove:** แท็บ AI และ แท็บ คำสั่งด่วน (Scenes) ออกจาก Bottom Nav หลัก `[M08, M24]` | **4 Task-First Tabs:** `หน้าแรก` · `อุปกรณ์` · `แจ้งเตือน` (พร้อม Badge) · `ตั้งค่า` | `[H7]` Bottom Nav 4 แท็บลด Cognitive Load และครอบคลุมงานหลักได้ดีกว่า 5 แท็บ |
| **Visual System & A11y** | Current/Legacy: โทนขาว-เทา-แดง TrueX (`#ff1744` / `#db0d34`), `IBM Plex Sans Thai`, `JetBrains Mono` `[GT: M18]`<br>V2: Card geometry & whitespace `[GT]` | **Remove:** Gradient 12 จุด & Backdrop Blur 29–32 ชั้น `[M18]`, ฟอนต์ `<12px` (เดิม 36–69%) `[M06]`, ปุ่ม `<44px` (เดิม 47–87%) `[M05]`, Demo FAB ที่บังจอ `[M17]` | **Accessible Token Set:** `#db0d34` primary button (5.10:1 with white), ตัวอักษร ≥ 12px ทุกจุด, เป้ากด ≥ 44×44px, Demo Lab แยกนอกกรอบ `.phone` | — (ตรวจวัดเชิงวัตถุวิสัยด้วย Headless Browser) |

---

## 2. Source Code Reuse Matrix

วิเคราะห์จาก Source Code ต้นฉบับ: `index-legacy.html`, `index-current.html`, `styles.css`, `mockup-v2.html` (Read-Only References)

| Source File | Component / Logic / Asset | Classification | Rationale & Action |
|---|---|---|---|
| `index-current.html` & `styles.css` | CSS Design Tokens (`--space-*`, `--font-sans`, `--font-mono`, `--truex-app-accent-hover: #db0d34`, `--sev-*`, Light/Dark surface tokens) | **REUSE** | Contrast สูงและสอดคล้อง TrueX CI; นำมาเป็นฐานของ `css/tokens.css` และปรับ `--text-sm` เป็น `12px` ขั้นต่ำ |
| `assets/` (Current/Legacy) | `logo.png`, `fonts/BetterTogether-*.woff2`, `products/device-bulb.png`, `products/device-camera-cube.png`, `products/device-camera-5pro.png`, `products/smoke-detect.png` | **REUSE** | ใช้ภาพสินค้าจริงเฉพาะหมวดที่ TrueX ขาย; **DISCARD** ภาพ `ac.png`, `speaker.png`, `truex-ir-remote.jpg`, `banner-service-*` |
| `mockup-v2.html` (embedded assets) | ภาพจำลองกล้อง (`cam_live.webp`, `door_person.webp`, `cat_wide.webp`) และภาพ `plug.webp` | **REUSE** | เป็นภาพฉากบ้านจริง (authentic house-scene) และภาพปลั๊กจริงที่ขาดใน Current/Legacy |
| `index-legacy.html` | `getSecurityStatus()` & Top Summary Bar concept | **REFACTOR** | นำแนวคิดสรุปสถานะบ้าน+อุปกรณ์มาเขียนใหม่ให้ผูกกับ Central State จริง และห้ามแสดง "ปลอดภัย" เมื่อมีอุปกรณ์ Offline/Triggered |
| `index-current.html` | `renderCamera()`, `setupCamPlayButtons()`, `openClipTheaterModal()`, `handleAddDeviceRequest()` | **REFACTOR** | นำแนวคิด CCTV-First และ Add 3 วิธีมาปรับโครงสร้างใหม่ ขยายปุ่มเป็น ≥44px และรวมศูนย์ State |
| `mockup-v2.html` | `renderDevices()` Room Filter & Card Geometry, `renderNotif()` Alarm by Device | **REFACTOR** | นำแนวคิด Room Pills, 2-col compact card และ Device Event Filter มาเขียนใหม่ด้วยภาษาไทย + ข้อความสถานะ + Contrast ≥4.5:1 |
| `index-legacy.html` / `index-current.html` | Dual-array state (`state.cameras` + `state.connectedDeviceIds` แยกกัน) & hardcoded header chips | **REBUILD** | สร้าง Central State Store เดียว (`Store`) ที่ทุกหน้าอ่านและอัปเดตตรงกัน |
| `index-current.html` / `index-legacy.html` | `renderHomeCameraUpsell()`, `renderMiniApps()`, `renderAirConditionerModal()`, Energy widget, Demo Controller `.ctrl-fab` | **DISCARD** | อยู่นอกขอบเขต Core App / สินค้าที่ไม่ได้ขาย / Demo FAB บังหน้าจอแอป |
| `mockup-v2.html` | `renderPanel()`, `pSurvey()`, `fitPhone()`, Toast-only card taps, AC/IR/Tuya catalogue items, Commercial profile rows | **DISCARD** | Demo environment & Toast หลอก & สินค้านอกขอบเขต |

---

## 3. Evidence Reconciliation Across Compair Reports
- **Original vs Live Discrepancy:** รายงาน `Original` ระบุว่า V2 Add Device กดไม่ไปต่อ (`T4=0%`) และ Legacy toggle ไม่ทำงาน (`T3=0%`) แต่ `GPT Live` และ `Buffy` ยืนยันว่า V2 มีเส้นทาง Add → Catalogue จริง และ Legacy/Current สวิตช์ไฟทำงานจริง ดังนั้นจึงบันทึกเป็น **Conditional / Coverage-dependent** ไม่ตัดทิ้ง
- **Viewport Normalization:** `GLM` วัด V2 ที่ `390×844` แทนที่จะเป็น `.phone` `360×780` ตามโจทย์ จึงห้ามนำพิกัดหรือค่าดิบของ `GLM` มาปนโดยไม่ Normalize
- **Synthetic Simulation Caution:** ตัวเลข Pass Rate จาก 4×100 Personas (`Original`, `GPT Live`, `Buffy`, `GLM`) เป็นผลจากแบบจำลองเชิงกฎ (deterministic/heuristic models) ไม่ใช่การทดสอบผู้ใช้จริง 400 คน จึงใช้เพื่อระบุ Pain Points และความเสี่ยงเชิงทิศทางเท่านั้น ไม่ใช้อ้างอิงนัยสำคัญทางสถิติของประชากร

## Owner decision — 26 November 2026
Ionic Framework selected as the sole component library; use mobile-first standardized behavior with TrueX visual identity. Follow 7.1h simplification → 7.1i standardization → 7.1j interaction/motion → 7.1k final QA. Current application remains vanilla HTML/CSS/JS; no migration or installation performed during sync. [Approved plan](COMPONENT_STANDARDIZATION_PLAN.md).

## Superseding decision — 26 November 2026
Owner chose to remove the Ionic trial and return to existing HTML/CSS/vanilla JS. Prior Ionic selection is superseded. UX feedback standardization remains pending.

## Component workflow decision — 26 November 2026
Owner agreed to use Frontend UI Engineering and Web Accessibility as candidate skill guidance, with Impeccable for visual review and W3C APG as a behavioral reference. Preserve vanilla stack and headless-only testing. Skills not installed or run; inspect compatibility before use. See [workflow](COMPONENT_QUALITY_WORKFLOW.md).
