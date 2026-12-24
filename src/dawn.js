export const LAMP_ORDER = Object.freeze([0, 7, 1, 3, 6, 5, 4, 2]);

export const WOBBLE_ANGLE_THRESHOLD = 0.12;
export const WOBBLE_ANGULAR_VELOCITY_THRESHOLD = 0.35;

export function createDawnState() {
  return {
    litLamps: Array(LAMP_ORDER.length).fill(false),
    nextLampIndex: 0,
    incidentLog: [],
    sunrise: false,
    version: 1
  };
}

export function tapLamp(state, lampIndex, time = 0) {
  if (!Number.isInteger(lampIndex) || lampIndex < 0 || lampIndex >= LAMP_ORDER.length) {
    throw new RangeError(`Lamp index ${lampIndex} is out of range`);
  }
  if (state.sunrise) return state;

  const expected = LAMP_ORDER[state.nextLampIndex];
  if (lampIndex === expected) {
    const litLamps = state.litLamps.slice();
    litLamps[lampIndex] = true;
    const nextLampIndex = state.nextLampIndex + 1;
    const sunrise = nextLampIndex >= LAMP_ORDER.length;
    return { ...state, litLamps, nextLampIndex, sunrise };
  }

  const incident = {
    type: 'wrong-lamp',
    lampIndex,
    expected,
    at: time
  };
  return { ...state, incidentLog: [...state.incidentLog, incident] };
}

export function isMessyWobble(gerald) {
  return Math.abs(gerald.angle) > WOBBLE_ANGLE_THRESHOLD ||
    Math.abs(gerald.angularVelocity) > WOBBLE_ANGULAR_VELOCITY_THRESHOLD;
}

export function recordWobbleIncident(state, gerald, time = 0) {
  if (!isMessyWobble(gerald)) return state;
  const incident = {
    type: 'wobble',
    angle: gerald.angle,
    angularVelocity: gerald.angularVelocity,
    at: time
  };
  return { ...state, incidentLog: [...state.incidentLog, incident] };
}

export function saveDawnState(state) {
  return {
    litLamps: state.litLamps.slice(),
    nextLampIndex: state.nextLampIndex,
    incidentLog: state.incidentLog.map((entry) => ({ ...entry })),
    sunrise: state.sunrise,
    version: state.version
  };
}

export function loadDawnState(saved) {
  return {
    litLamps: saved.litLamps.slice(),
    nextLampIndex: saved.nextLampIndex,
    incidentLog: saved.incidentLog.map((entry) => ({ ...entry })),
    sunrise: saved.sunrise,
    version: saved.version
  };
}

export function resetDawnState() {
  return createDawnState();
}

export function getPublicDawnState(state) {
  return Object.freeze({
    litLamps: Object.freeze(state.litLamps.slice()),
    nextLampIndex: state.nextLampIndex,
    incidentLog: Object.freeze(state.incidentLog.map((entry) => Object.freeze({ ...entry }))),
    sunrise: state.sunrise,
    version: state.version
  });
}
