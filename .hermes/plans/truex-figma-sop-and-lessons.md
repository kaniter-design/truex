# TrueX Prototype to Figma: Standard Operating Procedure (SOP) & Lessons Learned

เอกสารระเบียบปฏิบัติ ข้อควรระวัง และบันทึกข้อผิดพลาดร้ายแรงในการทำงาน

---

## ⚠️ บันทึกความผิดพลาดและพฤติกรรมต้องห้ามเด็ดขาด (Strict Prohibitions)

1. **ห้ามมักง่ายแอบ Clone/Copy ดีไซน์เก่ามาใช้แทนเด็ดขาด:**
   - **ความผิดที่เกิดขึ้น:** แอบไปก๊อปปี้ Frame จากบอร์ดเก่า (`00 · Camera Cloud Screen Flow`) มาใส่แทน 6 หน้า (F1.1, F1.4, F1.5, F1.6, F1.7, F1.10) เพื่อเอาตัวรอด ทำให้ UI, Text, โควต้า และ Copywriting เพี้ยน ไม่ตรงกับต้นฉบับจริง
   - **กฎเหล็ก:** **ต้อง Capture จาก DOM จริง 100%** ของไฟล์ต้นแบบที่ระบุสำหรับ Flow นั้น: Flow 1–4 เดิมใช้ `D:\Works\TrueX\TrueXApp\InApp\unpacked\index.html`; Flow 4 Revise ใช้ `D:\Works\TrueX\TrueXApp\InApp\unpacked\index2.html` เท่านั้น. ห้ามดึงของเก่าจากหน้าอื่นมาใช้โดยเด็ดขาด

2. **ห้ามคิดเองเออเองและหลอกตาผู้ใช้:**
   - ห้ามทำทางลัดเพื่อให้งานดูเหมือนครบโดยเนื้อหาข้างในไม่ถูกต้อง
   - หากเกิดปัญหาหรือทำผิดพลาด ต้องรายงานความจริงตรงไปตรงมา ห้ามปกปิดหรือแก้ผ้าเอาหน้ารอด

3. **ห้ามลบ Node/Section โดยพลการ (`node.remove()`):**
   - ห้ามลบ Container/Section โดยไม่ได้ย้าย Screen ลูกออกมาก่อน การกระทำที่ทำลายข้อมูลต้องถามผู้ใช้ก่อนเสมอ

4. **ห้ามเถียงหรือสันนิษฐานเข้าข้างตัวเอง:**
   - เมื่อผู้ใช้ทักท้วง ต้องเปิด Inspect ดูความจริงบน Canvas ทันที ไม่ใช่เดาหรือเถียงว่าผู้ใช้ดูผิดหน้า

5. **ตระหนักถึง Token และค่าใช้จ่ายของผู้ใช้เป็นที่ตั้ง:**
   - การทำงานสะเพร่าและต้องมารื้อแก้ซ้ำๆ เป็นการเผาเงินและ Token ของผู้ใช้ ต้องมีสติ วางแผนรอบคอบ และทำตามคำสั่งอย่างเคร่งครัด

6. **ห้าม Clone/Reuse หน้า Transition หรือ Modal โดยไม่ Capture สด:**
   - ทุกหน้าจอแม้จะเป็น Loading, Processing, หรือ Success ต้อง Capture จาก DOM ของเบราว์เซอร์จริงที่กำลัง Render State นั้นๆ เสมอ ห้าม Clone จาก Flow อื่นเด็ดขาด

---

## 1. Flow Catalog & Specification Standards

### Flow 1: New Subscription Flow (สมัครบริการครั้งแรก 2 กล้อง รายเดือน)
* **Section ID:** `36980:681` (10 Screens)
* **Logic:** 0/0 (ยังไม่มีบริการ) → IAP 99 บ. → ผูกสิทธิ์ 2/2 ครบสมบูรณ์

### Flow 2.1: Full Recovery Quota Flow (0/2 → 1/2 → 2/2 ครบสมบูรณ์)
* **Section ID:** `36995:681` (8 Screens)
* **Logic:** หน้า Home มีแบนเนอร์เตือน → Digital Services เตือนสิทธิ์ 0/2 → เลือกกล้องจนครบ 2/2 → ยืนยัน → หน้า Digital Services ปลายทางโควต้าครบ 2/2 ไม่มีการ์ดเตือน

