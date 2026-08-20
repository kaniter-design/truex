# TrueX Smart Home HTML Prototype Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a self-contained interactive TrueX smart-home HTML prototype that anyone can open locally in a browser.

**Architecture:** `app.js` owns a single serializable simulated-home state and pure state-transition helpers. `index.html` provides the desktop prototype controls plus the rendered mobile preview; `styles.css` delivers the responsive Product-Forward UI. DOM rendering is derived from state, so every controller input and mobile quick action updates the preview and activity timeline immediately.

**Tech Stack:** Semantic HTML5, CSS3, vanilla JavaScript, Node's built-in test runner; no framework, build tool, package install, or network request.

## Global Constraints

- The prototype must open by double-clicking `index.html`; do not depend on React, a server, a build step, or external CDNs.
- Create exactly these runtime files at repository root: `index.html`, `styles.css`, and `app.js`.
- Use the supplied Better Together font and supplied TrueX product images only when they can be referenced locally; otherwise preserve a readable system-font/image fallback.
- Maintain security-first ordering: open sensors and unacknowledged motion always take precedence over conditions and scenarios.
- Device state must always be readable as text, not color alone.
- Preserve the five mobile tabs: Home, Devices, AI, Activity, Add-ons; the initial functional view is Home.
- Keep interactions simulated and local: no authentication, persistence, backend, or live video.

---

### Task 1: Establish testable simulated-home state

**Files:**
- Create: `tests/app.test.js`
- Create: `app.js`

**Interfaces:**
- Produces `createInitialState()`, `deriveSecurity(state)`, `applyScenario(state, scenario)`, `setSensorState(state, sensorId, isOpen)`, and `addActivity(state, event)`.
- Each state shape contains `theme`, `homeName`, `activeCameraId`, `sensors`, `lights`, `conditions`, `ir`, `motionAlert`, and newest-first `activity`.

- [ ] **Step 1: Write the failing behavior tests**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createInitialState, deriveSecurity, applyScenario, setSensorState,
} = require('../app.js');

test('an open sensor changes Home to an explicit attention state', () => {
  const state = setSensorState(createInitialState(), 'frontDoor', true);
  assert.deepEqual(deriveSecurity(state), {
    level: 'attention', label: 'Attention needed', detail: 'Front Door is open',
  });
});

