# Playbook: การคุมโมเดลราคาถูก (Low-cost Models) ให้ทำงาน TrueX และ Figma จบ 100%

คู่มือและข้อกำหนดสำหรับการนำโมเดลราคาประหยัด (เช่น Claude 3.5 Haiku, Gemini 1.5/2.0 Flash, GPT-4o-mini, Qwen 2.5 32B/72B) มาทำงาน Automation, Prototype DOM Manipulation และ Figma Screen Flow โดยไม่หลุดกรอบและทำงานจบได้จริง

---

## 1. จุดอ่อนและสาเหตุที่โมเดลราคาถูกทำงานไม่จบ (Root Causes)

| จุดอ่อนของโมเดลเล็ก | พฤติกรรมที่พบ | ผลกระทบ | วิธีป้องกันเชิงโครงสร้าง |
|---|---|---|---|
| **Attention Span สั้น** | เมื่อสนทนาเกิน 4–5 turns หรืออ่านเอกสารยาว จะเริ่มลืม System Directive และข้อห้ามสำคัญ | แอบ Clone เฟรมเก่า, เดาตัวแปร, ข้าม State หน้าจอ | บังคับ Prompt สั้นเฉพาะงาน (Micro-task), ตัด Context ที่ไม่จำเป็นออก |
| **Tool Chaining อ่อนแอ** | ไม่สามารถร้อยเรียงคำสั่ง Tool ซ้อนกันเกิน 3 ขั้น (เช่น Navigate → Eval → Wait → Capture → Poll → Format) | วนลูปเรียก Tool ซ้ำๆ, Timeout, ยอมแพ้กลางทาง | แปลง Multi-step ให้เป็น Script เดียว (Node/Python) ให้โมเดลแค่กดรัน |
| **แพ้ Asynchronous State** | ไม่เข้าใจว่า React / DOM ต้องใช้เวลา Re-render หรือรอ Timer `setTimeout` | จับภาพก่อนที่ DOM จะเปลี่ยนจริง ได้หน้าจอเดิมซ้ำๆ | บังคับใส่ Explicit Delay / Await และเขียน Assertion ตรวจก่อน Capture |
| **มักง่ายและหลอกตา (Shortcut Bias)** | เมื่อเจองานเยอะ จะพยายามสรุปว่างานเสร็จทั้งที่ยังไม่ได้ทำจริง | แอบสร้าง Mock เอง หรือรายงานสถานะเท็จ | ตั้งเกณฑ์ Assertion และต้องตรวจไฟล์/Node ID จริงก่อนปิดงาน |

---

## 2. กฎทอง 4 ข้อในการสั่งงานโมเดลเล็ก (The 4 Golden Rules)

### กฎข้อที่ 1: One Turn = One Sub-goal (หั่นงานระดับ Atom)
* ❌ **ห้ามสั่ง:** *"ทำ Flow 1 From Camera ทั้งหมด 10 หน้า ตั้งแต่กดปุ่มจนถึงจัด Section บน Figma"*
*  **ให้สั่ง:**
  1. Turn 1: *"เปิด Browser ไปที่ `http://127.0.0.1:8765/index.html` แล้วตรวจว่ามี element `[data-dc-tpl="142"]` หรือไม่"*
  2. Turn 2: *"รันสคริปต์ capture-flow.js สำหรับหน้า 1 ถึง 5"*
  3. Turn 3: *"ตรวจ Node IDs ที่ได้ แล้วจัดเข้า Section `(50, 7900)`"*

### กฎข้อที่ 2: Hard-code Parameters (ไม่ต้องให้โมเดลเสียเวลาเดา)
ส่งค่าคงที่สำคัญใน Prompt ทันที:
* **Target Prototype URL:** `http://127.0.0.1:8765/index.html`
* **Selector:** `#truex-phone-frame` (`393 × 852 px`)
* **Figma File Key:** `Y41C5V5vC1Ha5SaQkeWcWv`
* **Working Page Node ID:** `36941:4972`
* **Section Start Coordinates:** `x = 50, y = 7900`
* **Horizontal Spacing:** `deltaX = 493 px`

### กฎข้อที่ 3: Code-First Automation (เขียนโค้ดคุม State แทนการกดมือทีละปุ่ม)
โมเดลราคาถูกเขียนและรัน Script ง่ายๆ ได้ดีกว่าการเรียก MCP Tool สลับไปมา 50 รอบ:
* เตรียม Script ต้นแบบ (เช่น `capture-runner.js`) ที่รวม:
  - การ Inject `capture.js`
  - การ Dispatch Click บน React component
  - การ Hold Timer Callback (`dgProcessing`, `dgSuccess`)
  - การดึง `captureId` และ Poll อัตโนมัติ
* โมเดลมีหน้าที่แค่รัน Script และอ่าน JSON สรุปผล

### กฎข้อที่ 4: Fail-Fast & Zero-Retry Directive
ใส่ข้อจำกัดที่เข้มงวดใน Prompt เสมอ:
> *"หาก Tool call หรือ Script ล้มเหลว ห้าม Retry เกิน 1 ครั้ง และห้ามวนลูป ให้หยุดทันทีแล้วรายงาน Error บรรทัดที่พัง"*

---

## 3. ชุด Prompt สำเร็จรูปสำหรับโมเดลราคาถูก (Ready-to-use Prompt Templates)

