// Pressing: defenders close down the ball carrier, and a sustained press
// wins the ball back. Pressing is what makes shaping a move matter.
import { toScreen, VIEW } from './pitch.js';

// A red PRESS tag above every defender currently closing the carrier down,
// so the press reads in a still frame.
export function drawPressTags(ctx, state) {
  for (const p of state.players) {
    if (!p.pressing) continue;
    const [sx, sy] = toScreen(p.x, p.y);
    ctx.save();
    ctx.font = 'bold 10px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = 'PRESS';
    const w = ctx.measureText(label).width + 10;
    ctx.fillStyle = 'rgba(230,57,70,0.95)';
    ctx.beginPath();
    ctx.roundRect(sx - w / 2, sy - 30 * VIEW.s - 8, w, 15, 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, sx, sy - 30 * VIEW.s);
    ctx.restore();
  }
}

export function pressBallCarrier(state, dt) {
  const ball = state.ball;
  if (!ball.owner) return;
  const carrier = ball.owner;
  const foes = state.players.filter((p) => p.team !== carrier.team && p.role !== 'GK');
  // The two nearest foes press; the rest hold their shape.
  foes.sort((a, b) => dist(a, carrier) - dist(b, carrier));
  const pressers = foes.slice(0, 2);
  for (const p of pressers) {
    const d = dist(p, carrier);
    if (d > 26) {
      const sp = 235;
      const nx = (carrier.x - p.x) / d;
      const ny = (carrier.y - p.y) / d;
      p.vx = nx * sp;
      p.vy = ny * sp;
      p.face = Math.atan2(ny, nx);
      p.x = clampPos(p.x + p.vx * dt, 14, 1036);
      p.y = clampPos(p.y + p.vy * dt, 14, 666);
      p.pressing = true;
      p.pressT = 0;
    } else {
      p.vx *= 0.8;
      p.vy *= 0.8;
      p.pressing = true;
      p.pressT = (p.pressT || 0) + dt;
      if (p.pressT > 0.38) {
        tackleBall(state, p, carrier);
        p.pressT = 0;
      }
    }
  }
  for (const p of foes.slice(2)) p.pressing = false;
}

export function tackleBall(state, tackler, carrier) {
  const ball = state.ball;
  if (ball.owner !== carrier) return;
  // The ball pops loose a short way in front of the tackler.
  ball.owner = null;
  const dx = carrier.x - tackler.x;
  const dy = carrier.y - tackler.y;
  const d = Math.hypot(dx, dy) || 1;
  ball.vx = (dx / d) * 190 + tackler.vx * 0.4;
  ball.vy = (dy / d) * 190 + tackler.vy * 0.4;
  ball.z = 0;
  ball.vz = 0;
  ball.pass = null;
  ball.looseT = 0.6;
  state.momentum = 0;
  if (tackler.team === 'red') state.stats.pressesWon++;
  // The tackler becomes the favourite to collect the loose ball.
  tackler.chase = true;
  carrier.chase = false;
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function clampPos(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