test('Good Night turns both lights off and arms cameras', () => {
  const state = applyScenario(createInitialState(), 'goodNight');
  assert.equal(state.lights.hallway.isOn, false);
  assert.equal(state.lights.livingRoom.isOn, false);
  assert.equal(state.cameras.frontDoor.isArmed, true);
  assert.match(state.activity[0].message, /Good Night/);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/app.test.js`

Expected: FAIL because `app.js` does not yet provide the imported functions.

- [ ] **Step 3: Implement the pure state helpers in `app.js`**

```js
function deriveSecurity(state) {
  if (state.motionAlert) return { level: 'alert', label: 'Motion detected', detail: `${state.cameras[state.activeCameraId].name} needs attention` };
  const openSensor = Object.values(state.sensors).find((sensor) => sensor.isOpen);
  return openSensor
    ? { level: 'attention', label: 'Attention needed', detail: `${openSensor.name} is open` }
    : { level: 'secure', label: 'Home secure', detail: 'All entry points are closed' };
}
```

Implement immutable-returning helpers, seed both cameras, both sensors, both bulbs, three condition widgets, IR status, and initial activity. `applyScenario` must implement Leaving Home, Arriving Home, Good Night, and Movie Night exactly as specified.

- [ ] **Step 4: Re-run the tests**

Run: `node --test tests/app.test.js`

Expected: PASS with two tests.

- [ ] **Step 5: Commit**

No commit is possible until this workspace is initialized as a Git repository. Record this limitation in the delivery summary instead of initializing a repository without user direction.

### Task 2: Create the semantic, local-openable prototype shell

**Files:**
- Create: `index.html`
- Modify: `app.js`

**Interfaces:**
- Consumes global `window.TrueXPrototype` state helpers from `app.js`.
- Produces stable DOM mount points: `#controller`, `#phone-preview`, and `#toast`.

- [ ] **Step 1: Add an HTML structure check**

```js
test('prototype HTML declares the controller and mobile preview mount points', () => {
  const html = require('node:fs').readFileSync('index.html', 'utf8');
  assert.match(html, /id="controller"/);
  assert.match(html, /id="phone-preview"/);
  assert.match(html, /src="app.js"/);
});
```

- [ ] **Step 2: Run the test and verify it fails**

Run: `node --test tests/app.test.js`

Expected: FAIL because `index.html` does not exist.

- [ ] **Step 3: Implement `index.html`**

Create a title and short explanatory caption, an accessible `main` two-column shell, a labelled controller section, a labelled phone preview section, a polite live `#toast`, and local `styles.css`/`app.js` references. Controller markup must provide controls for theme, names, filters, sensor states, camera selection, motion trigger/acknowledgement, bulbs/dimmers, IR actions, environmental values, and four scenarios.

- [ ] **Step 4: Re-run the tests**

Run: `node --test tests/app.test.js`

Expected: PASS.

- [ ] **Step 5: Commit**

Do not commit: the workspace is not a Git repository.

### Task 3: Implement the responsive Product-Forward visual system

**Files:**
- Create: `styles.css`
- Modify: `index.html`

**Interfaces:**
- Consumes the semantic class names added in Task 2.
- Produces a 58/42 desktop composition that stacks below 900px and an independent phone frame that remains legible at 360px.

- [ ] **Step 1: Add a failing stylesheet-link test**

```js
test('prototype loads its local stylesheet and uses a phone preview landmark', () => {
  const html = require('node:fs').readFileSync('index.html', 'utf8');
  assert.match(html, /href="styles.css"/);
  assert.match(html, /class="phone-frame"/);
});
```

- [ ] **Step 2: Run the test and verify it fails**

Run: `node --test tests/app.test.js`

Expected: FAIL until the stylesheet link and phone frame are present.

- [ ] **Step 3: Implement the design system in `styles.css`**

Define color/spacing/type tokens, an optional local `@font-face` for Better Together, warm-white canvas, subtle borders/shadows, limited orange/pink/violet gradients, explicit status styles, large cropped device imagery (`overflow: hidden`), roomy control cards, accessible focus rings, and responsive breakpoints. Never make the app a dark control dashboard; dark mode applies only to the phone preview theme.

- [ ] **Step 4: Re-run the tests and visually inspect**

Run: `node --test tests/app.test.js`

Expected: PASS.

Open `index.html` at a desktop width and a 360px width. Confirm that the controller/phone stack, text remains legible, and the first phone viewport shows security state plus one clear next action.

- [ ] **Step 5: Commit**

Do not commit: the workspace is not a Git repository.

### Task 4: Connect controls, mobile rendering, and safety behavior

**Files:**
- Modify: `app.js`
- Modify: `tests/app.test.js`

**Interfaces:**
- Consumes every controller element's `data-action` and `data-id` attributes.
- Produces `renderApp(state)`, `bindController()`, and `showToast(message)`.

- [ ] **Step 1: Write failing interaction-state tests**

```js
test('a motion event overrides normal secure status until acknowledged', () => {
  const state = createInitialState();
  state.motionAlert = true;
  assert.equal(deriveSecurity(state).label, 'Motion detected');
  state.motionAlert = false;
  assert.equal(deriveSecurity(state).label, 'Home secure');
});

test('Movie Night dims the living room and records the IR action', () => {
  const state = applyScenario(createInitialState(), 'movieNight');
  assert.equal(state.lights.livingRoom.brightness, 25);
  assert.match(state.ir.lastCommand, /Movie Night/);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/app.test.js`

Expected: FAIL if scenario and alert behavior are incomplete.

- [ ] **Step 3: Implement the browser renderer and event bindings**

Render the mobile header, security summary, scenarios, camera hero/switcher, conditions strip, two favorite controls, recent activity, and five-tab bar from current state. Binding rules: every input updates state and calls `renderApp`; scenario buttons apply state bundles; security acknowledgement clears only motion alert; room/category filtering affects Devices content but never hides a security alert; light toggles remain one action; each state-changing action appends a timestamped activity entry and shows a short toast.

- [ ] **Step 4: Re-run tests and conduct the interaction checklist**

Run: `node --test tests/app.test.js`

Expected: PASS with all state tests.

Open `index.html` and verify: theme changes retain state; active camera and editable names update live; sensors change the summary; motion alert dominates content then can be acknowledged; dimmers and IR commands update labels/activity; all four scenarios apply their intended bundle; every status retains text in both themes.

- [ ] **Step 5: Commit**

Do not commit: the workspace is not a Git repository.

### Task 5: Deliver and verify the zero-install experience

**Files:**
- Modify: `index.html`, `styles.css`, `app.js` only if verification exposes a defect.

**Interfaces:**
- Consumes the complete local prototype.
- Produces a browser-openable `index.html` with no console errors and no network dependencies.

- [ ] **Step 1: Run the full automated test suite**

Run: `node --test tests/app.test.js`

Expected: PASS with all tests.

- [ ] **Step 2: Perform visual desktop and narrow-screen QA**

Open `index.html` at 1440px and 360px. Check the primary hierarchy, image cropping, contrast, keyboard focus, no horizontal overflow, and the stacking behavior.

- [ ] **Step 3: Confirm local-only dependencies**

Run: `rg "https?://|cdn" index.html styles.css app.js`

Expected: no matches.

- [ ] **Step 4: Summarize the result**

State the three delivered file paths, how to open the prototype, the test command/output, and the lack of a Git repository for commits.

## Self-Review

- Spec coverage: Tasks 1 and 4 cover device/security/scenario/activity state. Task 2 covers the desktop controller and mobile content. Task 3 covers Product-Forward visual direction and responsive requirements. Task 5 verifies local-openability and visual behavior.
- Placeholder scan: no deferred requirements, generic tests, or undefined interfaces remain.
- Type consistency: `state`, scenario identifiers, devices, and all exported helper function names are defined in Task 1 and reused consistently thereafter.
