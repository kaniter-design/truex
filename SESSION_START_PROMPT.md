# TrueX Smart Home — Session Start Prompt

อ่าน `truex-smart-home-handoff.md` ก่อนเริ่มงาน และใช้เป็น source of truth หลักของ session นี้

## โปรเจกต์
- Workspace: `D:\Works\TrueX\TrueX`
- Plain HTML/CSS/JavaScript prototype
- ไม่มี backend, server, persistence, auth หรือ real device API
- ไฟล์หลัก: `index.html`, `styles.css`, `app.js`
- Workspace ไม่ใช่ Git repository

## กฎสำคัญ
- อ่านไฟล์ที่เกี่ยวข้องก่อนแก้ไข
- รักษา functionality และ IA เดิม เว้นแต่ผู้ใช้สั่งเปลี่ยน
- ห้ามนำภาพสินค้าไปใช้เป็น camera preview
- Camera preview ใช้ online house-scene mock images
- อย่าใช้สีส้มเก่า เช่น `#f04e23`, `#d93d14`, `#ff6a00`, `#ff7800`
- ใช้ TrueX palette ปัจจุบัน:
  - `#ff007a`
  - `#ff1744`
  - `#ff3b16`
  - `#7900d9`
- UI font ใช้ `IBM Plex Sans Thai`
- Telemetry ใช้ `JetBrains Mono`
- อย่าใช้ `Better Together` กับ UI
- ตรวจ responsive และ accessibility ทุกครั้งที่แก้ layout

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
