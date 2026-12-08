// Pitch geometry and drawing: stripes, marked areas, goals and nets.
// The world pitch is 1050 x 680 units; the view maps it onto the canvas.
export const PITCH_W = 1050;
export const PITCH_H = 680;
export const GOAL_HALF = 52; // goal mouth is 104 units wide
export const VIEW = { ox: 208, oy: 96, s: 0.823 };

export function toScreen(x, y) {
  return [VIEW.ox + x * VIEW.s, VIEW.oy + y * VIEW.s];
}

export function drawPitch(ctx) {
  const [x0, y0] = toScreen(0, 0);
  const w = PITCH_W * VIEW.s;
  const h = PITCH_H * VIEW.s;

  // Mown stripes.
  const bands = 12;
  for (let i = 0; i < bands; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f9e44' : '#35ad4e';
    ctx.fillRect(x0 + (w / bands) * i, y0, w / bands + 1, h);
  }

  // Marked areas: boundary, halfway line, centre circle and spot.
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x0, y0, w, h);
  ctx.beginPath();
  ctx.moveTo(x0 + w / 2, y0);
  ctx.lineTo(x0 + w / 2, y0 + h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x0 + w / 2, y0 + h / 2, 82 * VIEW.s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x0 + w / 2, y0 + h / 2, 4, 0, Math.PI * 2);
  ctx.fill();

  // Penalty boxes, six-yard boxes, penalty spots and corner arcs, both ends.
  for (const side of [0, 1]) {
    const bx = side === 0 ? x0 : x0 + w;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(bx, y0 + h / 2 - 130 * VIEW.s, 150 * VIEW.s * dir, 260 * VIEW.s);
    ctx.strokeRect(bx, y0 + h / 2 - 70 * VIEW.s, 60 * VIEW.s * dir, 140 * VIEW.s);
    ctx.beginPath();
    ctx.arc(bx + 105 * VIEW.s * dir, y0 + h / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    const cx = side === 0 ? x0 : x0 + w;
    const cyTop = y0;
    const cyBot = y0 + h;
    ctx.beginPath();
    ctx.arc(cx, cyTop, 12 * VIEW.s, side === 0 ? 0 : Math.PI / 2, side === 0 ? Math.PI / 2 : Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cyBot, 12 * VIEW.s, side === 0 ? -Math.PI / 2 : Math.PI, side === 0 ? 0 : Math.PI * 1.5);
    ctx.stroke();
  }
}

// Goals with nets, drawn outside the pitch at each end.
export function drawGoals(ctx) {
  const [x0, y0] = toScreen(0, 0);
  const h = PITCH_H * VIEW.s;
  const depth = 26 * VIEW.s;
  const mouth = GOAL_HALF * 2 * VIEW.s;
  const gy = y0 + h / 2 - mouth / 2;

  for (const side of [0, 1]) {
    const gx = side === 0 ? x0 - depth : x0 + PITCH_W * VIEW.s;
    // Net.
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(gx, gy, depth, mouth);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(gx + (depth / 5) * i, gy);
      ctx.lineTo(gx + (depth / 5) * i, gy + mouth);
      ctx.stroke();
    }
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(gx, gy + (mouth / 6) * i);
      ctx.lineTo(gx + depth, gy + (mouth / 6) * i);
      ctx.stroke();
    }
    // Posts and crossbar.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(side === 0 ? x0 - 5 : x0 + PITCH_W * VIEW.s, gy - 4, 5, mouth + 8);
    ctx.fillRect(gx, gy - 4, depth, 4);
    ctx.fillRect(gx, gy + mouth, depth, 4);
  }
}
