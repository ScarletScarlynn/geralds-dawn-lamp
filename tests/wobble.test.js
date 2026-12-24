import test from 'node:test';
import assert from 'node:assert/strict';
import { createGerald, nudge, step, LAMP_POSITIONS } from '../src/wobble.js';

test('nudge adds velocity', () => {
  const g = createGerald();
  const nudged = nudge(g, 0.2, -0.1);
  assert.equal(nudged.vx, 0.2);
  assert.equal(nudged.vy, -0.1);
});

test('step moves Gerald and damps velocity', () => {
  const g = nudge(createGerald(), 0.2, 0);
  const s = step(g, 0.016, 1.0);
  assert.ok(s.x > g.x);
  assert.ok(Math.abs(s.vx) < Math.abs(g.vx));
});

test('step keeps Gerald inside bounds over many steps', () => {
  let g = nudge(createGerald(), -1, -1);
  for (let i = 0; i < 200; i++) {
    g = step(g, 0.05, i * 0.05);
  }
  assert.ok(g.x >= 0 && g.x <= 1);
  assert.ok(g.y >= 0 && g.y <= 1);
});

test('lamp positions are within museum floor', () => {
  for (const lamp of LAMP_POSITIONS) {
    assert.ok(lamp.x >= 0 && lamp.x <= 1);
    assert.ok(lamp.y >= 0 && lamp.y <= 1);
  }
});

test('nudge does not mutate original state', () => {
  const original = createGerald();
  const nudged = nudge(original, 0.2, -0.1);
  assert.notEqual(original, nudged);
  assert.equal(original.vx, 0);
  assert.equal(original.vy, 0);
  assert.equal(nudged.vx, 0.2);
  assert.equal(nudged.vy, -0.1);
});

test('step reflects Gerald off left and top walls', () => {
  let g = { ...createGerald(), x: 0.06, y: 0.06, vx: -0.2, vy: -0.2 };
  for (let i = 0; i < 50; i++) {
    g = step(g, 0.05, i * 0.05);
  }
  assert.ok(g.vx > 0);
  assert.ok(g.vy > 0);
  assert.ok(g.x >= 0 && g.x <= 1);
  assert.ok(g.y >= 0 && g.y <= 1);
});

test('angular velocity decays over time', () => {
  let g = { ...createGerald(), angularVelocity: 0.5 };
  const first = step(g, 0.05, 0);
  const second = step(first, 0.05, 0.05);
  assert.ok(Math.abs(second.angularVelocity) < Math.abs(first.angularVelocity));
});
