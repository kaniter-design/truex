# TrueX Smart Home — Session Start Prompt

อ่าน `SESSION_HANDOVER.md` ก่อนเริ่มงาน และใช้เป็น source of truth หลักของ session นี้ (ล่าสุด: 2026-08-23 session 2 — service attribution บน alert ทุก surface, service home pages + Cloud Storage/moments, controller 03/04 ประสาน, alert/clip UI polish, bug fixes shift-50%/list-view; `main` อยู่ที่ `e5ee8a4`)

## โปรเจกต์
- Workspace: `D:\Works\TrueX\TrueX`
- Plain HTML/CSS/JavaScript prototype (Thai-language smart home hub)
- ไม่มี backend, server, persistence, auth หรือ real device API
- ไฟล์หลัก: `index.html`, `styles.css`, `app.js`, `truexapp.html`
- **เป็น Git repository** — remote `origin` = `github.com/kaniter-design/truex`, main branch คือ `main`
- รันเพื่อทดสอบ: `node .freebuff/serve.js` แล้วเปิด `index.html` (desktop workbench) หรือ `truexapp.html` (mobile PWA)

## กฎสำคัญ
- **ตอบภาษาอังกฤษเสมอ แม้ผู้ใช้พิมพ์ภาษาไทย — ห้าม mirror ภาษาไทย** (ผู้ใช้เคยต้องแก้ 3 ครั้ง)
- **Markup ใหม่ทุกชิ้นต้องทำซ้ำในทั้ง `index.html` และ `truexapp.html`** (manual parity, ไม่มี sync script)
- อ่านไฟล์ที่เกี่ยวข้องก่อนแก้ไข
- รักษา functionality และ IA เดิม เว้นแต่ผู้ใช้สั่งเปลี่ยน
- ห้ามนำภาพสินค้าไปใช้เป็น camera preview — camera preview ใช้ online house-scene mock images
- อย่าใช้สีส้มเก่า เช่น `#f04e23`, `#d93d14`, `#ff6a00`, `#ff7800`
- ใช้ TrueX palette ปัจจุบัน: `#ff007a`, `#ff1744`, `#ff3b16`, `#7900d9`
- UI font ใช้ `IBM Plex Sans Thai`; telemetry ใช้ `JetBrains Mono`; อย่าใช้ `Better Together` กับ UI
- ตรวจ responsive และ accessibility ทุกครั้งที่แก้ layout
- Handoff docs แก้เฉพาะเมื่อผู้ใช้สั่งเท่านั้น
- Audit scope: root prototype เท่านั้น; ไม่ใช้ browser MCP เว้นแต่ผู้ใช้สั่ง
- Empty state ต้องมีแต่ primary CTA: ห้าม placeholder chip/ข้อมูลจำลองใน state ไม่มีอุปกรณ์ (ซ่อน surface ทิ้ง)
- ห้ามเสนอ/สร้าง step-based onboarding (checklist/wizard/coach marks) — funnel มีหน้าที่เดียว: พาเชื่อมต่ออุปกรณ์ชิ้นแรก
- หนึ่งจอ = กรอบเดียว: ให้เฉพาะ primary action ที่เป็น box; ข้อมูลรองต้อง flat/muted

## Current UI state
- Header: ซ้าย hamburger + `บ้านของฉัน`; ขวา notification + add device
- Home order: security alert → glance chips → scenarios → camera → favorite devices → digital service gallery → product gallery
- Room filters เป็น outlined capsules
- Device type filters เป็น filled accent chips
- Brightness slider เป็น custom slider ไม่มี border และไม่มี stroke รอบ thumb
- Product gallery เต็ม viewport width, พื้นหลัง TrueX red, ไม่มีมุมมน, ไม่มี image shadow, card กว้าง 50%

## Service and product assets
- Digital service promo: `assets/truex-ai-security-care.jpg`
- Product images:
  - `assets/products/truex-camera-5-pro-ai.jpg`
  - `assets/products/truex-smart-light-bulb.jpg`
  - `assets/products/truex-ir-remote.jpg`

## ก่อนสรุปงาน
ตรวจอย่างน้อย:
- `node --check D:\Works\TrueX\TrueX\app.js`
- HTML parse ของ `index.html`
- สีเก่าที่ตกค้าง
- font override
- image path/online image loading
- viewport 320px, 375px, 390px, 768px และ desktop
- keyboard focus และ touch target

เริ่มจากอ่านข้อความผู้ใช้ล่าสุด แล้วสำรวจไฟล์ที่เกี่ยวข้องก่อนเสนอหรือทำการแก้ไข