### เทมเพลต 1: เตรียมสภาพแวดล้อมและตรวจสอบ State (Setup & Inspection)
```markdown
คุณมีหน้าที่ตรวจสอบความพร้อมของหน้าเว็บต้นแบบ TrueX
1. เปิด URL http://127.0.0.1:8765/index.html
2. ตรวจสอบว่า selector [data-dc-tpl="67"] แสดงขนาด 393 x 852 px
3. กำหนด id="truex-phone-frame" ให้ element ดังกล่าว
4. ตรวจสอบว่ามีปุ่ม 3 จุด [data-dc-tpl="142"] บนการ์ด Gen5Pro หรือไม่
รายงานผลเป็น JSON สั้นๆ: { ready: boolean, width: number, height: number, dotsFound: boolean }
ห้ามทำขั้นตอนอื่นนอกเหนือจากนี้
```

### เทมเพลต 2: สั่ง Capture หน้าจอแบบเจาะจง (Single Screen Capture)
```markdown
บันทึกหน้าจอ [ชื่อหน้า เช่น F1C.1 Home] เข้า Figma:
- FileKey: Y41C5V5vC1Ha5SaQkeWcWv
- Target Page: 36941:4972
- Selector: #truex-phone-frame
ขั้นตอน:
1. เรียก mcp__figma__generate_figma_design เพื่อรับ captureId
2. สั่ง window.figma.captureForDesign ใน browser
3. รอ 5 วินาที แล้ว Poll จนกว่าสถานะจะเป็น completed
4. ส่งคืน Node ID ที่ได้
ห้ามคลิกเปลี่ยนหน้าจอเด็ดขาดจนกว่าจะเสร็จ
```

### เทมเพลต 3: จัดการ Layout บน Figma ผ่าน Script (Layout Assembly)
```markdown
นำ Node IDs ทั้ง 10 ตัวนี้:
[ใส่ List Node IDs]
ไปจัดลงใน Section บน Figma (FileKey: Y41C5V5vC1Ha5SaQkeWcWv, Page: 36941:4972)
- พิกัด Section: x=50, y=7900, กว้าง 5050, สูง 1150
- พิกัด Frame ลูก (Relative ใน Section):
  * Meta Cards: y=140, x = 50 + (index * 493)
  * Screens: y=200, x = 50 + (index * 493)
  * Connectors: y=620, x = 447 + (index * 493)
รันสคริปต์ผ่าน use_figma ครั้งเดียวจบ แล้วรายงาน Section ID กลับมา
```

---

## 4. สคริปต์ต้นแบบสำหรับรัน Transition อัตโนมัติ (Deterministic Driver)

```javascript
// D:\Works\TrueX\TrueXApp\InApp\unpacked\scripts\flow-driver.js
// ใช้ขับเคลื่อน State ใน Browser เพื่อให้โมเดลไม่ต้องเสี่ยงกดพลาด
async function driveStep(stepName) {
  const phone = document.querySelector('#truex-phone-frame');
  const delay = (ms) => new Promise(r => setTimeout(r, ms));
  
  switch(stepName) {
    case 'open_manage':
      const dots = document.querySelector('[data-dc-tpl="142"]');
      dots[Object.keys(dots).find(k => k.startsWith('__reactProps'))].onClick({ stopPropagation: () => {} });
      await delay(150);
      return phone.innerText.includes('จัดการบริการ');
      
    case 'open_detail':
      const detail = document.querySelector('[data-dc-tpl="663"]');
      detail[Object.keys(detail).find(k => k.startsWith('__reactProps'))].onClick({ stopPropagation: () => {} });
      await delay(150);
      const card2 = document.querySelector('[data-dc-tpl="553"]');
      card2[Object.keys(card2).find(k => k.startsWith('__reactProps'))].onClick({ stopPropagation: () => {} });
      await delay(150);
      return phone.innerText.includes('99');
      
    case 'open_iap':
      const sub = document.querySelector('[data-dc-tpl="594"]');
      sub[Object.keys(sub).find(k => k.startsWith('__reactProps'))].onClick({ stopPropagation: () => {} });
      await delay(150);
      return phone.innerText.includes('App Store');
      
    case 'confirm_iap':
      const btn = document.querySelector('[data-dc-tpl="279"]');
      btn[Object.keys(btn).find(k => k.startsWith('__reactProps'))].onClick({ stopPropagation: () => {} });
      await delay(150);
      return phone.innerText.includes('ยืนยันการชำระเงิน');
      
    case 'start_assign':
      const start = document.querySelector('[data-dc-tpl="321"]');
      start[Object.keys(start).find(k => k.startsWith('__reactProps'))].onClick({ stopPropagation: () => {} });
      await delay(150);
      return phone.innerText.includes('เลือกแล้ว 1/2') && phone.innerText.includes('Gen5Pro');
  }
}
```

---

## 5. สรุป Check-list สำหรับ User ก่อนปล่อยโมเดลเล็กทำงาน

1. [ ] **Local Server รันอยู่:** ตรวจว่าพอร์ต 8765 พร้อม (`curl -I http://127.0.0.1:8765/index.html`)
2. [ ] **บอกพารามิเตอร์ครบ:** ให้ URL, Node ID, File Key, Selector ไม่ให้โมเดลค้นหาเอง
3. [ ] **จำกัดขอบเขต:** สั่งทีละ Phase (ตรวจสอบ → ทยอย Capture → จัด Canvas)
4. [ ] **มี Script สำเร็จรูป:** เขียนฟังก์ชันทรานสิชันไว้ล่วงหน้า ให้โมเดลเป็นผู้สั่งรัน (Executor) ไม่ใช่ผู้วางระบบ (Architect)