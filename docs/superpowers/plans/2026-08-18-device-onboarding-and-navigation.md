# Universal Device Onboarding and Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `subagent-driven-development` (recommended) or `executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let residents add a TrueX device from any primary app destination, while retaining Devices as the device-management center and Add-ons as an integration-only area.

**Architecture:** Add one universal Header `+` action, one shared Add Device bottom sheet, and one controller/state action to add prototype devices. The Devices tab retains room/category filters and its local `+ เพิ่มอุปกรณ์` entry. The Add-ons tab no longer starts device onboarding; it only presents connected integrations and discovery capabilities.

**Tech Stack:** Plain HTML, CSS custom properties, vanilla JavaScript, Phosphor web icons. No build step, framework, API, server, package, or CDN addition.

## Global Constraints

- Keep `index.html` directly runnable in a browser.
- Preserve existing Home, Devices, AI, Activity, and Add-ons bottom navigation.
- Use Thai UI copy.
- Use TrueX Orange for primary actions only.
- Preserve light/dark theme state and all existing device state.
- Maintain keyboard operability, visible focus, and semantic labels.
- Add Device is prototype-only: it creates local in-memory state with no persistence or real pairing.

---

### Task 1: Add universal Header entry point

**Files:**
- Modify: `index.html`
- Modify: `app.js`

**Interfaces:**
- Produces `window.appAPI.openAddDevice()`.
- Consumes shared `#addDeviceModal`.

- [ ] **Step 1: Add the universal add control beside the existing header actions**

Insert this button before the notification button within `.app-header-actions` in `index.html`:

```html
<button class="icon-btn" id="btnAddDeviceQuick" aria-label="เพิ่มอุปกรณ์">
  <i class="ph-bold ph-plus"></i>
</button>
```

- [ ] **Step 2: Add header entry binding**

Add this listener within `initEventListeners()` in `app.js`:

```js
document.getElementById('btnAddDeviceQuick')?.addEventListener('click', openAddDevice);
```

- [ ] **Step 3: Verify universal entry point**

Open `index.html`, switch every bottom tab, and press `+` from each tab.

Expected: Same Add Device sheet opens every time; active tab and device state remain unchanged.

---

### Task 2: Replace type-first onboarding with pairing-method-first onboarding

**Files:**
- Modify: `index.html`
- Modify: `styles.css`
- Modify: `app.js`

**Interfaces:**
- `selectPairingMethod(method)` accepts `"scan" | "nearby" | "manual"`.
- `openAddDevice()` resets method to `"scan"`.
- `addDevice(type, name, room)` remains local-only prototype state insertion.

- [ ] **Step 1: Add pairing-method selector to `#addDeviceForm` before type selector**

```html
<div class="pairing-methods" role="group" aria-label="วิธีเพิ่มอุปกรณ์">
  <button type="button" class="pairing-method active" data-pairing="scan">
    <i class="ph-bold ph-qr-code"></i>
    สแกน QR
  </button>
  <button type="button" class="pairing-method" data-pairing="nearby">
    <i class="ph-bold ph-radar"></i>
    ค้นหาใกล้เคียง
  </button>
  <button type="button" class="pairing-method" data-pairing="manual">
    <i class="ph-bold ph-keyboard"></i>
    เพิ่มเอง
  </button>
</div>
<p class="pairing-method-copy" id="pairingMethodCopy" role="status">
  สแกน QR บนกล่องหรือใต้ตัวอุปกรณ์ TrueX เพื่อเริ่มเชื่อมต่อ
</p>
```

- [ ] **Step 2: Add lightweight pairing-method styles**

```css
.pairing-methods { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-2); }
.pairing-method { min-height: 64px; border: 1px solid var(--app-border); border-radius: var(--radius-control); background: var(--app-bg); color: var(--app-text-secondary); font: inherit; font-size: 11px; font-weight: 700; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--space-1); }
.pairing-method.active { background: var(--app-brand-tint); border-color: var(--truex-orange); color: var(--truex-orange); }
.pairing-method-copy { min-height: 36px; color: var(--app-text-muted); font-size: 12px; }
```

- [ ] **Step 3: Add pairing method state rendering**

