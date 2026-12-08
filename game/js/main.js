// Momentum FC — boot, keyboard input, the render loop, and the four
// screenshot scenes (?scene=kickoff|buildup|shot|goal) used for the entry.
import { createMatch, updateMatch, resetKickoff, MATCH_SECONDS } from './match.js';
import { drawPitch, drawGoals, PITCH_W, PITCH_H } from './pitch.js';
import { drawPlayer } from './players.js';
import { drawBall } from './ball.js';
import { drawPassTrails } from './passing.js';
import { drawPressTags } from './pressing.js';
import { drawStaminaBar } from './stamina.js';
import { buildCrowd, drawStands, drawCrowd, spawnConfetti, updateConfetti, drawConfetti } from './crowd.js';
import { drawScoreboard, drawTacticsStrip, drawBanner } from './scoreboard.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createMatch();
state.crowd = buildCrowd();

const input = {
  up: false, down: false, left: false, right: false,
  sprint: false, passPressed: false, shootPressed: false,
};

const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ShiftLeft: 'sprint', ShiftRight: 'sprint',
};

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    if (!e.repeat) input.passPressed = true;
    e.preventDefault();
    return;
  }
  if (e.code === 'KeyX' || e.code === 'KeyK') {
    if (!e.repeat) input.shootPressed = true;
    return;
  }
  if (e.code === 'KeyR') {
    resetKickoff(state, 'red');
    state.time = 0;
    state.score.red = 0;
    state.score.blue = 0;
    state.events = [];
    return;
  }
  const k = KEYMAP[e.code];
  if (k) {
    input[k] = true;
    e.preventDefault();
  }
});
window.addEventListener('keyup', (e) => {
  const k = KEYMAP[e.code];
  if (k) input[k] = false;
});

// Mouse: click a team-mate to pass straight to them.
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = ((e.clientX - rect.left) / rect.width) * 1280;
  const my = ((e.clientY - rect.top) / rect.height) * 720;
  const wx = (mx - 208) / 0.823;
  const wy = (my - 96) / 0.823;
  if (state.ball.owner && state.ball.owner.team === 'red') {
    const mates = state.players.filter((p) => p.team === 'red' && p !== state.ball.owner);
    mates.sort((a, b) => Math.hypot(a.x - wx, a.y - wy) - Math.hypot(b.x - wx, b.y - wy));
    if (mates.length > 0 && Math.hypot(mates[0].x - wx, mates[0].y - wy) < 60) {
      input.passPressed = true;
    }
  }
});

function render(t) {
  ctx.clearRect(0, 0, 1280, 720);
  // Arena: stands and crowd first, then the pitch.
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, 0, 1280, 720);
  drawStands(ctx);
  drawCrowd(ctx, state.crowd, state.crowdExcite, t);
  drawPitch(ctx);
  drawGoals(ctx);
  drawPassTrails(ctx, state);
  // Players, then the ball above them.
  const ordered = [...state.players].sort((a, b) => a.y - b.y);
  for (const p of ordered) drawPlayer(ctx, p, t);
  drawPressTags(ctx, state);
  for (const p of state.players) drawStaminaBar(ctx, p, t);
  drawBall(ctx, state.ball, t);
  drawConfetti(ctx, state);
  drawBanner(ctx, state);
  drawScoreboard(ctx, state);
  drawTacticsStrip(ctx, state);
}

