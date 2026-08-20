# TrueX Luminous Product Gallery Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the local TrueX prototype into a bright, premium, product-led interface without changing its simulated smart-home behavior.

**Architecture:** Retain `app.js` state helpers and controller event model. Replace the CSS visual system and make only surgical markup/rendering changes needed for the revised content hierarchy. Treat the desktop controller as a utility rail and the phone’s selected-camera block as the visual hero.

**Tech Stack:** Local HTML5, CSS3, vanilla JavaScript, Node built-in test runner; no packages, build tools, framework, server, or CDN.

## Global Constraints

- Preserve controller inputs, scenarios, security-first ordering, five-tab navigation, and all state behavior.
- The prototype must remain openable by double-clicking `index.html`.
- Use true neutral white, near-black text, a restrained TrueX orange action color, and pink/violet only as supporting detail.
- Do not introduce glass effects, gradient text, wide soft card shadows, card-grid repetition, decorative gradients, or radii above 16px on panels.
- Keep dedicated semantic success/attention/alert states, paired with explicit copy; maintain WCAG AA contrast, keyboard focus, and reduced-motion support.
- Keep dark mode limited to the phone preview.

---

### Task 1: Establish visual-system contracts

**Files:**
- Modify: `tests/app.test.js`
- Modify: `styles.css`

**Interfaces:**
- Consumes the existing stylesheet loaded by `index.html`.
- Produces CSS custom properties `--truex-orange`, `--truex-pink`, `--truex-violet`, and a `prefers-reduced-motion` rule.

- [ ] **Step 1: Write failing visual-contract tests**

```js
test('redesign stylesheet defines restrained TrueX color roles and reduced motion', () => {
  const css = require('node:fs').readFileSync('styles.css', 'utf8');
  assert.match(css, /--truex-orange:/);
  assert.match(css, /--truex-pink:/);
  assert.match(css, /--truex-violet:/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/app.test.js`

Expected: FAIL because the renamed color roles and reduced-motion treatment do not yet exist.

- [ ] **Step 3: Replace stylesheet tokens and base rules**

Use neutral-white and near-black OKLCH-compatible token values. Set consistent 8–16px component radii, short 180–220ms state transitions, readable body text, visible focus styles, and an instant/reduced transition fallback. Remove existing glass/card-shadow declarations and any oversized-card radius declarations.

- [ ] **Step 4: Re-run the tests**

Run: `node --test tests/app.test.js`

Expected: PASS.

- [ ] **Step 5: Commit**

Do not commit: this workspace is not a Git repository.

### Task 2: Recompose the desktop controller and phone hero

**Files:**
- Modify: `index.html`
- Modify: `styles.css`
- Modify: `tests/app.test.js`

**Interfaces:**
- Consumes `#controller`, `.preview-area`, `.phone-frame`, and `#phone-preview` from current markup.
- Produces a utility-rail controller composition and a single camera-led phone hero without changing element IDs used by `app.js`.

- [ ] **Step 1: Write a failing structural test**

```js
test('desktop prototype keeps its controller and preview as named visual regions', () => {
  const html = require('node:fs').readFileSync('index.html', 'utf8');
  assert.match(html, /class="control-rail"/);
  assert.match(html, /class="preview-stage"/);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/app.test.js`

Expected: FAIL because the current page has no `control-rail` or `preview-stage` regions.

- [ ] **Step 3: Apply the hierarchy markup and styling**

Add `control-rail` alongside the current controller class and `preview-stage` alongside the current preview-area class. Recompose control sections using quiet separators, short labels, and an overview strip instead of floating-card repetition. Make the preview stage a deliberate product-gallery frame: neutral backplate, compact “live preview” label, and a phone silhouette with controlled elevation only. On the phone, enlarge the camera hero, use asymmetric device crop/negative space, turn conditions into a quiet ribbon, and keep scenarios compact.

- [ ] **Step 4: Re-run tests and check narrow layout**

Run: `node --test tests/app.test.js`

Expected: PASS.

Open `index.html` at 1440px and 360px. Confirm no horizontal overflow, the controller stacks above the preview below 900px, and the phone’s first viewport communicates security state and selected camera before secondary content.

- [ ] **Step 5: Commit**

Do not commit: this workspace is not a Git repository.

### Task 3: Refine rendered mobile content and state feedback

**Files:**
- Modify: `app.js`
- Modify: `styles.css`
- Modify: `tests/app.test.js`

**Interfaces:**
- Consumes `renderHome(state)`, `renderSecondaryView(state)`, `renderApp(state)`, and all existing `data-*` event hooks.
- Produces the same interaction behavior with improved hero semantic markup and state feedback.

- [ ] **Step 1: Write a failing mobile-render contract test**

```js
test('mobile renderer keeps the selected camera as an explicit hero region', () => {
  const source = require('node:fs').readFileSync('app.js', 'utf8');
  assert.match(source, /class="camera-hero"/);
  assert.match(source, /aria-label="Selected live camera"/);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/app.test.js`

Expected: FAIL because the existing camera hero has no explicit accessible region label.

- [ ] **Step 3: Update the camera hero and feedback copy**

Add `aria-label="Selected live camera"` to the hero article. Keep active camera name, live/armed text, and update cue visible over the image. Ensure status feedback, toast copy, and quick-action labels retain explicit text in both mobile themes. Do not rename data-action or data-mobile-* hooks.

- [ ] **Step 4: Re-run all tests**

Run: `node --test tests/app.test.js`

Expected: PASS.

- [ ] **Step 5: Commit**

Do not commit: this workspace is not a Git repository.

### Task 4: Complete visual and local-only verification

**Files:**
- Modify: `styles.css`, `index.html`, or `app.js` only if verification identifies a defect.

**Interfaces:**
- Consumes the complete local prototype and the approved redesign specification.
- Produces a visual implementation aligned to the Luminous Product Gallery brief.

- [ ] **Step 1: Run complete automated checks**

Run: `node --test tests/app.test.js; node --check app.js`

Expected: all tests pass and the JavaScript syntax check returns exit code 0.

- [ ] **Step 2: Verify local dependencies**

Run: `rg "https?://|cdn" index.html styles.css app.js`

Expected: no matches.

- [ ] **Step 3: Review desktop and mobile presentation**

Open `index.html` at 1440px and 360px. Check: one dominant camera visual; no floating-card wall; restrained color; readable state copy; focus visibility; responsive stack; reduced-motion rule present; and no visual overflow.

- [ ] **Step 4: Update project progress**

Update `progress.md` to record the visual redesign verification result and list the completed files.

## Self-Review

- Spec coverage: Task 1 implements color, motion, component-shape, and accessibility requirements. Task 2 implements the desktop/phone composition. Task 3 protects mobile-state semantics and interaction compatibility. Task 4 checks the entire local, responsive deliverable.
- Placeholder scan: each task identifies exact files, behaviors, commands, and expected result.
- Type consistency: existing IDs, classes, state helpers, and `data-*` hooks remain stable across all tasks.
