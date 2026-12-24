import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LAMP_ORDER,
  createLampState,
  getNextLampIndex,
  hatch,
  recordRopeBump,
  isDawnComplete,
  resetLampState
} from '../src/lamps.js';

test('lamp order covers every museum lamp exactly once', () => {
  assert.equal(LAMP_ORDER.length, 8);
  const sorted = [...LAMP_ORDER].sort((a, b) => a - b);
  assert.deepEqual(sorted, [0, 1, 2, 3, 4, 5, 6, 7]);
});

test('initial state has no lamps hatched and starts at first order index', () => {
  const s = createLampState();
  assert.equal(s.hatched.length, 8);
  assert.ok(s.hatched.every(h => h === false));
  assert.equal(s.nextIndex, 0);
  assert.deepEqual(s.incidents, []);
  assert.equal(getNextLampIndex(s), LAMP_ORDER[0]);
});

test('hatching the expected lamp lights it and advances the order without incident', () => {
  let s = createLampState();
  const first = getNextLampIndex(s);
  s = hatch(s, first, 10);
  assert.equal(s.hatched[first], true);
  assert.equal(s.nextIndex, 1);
  assert.equal(s.incidents.length, 0);
});

test('hatching the wrong lamp logs a wrong-lamp incident and does not advance', () => {
  let s = createLampState();
  const expected = getNextLampIndex(s);
  const wrong = LAMP_ORDER.find(i => i !== expected);
  s = hatch(s, wrong, 12);
  assert.equal(s.nextIndex, 0);
  assert.equal(s.hatched[wrong], false);
  assert.equal(s.incidents.length, 1);
  assert.equal(s.incidents[0].type, 'wrong-lamp');
  assert.equal(s.incidents[0].lampIndex, wrong);
  assert.equal(s.incidents[0].expected, expected);
});

test('hatching all lamps in order completes dawn', () => {
  let s = createLampState();
  for (const lampIndex of LAMP_ORDER) {
    s = hatch(s, lampIndex, 1);
  }
  assert.equal(isDawnComplete(s), true);
  assert.ok(s.hatched.every(h => h === true));
  assert.equal(getNextLampIndex(s), null);
});

test('recordRopeBump logs a rope-bump incident without changing progress', () => {
  let s = createLampState();
  s = recordRopeBump(s, 15);
  assert.equal(s.incidents.length, 1);
  assert.equal(s.incidents[0].type, 'rope-bump');
  assert.equal(s.nextIndex, 0);
});

test('resetLampState resets progress but keeps the incident log alive', () => {
  let s = createLampState();
  s = hatch(s, 999, 5);
  const incidentsBefore = s.incidents;
  const reset = resetLampState(s);
  assert.equal(reset.nextIndex, 0);
  assert.ok(reset.hatched.every(h => h === false));
  assert.notEqual(reset.incidents, incidentsBefore);
  assert.deepEqual(reset.incidents, incidentsBefore);
});
