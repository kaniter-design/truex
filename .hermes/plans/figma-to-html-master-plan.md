# Master Plan: แปลง Figma (Feature 87 & 92) ลง Clean HTML
## สำหรับทีมพัฒนา และคู่มือ Automation สำหรับโมเดล AI ทุกระดับ (รวมโมเดลขนาดเล็ก/ราคาประหยัด)

เอกสารนี้กำหนดขั้นตอนมาตรฐานในการแกะดีไซน์ที่ไม่มี Auto-layout, โครงสร้างเละเทะ (Messy Figma) จากหน้า **Feature 87 (AI Security)** และ **Feature 92 (Purchase Touchpoints)** แปลงเป็นโค้ด HTML/CSS ที่สะอาด ได้มาตรฐาน TrueX Design System 100%

---

## 1. ปัญหาของ Figma ต้นทาง และข้อควรระวัง (Known Hazards)

| ปัญหาใน Figma | พฤติกรรมที่พบใน Feature 87 & 92 | ความเสี่ยงถ้าใช้ AI อัตโนมัติแปลงตรงๆ | มาตรการป้องกัน |
|---|---|---|---|
| **No Auto-layout (Absolute Junk)** | เลเยอร์เป็น Frame ซ้อน Frame เปล่าๆ พิกัดทศนิยม เช่น `w: 368.08, h: 797.97` | โค้ด HTML เต็มไปด้วย `position: absolute; top: -117532px` พังบนทุกหน้าจอ | **ห้ามแปลงพิกัดตรงๆ**: บังคับให้ AI ใช้ Flexbox Container (393 × 852 px) เท่านั้น |
| **Section ขยะและข้อความลอย** | มี Text note แปะคุยงานลอยอยู่นอก Section, มีรูป Screenshot แปะทับ | AI สับสนเอาข้อความคุยงานไปใส่ใน UI จริง | สแกนหาเฉพาะ **Frame ที่ระบุหน้าจอจริง** (Phone Frame) เท่านั้น |
| **Section ขนาดมโหฬาร (10,000+ px)** | Section `In App :` มี 112 หน้าจอ, Section `V.1` พิกัดติดลบแสนพิกเซล | AI Token ล้น (Context Overflow) และหลุดการทำงานทันที | **ห้ามดึงข้อมูลทั้ง Page พร้อมกัน**: ต้องระบุ Node ID ทีละ Flow |

---

## 2. ยุทธศาสตร์ "Semantic & Token Reconstruction" (สกัดเนื้อหา แล้วสร้างใหม่ด้วยมาตรฐาน)

แทนที่จะแปลง DOM จาก Figma ตรงๆ ให้ใช้กระบวนการ 3 ขั้นตอน:

```
[Figma เละเทะ] 
       │
       ▼ (Step 1: Extract Content & Assets)
[1. สกัด: ข้อความภาษาไทย + ราคา + เงื่อนไขแพ็กเกจ + ดาวน์โหลด Asset]
       │
       ▼ (Step 2: Map with TrueX Tokens)
[2. ประกอบร่างใหม่: ใช้ Flexbox + โครงสร้าง 393x852 + TrueX CSS Variables]
       │
       ▼ (Step 3: Verification)
[3. ตรวจสอบ: เทียบความถูกต้องกับ Screenshot]
```

---

## 3. แผนการดำเนินงาน 4 เฟส (Phased Roadmap)

### เฟส 1: สำรวจและคัดเลือก Flow สำคัญ (Discovery & Triage)
* **เป้าหมาย:** คัดกรองจาก 112 หน้าจอใน Feature 87 และ Touchpoints ใน Feature 92 ให้เหลือเฉพาะ "เส้นทางหลัก" (Happy Path)
* **Feature 87 (AI Security):**
  1. Entry Point: ป้ายชมพู / เมนูบริการดิจิทัล
  2. Plan Detail: แสดง 2 ตัวเลือก (AI Security 99 บ. vs AI Security + Cloud 139 บ.)
  3. เงื่อนไข Free Trial 7 วัน
  4. Camera Association: เลือกรองรับเฉพาะกล้องที่เข้าเกณฑ์ (Gen4, Gen5, Outdoor)
* **Feature 92 (Purchase Touchpoints):**
  1. Touchpoint 1: Home Banner / Card Alert
  2. Touchpoint 2: Live View Watermark / Feature Lock Upsell
  3. Touchpoint 3: Profile / Digital Services Shortcut

### เฟส 2: ออกแบบ Shell และ Core CSS Template (Framework Setup)
* สร้างโครง HTML เปล่าที่ได้มาตรฐาน TrueX Mobile:
  * ขนาด Viewport: `393 × 852 px`
  * Typography: `IBM Plex Sans Thai`
  * Standard Headers, Status Bar (9:41), และ Navigation Bar
  * CSS Token ชุดเดียวกับ `index.html` (Gradient ปุ่มกด, สีกรอบการ์ด, ป้าย Badge)

