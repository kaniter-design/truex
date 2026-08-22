# 📋 Session Handover: Energy Simulation + Settings Screen + Scene Builder

**บันทึกสถานะล่าสุด (2026-08-22): merge `feat/energy-settings-scenes` (9 commits) เข้า `main` เรียบร้อย และ push แล้ว — `main` อยู่ที่ `1f46f01`**

---

## 🎯 1. สิ่งที่ทำใน session นี้

### Part A — Merge งานเดิม
- Fast-forward merge `docs/design-audit` → `main` (Thai copy pass + audit doc) แล้ว push

### Part B — 3 ฟีเจอร์ใหม่ (branch `feat/energy-settings-scenes`, merge แล้ว)

1. **Energy Simulation** (`fc0dc7e`)
   - `state.energy = { multiplier, daily[7], baseMonth, baseCost }` (app.js)
   - `openEnergyDetail()` คำนวณทุกค่าจาก state × multiplier (กราฟ 7 วัน, today/month/฿, avg/day, breakdown kWh)
   - `setEnergyMultiplier()` อัปเดต Home energy widget ให้ sync
   - Controller card ใหม่ "09 / การใช้พลังงาน (จำลอง)" — range 0.5×–2× (`#ctrlEnergyRange`) ในทั้ง 2 HTML
   - Preset เปลี่ยน → multiplier reset เป็น 1.0×

2. **Settings Screen** (`834a87c`)
   - `#settingsScreen` (product-list-screen pattern) เปิดจาก hamburger menu → "การตั้งค่า"
   - Section: การแจ้งเตือน (master + security/devices/services toggles — **กรอง notification จริง** ใน `renderNotifications()`), บ้านของฉัน (เปิด home selector), หน้าจอแอป (ภาษา + ธีม), เกี่ยวกับ
   - `state.notificationPrefs` — preset reset เป็น on ทั้งหมด

3. **Scene Builder** (`6d2a7da` + refinements `24c0991`, `7d35cbc`, `3aa9d3f`, `9a0c7a4`, `6d99db5`, `1f46f01`)
   - `state.customScenes[]` — shape `{ id, name, icon, actions }` เหมือน `scenarioActions` เป๊ะ
   - `renderScenariosRail()` render rail แบบ dynamic (static chips เดิมถูกลบออกจาก HTML ทั้ง 2 ไฟล์)
   - Pill = tap เพื่อ activate เท่านั้น (ไม่มีปุ่มเฟือง)
   - "จัดการโหมด" ที่ section header → `#sceneManageModal` (bottom sheet) list ทุก scene + แถว "สร้างโหมดใหม่"
   - `#sceneBuilderModal`: ชื่อ + icon picker (grid 5 คอลัมน์) + action rows + brightness; edit mode มีปุ่มลบ
   - **Editor subtext = device info จริงจาก state** (`sceneActionRows()`: ชื่อ + ห้อง + สถานะปัจจุบัน เช่น "ห้องรับแขก • ตอนนี้เปิดอยู่ 24°C โหมดเย็น")
   - **Live action preview**: บรรทัด "▶ เมื่อเปิดโหมด: …" อัปเดตตาม checkbox ที่ติ๊ก (`updateSceneActionPreview()`)
   - หลัก UX ที่ตกลงกับผู้ใช้: **นอกหน้าจอแก้ = ไม่มี subtext / ข้างใน editor = มี device info + สรุป action สด**

### Part C — Hamburger revamp (dedupe)
- ลบ group "การตั้งค่าการแสดงผล" (ภาษา + Dark mode) ออกจาก menu ทั้ง guest/member — ย้ายไป Settings screen หมด
- ลบแถว "ความเคลื่อนไหว & การแจ้งเตือน" (deep-link ซ้ำกับ bottom nav) ออก
- Menu ตอนนี้: บ้านของคุณ → การตั้งค่า (การตั้งค่าแอป / อุปกรณ์และการเชื่อมต่อ) → จัดการบัญชี

### Part D — อื่น ๆ
- Bottom sheet focus timing: `openScenarioSettings`, `openSceneBuilder`, `openSceneManage` ใช้ `animationend` + `{ once: true }` ก่อน focus (ตาม pattern add-device modal)
- ติดตั้ง caveman skill (global `~/.agents/skills/caveman`) — `/caveman lite|full|ultra|off`
- **กฎภาษา: ตอบภาษาอังกฤษเสมอ แม้ผู้ใช้พิมพ์ไทย** (ผู้ใช้ต้องแก้ 3 ครั้งใน session นี้ — ห้ามพลาดซ้ำ)

---

## 📂 2. ไฟล์หลักและตำแหน่งสำคัญ

| ไฟล์ | รายละเอียด |
| :--- | :--- |
| `index.html` / `truexapp.html` | **ทุก markup ใหม่ต้องทำซ้ำทั้ง 2 ไฟล์ (manual parity — ไม่มี sync script)**: `#settingsScreen`, `#sceneBuilderModal`, `#sceneManageModal`, controller card 09, header "จัดการโหมด" |
| `app.js` | `state.energy`, `state.notificationPrefs`, `state.customScenes`, `sceneActionRows()`, `updateSceneActionPreview()`, `renderScenariosRail()`, `openSceneManage/Builder/ScenarioSettings`, `setEnergyMultiplier()`, `renderSettings()`, `openSettingsScreen()` — ทั้งหมด export ใน `window.appAPI` |
| `styles.css` | ท้ายไฟล์: `/* --- Scene Builder --- */`, `/* --- Scene Manage Sheet rows --- */`, `.scene-action-preview` |

---

## 🔜 3. งานที่เสนอต่อ (ยังไม่ทำ — รอผู้ใช้ตัดสินใจ)

1. ปุ่ม "ทดสอบโหมด" ใน editor — รัน scene ครั้งเดียวไม่ปิด sheet
2. Trigger/เวลาทำงานอัตโนมัติ (เช่น 18:00 ทุกวัน) ใน scene builder
3. Device icon ในแถว action ของ editor
4. Conflict warning เมื่อ scene ปิดระบบรักษาความปลอดภัย
5. จาก audit เก่า: mobile ordering (<900px controller มาก่อน preview), docs ที่ยังขาด (DESIGN_SYSTEM.md ฯลฯ)
6. Local branch `feat/energy-settings-scenes` ยังอยู่ (merge แล้ว) — ผู้ใช้ยังไม่ตอบว่าจะลบไหม

---

## ⚠️ 4. กฎ session ที่ต้องรับไปใช้ต่อ

- ตอบภาษาอังกฤษเสมอ (permanent memory มีแล้ว — อย่า mirror ภาษาไทยของผู้ใช้)
- Caveman mode (full) ยัง active จนกว่าผู้ใช้จะสั่ง off
- Audit scope: root prototype เท่านั้น, ไม่ใช้ browser MCP เว้นแต่ผู้ใช้สั่ง
- Handoff docs แก้เฉพาะเมื่อผู้ใช้สั่ง
- Markup parity 2 ไฟล์ HTML ด้วยมือทุกครั้ง
