// The crowd: stands around the pitch, a wave of colour that jumps when a
// goal goes in, plus confetti over the goal mouth.
const CROWD_COLOURS = ['#f4d35e', '#ee964b', '#f95738', '#ffffff', '#8ecae6', '#ffb703', '#e63946', '#90be6d'];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildCrowd() {
  const rnd = mulberry32(20261207);
  const dots = [];
  // Top and bottom stands.
  for (let x = 16; x < 1264; x += 13) {
    for (const y of [72, 84]) dots.push({ x: x + rnd() * 8, y: y + rnd() * 6, c: CROWD_COLOURS[(rnd() * CROWD_COLOURS.length) | 0], ph: rnd() * Math.PI * 2 });
    for (const y of [668, 680, 692]) dots.push({ x: x + rnd() * 8, y: y + rnd() * 6, c: CROWD_COLOURS[(rnd() * CROWD_COLOURS.length) | 0], ph: rnd() * Math.PI * 2 });
  }
  // Left and right stands.
  for (let y = 110; y < 650; y += 13) {
    for (const x of [14, 26, 182, 194]) dots.push({ x: x + rnd() * 6, y: y + rnd() * 8, c: CROWD_COLOURS[(rnd() * CROWD_COLOURS.length) | 0], ph: rnd() * Math.PI * 2 });
    for (const x of [1086, 1098, 1252, 1264]) dots.push({ x: x + rnd() * 6, y: y + rnd() * 8, c: CROWD_COLOURS[(rnd() * CROWD_COLOURS.length) | 0], ph: rnd() * Math.PI * 2 });
  }
  return dots;
}

export function drawStands(ctx) {
  ctx.fillStyle = '#1c2b4a';
  ctx.fillRect(0, 64, 1280, 36); // top stand
  ctx.fillRect(0, 660, 1280, 60); // bottom stand
  ctx.fillRect(0, 100, 200, 560); // left stand
  ctx.fillRect(1080, 100, 200, 560); // right stand
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(0, 96, 1280, 4);
  ctx.fillRect(0, 656, 1280, 4);
}

export function drawCrowd(ctx, dots, excite, t) {
  for (const d of dots) {
    const jump = excite > 0.25 ? Math.abs(Math.sin(t * 9 + d.ph)) * 7 * excite : Math.sin(t * 1.5 + d.ph) * 0.8;
    ctx.fillStyle = d.c;
    ctx.beginPath();
    ctx.arc(d.x, d.y - jump, 3.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function crowdCheer(state) {
  state.crowdExcite = 1;
}

export function spawnConfetti(state, x, y, seed) {
  const rnd = mulberry32(seed || 7);
  state.confetti = [];
  for (let i = 0; i < 160; i++) {
    state.confetti.push({
      x: x + (rnd() - 0.5) * 160,
      y: y + (rnd() - 0.5) * 60,
      vx: (rnd() - 0.5) * 260,
      vy: 40 + rnd() * 160,
      c: CROWD_COLOURS[(rnd() * CROWD_COLOURS.length) | 0],
      s: 3 + rnd() * 4,
      rot: rnd() * Math.PI,
      vr: (rnd() - 0.5) * 8,
      life: 2.2 + rnd() * 0.8,
    });
  }
}

export function updateConfetti(state, dt) {
  for (const c of state.confetti) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.vy += 60 * dt;
    c.rot += c.vr * dt;
    c.life -= dt;
  }
  state.confetti = state.confetti.filter((c) => c.life > 0 && c.y < 730);
}

export function drawConfetti(ctx, state) {
  for (const c of state.confetti) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.globalAlpha = Math.min(1, c.life);
    ctx.fillStyle = c.c;
    ctx.fillRect(-c.s / 2, -c.s / 4, c.s, c.s / 2);
    ctx.restore();
  }
}
