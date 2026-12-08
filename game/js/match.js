// The match: state, physics, team AI, goals, kickoff and full time.
// A 5v5 arcade game: 2 real minutes play as a 90-minute match.
import { PITCH_W, PITCH_H, GOAL_HALF } from './pitch.js';
import { passBall, tryCompletePass } from './passing.js';
import { pressBallCarrier } from './pressing.js';
import { shootAtGoal, updateShot } from './shooting.js';
import { updateStamina, staminaSpeed, sprintMultiplier } from './stamina.js';
import { crowdCheer, spawnConfetti, updateConfetti } from './crowd.js';

export const MATCH_SECONDS = 120; // real seconds for a full 90-minute match
const BASE_SPEED = 215;

export function createMatch() {
  const state = {
    time: 0,
    clock: 0,
    score: { red: 0, blue: 0 },
    phase: 'play',
    phaseT: 0,
    banner: null,
    momentum: 0,
    momentumT: 0,
    crowdExcite: 0,
    confetti: [],
    trails: [],
    events: [],
    ball: { x: PITCH_W / 2, y: PITCH_H / 2, z: 0, vx: 0, vy: 0, vz: 0, owner: null, pass: null, shot: false, shotTeam: null, trail: [], looseT: 0 },
    players: [],
    stats: { passesAttempted: 0, passesCompleted: 0, pressesWon: 0, shots: 0 },
    passTarget: null,
    passTargetT: 0,
    crowd: null,
    frozen: false,
    kickoffTeam: 'red',
  };
  state.players = buildTeams();
  resetKickoff(state, 'red');
  return state;
}

function buildTeams() {
  const players = [];
  const defs = [
    { team: 'red', role: 'GK', num: 1, home: [42, 340] },
    { team: 'red', role: 'DF', num: 2, home: [270, 200] },
    { team: 'red', role: 'DF', num: 3, home: [270, 480] },
    { team: 'red', role: 'MF', num: 8, home: [480, 340] },
    { team: 'red', role: 'FW', num: 9, home: [640, 340] },
    { team: 'blue', role: 'GK', num: 1, home: [1008, 340] },
    { team: 'blue', role: 'DF', num: 2, home: [780, 200] },
    { team: 'blue', role: 'DF', num: 3, home: [780, 480] },
    { team: 'blue', role: 'MF', num: 8, home: [570, 340] },
    { team: 'blue', role: 'FW', num: 9, home: [410, 340] },
  ];
  for (const d of defs) {
    players.push({ ...d, x: d.home[0], y: d.home[1], vx: 0, vy: 0, stamina: 100, face: d.team === 'red' ? 0 : Math.PI, controlled: false, pressing: false, pressT: 0, chase: false, dive: null, aimY: 0 });
  }
  return players;
}

export function resetKickoff(state, team) {
  for (const p of state.players) {
    p.x = p.home[0];
    p.y = p.home[1];
    p.vx = 0;
    p.vy = 0;
    p.dive = null;
    p.chase = false;
    p.pressT = 0;
    p.controlled = false;
  }
  const fw = state.players.find((p) => p.team === team && p.role === 'FW');
  fw.x = PITCH_W / 2;
  fw.y = PITCH_H / 2 - 14;
  const mf = state.players.find((p) => p.team === team && p.role === 'MF');
  mf.x = PITCH_W / 2;
  mf.y = PITCH_H / 2 + 56;
  state.ball.x = PITCH_W / 2;
  state.ball.y = PITCH_H / 2;
  state.ball.z = 0;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.vz = 0;
  state.ball.owner = fw;
  state.ball.pass = null;
  state.ball.shot = false;
  state.ball.trail = [];
  state.kickoffTeam = team;
  state.phase = 'play';
  state.phaseT = 0;
  state.banner = null;
  state.momentum = 0;
  state.momentumT = 0;
  pickControlled(state);
}

// The controlled player is the nearest outfield team-mate to the ball.
export function pickControlled(state) {
  for (const p of state.players) p.controlled = false;
  const cands = state.players.filter((p) => p.team === 'red' && p.role !== 'GK');
  cands.sort((a, b) => dist(a, state.ball) - dist(b, state.ball));
  if (cands.length > 0) cands[0].controlled = true;
}

