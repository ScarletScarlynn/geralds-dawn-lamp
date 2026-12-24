import test from 'node:test';
import assert from 'node:assert/strict';
import { formatIncidentEntry, getCrumbLabel } from '../src/incident-log.js';

test('formatIncidentEntry handles wrong-lamp', () => {
  assert.equal(
    formatIncidentEntry({ type: 'wrong-lamp', lampIndex: 2, expected: 0, timestamp: 12.4 }),
    'Gerald bonked lamp 2 while the next lamp was 0 · 12s'
  );
});

test('formatIncidentEntry handles rope-bump', () => {
  assert.equal(
    formatIncidentEntry({ type: 'rope-bump', timestamp: 7.9 }),
    'Gerald bumped a rope · 8s'
  );
});

test('formatIncidentEntry handles wobble', () => {
  assert.equal(
    formatIncidentEntry({ type: 'wobble', timestamp: 3.2 }),
    'a wobbly moment · 3s'
  );
});

test('formatIncidentEntry handles unknown as sleepy mishap', () => {
  assert.equal(
    formatIncidentEntry({ type: 'coffee-spill', timestamp: 5 }),
    'sleepy mishap · 5s'
  );
});

test('getCrumbLabel uses singular and plural', () => {
  assert.equal(getCrumbLabel(0), '0 crumbs');
  assert.equal(getCrumbLabel(1), '1 crumb');
  assert.equal(getCrumbLabel(2), '2 crumbs');
});
