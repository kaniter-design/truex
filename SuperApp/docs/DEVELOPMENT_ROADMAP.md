# TrueX SuperApp — Development Roadmap

**สถานะ:** Working plan / รอ Review ทีละ Phase
**Last sync:** 26 พฤศจิกายน 2026 — Phase 2 blueprint จัดทำแล้ว; Phase 3 อนุมัติแล้ว; Phase 4 อนุมัติแล้ว; Phase 5 เลือก A · Utility First แล้ว; Phase 6 ผ่านตามการเลือก A ของเจ้าของโครงการ; Phase 7 implemented; Phase 7.1 Visual Craftsmanship implemented; owner positive feedback; 7.1g Visual Final Pass implemented; 7.1h–7.1k plan approved; Ionic trial rolled back by owner decision; vanilla implementation retained; Phase 8 pre-refinement baseline รอ refresh; เพิ่ม Anti-Slop Visual Design Gate; Core prototype และ QA baseline คงเดิม; เพิ่ม Executive HTML Presentation เป็น deliverable บังคับ Phase 8.  
**วันที่จัดทำ:** 26 พฤศจิกายน 2026  
**ขอบเขตล่าสุด:** Core Smart Home + Miniapp / Care + Digital Service + Shopping

## 1. เป้าหมาย

สร้าง TrueX SuperApp ที่รวมจุดแข็งของ Legacy, Current และ Mockup V2 โดยรักษาคุณภาพ UX, Visual Design, ความน่าเชื่อถือของสถานะอุปกรณ์ และรองรับเป้าหมายของทีม Sales อย่างเป็นธรรมชาติ ไม่ใช่การเพิ่มโฆษณาลงในแอปควบคุมบ้านโดยไม่มีลำดับความสำคัญ

Core App ปัจจุบันเป็นฐานสำหรับพัฒนาต่อ ไม่ต้องเริ่มใหม่ และยังไม่แก้ UI จนกว่า Phase 3–6 จะผ่านการ Review

## 2. Roadmap & Status

| Phase | งาน | Deliverable | สถานะ |
|---|---|---|---|
| 1 | UX Research & Evidence Synthesis | CrossAI Report, Master Findings | เสร็จแล้ว: หลักฐาน Core App |
| 2 | Sales Requirements Integration | Service & Commerce Blueprint | จัดทำแล้ว: ข้อเสนอรอการยืนยันทางธุรกิจ |
| 3 | Information Architecture & Home Strategy | [IA & Home Experience Strategy](TrueX-SuperApp-IA-and-Home-Strategy.html) | อนุมัติแล้ว 26 พ.ย. 2026 |
| 4 | Adaptive Content Strategy | [Home Content & State Matrix](TrueX-SuperApp-Adaptive-Content-Strategy.html) | อนุมัติแล้ว 26 พ.ย. 2026 |
| 5 | Design Exploration | [Concept Lab](../concepts/index.html) + [Design Exploration](TrueX-SuperApp-Design-Exploration.html) | เลือก A · Utility First |
| 6 | Design Evaluation | [Comparative Review + Final Blueprint](TrueX-SuperApp-Design-Evaluation-and-Final-Blueprint.html) | อนุมัติทิศทาง A · ไม่ต้องอนุมัติซ้ำ |
| 7 | Implementation | [Interactive Living SuperApp](../index.html) | Implemented · Headless QA passed |
| 7.1 | Visual Craftsmanship | [Visual Craftsmanship Plan](VISUAL_CRAFTSMANSHIP_PLAN.md) + polished prototype + visual QA | Implemented · [Before/After + QA](TrueX-SuperApp-Visual-Craftsmanship.html) · owner feedback เชิงบวก · Final Pass implemented · 7.1h next |
| 7.1h | Design Simplification & Information Density | [Plan](COMPONENT_STANDARDIZATION_PLAN.md) · all-screen audit, density before/after | User approved proceeding |
| 7.1i | Design System & UX Pattern Standardization | [Component Quality Workflow](COMPONENT_QUALITY_WORKFLOW.md) · vanilla implementation | Complete (27 พ.ย. 2026) · 942/942 baseline + 7.1i targeted & 3-viewport audit passed; native/screen-reader testing outstanding |
| 7.1j | Interaction & Motion Polish | `css/craft.css`, `js/app.js`, `js/commerce.js`, `phase71j-stress-test.html` | Complete (27 พ.ย. 2026) · 8/8 stress & reduced-motion checks pass across 3 viewports |
| 7.1k | Final QA | [Integrated QA](TrueX-SuperApp-Integrated-QA.html) + `phase71k-qa-results.json` | Complete (27 พ.ย. 2026) · 942/942 baseline + 7.1i/7.1j passed across 3 viewports |
| 8 | QA & Final Handoff | [Integrated QA](TrueX-SuperApp-Integrated-QA.html) + [Handoff](DEVELOPER_HANDOFF.md) + [Executive Presentation](TrueX-SuperApp-Final-Presentation.html) | Refreshed 27 พ.ย. 2026 · รอ owner review; human/native validation outstanding |