### เฟส 3: ทยอยแปลงทีละหน้าจอ (Iterative Screen Assembly)
* **กฎสำหรับ AI:** **ห้ามทำเกินรอบละ 1 หน้าจอ**
* ดึงข้อมูลเฉพาะ Node ID ที่กำหนดผ่าน `get_design_context`
* ดึงข้อความจริง และดาวน์โหลดรูปภาพ/SVG เข้าโฟลเดอร์ `assets/`
* เขียนโค้ดลงใน HTML component

### เฟส 4: ตรวจสอบและเชื่อมโยง State Interaction (Wiring & Verification)
* เชื่อมโยง Click Handlers ให้กดสลับหน้าจอได้จริง
* ตรวจสอบความถูกต้องของราคา (99 บ. / 139 บ.) และเงื่อนไข Free Trial 7 วัน
* ตรวจสอบผลลัพธ์ผ่าน Browser DevTools จริง

---

## 4. Playbook คำสั่งสำเร็จรูปสำหรับสั่ง AI โมเดลเล็ก (Prompts for Low-Cost AI)

เมื่อต้องส่งงานต่อให้โมเดลราคาถูก (Flash / Haiku / Mini) ให้ใช้คำสั่งฟอร์แมตนี้เท่านั้น:

### คำสั่งสเต็ปที่ 1: ตรวจและดึงข้อมูลของ Node หน้าจอเป้าหมาย
```markdown
งานของคุณ: ดึงเฉพาะข้อมูล Text, Assets และ Screenshot ของ Frame [ใส่ Node ID เช่น 33469:xxxx] จาก Figma file Y41C5V5vC1Ha5SaQkeWcWv
ข้อกำหนด:
1. เรียก mcp__figma__get_design_context โดยระบุ nodeId เท่านั้น
2. สรุปเฉพาะ:
   - ข้อความภาษาไทยทั้งหมดที่ปรากฏบนหน้าจอ
   - รายการรูปภาพ/ไอคอนที่ต้องใช้
   - โครงสร้างปุ่มกดและราคา
ห้ามพยายามแปลงโค้ด HTML ทั้งหมดในรอบนี้ ให้ส่งเฉพาะข้อมูลสรุปกลับมา
```

### คำสั่งสเต็ปที่ 2: เขียนโค้ดลง HTML โดยอิงโครงสร้าง TrueX Standard
```markdown
งานของคุณ: เขียนโค้ด HTML ของหน้าจอ [ชื่อหน้า] ขนาด 393 x 852 px
ใช้ข้อมูลดังนี้:
- Header: [ใส่ข้อความ Header]
- Card/Content: [ใส่ข้อความและราคา]
- CTA Button: [ใส่ข้อความปุ่ม]
ข้อกำหนดทางเทคนิค:
1. ห้ามใช้ position: absolute ซ้อนกันมั่วซั่ว ให้ใช้ Flexbox หรือ Grid
2. ใช้ฟอนต์ 'IBM Plex Sans Thai', sans-serif
3. โครงสร้างครอบนอกสุดต้องมี style="width:393px;height:852px;position:relative;overflow:hidden;"
ส่งเฉพาะบล็อก HTML ที่พร้อมแปะลงในเทมเพลต
```

### คำสั่งสเต็ปที่ 3: ตรวจสอบผลลัพธ์ใน Browser
```markdown
งานของคุณ: เปิดหน้าเว็บ HTML ที่เพิ่งเขียนใน Chrome DevTools แล้วตรวจสอบ:
1. ความกว้าง/ความสูงของ Phone Container ต้องเท่ากับ 393 x 852 px
2. ข้อความ [ใส่คีย์เวิร์ดสำคัญ เช่น 99 บาท, ทดลองใช้ฟรี 7 วัน] แสดงผลครบถ้วน
3. จับภาพ Screenshot ของหน้านั้นยืนยัน
ห้ามแก้โค้ดหากผลการตรวจสอบถูกต้องครบถ้วนแล้ว
```

---

## 5. กฎเหล็กป้องกันความเสียหาย (Fail-safe Safeguards)

1. **ห้ามแตะต้องไฟล์ต้นฉบับ:**
   * ห้ามแก้ไข `D:\Works\TrueX\TrueXApp\InApp\unpacked\index.html`
   * สร้างไฟล์ใหม่แยกชัดเจนเสมอ เช่น `truex-feature87.html` หรือ `truex-feature92.html`
2. **ห้ามอ้างอิงรูปภาพจาก Figma URL ชั่วคราว:**
   * ลิงก์รูปจาก Figma API มีอายุสั้น ต้องดาวน์โหลดลง `assets/images/` ของโปรเจกต์เท่านั้น
3. **ตรวจสอบพิกัด Node ก่อน Query:**
   * สังเกตพิกัดติดลบหลักแสนใน Feature 92 หากเจอกรอบที่ไม่มีเนื้อหา ให้ข้ามทันที อย่าวนลูปค้นหา
4. **ตัดจบงานเป็นระยะ (State Checkpoint):**
   * บันทึก Git Commit หรือสำรองไฟล์ทุกครั้งที่ทำสำเร็จทีละ 1 หน้าจอ ป้องกันโมเดลทำงานพลาดแล้วต้องเริ่มใหม่หมด