export function updateMatch(state, input, dt) {
  if (state.phase === 'fulltime') return;
  state.time += dt;
  state.clock = Math.min(90, (state.time / MATCH_SECONDS) * 90);
  state.phaseT += dt;

  // Goal celebration pauses play, then the conceding team kicks off.
  if (state.phase === 'goal') {
    updateConfetti(state, dt);
    state.crowdExcite = Math.max(0, state.crowdExcite - dt * 0.35);
    if (state.phaseT > 2.6) resetKickoff(state, state.lastScorer === 'red' ? 'blue' : 'red');
    return;
  }

  // Momentum fades without a fresh pass.
  if (state.momentumT > 0) {
    state.momentumT -= dt;
    if (state.momentumT <= 0) state.momentum = 0;
  }
  state.crowdExcite = Math.max(0, state.crowdExcite - dt * 0.12);
  for (const tr of state.trails) tr.age += dt;
  state.trails = state.trails.filter((tr) => tr.age < tr.life);
  if (state.passTargetT > 0) state.passTargetT -= dt;

  const ball = state.ball;
  const controlled = state.players.find((p) => p.controlled);

  // --- Controlled player movement (keyboard) ---
  if (controlled) {
    let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    let my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    const len = Math.hypot(mx, my) || 1;
    mx /= len;
    my /= len;
    const sprinting = input.sprint && (mx !== 0 || my !== 0);
    const speed = BASE_SPEED * staminaSpeed(controlled) * (sprinting ? sprintMultiplier(controlled) : 1);
    controlled.vx = mx * speed;
    controlled.vy = my * speed;
    if (mx !== 0 || my !== 0) controlled.face = Math.atan2(my, mx);
    controlled.aimY = my * 46;
    updateStamina(controlled, dt, sprinting, mx !== 0 || my !== 0);
    controlled.x = clamp(controlled.x + controlled.vx * dt, 18, PITCH_W - 18);
    controlled.y = clamp(controlled.y + controlled.vy * dt, 18, PITCH_H - 18);
  }

  // --- Ball carrier dribbles; the ball rides just ahead of them ---
  if (ball.owner) {
    const o = ball.owner;
    ball.x = o.x + Math.cos(o.face) * 18;
    ball.y = o.y + Math.sin(o.face) * 18;
    ball.z = 0;
    // A loose touch: the carrier's team-mates drift into support spots.
    if (o.team === 'red' && o !== controlled) moveToSupport(o, state, dt);
  } else {
    // Free ball: friction, then it rolls to a stop.
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    updateShot(state, dt);
    const damp = Math.exp(-1.15 * dt);
    ball.vx *= damp;
    ball.vy *= damp;
    if (Math.hypot(ball.vx, ball.vy) < 12) {
      ball.vx = 0;
      ball.vy = 0;
    }
    ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
    if (ball.trail.length > 14) ball.trail.shift();
    tryCompletePass(state);
    // Nearest outfield player chases a loose ball.
    if (ball.looseT > 0) ball.looseT -= dt;
    chaseLooseBall(state, dt);
  }

  // --- Team AI: support runs, pressing, keeper positioning ---
  moveSupportPlayers(state, dt);
  pressBallCarrier(state, dt);
  moveGoalkeepers(state, dt);
  aiPassWhenPressed(state, dt);

  // --- Player separation so nobody stacks on a team-mate ---
  separatePlayers(state);

  // --- Goals, posts and the touchline ---
  checkGoal(state);
  if (state.phase === 'play') bounceBall(state);

  // --- Pass / shoot actions from the keyboard ---
  if (input.passPressed && ball.owner && ball.owner.team === 'red') {
    passBall(state, ball.owner);
    input.passPressed = false;
    pickControlled(state);
  }
  if (input.shootPressed && ball.owner && ball.owner.team === 'red') {
    shootAtGoal(state, ball.owner);
    input.shootPressed = false;
    pickControlled(state);
  }
  // Re-pick the controlled player when possession changes.
  if (ball.owner && ball.owner.team === 'red' && !ball.owner.controlled && !ball.pass) pickControlled(state);

  // --- Full time ---
  if (state.clock >= 90) {
    state.phase = 'fulltime';
    state.phaseT = 0;
    state.banner = null;
  }
}

function moveToSupport(p, state, dt) {
  const ball = state.ball;
  const tx = p.home[0] + (ball.x - PITCH_W / 2) * 0.28;
  const ty = p.home[1] + (ball.y - PITCH_H / 2) * 0.35;
  stepToward(p, tx, ty, BASE_SPEED * 0.55 * staminaSpeed(p), dt);
}

function moveSupportPlayers(state, dt) {
  for (const p of state.players) {
    if (p.controlled || p.role === 'GK' || p.pressing) continue;
    if (state.ball.owner === p) continue;
    const ball = state.ball;
    // Hold shape, shifted toward the ball; forwards push up when we attack.
    const push = state.ball.owner && state.ball.owner.team === p.team ? (p.team === 'red' ? 60 : -60) : 0;
    const tx = p.home[0] + (ball.x - PITCH_W / 2) * 0.22 + (p.role === 'FW' ? push : 0);
    const ty = p.home[1] + (ball.y - PITCH_H / 2) * 0.3;
    stepToward(p, tx, ty, BASE_SPEED * 0.5 * staminaSpeed(p), dt);
    updateStamina(p, dt, false, true);
  }
}