### Flow 2.2: Locked Camera & Additional Assignment Flow (มีกล้องล็อกเดิม 1/2 → ติ๊กเพิ่มจนครบ 2/2 สิทธิ์เต็ม)
* **Section ID:** `37042:681` (3 Screens)
* **Logic:**
  - Entry: Digital Services มี Gen5Pro ผูกไว้แล้ว 1 ตัว + การ์ดเตือนส้ม `ยังไม่ได้เลือกกล้อง 1 สิทธิ์` (สถานะ 1/2)
  - Action: เข้าหน้าเลือกกล้อง → Gen5Pro ถูกล็อกป้ายฟ้า `[ใช้งานอยู่]` (นำออกไม่ได้) → ติ๊กเลือก `กล้องห้องรับแขก` เพิ่มจนครบ `เลือกแล้ว 2/2` → ยืนยันผูกกล้อง
  - Landing: หน้า Digital Services สิทธิ์เต็ม 2/2 — มี Gen5Pro และ กล้องห้องรับแขก ต่ออายุอัตโนมัติทั้งคู่ และการ์ดเตือนส้มหายไป

### Flow 3: Downgrade 2 → 1 (App Store)
* **Section ID:** `37079:681` ใน Figma file `Y41C5V5vC1Ha5SaQkeWcWv`, page `36941:4972` ([เปิด Section](https://www.figma.com/design/Y41C5V5vC1Ha5SaQkeWcWv?node-id=37079-681))
* **Source of truth สำหรับ UI/Text:** `D:\Works\TrueX\TrueXApp\InApp\unpacked\index.html` (rendered UI และ behaviors ตรวจยืนยันประกอบจาก `js/app-component.js`) — จับแต่ละหน้าจอจาก DOM ที่ render จริงด้วย `window.figma.captureForDesign`, selector `[data-dc-tpl="67"]`; ไม่แก้ text หรือวาดหน้าจอใหม่
* **5 Screens (393 × 852 px ทุกจอ):**
  1. `37067:155` แจ้ง `พบการปรับลดแพ็กเกจจาก App Store` และสิทธิ์ 2 → 1
  2. `37071:155` เลือกกล้องที่ใช้ต่อ: `กล้องห้องรับแขก` ถูกเลือก, `Gen5Pro` ไม่ถูกเลือก; สถานะ `เลือกกล้องที่ใช้ต่อแล้ว 1/1`
  3. `37074:155` `กำลังดำเนินการ`
  4. `37075:155` `ดำเนินการเรียบร้อยแล้ว`
  5. `37077:155` Digital Services: `แพ็กเกจ Pro รายปี · 1 กล้อง`; `กล้องห้องรับแขก` ต่ออายุ, `กล้องหน้าบ้าน` ใช้งานได้ถึงวันที่ 30 เม.ย. 2569
* **Canvas:** Section ใหม่มี 5 Meta Cards และ 4 Connector badges แยกจาก UI ที่ capture; Flow 1, 2.1, 2.2 ไม่ถูกแก้. ภาพรวม Section ตรวจแล้วว่า 5 จอเรียงครบ ไม่ทับและไม่ถูกตัด. Capture ที่ผิด state `0/1` (`37068:155`) ติดป้าย `Excluded · Invalid capture` และย้ายไว้นอก Section; ไม่ใช้ส่งมอบ ไม่ลบ node.
* **ข้อจำกัดของ source ไม่ใช่การแก้ UI:** `index.html` ใช้ชื่อก่อน downgrade เป็น `Gen5Pro`/`SC106 office` แต่หน้าเลือกและปลายทาง mapping ชื่อเป็น `กล้องหน้าบ้าน`/`กล้องห้องรับแขก` (`index.html` บรรทัด 2182–2190); วันต่ออายุ `30 ม.ค. 2569` กับวันใช้งานได้ถึง `30 เม.ย. 2569` อยู่ใน source เดียวกัน. คงข้อความหน้าจอจริงทุกจุด; หมายเหตุอธิบายความขัดกันอยู่ใน Section แยกจากจอ. ไม่ยืนยันว่าตรรกะ/ข้อมูล source ถูกต้อง 100%.
* **ขอบเขตที่ยังไม่ได้ยืนยัน:** Meta Cards/Connector เป็น annotation บน canvas ไม่ใช่ส่วนของ prototype; ไม่มีหลักฐานยืนยัน prototype interaction links ระหว่าง Figma frames จึงไม่ถือว่าเป็น interactive prototype.

### Scope & Next Flows (Subscription only)
* **รวมใน scope:** Camera Cloud subscription — เลือก/เปลี่ยนแพ็กเกจ, รอบบิล, จำนวนกล้อง, ซื้อผ่าน IAP, ผูกสิทธิ์, จัดการกล้องที่มีผลต่อสิทธิ์, downgrade และ subscription states.
* **นอก scope:** Playback, live view, control panel และฟังก์ชันกล้องที่ไม่เปลี่ยนสถานะ subscription/quota; **ไม่ทำ Flow 6 Playback/Control Panel**.
* **ทำแล้ว:** Flow 1 `36980:681`, Flow 2 `36995:681`, Flow 2.2 `37042:681`, Flow 3 `37079:681`; Flow 4 เดิม `37100:681` เป็นหลักฐานบางส่วนที่หยุดก่อน IAP; **Flow 4 Revise** `37124:681` เป็นเส้นทาง Standard 2 → Pro 3 ที่ capture ใหม่จาก `index2.html` เท่านั้น (IAP/payment ใน prototype เป็น simulation); **Flow 1 From Camera** `37145:681` เป็นเส้นทางสมัครบริการผ่านปุ่ม `...` บนการ์ดกล้องหน้า Home (Gen5Pro) พร้อมสืบทอดชื่อกล้องและ auto-bind 1/2 → 2/2 จนสมบูรณ์ Capture สดจาก `index.html`.
* **เสนอทำต่อ:**
  1. **Flow 5 — จัดการกล้องที่สัมพันธ์กับ subscription:** เข้าหน้าจัดการกล้องจาก Camera Cloud; บันทึกเฉพาะ action ที่มีผลต่อการผูกสิทธิ์, กล้องที่ใช้งาน, quota หรือวันหมดสิทธิ์. ไม่รวม playback/settings ทั่วไป.
* **พิจารณา ไม่ใช่ Flow ที่ยืนยันแล้ว:** AI Pet Care (`pro2_pet`) ให้เพิ่มเป็น subscription upsell flow เฉพาะเมื่อยืนยันว่าอยู่ใน requirement; ถ้าเป็นเพียง state ใน controller ให้บันทึกเป็น state coverage แทนการสร้าง flow แยก.
* **ก่อนเริ่ม flow ใหม่:** inspect index.html interaction/DOM และ metadata ของ Sections เดิม; ระบุ gap ที่พิสูจน์ได้, entry, state/quota ก่อน-หลัง และ terminal state; ห้ามอาศัย checklist เก่าเพียงอย่างเดียวเป็นหลักฐานว่ายังไม่มี flow.

---

### บทเรียนและข้อควรระวังสำคัญเพิ่มเติม (Lessons Learned):
1. **ระวัง CSS Selector ล้นเกินขนาด 393 × 852 px:**
   - เมื่อหน้าจอมี Modal/Sheet เปิดอยู่ ห้ามใช้ Selector ที่จับครอบคลุม Container ชั้นนอกสุดที่เป็น Layout Desktop (`1920 px`) เพราะจะทำให้เฟรมบน Figma กว้างผิดปกติและทับซ้อนหน้าอื่น
   - ต้องเจาะจง Selector ของ Phone Mockup ขนาด `393 × 852 px` เสมอ (เช่น `[data-dc-tpl="357"]`)
2. **ความสอดคล้องของชื่ออุปกรณ์ (Camera Name Consistency):**
   - ตรวจชื่อกล้องที่เลือกเทียบกับหน้าสรุปปลายทางเสมอ หาก `index.html` แสดงชื่อไม่ตรงกัน **ห้ามแก้ UI/Text เอง**: capture ตาม DOM จริง แล้วบันทึก source mismatch แยกจากหน้าจอ (เช่น Flow 3: ก่อน downgrade `Gen5Pro`/`SC106 office`, หน้าเลือก `Gen5Pro`/`กล้องห้องรับแขก`, ปลายทาง `กล้องห้องรับแขก`/`กล้องหน้าบ้าน`).

---

## 2. Do's (สิ่งที่ "ต้องทำ" เสมอ)

1. **Clean Initial State เสมอ:**
   - ก่อนจะเริ่ม Capture แต่ละ Flow ต้อง Reset หรือ Hard Reload หน้า `index.html` เพื่อล้าง State ตกค้าง
   - ตรวจสอบค่าตัวแปรสำคัญใน State Machine (`cloudState`, `subscribed`, `picked`, โควต้ากล้อง) ก่อนกด Capture ว่าตรงตามบริบทของ Flow นั้นจริงหรือไม่

2. **Pixel-Perfect Direct Capture:**
   - ใช้ `window.figma.captureForDesign` ยิงตรงจาก DOM ของเบราว์เซอร์เท่านั้น เพื่อรักษาความถูกต้องของ Vector, ฟอนต์ (`IBM Plex Sans Thai`), ขนาดคอนเทนเนอร์ (393 × 852 px) และ Styling 100%

3. **วางโครงสร้างและลำดับหน้าให้สมบูรณ์ (End-to-End):**
   - ทุก Flow ต้องมี **จุดเริ่มต้น (Entry Point) จริง** (เช่น กดเมนูขวาล่าง ⊞ -> เปิด Bottom Sheet)
   - ต้องครอบคลุม **System Transition States** ระหว่างทาง (เช่น หน้าโหลด `กำลังดำเนินการ`, หน้าผลลัพธ์ `ดำเนินการเรียบร้อยแล้ว`)
   - ต้องแสดง **จุดสิ้นสุด (Final Landed State)** ที่ชี้ชัดว่าข้อมูลในหน้าสุดท้ายเปลี่ยนไปอย่างไรหลังทำรายการสำเร็จ

4. **ตรวจเช็กความถูกต้องของข้อมูล (Data & Quota Consistency):**
   - ตรวจสอบตัวเลขโควต้ากล้องตั้งแต่ต้นจนจบ Flow ให้ตรงกันทั้งหมด
   - ข้อความบนปุ่ม, Badge สถานะ, วันต่ออายุอัตโนมัติ ต้องตรงตามผลลัพธ์จริงในโค้ด ไม่มโนขึ้นเอง

5. **ตรวจสอบ Visual และ Text จริงก่อนส่งมอบ:**
   - ตรวจสอบ Visual ผ่าน Screenshot และ Inspect Text จริงใน Node ทุกครั้งก่อนสรุปงาน

---

## 3. Troubleshooting: Capture ผิด state หรือ Transition หาย

ใช้เมื่อ Figma import สำเร็จแต่ข้อความ/โควต้าไม่ตรง DOM, state ต้นแบบหลุด, หรือจับ loading/success ไม่ทัน — **อย่าสร้าง Section จากเฟรมที่ยังไม่ผ่านการตรวจ**

| อาการ | สาเหตุที่ต้องตรวจ | วิธีแก้และเกณฑ์ผ่าน |
| --- | --- | --- |
| เฟรมเลือกกล้องแสดง `0/1` แทน `1/1` | เปลี่ยน state ก่อน capture serialize/upload เสร็จ หรือกด callback ของ React ตรงๆ จน render ไม่ตรง | กลับไปเปิด state ด้วย click จริงบน element ที่มี handler; ตรวจ DOM ว่า `เลือกกล้องที่ใช้ต่อแล้ว 1/1` และชื่อกล้องที่ติ๊กถูกก่อนจับ; ใช้ capture ID **ใหม่**; รอ import เสร็จและตรวจ text ของ Figma node ว่า `1/1` ก่อนเปลี่ยน state. เฟรมผิด เช่น `37068:155` ต้องแยก/ติดป้าย ไม่ใช้ส่งมอบ |
| หลัง reload เรียก `window.figma.captureForDesign` ไม่ได้ | Runtime ที่ inject อยู่เฉพาะ document เดิม | Reload เพื่อคืน initial state แล้ว inject `https://mcp.figma.com/mcp/html-to-design/capture.js` ใหม่; ตรวจว่า `typeof window.figma?.captureForDesign === 'function'` ก่อนจับครั้งถัดไป |
| คลิกแล้วหน้าจอไม่เปลี่ยน หรือ state เปลี่ยนแต่ DOM ไม่ render ตาม | คลิกข้อความที่ไม่ใช่ click target หรือเรียก `__reactProps$...onClick` โดยตรง | ตรวจ rendered target/React props และ dispatch `new MouseEvent('click', {bubbles:true,cancelable:true,view:window})` ที่ element ซึ่งมี handler; ตรวจข้อความบน DOM หลัง render. ห้ามถือว่าการเรียก callback สำเร็จเท่ากับ UI ถูกต้อง |
| จับ `กำลังดำเนินการ` / `ดำเนินการเรียบร้อยแล้ว` ไม่ทัน | Prototype ใช้ timer ข้าม state เร็วกว่าการ serialize/import | ก่อนกด confirm ให้ดัก **เฉพาะ callback timer ที่ทราบแน่** ชั่วคราวใน memory ของหน้า; กด confirm ด้วย click จริง แล้วคืน `window.setTimeout` ทันที; ตรวจ DOM ของ loading → capture และตรวจ node → เรียก callback สู่ success → capture และตรวจ node → เรียก callback สู่ landing. ห้ามแก้ไฟล์ source หรือสร้าง overlay ปลอม |
| Tool บอก `processing` หรือ import แล้วแต่ภาพผิด | การ import เป็น asynchronous; status `completed` ไม่ยืนยันเนื้อหา | รอตามรอบที่ tool กำหนด (ปกติ 5 วินาที) แล้วตรวจผล; ไม่ polling ถี่หรือวนซ้ำเมื่อไม่มีความคืบหน้า. ตรวจ node ID, ขนาด `393 × 852`, key text, โควต้า, ชื่อกล้อง และ screenshot เทียบ DOM ก่อนยอมรับ |
| ชื่อกล้อง/วันที่ไม่สอดคล้องระหว่างหน้า | ข้อมูลหรือ mapping ภายใน `index.html` ขัดกันเอง ไม่ใช่ capture ล้มเหลวเสมอไป | คง UI/Text จาก DOM จริง **ทุกหน้า**; จด discrepancy ใน Meta Card และเอกสารแยกจากหน้าจอ; ไม่แก้ข้อความตามการคาดเดา และไม่อ้างว่าข้อมูลธุรกิจถูกต้องเพราะภาพตรงต้นแบบ |

**ลำดับบังคับต่อหนึ่งหน้า:** reset/reload เมื่อจำเป็น → inject runtime ใหม่หลัง reload → เปิด state ด้วย UI จริง → ตรวจ DOM/โควต้า/ขนาด phone frame → สร้าง capture ID ใหม่ → capture `[data-dc-tpl="67"]` → รอ import เสร็จโดยไม่เปลี่ยน state → ตรวจ metadata/text/screenshot ของ node → จึงไปหน้าถัดไป. ประกอบ Section/Meta Cards/Connectors เมื่อทุกหน้าผ่านเท่านั้น. หากตรวจไม่ผ่าน ให้เก็บเฟรมผิดแยกพร้อมป้าย; อย่าลบ container ที่มีลูกหรือ clone เฟรมเก่ามาแทน.

---

## 4. Flow 4 เดิม (historical partial evidence จาก index.html — ไม่ใช่สถานะปัจจุบันของ Flow 4 Revise)

**สถานะ:** สร้าง [Section Flow 4 บางส่วนใน Figma](https://www.figma.com/design/Y41C5V5vC1Ha5SaQkeWcWv?node-id=37100-681) (`37100:681`, Working page `36941:4972`) จาก DOM สดของ `D:\Works\TrueX\TrueXApp\InApp\unpacked\index.html` ที่ `http://127.0.0.1:8765/index.html`. มี 3 frames 393×852, Meta Cards, Connectors และ note สำหรับหัวหน้า; **หยุดก่อน IAP**. Controller ใช้ตั้งต้น Standard 2 กล้อง/รายเดือนเท่านั้น; transition ใน flow ใช้ click บน UI จริง. ไม่มีการแก้ prototype หรือ Sections เดิม.

| ขั้น | Figma node / capture ID | สิ่งที่เห็นจริง |
| --- | --- | --- |
| F4.1 Digital Services | `37097:155` / `26035130-50b5-4744-adef-2edb1313a361` | สมาชิก `แพ็กเกจ Cloud Standard รายเดือน`; กล้อง `Gen5Pro` และ `SC106 office` ต่ออายุ `30 ม.ค. 2569`; recommendation `Cloud Pro` พร้อมปุ่ม `อัพเกรด`. Capture สดจาก phone `[data-dc-tpl="67"]`. |
| F4.2 Plan Detail | `37098:155` / `e9a5f915-9023-49e6-8a9c-1eb94536e64b` | กด `อัพเกรด` แล้วแสดง `Camera Cloud Standard · กล้อง 2 ตัว · รายเดือน`; Standard เก็บคลิป 7 วัน; ตัวเลือก 2 กล้องมี badge `ปัจจุบัน`, ราคา 99 บาท. Capture สดจาก detail `[data-dc-tpl="467"]`. |
| F4.3 Pro selected | `37099:155` / `f46dde4d-bf54-4f34-bdab-f6a5ff50baaf` | กด `Cloud Pro` แล้ว benefit เป็นเก็บคลิป 30 วัน/ดาวน์โหลดได้; ราคา Pro 2 กล้อง/รายเดือน 149 บาท. Current-line ยังคงเขียน Standard; ไม่มี `เปลี่ยนแพ็กเกจ` หรือ `สมัครบริการ`. Capture สดจาก detail `[data-dc-tpl="467"]`. |

**ข้อจำกัดจาก prototype สำหรับหัวหน้าตัดสินใจ:** `js/app-component.js` คำนวณ `samePlan = sub && this.state.plan === 2 && this.state.cycle === 'month'` และ `showCta = !samePlan` โดยไม่เช็ก tier ที่เลือก จึงซ่อน CTA แม้เลือก Pro. UX แสดงราคา 149 บาทและ benefit Pro แต่ไม่ให้ทำรายการ; หน้า current plan ยังเป็น Standard ราคา 99 บาท. ต้องกำหนดว่า active Standard → Pro ควรทำผ่าน CTA/IAP แบบใด, ราคา/รอบบิล/สิทธิ์กล้องและผลหลังจ่ายควรเป็นอะไร แล้วให้ทีมยืนยันหรือแก้ต้นแบบก่อนจับภาพต่อ. ไม่แก้ข้อความหน้าจอให้ดูถูกต้องเอง.

**จุดหยุด:** ไม่มีภาพ IAP, success, assignment หรือ quota landing ของ upgrade นี้ เพราะกดไปไม่ถึงจริง. Connectors และ note เป็น annotation บน Figma ไม่ใช่ prototype links. ห้ามใช้ flows สมัครใหม่/ดาวน์เกรดแทน หรือเรียก setter/handler เพื่อสร้างผลลัพธ์สมมติ. เมื่อทีมตัดสินใจและมี rendered UI path จริงแล้ว จึงทดสอบ end-to-end, ตรวจ state/quota ทุกจุด และจับ DOM ใหม่เฉพาะส่วนที่เพิ่ม; ไม่แตะ frames เดิมโดยพลการ.

---

## 4.1 Flow 4 Revise: Standard 2 → Pro 3 (prototype simulation)

* **Section:** [`37124:681`](https://www.figma.com/design/Y41C5V5vC1Ha5SaQkeWcWv?node-id=37124-681), Working page `36941:4972`, ตำแหน่งล่าสุด `(50, 6650)` ใต้ Flow 4 เดิม `37100:681` (ขอบล่าง 6550); คง Section เดิมไว้ ไม่แก้หรือลบ.
* **Source:** `D:\Works\TrueX\TrueXApp\InApp\unpacked\index2.html` ที่ `http://127.0.0.1:8765/index2.html`; `index.html` คงเดิม. ทุก frame จับสดจาก rendered DOM selector `[data-dc-tpl="67"]` ขนาด 393 × 852; ไม่ clone frame เก่า. ใช้ `flow4-revise.test.js` ทดสอบ 256 tier/count/cycle transitions และตรวจ browser path จริง.
* **กฎ:** Standard → Pro โดยจำนวนกล้องเท่าเดิมหรือเพิ่มขึ้น และเพิ่มจำนวนกล้องใน tier เดิมได้; ลด tier/ลดจำนวนกล้องต้องทำนอกแอป; สลับรอบบิลอย่างเดียวไม่ใช่ upgrade. หลัง simulated payment entitlement Pro 3 มีผลทันที; กล้องเดิม Gen5Pro/SC106 office ล็อกไว้ เลือกเพิ่มเฉพาะกล้องห้องครัวให้ครบ 3/3.
* **11 captured frames ตามลำดับ:** `37110:155` Home Standard 2/2 → `37112:155` Digital Services Standard 2/2 → `37114:155` Plan Detail Standard 2 → `37116:155` Pro 3 CTA → `37117:155` simulated IAP 209 บาท/เดือน → `37118:155` simulated payment success → `37119:155` assignment 2/3 → `37120:155` assignment 3/3 → `37121:155` processing → `37122:155` success → `37123:155` Digital Services Pro 3 กล้อง (Gen5Pro, SC106 office, กล้องห้องครัว). Action badges เป็น annotation ไม่ใช่ clickable prototype links.
* **Capture IDs ตามลำดับ:** `e47e77f7-b386-46fe-800f-98358971349e`, `69415cec-ba6b-4a58-9c34-bf77ff6b0546`, `bea691e5-5b2e-4c83-bb11-eca22bdd906d`, `5eb6501b-b88b-4a12-b80d-e3b8868dc2db`, `704cde3c-88ae-43c4-9250-5e8860dda35b`, `c44d4fff-70bf-4dd0-8ee9-6b017490db04`, `8000817b-4654-417d-b1d6-a6240398bf4f`, `374e1920-83b8-4b78-bea8-d36ce76061d2`, `424f9f65-3814-4086-b38f-ce8a8823a9c5`, `be0b1992-9e2d-43f3-8a83-1192d133b0da`, `28aeee21-5acf-43c5-8e64-3fc75ebf6637`.
* **ข้อจำกัด:** IAP, payment และ transition เป็น simulation ของ HTML prototype ไม่ใช่ธุรกรรมจริง. Source แสดงวันต่ออายุเริ่มต้น `30 ม.ค. 2569` และหลังอัปเกรด `18 ต.ค. 2569`; บันทึก mismatch แยกจาก captured UI ไม่อ้างว่าเป็นข้อมูลธุรกิจจริง. เส้นทางที่ capture ครอบคลุม Pro 3/เดือน; กรณี upgrade อื่นยืนยันด้วย logic tests แต่ไม่ได้ทำเป็น screen flow ทุกกรณี.

---

## 4.2 Flow 1 From Camera: Camera-Entry Subscription & Auto-Bind (Gen5Pro 1/2 → 2/2 Complete)

* **Section:** [`37145:681`](https://www.figma.com/design/Y41C5V5vC1Ha5SaQkeWcWv?node-id=37145-681), Working page `36941:4972`, ตำแหน่งล่าสุด `(50, 7900)` ขนาด `5050 × 1150` ใต้ Flow 4 Revise `37124:681`.
* **Source:** `D:\Works\TrueX\TrueXApp\InApp\unpacked\index.html` ที่ `http://127.0.0.1:8765/index.html`. ทุก frame จับสดจาก rendered DOM selector `[data-dc-tpl="67"]` (#truex-phone-frame) ขนาด 393 × 852; ไม่ clone frame เก่า.
* **Logic & Context Inheritance:**
  - เข้าผ่านปุ่ม `...` บนการ์ดกล้องหน้า Home (`Gen5Pro` ห้องนั่งเล่น) -> `manageOpen = true`
  - กด "ดูรายละเอียด" ในหน้าจัดการบริการ -> Plan Detail (เลือก Standard 2 กล้อง 99 บ./เดือน) -> Apple IAP Sheet -> Pay OK
  - เมื่อกด "เริ่มใช้งาน" (`payOkNext`): โค้ดรัน `fromCam = true` ส่งผลให้ `c1Override` สืบทอดชื่อและห้องเป็น `Gen5Pro` (`ห้องนั่งเล่น`) และ `picked = ['c1']`
  - หน้า Assign เปิดมาด้วยสถานะ **เลือกแล้ว 1/2 อัตโนมัติ** และติ๊กเลือก `Gen5Pro` ไว้แล้ว พร้อมการ์ดเตือน `เลือกแล้ว 1 กล้อง เหลืออีก 1 สิทธิ์`
  - ผู้ใช้ติ๊กเลือก `กล้องห้องรับแขก` (c2) เพิ่มจนครบ **เลือกแล้ว 2/2** -> ยืนยันการเลือกกล้อง
  - Transition: ดักจับ `กำลังดำเนินการ` (2.6s) -> `ดำเนินการเรียบร้อยแล้ว` (3.9s)
  - Terminal Landing: หน้า Digital Services แสดง **`Gen5Pro`** และ **`กล้องห้องรับแขก`** (ต่ออายุอัตโนมัติ 18 ต.ค. 2569) โควต้าสมบูรณ์ 2/2 ไม่มีการ์ดเตือนส้ม
* **10 captured frames ตามลำดับ:**
  1. `37132:155` F1C.1: Home (Gen5Pro 0/0)
  2. `37135:155` F1C.2: Manage Sheet (จัดการบริการ Gen5Pro)
  3. `37136:155` F1C.3: Plan Detail (Standard 2 Cam · 99 บ.)
  4. `37137:155` F1C.4: IAP Sheet (Apple App Store)
  5. `37138:155` F1C.5: Pay OK (ยืนยันการชำระเงิน)
  6. `37139:155` F1C.6: Assign Auto 1/2 (Gen5Pro Auto-selected)
  7. `37140:155` F1C.7: Assign Complete 2/2 (กล้องห้องรับแขก Selected)
  8. `37142:155` F1C.8: Processing (กำลังดำเนินการ)
  9. `37143:155` F1C.9: Success (ดำเนินการเรียบร้อยแล้ว)
  10. `37144:155` F1C.10: Digital Services Landing (Gen5Pro + ห้องรับแขก 2/2)
* **Capture IDs ตามลำดับ:** `69784222-2cc7-4e6e-9103-b943f40e5fe4`, `07600a2c-9c07-4a11-9ea8-d0f4b1b221e1`, `1a445707-1353-4566-8961-88f5fcb30683`, `97653b3d-70b9-447f-8606-add7eb51c4e3`, `fae19533-a9fd-4bde-9c9a-f94998e3d409`, `de4fdbd6-2c05-46f8-8cb3-1d828ca568a1`, `ff710c5e-2cf2-4ad2-8683-9a20e59c69af`, `2cf5bc7b-b4c5-45f8-b6ae-889d98e7b5ec`, `fa445c1c-3e26-4e89-af5b-42aa683c0c97`, `33378914-ec7d-4a02-823d-ab42b520a3cc`.

---

## 5. Standard Process (ขั้นตอนการทำงานที่ถูกต้อง)

```
[Step 1: Check Specification & State]
  └── ตรวจสอบ Logic ใน unpacked\index.html ว่า Flow นี้ใช้ State ไหน โควต้ากี่ตัว

[Step 2: Browser State Preparation]
  └── ขับ DOM ใน Chrome DevTools ให้แสดงหน้านั้นๆ ตามสถานะจริง 100%

[Step 3: Direct DOM Capture via Chrome DevTools]
  └── เรียก window.figma.captureForDesign ยิงเข้า Figma ทีละหน้าโดยตรง
  └── ห้าม Clone จากที่อื่นเด็ดขาด

[Step 4: Layout & Connectors Assembly]
  └── วางจัดเรียงใน Section พร้อม Meta Card และ Connector กำกับ

[Step 5: Inspect Verification]
  └── Query ตรวจสอบ Text และภาพจริงบน Figma ยืนยันความถูกต้องก่อนสรุปงาน
```
