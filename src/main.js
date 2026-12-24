import { LAMP_POSITIONS, createGerald, nudge, step } from './wobble.js';

const canvas = document.getElementById('floor');
const ctx = canvas.getContext('2d');
let width, height, dpr;
let gerald = createGerald();
let time = 0;
let last = performance.now();

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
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

function drawLamp(lamp) {
  const x = lamp.x * width;
  const y = lamp.y * height;
  ctx.beginPath();
  ctx.arc(x, y, Math.min(width, height) * 0.025, 0, Math.PI * 2);
  ctx.fillStyle = '#3b3450';
  ctx.fill();
  ctx.strokeStyle = '#574a6f';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, Math.min(width, height) * 0.012, 0, Math.PI * 2);
  ctx.fillStyle = '#262038';
  ctx.fill();
}

function drawGerald(g) {
  const x = g.x * width;
  const y = g.y * height;
  const r = g.radius * Math.min(width, height);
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

function draw() {
  drawFloor();
  for (const lamp of LAMP_POSITIONS) drawLamp(lamp);
  drawGerald(gerald);
}

function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  time += dt;
  gerald = step(gerald, dt, time);
  draw();
  requestAnimationFrame(loop);
}

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  const p = toMuseum(event.clientX, event.clientY);
  const dx = p.x - gerald.x;
  const dy = p.y - gerald.y;
  const length = Math.hypot(dx, dy) || 1;
  const force = 0.16;
  gerald = nudge(gerald, (dx / length) * force, (dy / length) * force);
});

window.addEventListener('keydown', (event) => {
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

requestAnimationFrame(loop);
