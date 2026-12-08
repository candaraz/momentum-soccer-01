// The ball: ground shadow, rising shot (z height) and a speed trail.
import { toScreen, VIEW } from './pitch.js';

export function drawBall(ctx, ball, t) {
  const [sx, sy] = toScreen(ball.x, ball.y);
  const lift = ball.z * 1.15; // screen pixels the ball rises when a shot climbs
  const r = 9 * VIEW.s;

  // Shadow stays on the grass and shrinks as the ball rises.
  const shadowScale = Math.max(0.45, 1 - ball.z / 90);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(sx, sy + 4, r * shadowScale, r * 0.45 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Speed trail while the ball flies.
  if (ball.trail.length > 1) {
    for (let i = 1; i < ball.trail.length; i++) {
      const a = (i / ball.trail.length) * 0.55;
      const [tx1, ty1] = toScreen(ball.trail[i - 1].x, ball.trail[i - 1].y);
      const [tx2, ty2] = toScreen(ball.trail[i].x, ball.trail[i].y);
      ctx.strokeStyle = `rgba(255,255,255,${a.toFixed(2)})`;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(tx1, ty1 - (ball.trail[i - 1].z || 0) * 1.15);
      ctx.lineTo(tx2, ty2 - (ball.trail[i].z || 0) * 1.15);
      ctx.stroke();
    }
  }

  // Ball: white with black patches, spinning slowly in flight.
  const by = sy - lift;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sx, by, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1a202c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(sx, by, r, 0, Math.PI * 2);
  ctx.stroke();
  const spin = t * 3 + ball.x * 0.02;
  ctx.fillStyle = '#1a202c';
  for (let i = 0; i < 3; i++) {
    const a = spin + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(sx + Math.cos(a) * r * 0.45, by + Math.sin(a) * r * 0.45, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(sx, by, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
}