function chaseLooseBall(state, dt) {
  const ball = state.ball;
  if (ball.owner || ball.shot) return;
  if (Math.hypot(ball.vx, ball.vy) > 240) return;
  let best = null;
  let bestD = Infinity;
  for (const p of state.players) {
    if (p.role === 'GK') continue;
    const d = dist(p, ball);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  if (best && bestD < 320) {
    stepToward(best, ball.x, ball.y, BASE_SPEED * 0.95, dt);
    if (bestD < 20) {
      ball.owner = best;
      ball.vx = 0;
      ball.vy = 0;
      ball.trail = [];
      if (best.team === 'red') pickControlled(state);
    }
  }
}

function moveGoalkeepers(state, dt) {
  for (const p of state.players) {
    if (p.role !== 'GK') continue;
    const ball = state.ball;
    const gx = p.team === 'red' ? 42 : PITCH_W - 42;
    if (p.dive && p.dive.t > 0) {
      p.dive.t -= dt;
      stepToward(p, p.dive.x, p.dive.y, 520, dt);
      if (p.dive.t <= 0) p.dive = null;
      continue;
    }
    const ty = clamp(ball.y, PITCH_H / 2 - 70, PITCH_H / 2 + 70);
    const tx = gx + (p.team === 'red' ? 1 : -1) * clamp(Math.abs(ball.x - gx) * 0.04, 0, 26);
    stepToward(p, tx, ty, BASE_SPEED * 0.8, dt);
  }
}

// A pressed blue carrier plays a safe pass instead of losing the ball.
let aiPassCooldown = 0;
function aiPassWhenPressed(state, dt) {
  aiPassCooldown -= dt;
  const ball = state.ball;
  if (!ball.owner || ball.owner.team !== 'blue' || aiPassCooldown > 0) return;
  const carrier = ball.owner;
  const near = state.players.some((p) => p.team === 'red' && dist(p, carrier) < 60);
  if (near && Math.random() < dt * 1.4) {
    passBall(state, carrier);
    aiPassCooldown = 1.2;
  }
}

function checkGoal(state) {
  const ball = state.ball;
  if (ball.owner) return;
  const inMouth = Math.abs(ball.y - PITCH_H / 2) < GOAL_HALF;
  if (ball.x >= PITCH_W + 4 && inMouth) goalScored(state, 'red');
  else if (ball.x <= -4 && inMouth) goalScored(state, 'blue');
}

function goalScored(state, team) {
  state.score[team]++;
  state.lastScorer = team;
  state.phase = 'goal';
  state.phaseT = 0;
  const scorer = state.players.find((p) => p.team === team && p.role === 'FW');
  state.events.push(`${Math.floor(state.clock)}' GOAL — ${team === 'red' ? 'Crimson' : 'Azure'} #${scorer ? scorer.num : 9}`);
  state.banner = `${team === 'red' ? 'CRIMSON' : 'AZURE'} ${scorer ? '#' + scorer.num : ''} — ${state.score.red} : ${state.score.blue}`;
  state.ball.x = team === 'red' ? PITCH_W + 12 : -12;
  state.ball.y = PITCH_H / 2;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.shot = false;
  crowdCheer(state);
  const [sx, sy] = [team === 'red' ? 1064 : 216, 380];
  spawnConfetti(state, sx, sy, 100 + state.score.red * 17 + state.score.blue * 31);
  state.crowdExcite = 1;
}

function bounceBall(state) {
  const ball = state.ball;
  if (ball.owner) return;
  const inMouth = Math.abs(ball.y - PITCH_H / 2) < GOAL_HALF;
  if (!inMouth) {
    if (ball.x < 6) {
      ball.x = 6;
      ball.vx = Math.abs(ball.vx) * 0.55;
    }
    if (ball.x > PITCH_W - 6) {
      ball.x = PITCH_W - 6;
      ball.vx = -Math.abs(ball.vx) * 0.55;
    }
  }
  if (ball.y < 6) {
    ball.y = 6;
    ball.vy = Math.abs(ball.vy) * 0.55;
  }
  if (ball.y > PITCH_H - 6) {
    ball.y = PITCH_H - 6;
    ball.vy = -Math.abs(ball.vy) * 0.55;
  }
}

function separatePlayers(state) {
  const ps = state.players;
  for (let i = 0; i < ps.length; i++) {
    for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i];
      const b = ps[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.01 && d < 26) {
        const push = (26 - d) / 2;
        const nx = dx / d;
        const ny = dy / d;
        a.x -= nx * push;
        a.y -= ny * push;
        b.x += nx * push;
        b.y += ny * push;
      }
    }
  }
}

function stepToward(p, tx, ty, speed, dt) {
  const dx = tx - p.x;
  const dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 4) {
    p.vx = 0;
    p.vy = 0;
    return;
  }
  const sp = Math.min(speed, d / dt);
  p.vx = (dx / d) * sp;
  p.vy = (dy / d) * sp;
  p.face = Math.atan2(dy, dx);
  p.x = clamp(p.x + p.vx * dt, 14, PITCH_W - 14);
  p.y = clamp(p.y + p.vy * dt, 14, PITCH_H - 14);
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
