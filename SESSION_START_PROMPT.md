# TrueX Smart Home — Session Start Prompt

อ่าน `HANDOFF.md` และ `CHANGELOG.md` ก่อนเริ่มงาน และใช้เป็น source of truth หลักของ session นี้ (ล่าสุด: 2026-09-16 — favorite devices in-place reorder, ghost frame placeholder & live grid reflow, sequential row flow, anti-clipping card height, visual scroll anchoring; ⚠️ **P0 KNOWN BUG to fix first:** Drag handle tap makes card disappear, see `HANDOFF.md` §15.1)

## โปรเจกต์
- Workspace: `D:\Works\TrueX\TrueX`
- Plain HTML/CSS/JavaScript prototype (Thai-language smart home hub)
- ไม่มี backend, server, persistence, auth หรือ real device API
- ไฟล์หลัก: `index.html`, `styles.css`, `app.js`, `truexapp.html`
- **เป็น Git repository** — remote `origin` = `github.com/kaniter-design/truex`, main branch คือ `main`
- รันเพื่อทดสอบ: `python -m http.server 8137 --bind 127.0.0.1` แล้วเปิด `index.html` (desktop workbench) หรือ `truexapp.html` (mobile standalone)

## กฎสำคัญ
- **ตอบภาษาอังกฤษเสมอ แม้ผู้ใช้พิมพ์ภาษาไทย — ห้าม mirror ภาษาไทย** (ผู้ใช้ย้ำชัดเจน)
- **Terse Caveman style**: กระชับ ตรงประเด็น ไม่มี filler ไม่มีคำเกริ่น นำด้วยผลลัพธ์
- **Lazy senior developer**: สร้างเท่าที่จำเป็น ไม่ over-engineer บรรทัดน้อยชนะ
- **Markup ใหม่ทุกชิ้นต้องทำซ้ำในทั้ง `index.html` และ `truexapp.html`** (manual parity, ไม่มี sync script)
- ห้ามแตะ first-run/onboarding + แผง prototype controller เว้นแต่ได้รับคำสั่งเจาะจง
- โทนสี strict: Monochrome (slate/white/gray) + TrueX Red (`#ff1744`) เฉพาะ primary actions/alerts + Semantic Safe (`#059669` / `#047857`)
- กล้องขาย digital service **ทีละ service เท่านั้น** — ไม่มี dot / ไม่มี progress ladder บน UI (สล็อตบนการ์ด = `[icon] ชื่อเต็ม · ประโยชน์สั้น ›` แตะแล้วเปิด `cameraServiceSheet`)
- ห้ามนำภาพสินค้าไปใช้เป็น camera preview — camera preview ใช้ online house-scene mock images
- ตรวจสอบโค้ดจริงและการวัดผลจากหน้าเว็บจริงเสมอ
- ไม่ commit หรือ push จนกว่าผู้ใช้จะสั่งชัดเจน

## คำสั่งสำหรับ AI เมื่อเริ่ม Session
**สำคัญมาก**: ในรอบแรกให้อ่านไฟล์ `HANDOFF.md` และ `CHANGELOG.md` ให้เข้าใจบริบทปัจจุบันทั้งหมด ตรวจสอบ git status และสรุปสั้นๆ ว่าพร้อมรับคำสั่งถัดไป (เน้นรับทราบ P0 bug ใน `HANDOFF.md` §15.1) **ห้ามเริ่มทำงานหรือแก้ไขไฟล์ใดๆ เองจนกว่าผู้ใช้จะสั่ง**
