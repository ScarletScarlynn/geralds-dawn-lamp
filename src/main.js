import { LAMP_POSITIONS, createGerald, nudge, step } from './wobble.js';
import { createLampState, getNextLampIndex, hatch, isDawnComplete, resetLampState, recordRopeBump } from './lamps.js';
import { ensureAudio, playLampLight, playWobbleBonk, playSunrise } from './audio.js';
import { formatIncidentEntry, getCrumbLabel } from './incident-log.js';

const canvas = document.getElementById('floor');
const stage = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const hintLamp = document.getElementById('hint-lamp');
const incidentList = document.getElementById('incident-list');
const restartBtn = document.getElementById('restart-button');
let width, height, dpr;
let gerald = createGerald();
let lampState = createLampState();
let time = 0;
let last = performance.now();
let lastRopeBump = -1;
let lastWrongLamp = -1;

function updatePanel() {
  const next = getNextLampIndex(lampState);
  hintLamp.textContent = next === null ? '☀️ Sunrise!' : `Lamp ${next + 1}`;
  incidentList.dataset.label = getCrumbLabel(lampState.incidents.length);
  if (lampState.incidents.length === 0) {
    incidentList.innerHTML = '<li class="empty">No sleepy mishaps yet.</li>';
  } else {
    incidentList.innerHTML = lampState.incidents.slice().reverse().map(inc => `<li>${formatIncidentEntry(inc)}</li>`).join('');
  }
  restartBtn.hidden = !isDawnComplete(lampState);
}

function applyLampState(nextState) {
  lampState = nextState;
  updatePanel();
}
updatePanel();

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = stage.clientWidth;
  height = stage.clientHeight;
  canvas.width = Math.max(1, width * dpr);
  canvas.height = Math.max(1, height * dpr);
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe(stage);
resize();

function toMuseum(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) / rect.width,
    y: (clientY - rect.top) / rect.height
  };
}

function drawFloor() {
  ctx.fillStyle = '#171225';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#251e38';
  ctx.lineWidth = 1;
  const tile = Math.min(width, height) / 10;
  for (let i = 0; i <= width; i += tile) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, height);
    ctx.stroke();
  }
  for (let j = 0; j <= height; j += tile) {
    ctx.beginPath();
    ctx.moveTo(0, j);
    ctx.lineTo(width, j);
    ctx.stroke();
  }
}

function drawLamp(lamp, index, nextIndex) {
  const x = lamp.x * width;
  const y = lamp.y * height;
  const lampRadius = Math.max(5, Math.min(width, height) * 0.025);
  const isHatched = lampState.hatched[index];
  const isNext = index === nextIndex;

  if (isHatched) {
    const glowRadius = lampRadius * 3 + Math.sin(time * 2.2) * lampRadius * 0.35;
    const gradient = ctx.createRadialGradient(x, y, lampRadius * 0.2, x, y, glowRadius);
    gradient.addColorStop(0, 'rgba(255, 190, 90, 0.75)');
    gradient.addColorStop(0.45, 'rgba(255, 150, 60, 0.25)');
    gradient.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, lampRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#f7c86b';
    ctx.fill();
    ctx.strokeStyle = '#ffe0a0';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, lampRadius * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3cf';
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(x, y, lampRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#3b3450';
    ctx.fill();
    ctx.strokeStyle = '#574a6f';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, lampRadius * 0.48, 0, Math.PI * 2);
    ctx.fillStyle = '#262038';
    ctx.fill();
  }

  if (isNext && nextIndex !== null && !isHatched) {
    const pulse = (Math.sin(time * 5) + 1) / 2;
    const hintRadius = lampRadius * (1.9 + pulse * 0.5);
    ctx.beginPath();
    ctx.arc(x, y, hintRadius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 225, 130, ${0.45 + pulse * 0.45})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 235, 175, ${0.7 + pulse * 0.3})`;
    ctx.font = `${Math.max(11, Math.min(width, height) * 0.035)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('next', x, y - lampRadius * 2.6);
  }
}

