// Shooting: a shot rises off the grass, travels fast, and the keeper dives.
// Momentum from chained passes adds power to the shot.
import { PITCH_W, PITCH_H, GOAL_HALF } from './pitch.js';

export function shootAtGoal(state, shooter) {
  const ball = state.ball;
  const goalX = shooter.team === 'red' ? PITCH_W : 0;
  const aimY = PITCH_H / 2 + (shooter.aimY || 0);
  const dx = goalX - ball.x;
  const dy = aimY - ball.y;
  const dist = Math.hypot(dx, dy) || 1;
  const power = 640 + state.momentum * 26;
  ball.vx = (dx / dist) * power;
  ball.vy = (dy / dist) * power;
  ball.vz = 30 + Math.random() * 12; // the shot rises
  ball.z = 2;
  ball.owner = null;
  ball.pass = null;
  ball.shot = true;
  ball.shotTeam = shooter.team;
  ball.trail = [];
  state.stats.shots++;
  state.momentum = 0;
  state.momentumT = 0;
  // The keeper reads the shot and dives toward its line.
  const gk = state.players.find((p) => p.team !== shooter.team && p.role === 'GK');
  if (gk) {
    gk.dive = { x: goalX + (shooter.team === 'red' ? -14 : 14), y: aimY, t: 0.55 };
  }
}

export function updateShot(state, dt) {
  const ball = state.ball;
  if (ball.z <= 0 && ball.vz <= 0) {
    ball.z = 0;
    ball.vz = 0;
    return;
  }
  ball.vz -= 150 * dt; // gravity pulls the rising shot back down
  ball.z += ball.vz * dt;
  if (ball.z <= 0) {
    ball.z = 0;
    ball.vz = 0;
    ball.shot = false;
  }
}

// A shot is on target when it would cross the line inside the mouth.
export function shotOnTarget(state) {
  const ball = state.ball;
  if (!ball.shot) return false;
  const y = ball.y + (ball.vy / (Math.abs(ball.vx) || 1)) * (ball.shotTeam === 'red' ? PITCH_W - ball.x : ball.x);
  return Math.abs(y - PITCH_H / 2) < GOAL_HALF - 6;
}