## 3. Phase details

### Phase 1 — UX Research & Evidence Synthesis
- อ่านต้นแบบทั้ง 3 เวอร์ชันและรายงาน Master/Persona/CrossAI
- แยก observed evidence, synthetic simulation, recommendation และ hypothesis
- สังเคราะห์ Awareness First, CCTV-First, Task Success, State Consistency และ Accessibility
- **Gate:** หลักฐาน Core App พร้อมใช้เป็นฐาน; ไม่ตีความผลเดิมเป็นผลการขายจริง

### Phase 2 — Sales Requirements Integration
- นิยาม Miniapp / Care: Security Care, Pet Care, Elderly Care
- นิยาม Digital Service: สิทธิ์และแพ็กเกจ เช่น AI Cloud Plus
- นิยาม Shopping: สินค้า 6 หมวดที่ TrueX รองรับ โดย SKU และราคาต้องยืนยัน
- วิเคราะห์ตำแหน่งและความซ้ำซ้อนจากต้นแบบ
- **Gate:** Sales/Product ยืนยัน service portfolio, availability, destination และขอบเขตร้านค้า; ยังไม่ใช้ราคา/ข้อเสนอจากต้นแบบเป็นข้อมูลจริง

### Phase 3 — Information Architecture & Home Experience Strategy
- กำหนดความสัมพันธ์ Core App ↔ Care ↔ Digital Service ↔ Shopping
- เปรียบเทียบ 4 กับ 5 tabs; ประเมิน direct access, discoverability, 44px touch targets
- จัดลำดับ Home และตำแหน่งทั้ง 3 zone โดยไม่แทรกงานหลัก
- สร้าง Sitemap, User Journey และ entry/exit routes
- แยกการเปิดบริการที่มีสิทธิ์จากการสมัคร; แยก Add Device จากการซื้อ
- **Deliverable:** TrueX-SuperApp-IA-and-Home-Strategy.html
- **Gate:** ผู้ใช้โครงการอนุมัติ IA และทางเลือก Navigation ก่อน Phase 4

### Phase 4 — Adaptive Content Strategy
- สร้าง Matrix สำหรับ 8 Adaptive Home states + entitlement states
- กำหนด content priority, eligibility, recommendation logic, promotion deduplication
- ระบุสิ่งที่แสดง/ลด/ซ่อนเมื่อ offline, critical event หรือ loading
- กำหนด content budget แต่ละ zone และ fallback สำหรับ service unavailable
- **Deliverable:** TrueX-SuperApp-Adaptive-Content-Strategy.html
- **Gate:** อนุมัติว่าลูกค้าแต่ละกลุ่มเห็นอะไร ไม่เห็นอะไร และเมื่อใด

### Phase 5 — Design Exploration
สร้าง high-fidelity concept แยกจาก production prototype โดยใช้ fixtures, Design System และขอบเขตฟังก์ชันเดียวกัน

| Concept | แนวทาง |
|---|---|
| A — Utility First | งานควบคุมบ้านนำหน้า; 3 zones อยู่หลัง Core |
| B — Balanced SuperApp | ผสานทางเข้าบริการอย่างเป็นธรรมชาติและมี Hub |
| C — Adaptive Commerce | ปรับ content ตาม inventory, eligibility และสถานะลูกค้า |

- ไม่ตีความ Visual Calm ว่า UI ว่างเปล่าหรือ generic
- ใช้สินทรัพย์เดิม, TrueX CI, Typography, Component Craftsmanship
- **Deliverable:** High-fidelity concepts A/B/C + design rationale
- **Gate:** ผู้ใช้เลือกหรือสังเคราะห์แนวทางก่อนประเมิน; ยังไม่เขียนทับแอปเดิม

### Phase 6 — Design Evaluation
ประเมินแนวทางอย่างยุติธรรมใน 4 มิติ
- UX: task success, information hierarchy, mental model, cognitive load
- Visual: hierarchy, typography, spatial rhythm, component craftsmanship, perceived product maturity
- Business: service/product discovery, activation/purchase intent; ไม่สร้าง conversion rate สมมติ
- Trust: state consistency, accessibility, transparent eligibility, honest status
- ทดสอบ T1–T4 เดิม และ T5 Care, T6 Digital Service, T7 Shopping
- **Deliverable:** Comparative Design Review + Final Design Blueprint
- **Gate:** อนุมัติ final blueprint ก่อนเขียนโค้ด ไม่เลือกผู้ชนะด้วยความสวยหรือจำนวนฟีเจอร์เพียงอย่างเดียว