```js
function selectPairingMethod(method) {
  const copy = {
    scan: 'สแกน QR บนกล่องหรือใต้ตัวอุปกรณ์ TrueX เพื่อเริ่มเชื่อมต่อ',
    nearby: 'ค้นหาอุปกรณ์ TrueX ที่อยู่ใกล้และอยู่ในโหมดจับคู่',
    manual: 'กรอกรายละเอียดอุปกรณ์เพื่อเพิ่มในโหมดสาธิต'
  };
  document.querySelectorAll('.pairing-method').forEach((button) => {
    button.classList.toggle('active', button.dataset.pairing === method);
  });
  document.getElementById('pairingMethodCopy').textContent = copy[method];
}
```

Call `selectPairingMethod('scan')` in `openAddDevice()`, and bind each `.pairing-method` click to this function in `initEventListeners()`.

- [ ] **Step 4: Verify pairing method behavior**

Open Add Device, switch between all three methods by mouse and keyboard.

Expected: One method is selected, explanatory copy changes, and form values remain intact.

---

### Task 3: Make Devices the clear management center

**Files:**
- Modify: `index.html`
- Modify: `app.js`

**Interfaces:**
- Uses `openAddDevice()` from Task 1.
- Uses existing `state.deviceFilters` and `renderDeviceCards()`.

- [ ] **Step 1: Keep Devices local action but clarify its role**

Update Devices tab header copy:

```html
<div class="section-head">
  <div>
    <h3 class="section-title">อุปกรณ์ทั้งหมด</h3>
    <p class="section-helper">ค้นหา ควบคุม และจัดการอุปกรณ์ในบ้าน</p>
  </div>
  <button class="section-link" id="btnAddDevice">+ เพิ่มอุปกรณ์</button>
</div>
```

- [ ] **Step 2: Bind local entry to same shared sheet**

```js
document.getElementById('btnAddDevice')?.addEventListener('click', openAddDevice);
```

- [ ] **Step 3: Verify post-add behavior**

Add one device from the Devices tab. Expected:

- Sheet closes.
- Devices tab remains active.
- Room and category filters reset to `ทั้งบ้าน` and `ทุกประเภท`.
- New device appears in device grid.
- Activity records `เพิ่ม <ชื่ออุปกรณ์> ใน<ห้อง> สำเร็จ`.

---

### Task 4: Restrict Add-ons to integrations and discovery

**Files:**
- Modify: `index.html`

**Interfaces:**
- Add-ons has no onboarding action.
- Universal Header `+` handles device onboarding from this tab if needed.

- [ ] **Step 1: Replace generic Add-ons copy with integration-specific copy**

```html
<h3 class="section-title">บริการเสริม</h3>
<p class="section-helper">จัดการเครือข่ายและบริการที่เชื่อมต่อกับบ้าน</p>
```

Use cards for:

```text
Matter & Thread
เชื่อมต่ออุปกรณ์มาตรฐาน Matter และดูสถานะ Thread network

Zigbee Hub
จัดการอุปกรณ์ที่เชื่อมผ่าน Zigbee hub

บริการอัจฉริยะ
เปิดใช้ Solar Sync และบริการ AI Care ที่รองรับ
```

- [ ] **Step 2: Verify role separation**

Navigate to Add-ons.

Expected: No duplicate `เพิ่มอุปกรณ์` button is shown. Header `+` remains available and opens shared onboarding sheet.

---

### Task 5: Validate a11y and responsive behavior

**Files:**
- Modify if required: `index.html`, `styles.css`, `app.js`

**Interfaces:**
- Existing modal backdrop and detail modal behavior remain unchanged.

- [ ] **Step 1: Verify keyboard flow**

Use Tab and Shift+Tab:

```text
Header + → notification → menu → page controls → Add Device form fields → close
```

Expected: Every control has a visible focus style and modal controls remain reachable.

- [ ] **Step 2: Verify narrow layout**

At `< 900px`, verify controller stacks before preview and Add Device sheet stays inside viewport without horizontal overflow.

- [ ] **Step 3: Verify no state resets**

Toggle a light, switch theme, open Add Device, close it, then switch tabs.

Expected: Theme, device state, active Home data, and activity history remain unchanged.

## Self-review

- Coverage: Universal add entry, pairing-first onboarding, Devices management role, Add-ons integration-only role, accessibility and responsive validation are covered.
- No placeholders: All controls, copy, selectors, functions, styles, and verification outcomes are specified.
- Consistency: Both Header and Devices call `openAddDevice()`. Pairing uses `selectPairingMethod(method)`. Local prototype insertion remains `addDevice(type, name, room)`.