function drawGerald(g) {
  const x = g.x * width;
  const y = g.y * height;
  const r = Math.max(g.radius * Math.min(width, height), 8);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(g.angle);

  ctx.fillStyle = '#6b5a8e';
  ctx.beginPath();
  ctx.roundRect(-r * 1.1, -r * 1.4, r * 2.2, r * 2.8, r * 0.4);
  ctx.fill();
  ctx.strokeStyle = '#9b8ab8';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#f4e9d8';
  ctx.beginPath();
  ctx.arc(-r * 0.4, -r * 0.7, r * 0.25, 0, Math.PI * 2);
  ctx.arc(r * 0.4, -r * 0.7, r * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#181225';
  ctx.beginPath();
  ctx.arc(-r * 0.37, -r * 0.68, r * 0.12, 0, Math.PI * 2);
  ctx.arc(r * 0.43, -r * 0.68, r * 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function lampAtPoint(normX, normY) {
  const px = normX * width;
  const py = normY * height;
  const tapRadius = Math.max(44, Math.min(width, height) * 0.08);
  for (let i = 0; i < LAMP_POSITIONS.length; i++) {
    if (lampState.hatched[i]) continue;
    const lamp = LAMP_POSITIONS[i];
    const lx = lamp.x * width;
    const ly = lamp.y * height;
    if (Math.hypot(px - lx, py - ly) <= tapRadius) return i;
  }
  return null;
}

function hitLampByGerald() {
  for (let i = 0; i < LAMP_POSITIONS.length; i++) {
    if (lampState.hatched[i]) continue;
    const lamp = LAMP_POSITIONS[i];
    const gx = gerald.x * width;
    const gy = gerald.y * height;
    const lx = lamp.x * width;
    const ly = lamp.y * height;
    const hitDist = gerald.radius * Math.min(width, height) + Math.min(width, height) * 0.025;
    if (Math.hypot(gx - lx, gy - ly) <= hitDist) return i;
  }
  return null;
}

function bounceGeraldFromLamp(index) {
  const lamp = LAMP_POSITIONS[index];
  const dx = gerald.x - lamp.x;
  const dy = gerald.y - lamp.y;
  const len = Math.hypot(dx, dy) || 1;
  gerald = nudge(gerald, (dx / len) * 0.08, (dy / len) * 0.08);
}

function hitBoundary(prev, curr) {
  const r = curr.radius || 0.05;
  return (curr.x <= r && prev.x > r) || (curr.x >= 1 - r && prev.x < 1 - r) ||
         (curr.y <= r && prev.y > r) || (curr.y >= 1 - r && prev.y < 1 - r);
}

function draw() {
  drawFloor();
  const nextIndex = getNextLampIndex(lampState);
  for (let i = 0; i < LAMP_POSITIONS.length; i++) {
    drawLamp(LAMP_POSITIONS[i], i, nextIndex);
  }
  drawGerald(gerald);
}

function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  time += dt;
  const prevGerald = gerald;
  gerald = step(gerald, dt, time);

  if (hitBoundary(prevGerald, gerald)) {
    if (time - lastRopeBump >= 0.6) {
      lampState = recordRopeBump(lampState, time);
      lastRopeBump = time;
      updatePanel();
    }
  }

  const hitIndex = hitLampByGerald();
  if (hitIndex !== null) {
    const next = getNextLampIndex(lampState);
    if (hitIndex === next) {
      const before = lampState;
      applyLampState(hatch(lampState, hitIndex, time));
      if (lampState.nextIndex > before.nextIndex) {
        playLampLight();
        if (isDawnComplete(lampState)) playSunrise();
      }
    } else if (time - lastWrongLamp >= 0.8) {
      const before = lampState;
      applyLampState(hatch(lampState, hitIndex, time));
      if (lampState.incidents.length > before.incidents.length) {
        bounceGeraldFromLamp(hitIndex);
        lastWrongLamp = time;
        playWobbleBonk();
      }
    }
  }

  draw();
  requestAnimationFrame(loop);
}

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  ensureAudio();
  canvas.focus({ preventScroll: true });
  const p = toMuseum(event.clientX, event.clientY);
  const tapped = lampAtPoint(p.x, p.y);
  if (tapped !== null) {
    const next = getNextLampIndex(lampState);
    if (tapped === next) {
      const before = lampState;
      applyLampState(hatch(lampState, tapped, time));
      if (lampState.nextIndex > before.nextIndex) {
        playLampLight();
        if (isDawnComplete(lampState)) playSunrise();
      }
    } else if (time - lastWrongLamp >= 0.8) {
      const before = lampState;
      applyLampState(hatch(lampState, tapped, time));
      if (lampState.incidents.length > before.incidents.length) {
        lastWrongLamp = time;
        playWobbleBonk();
      }
    }
    return;
  }
  const dx = p.x - gerald.x;
  const dy = p.y - gerald.y;
  const length = Math.hypot(dx, dy) || 1;
  const force = 0.16;
  gerald = nudge(gerald, (dx / length) * force, (dy / length) * force);
});

window.addEventListener('keydown', (event) => {
  ensureAudio();
  const key = event.key;
  let dx = 0, dy = 0;
  if (key === 'ArrowLeft') dx = -0.1;
  else if (key === 'ArrowRight') dx = 0.1;
  else if (key === 'ArrowUp') dy = -0.1;
  else if (key === 'ArrowDown') dy = 0.1;
  else return;
  event.preventDefault();
  gerald = nudge(gerald, dx, dy);
});

restartBtn.addEventListener('click', () => {
  lampState = resetLampState(lampState);
  gerald = createGerald();
  time = 0;
  lastRopeBump = -1;
  lastWrongLamp = -1;
  restartBtn.hidden = true;
  updatePanel();
});

requestAnimationFrame(loop);