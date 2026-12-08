// Stamina: sprinting drains it, jogging restores it. A tired player is slower,
// so sprinting is a choice, not a default.
import { toScreen, VIEW } from './pitch.js';

export function updateStamina(p, dt, sprinting, moving) {
  if (sprinting && p.stamina > 1) {
    p.stamina = Math.max(0, p.stamina - 30 * dt);
  } else if (moving) {
    p.stamina = Math.min(100, p.stamina + 13 * dt);
  } else {
    p.stamina = Math.min(100, p.stamina + 22 * dt);
  }
}

// Speed factor from stamina: 0.72 when empty, 1.0 when full.
export function staminaSpeed(p) {
  return 0.72 + 0.28 * (p.stamina / 100);
}

export function sprintMultiplier(p) {
  return p.stamina > 5 ? 1.45 : 1.0;
}

export function teamStamina(state, team) {
  const ps = state.players.filter((p) => p.team === team);
  return Math.round(ps.reduce((s, p) => s + p.stamina, 0) / ps.length);
}

// Stamina bar under the controlled player: green, amber, then red.
export function drawStaminaBar(ctx, p, t) {
  if (!p.controlled) return;
  const [sx, sy] = toScreen(p.x, p.y);
  const w = 44 * VIEW.s;
  const h = 6;
  const bx = sx - w / 2;
  const by = sy + 20 * VIEW.s;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(bx - 1, by - 1, w + 2, h + 2);
  const frac = p.stamina / 100;
  ctx.fillStyle = frac > 0.5 ? '#38d977' : frac > 0.25 ? '#ffb703' : '#e63946';
  ctx.fillRect(bx, by, w * frac, h);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 9px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('STAMINA', bx + w + 5, by + h / 2);
}
