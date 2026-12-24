import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LAMP_ORDER,
  WOBBLE_ANGLE_THRESHOLD,
  WOBBLE_ANGULAR_VELOCITY_THRESHOLD,
  createDawnState,
  tapLamp,
  isMessyWobble,
  recordWobbleIncident,
  saveDawnState,
  loadDawnState,
  resetDawnState,
  getPublicDawnState
} from '../src/dawn.js';

test('LAMP_ORDER covers exactly the 8 lamp indices', () => {
  assert.equal(LAMP_ORDER.length, 8);
  assert.deepEqual([...LAMP_ORDER].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7]);
});

test('createDawnState starts dark with no incidents', () => {
  const state = createDawnState();
  assert.deepEqual(state.litLamps, [false, false, false, false, false, false, false, false]);
  assert.equal(state.nextLampIndex, 0);
  assert.deepEqual(state.incidentLog, []);
  assert.equal(state.sunrise, false);
});

test('tapLamp accepts the expected lamp and lights it', () => {
  const state = createDawnState();
  const expected = LAMP_ORDER[0];
  const next = tapLamp(state, expected, 10);
  assert.equal(next.litLamps[expected], true);
  assert.equal(next.nextLampIndex, 1);
  assert.equal(next.sunrise, false);
  assert.deepEqual(next.incidentLog, []);
});

test('tapLamp rejects wrong lamp and records a wrong-lamp incident', () => {
  const state = createDawnState();
  const wrong = LAMP_ORDER[1];
  const next = tapLamp(state, wrong, 20);
  assert.equal(next.litLamps[wrong], false);
  assert.equal(next.nextLampIndex, 0);
  assert.equal(next.incidentLog.length, 1);
  assert.equal(next.incidentLog[0].type, 'wrong-lamp');
  assert.equal(next.incidentLog[0].lampIndex, wrong);
  assert.equal(next.incidentLog[0].expected, LAMP_ORDER[0]);
  assert.equal(next.incidentLog[0].at, 20);
});

test('tapLamp through the whole order lights all and reaches sunrise', () => {
  let state = createDawnState();
  for (let i = 0; i < LAMP_ORDER.length; i++) {
    state = tapLamp(state, LAMP_ORDER[i], i);
  }
  assert.equal(state.nextLampIndex, LAMP_ORDER.length);
  assert.equal(state.sunrise, true);
  assert.ok(state.litLamps.every(Boolean));
  assert.equal(state.incidentLog.length, 0);
});

test('tapLamp after sunrise returns the same state', () => {
  let state = createDawnState();
  for (const lamp of LAMP_ORDER) {
    state = tapLamp(state, lamp, 1);
  }
  const before = state;
  const after = tapLamp(state, 0, 2);
  assert.equal(after, before);
});

test('tapLamp throws on invalid lamp index', () => {
  const state = createDawnState();
  assert.throws(() => tapLamp(state, 8), RangeError);
  assert.throws(() => tapLamp(state, -1), RangeError);
  assert.throws(() => tapLamp(state, 1.5), RangeError);
});

test('isMessyWobble is true when angle or angular velocity exceed thresholds', () => {
  assert.equal(isMessyWobble({ angle: WOBBLE_ANGLE_THRESHOLD + 0.01, angularVelocity: 0 }), true);
  assert.equal(isMessyWobble({ angle: 0, angularVelocity: WOBBLE_ANGULAR_VELOCITY_THRESHOLD + 0.01 }), true);
  assert.equal(isMessyWobble({ angle: WOBBLE_ANGLE_THRESHOLD, angularVelocity: 0 }), false);
  assert.equal(isMessyWobble({ angle: 0, angularVelocity: WOBBLE_ANGULAR_VELOCITY_THRESHOLD }), false);
});

test('recordWobbleIncident adds only messy wobbles', () => {
  const calm = createDawnState();
  const unchanged = recordWobbleIncident(calm, { angle: 0, angularVelocity: 0 }, 0);
  assert.equal(unchanged, calm);

  const messy = recordWobbleIncident(calm, { angle: 0.5, angularVelocity: 0 }, 12);
  assert.equal(messy.incidentLog.length, 1);
  assert.equal(messy.incidentLog[0].type, 'wobble');
  assert.equal(messy.incidentLog[0].at, 12);
});

test('saveDawnState creates a deep copy and loadDawnState restores equivalent independent state', () => {
  let state = createDawnState();
  state = tapLamp(state, LAMP_ORDER[0], 5);
  state = recordWobbleIncident(state, { angle: 0.5, angularVelocity: 0 }, 7);

  const saved = saveDawnState(state);
  saved.litLamps[0] = false;
  saved.incidentLog[0] = { type: 'mutated' };

  assert.equal(state.litLamps[0], true);
  assert.equal(state.incidentLog[0].type, 'wobble');

  const restored = loadDawnState(saveDawnState(state));
  assert.deepEqual(restored, state);
  assert.notEqual(restored.litLamps, state.litLamps);
  assert.notEqual(restored.incidentLog, state.incidentLog);
});

test('resetDawnState returns a fresh dark state', () => {
  let state = createDawnState();
  state = tapLamp(state, LAMP_ORDER[0], 1);
  const fresh = resetDawnState();
  assert.deepEqual(fresh, createDawnState());
  assert.equal(fresh.sunrise, false);
  assert.equal(fresh.nextLampIndex, 0);
});

test('getPublicDawnState returns a read-only public copy', () => {
  const state = createDawnState();
  const publicState = getPublicDawnState(state);
  assert.deepEqual(publicState.litLamps, state.litLamps);
  assert.equal(publicState.nextLampIndex, state.nextLampIndex);
  assert.equal(publicState.sunrise, state.sunrise);
  assert.throws(() => { publicState.litLamps[0] = true; }, TypeError);
});
