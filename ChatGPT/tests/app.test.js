const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const {
  createInitialState,
  deriveSecurity,
  applyScenario,
  setSensorState,
  controlStateText,
  renderApp,
} = require('../app.js');

test('an open sensor changes Home to an explicit attention state', () => {
  const state = setSensorState(createInitialState(), 'frontDoor', true);

  assert.deepEqual(deriveSecurity(state), {
    level: 'attention',
    label: 'Attention needed',
    detail: 'Front Door is open',
  });
});

test('motion alert overrides sensor states to critical alert level', () => {
  let state = setSensorState(createInitialState(), 'frontDoor', true);
  state = { ...state, motionAlert: true };

  assert.deepEqual(deriveSecurity(state), {
    level: 'alert',
    label: 'Motion detected',
    detail: 'Front Door needs attention',
  });
});

test('Good Night turns both lights off and arms cameras', () => {
  const state = applyScenario(createInitialState(), 'goodNight');

  assert.equal(state.lights.hallway.isOn, false);
  assert.equal(state.lights.livingRoom.isOn, false);
  assert.equal(state.cameras.frontDoor.isArmed, true);
  assert.match(state.activity[0].message, /Good Night/);
});

test('prototype HTML declares the controller and mobile preview mount points', () => {
  const html = fs.readFileSync('index.html', 'utf8');

  assert.match(html, /id="controller"/);
  assert.match(html, /id="phone-preview"/);
  assert.match(html, /src="app.js"/);
});

test('prototype loads a responsive local stylesheet without external dependencies', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const css = fs.readFileSync('styles.css', 'utf8');

  assert.doesNotMatch(html, /https?:\/\//);
  assert.doesNotMatch(css, /https?:\/\//);
  assert.match(css, /@media/);
  assert.match(css, /\.phone-frame/);
  assert.match(css, /@font-face/);
});

test('browser API exposes a renderer for the live mobile preview', () => {
  const api = require('../app.js');

  assert.equal(typeof api.renderApp, 'function');
});

test('Movie Night dims the living room and records the IR action', () => {
  const state = applyScenario(createInitialState(), 'movieNight');

  assert.equal(state.lights.livingRoom.brightness, 25);
  assert.match(state.ir.lastCommand, /Movie Night/);
});

test('sensor controls use explicit Open and Closed labels', () => {
  assert.equal(controlStateText('front-door-control', true), 'Open');
  assert.equal(controlStateText('window-control', false), 'Closed');
});

test('redesign stylesheet defines restrained TrueX color roles and reduced motion', () => {
  const css = fs.readFileSync('styles.css', 'utf8');

  assert.match(css, /--truex-orange:/);
  assert.match(css, /--truex-pink:/);
  assert.match(css, /--truex-violet:/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});

test('desktop prototype keeps its controller and preview as named visual regions', () => {
  const html = fs.readFileSync('index.html', 'utf8');

  assert.match(html, /class="controller control-rail"/);
  assert.match(html, /class="preview-area preview-stage"/);
});

test('mobile renderer keeps the selected camera as an explicit hero region with local images', () => {
  const source = fs.readFileSync('app.js', 'utf8');

  assert.match(source, /class="camera-hero"/);
  assert.match(source, /aria-label="Selected live camera"/);
  assert.match(source, /assets\/images\/Cube-QHD-Camera\.jpg/);
});
