// Players: kits, numbers, the controlled-player ring and direction ticks.
import { toScreen, VIEW } from './pitch.js';

export const KITS = {
  red: { shirt: '#e63946', trim: '#ffffff', sock: '#8d1d27', name: 'CRIMSON' },
  blue: { shirt: '#2b6cb0', trim: '#bee3f8', sock: '#1a365d', name: 'AZURE' },
};

export function drawPlayer(ctx, p, t) {
  const [sx, sy] = toScreen(p.x, p.y);
  const r = 13 * VIEW.s;

  // Ground shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(sx, sy + r * 0.75, r * 0.95, r * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Controlled-player ring: gold, gently pulsing.
  if (p.controlled) {
    const pulse = 1 + 0.08 * Math.sin(t * 5);
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx, sy, r * 1.55 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath();
    ctx.moveTo(sx, sy - r * 1.55 * pulse - 12);
    ctx.lineTo(sx - 6, sy - r * 1.55 * pulse - 2);
    ctx.lineTo(sx + 6, sy - r * 1.55 * pulse - 2);
    ctx.closePath();
    ctx.fill();
  }

  // Body: shirt circle with trim ring, number, and a facing tick.
  const kit = KITS[p.team];
  ctx.fillStyle = kit.shirt;
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = kit.trim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.round(11 * VIEW.s) + 3}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.num), sx, sy + 1);
  const fx = Math.cos(p.face);
  const fy = Math.sin(p.face);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(sx + fx * r * 0.7, sy + fy * r * 0.7);
  ctx.lineTo(sx + fx * (r + 7), sy + fy * (r + 7));
  ctx.stroke();

  // Goalkeeper gloves: white cuffs.
  if (p.role === 'GK') {
    ctx.fillStyle = '#ffd60a';
    ctx.font = `bold 10px "Segoe UI", system-ui, sans-serif`;
    ctx.fillText('GK', sx, sy - r - 9);
  }
}