// --- Screenshot scenes: fixed, readable moments of a real match ---
function applyScene(name) {
  const s = state;
  if (name === 'kickoff') {
    resetKickoff(s, 'red');
    s.time = 0;
    s.clock = 0;
  } else if (name === 'buildup') {
    resetKickoff(s, 'red');
    s.time = 45.6; // 34:12 on the match clock
    s.clock = 34.2;
    s.score.red = 1;
    s.score.blue = 0;
    // A pass is travelling from the midfielder to the forward: the trail
    // glows, the receiver wears the gold ring, momentum is building.
    const passer = s.players.find((p) => p.team === 'red' && p.role === 'MF');
    const target = s.players.find((p) => p.team === 'red' && p.role === 'FW');
    passer.x = 560; passer.y = 330; passer.face = 0.3;
    target.x = 790; target.y = 240; target.face = 0;
    s.ball.owner = null;
    s.ball.x = 690; s.ball.y = 278; s.ball.z = 0;
    s.ball.vx = 380; s.ball.vy = -110;
    s.ball.pass = { target, from: { x: 560, y: 330 }, t: 0 };
    s.ball.trail = [{ x: 590, y: 320, z: 0 }, { x: 640, y: 300, z: 0 }, { x: 690, y: 278, z: 0 }];
    s.trails.push({ x1: 560, y1: 330, x2: 790, y2: 240, age: 0.25, life: 1.4 });
    s.passTarget = target;
    s.passTargetT = 0.9;
    s.momentum = 3;
    s.momentumT = 5;
    s.stats.passesAttempted = 14;
    s.stats.passesCompleted = 12;
    s.stats.pressesWon = 4;
    s.stats.shots = 2;
    s.events = ["12' GOAL — Crimson #9"];
    const foe = s.players.find((p) => p.team === 'blue' && p.role === 'MF');
    foe.x = 640; foe.y = 380; foe.pressing = true;
    const foe2 = s.players.find((p) => p.team === 'blue' && p.role === 'FW');
    foe2.x = 700; foe2.y = 180;
  } else if (name === 'shot') {
    resetKickoff(s, 'red');
    s.time = 90.3; // 67:40 on the match clock
    s.clock = 67.67;
    s.score.red = 1;
    s.score.blue = 1;
    // The striker has just shot: the ball rises toward the top corner,
    // the keeper dives, the crowd is on its feet.
    const striker = s.players.find((p) => p.team === 'red' && p.role === 'FW');
    striker.x = 830; striker.y = 330; striker.face = 0;
    striker.stamina = 42;
    const gk = s.players.find((p) => p.team === 'blue' && p.role === 'GK');
    gk.x = 990; gk.y = 300;
    gk.dive = { x: 1036, y: 268, t: 0.4 };
    s.ball.owner = null;
    s.ball.x = 920; s.ball.y = 316; s.ball.z = 26;
    s.ball.vx = 640; s.ball.vy = -40; s.ball.vz = 18;
    s.ball.shot = true;
    s.ball.shotTeam = 'red';
    s.ball.trail = [{ x: 845, y: 328, z: 8 }, { x: 880, y: 322, z: 18 }, { x: 920, y: 316, z: 26 }];
    s.momentum = 4;
    s.momentumT = 5;
    s.stats.passesAttempted = 21;
    s.stats.passesCompleted = 19;
    s.stats.pressesWon = 6;
    s.stats.shots = 5;
    s.events = ["12' GOAL — Crimson #9", "55' GOAL — Azure #9"];
    s.crowdExcite = 0.7;
  } else if (name === 'goal') {
    resetKickoff(s, 'red');
    s.time = 104.1; // 78:05 on the match clock
    s.clock = 78.08;
    s.score.red = 2;
    s.score.blue = 1;
    s.phase = 'goal';
    s.phaseT = 0.8;
    s.banner = "CRIMSON #9 — 2 : 1";
    s.lastScorer = 'red';
    const scorer = s.players.find((p) => p.team === 'red' && p.role === 'FW');
    scorer.x = 960; scorer.y = 330; scorer.face = Math.PI;
    s.ball.owner = null;
    s.ball.x = PITCH_W + 12; s.ball.y = PITCH_H / 2; s.ball.z = 0;
    s.ball.vx = 0; s.ball.vy = 0;
    s.crowdExcite = 1;
    s.stats.passesAttempted = 24;
    s.stats.passesCompleted = 22;
    s.stats.pressesWon = 7;
    s.stats.shots = 6;
    s.events = ["12' GOAL — Crimson #9", "55' GOAL — Azure #9", "78' GOAL — Crimson #9"];
    spawnConfetti(s, 1064, 380, 117);
  }
  s.frozen = true;
}

// A scene renders one fixed frame, so screenshots are deterministic.
const params = new URLSearchParams(location.search);
const scene = params.get('scene');
if (scene) {
  applyScene(scene);
  render(1.0);
  updateConfetti(state, 0.35);
  render(1.0);
} else {
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    updateMatch(state, input, dt);
    render(now / 1000);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

// The match length, for the scoreboard: 2 real minutes play as 90.
export { MATCH_SECONDS };
