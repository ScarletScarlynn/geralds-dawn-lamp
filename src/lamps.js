export const LAMP_ORDER = [0, 7, 1, 2, 3, 5, 4, 6];

export function createLampState() {
  return {
    hatched: LAMP_ORDER.map(() => false),
    nextIndex: 0,
    incidents: []
  };
}

export function getNextLampIndex(state) {
  if (state.nextIndex >= LAMP_ORDER.length) return null;
  return LAMP_ORDER[state.nextIndex];
}

export function hatch(state, lampIndex, timestamp) {
  const expected = getNextLampIndex(state);
  if (expected === null) return state;
  if (lampIndex === expected) {
    const hatched = state.hatched.slice();
    hatched[lampIndex] = true;
    return {
      ...state,
      hatched,
      nextIndex: state.nextIndex + 1
    };
  }
  return {
    ...state,
    incidents: [
      ...state.incidents,
      { type: 'wrong-lamp', lampIndex, expected, timestamp }
    ]
  };
}

export function recordRopeBump(state, timestamp) {
  return {
    ...state,
    incidents: [
      ...state.incidents,
      { type: 'rope-bump', timestamp }
    ]
  };
}

export function isDawnComplete(state) {
  return state.nextIndex >= LAMP_ORDER.length;
}

export function resetLampState(state) {
  const incidents = state ? state.incidents.slice() : [];
  return {
    ...createLampState(),
    incidents
  };
}