### Phase 7 — Implementation
- พัฒนาต่อจาก SuperApp ปัจจุบัน
- คงงาน Core, Central Mock State, 8 presets และ interaction เดิม
- เพิ่ม routes และ state ที่จำเป็นสำหรับ Sales เท่านั้น
- ไม่มีธุรกรรมเงินจริง, backend หรือ IoT integration ใน Living Prototype
- ใช้ approved catalogue และ entitlement data จำลอง
- **Deliverable:** Interactive SuperApp
- **Gate:** ผ่าน Functional Review และ Visual Design Review

### Phase 7.1 — Visual Craftsmanship
- ยกระดับ visual quality ของ A+ ที่ทำงานแล้ว ไม่รื้อ IA หรือเพิ่มฟีเจอร์
- ใช้ [Visual Craftsmanship Plan](VISUAL_CRAFTSMANSHIP_PLAN.md) และ Anti-Slop Gate; ตรวจ skill sources ก่อนใช้งานจริง
- เก็บ before/after, component reuse rationale, visual findings และ Headless regression
- **Gate:** เจ้าของโครงการ review ตัวแอปหลังปรับ ไม่ขออนุมัติ A ซ้ำ

### Phase 7.1h–7.1k — Simplification & UX Pattern Standardization
- [Approved plan](COMPONENT_STANDARDIZATION_PLAN.md): simplify, standardize using established UX guidelines, polish, QA.

### Phase 8 — QA & Final Handoff
- Headless Browser เท่านั้น; 360×780, 390×844, 430×932
- ตรวจ core regression, service/commerce flows, responsive, accessibility, state consistency
- ตรวจ visual quality จากภาพเรนเดอร์ ไม่ใช้ assertions เป็นเกณฑ์ความสวย
- เปรียบเทียบ Core density แยกจาก full Home density
- วางแผน usability test กับลูกค้าจริง; ไม่อ้างผลที่ยังไม่ได้ทดสอบ
- **Deliverable:** QA Report, README, Developer Specification, Design System update และ Executive HTML Presentation
- **Gate:** ผ่านการยอมรับของผู้ใช้โครงการ; ระบุข้อจำกัดก่อน native/backend integration


### Phase 8 additional deliverable — Executive Product Design Presentation
**Filename:** `TrueX-SuperApp-Final-Presentation.html`

จัดทำหลัง SuperApp Final ผ่าน Review และ QA โดยเป็น HTML presentation ที่สวยงาม เปิดอ่านได้โดยทีม Product, UX/UI, Sales, Engineering และผู้บริหาร โดยใช้ผลลัพธ์จริงของ Final Prototype ไม่สร้างข้อสรุปจาก mock หรือสมมติฐานที่ยังไม่ผ่านการตรวจสอบ

เนื้อหาบังคับ:
1. Executive summary — ปัญหาเดิม เป้าหมายใหม่ ข้อดีของ SuperApp และคุณค่าต่อลูกค้า/ธุรกิจ
2. Design evolution — Legacy, Current, Mockup V2 → research synthesis → design exploration → final; ภาพเปรียบเทียบและสิ่งที่เลือก/ไม่เลือก
3. Evidence-to-design traceability — เชื่อมแต่ละ Design Decision สำคัญกับรายงานต้นทาง, observed evidence, hypothesis, test และเหตุผลที่วางองค์ประกอบ ณ ตำแหน่งนั้น
4. Information Architecture, Navigation, Adaptive Home, CCTV-first, 3 Sales Zones — อธิบายบทบาท ลำดับ ความสัมพันธ์ และ trade-offs
5. Key screens / user journeys — ภาพจาก Final Prototype จริง, annotated callouts, before/after, T1–T7
6. Validation — Headless QA, accessibility, state consistency, visual review และ human testing เฉพาะที่เกิดขึ้นจริง; แยกผล synthetic personas จากผลจริง
7. Business value — discovery/activation/purchase intent และ guardrails; ไม่อ้าง conversion uplift หากไม่มีหลักฐาน
8. Limitations, remaining risks และ next steps ก่อน Native/Backend integration
9. Source index — ลิงก์เอกสารหลัก, ผลทดสอบ และ version/date เพื่อย้อนตรวจได้

