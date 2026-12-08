// Passing: pick the best team-mate, fire the ball along a glowing trail,
// and count completed passes into the Momentum meter.
import { toScreen, VIEW } from './pitch.js';

export function choosePassTarget(state, passer) {
  const mates = state.players.filter((p) => p.team === passer.team && p !== passer);
  let best = null;
  let bestScore = -Infinity;
  for (const m of mates) {
    const dx = m.x - passer.x;
    const dy = m.y - passer.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 30) continue;
    // Reward forward progress, openness and a sensible distance.
    const forward = passer.team === 'red' ? dx : -dx;
    let nearestFoe = Infinity;
    for (const f of state.players) {
      if (f.team === passer.team) continue;
      nearestFoe = Math.min(nearestFoe, Math.hypot(f.x - m.x, f.y - m.y));
    }
    const score = forward * 0.9 + Math.min(nearestFoe, 220) * 0.8 - dist * 0.45;
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best;
}

export function passBall(state, passer) {
  const target = choosePassTarget(state, passer);
  if (!target) return false;
  const ball = state.ball;
  const leadX = target.x + (target.vx || 0) * 0.25;
  const leadY = target.y + (target.vy || 0) * 0.25;
  const dx = leadX - ball.x;
  const dy = leadY - ball.y;
  const dist = Math.hypot(dx, dy) || 1;
  const speed = 560;
  ball.vx = (dx / dist) * speed;
  ball.vy = (dy / dist) * speed;
  ball.vz = 0;
  ball.z = 0;
  ball.owner = null;
  ball.pass = { target, from: { x: passer.x, y: passer.y }, t: 0 };
  ball.trail = [];
  state.stats.passesAttempted++;
  state.passTarget = target;
  state.passTargetT = 0.9;
  state.trails.push({ x1: passer.x, y1: passer.y, x2: leadX, y2: leadY, age: 0, life: 1.4 });
  return true;
}

// A pass completes when the ball reaches its target team-mate.
export function tryCompletePass(state) {
  const ball = state.ball;
  if (!ball.pass) return;
  const target = ball.pass.target;
  const d = Math.hypot(ball.x - target.x, ball.y - target.y);
  const speed = Math.hypot(ball.vx, ball.vy);
  if (d < 26) {
    ball.owner = target;
    ball.vx = 0;
    ball.vy = 0;
    ball.pass = null;
    state.passTarget = null;
    if (target.team === 'red') {
      state.stats.passesCompleted++;
      state.momentum = Math.min(5, state.momentum + 1);
      state.momentumT = 6; // momentum lasts 6 seconds without a new pass
    }
  } else if (speed < 60) {
    // The pass died short: the ball stays loose, nobody is gifted it.
    ball.pass = null;
    state.passTarget = null;
  }
}

export function drawPassTrails(ctx, state) {
  for (const tr of state.trails) {
    const a = Math.max(0, 1 - tr.age / tr.life);
    const [x1, y1] = toScreen(tr.x1, tr.y1);
    const [x2, y2] = toScreen(tr.x2, tr.y2);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 5 * VIEW.s;
    ctx.shadowColor = '#ffd60a';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }
  // Pulsing ring on the pass target so the receiver reads at a glance.
  if (state.passTarget && state.passTargetT > 0) {
    const [sx, sy] = toScreen(state.passTarget.x, state.passTarget.y);
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx, sy, 20 * VIEW.s + 3 * Math.sin(state.time * 8), 0, Math.PI * 2);
    ctx.stroke();
  }
}