Presentation ต้องอ่านง่าย มีลำดับเรื่องชัดเจน ใช้ TrueX CI, ภาพ/diagram/table ที่เหมาะสมและ responsive; ไม่ใช่รายงานยาวแบบ dump ข้อความ และไม่ใช้ Computer Use. เก็บ Decision Log, source references, screenshots และ QA evidence ตลอด Phase 3–8 เพื่อทำ presentation ได้ครบโดยไม่ต้องย้อนเดาเหตุผล.

**Acceptance:** ทุก claim สำคัญมีหลักฐานหรือระบุว่าเป็นข้อเสนอ/สมมติฐาน, ภาพและข้อมูลตรงกับ Final version, ไม่เปิดเผยข้อมูลจริงของลูกค้า, และผู้ใช้โครงการ review ก่อนส่งทีม.

## 4. Adaptive content — working principles

| Customer state | Priority |
|---|---|
| ยังไม่มีอุปกรณ์ | Onboarding และ Product Discovery |
| มีกล้อง | CCTV + บริการที่เกี่ยวข้อง |
| สมัครบริการแล้ว | ทางเข้าใช้งานบริการก่อน upsell |
| มีอุปกรณ์หลายประเภท | Device Management + related services |
| มีเหตุผิดปกติ | Alert & Recovery; พัก promotion |
| Offline | Troubleshooting และสถานะข้อมูลไม่ครบ |

รายละเอียดทั้งหมดจะถูกระบุใน Phase 4 โดยไม่เปลี่ยน Core App ในขั้นเอกสาร

## 5. กติกาการทำงานร่วมกัน

1. ทำทีละ Phase และส่งมอบเอกสารให้ Review ก่อนเริ่ม Phase ถัดไป
2. ทุก Design Decision ต้องมีเหตุผลรองรับ; แยก Ground Truth, Simulation, Recommendation และ Hypothesis
3. ไม่แก้ UI/Source Code ของ SuperApp จนกว่า Phase 3–6 จะผ่าน Review
4. ไม่แก้ไข Legacy, Current, Mockup V2 และรายงานต้นฉบับ
5. ใช้ SuperApp ล่าสุดเป็นฐาน ไม่รื้อระบบที่ผ่านการทดสอบโดยไม่จำเป็น
6. ไม่ใช้ Computer Use; QA ผ่าน Headless Browser เท่านั้น
7. รักษา Thai-first, CCTV-first, Touch Target ≥44px, ข้อความ ≥12px และ contrast ที่เหมาะสม
8. ห้ามใช้เหตุฉุกเฉินหรือสถานะ Offline เป็นโอกาสขาย; Core task ต้องไม่ถูกขัดขวาง
9. ไม่อ้าง Conversion หรือผล usability ของผู้ใช้จริงหากไม่มีการทดสอบจริง
10. Functional completeness เป็นขั้นต่ำ; Visual Design Excellence ต้องผ่านการ Review แยกต่างหาก

## 6. Source of truth

- [CrossAI vs Master Report](../../Compair/TrueX-CrossAI-vs-Master-Report.html)
- [Master Findings](../../Compair/TrueX-Master-Findings.html)
- [Sales Zones Blueprint](../../Compair/TrueX-SuperApp-Sales-Zones-Blueprint.html)
- [Legacy](../../index-legacy.html)
- [Current](../../index-current.html)
- [Mockup V2](../../mockup-v2.html)
- [SuperApp Design System](DESIGN_SYSTEM.md)
- [SuperApp QA baseline](QA_REPORT.html)
- [SuperApp Prototype](../index.html)

**Next action:** Proceed to 7.1j Interaction & Motion Polish → 7.1k Final QA → Phase 8 per [checkpoint](CHECKPOINT.md) and [workflow](COMPONENT_QUALITY_WORKFLOW.md). [Approved plan](COMPONENT_STANDARDIZATION_PLAN.md). ไม่ต้อง approve A ซ้ำ.

**Scope lock:** เอกสารนี้เป็นแผนการทำงาน ไม่ใช่การอนุมัติให้เริ่มแก้ UI หรือเพิ่มฟีเจอร์ทันที

## Visual quality gate (Phase 7–8)
ใช้ [Anti-Slop Visual Design Gate](ANTI_SLOP_DESIGN_GATE.md) เป็นเกณฑ์ป้องกัน generic AI aesthetics โดยอ้างอิง Impeccable และ Anthropic Frontend Design; ไม่เปลี่ยนแนว A ที่อนุมัติแล้ว. ตรวจภาพ Headless จริงพร้อม Functional QA และเก็บหลักฐานเพื่อ Final Presentation.







**Owner working preference (26 Nov 2026):** No Computer Use; headless tests. Do not capture screenshots merely to make previews; prefer structured results/logs and capture only if needed to investigate a visual issue or explicitly requested.
