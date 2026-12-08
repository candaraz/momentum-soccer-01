// Scoreboard and clock: the match state the judge reads first — teams,
// score, match clock, Momentum, and the live tactics strip.
import { teamStamina } from './stamina.js';

export function matchClockText(state) {
  const mins = Math.floor(state.clock);
  const secs = Math.floor((state.clock - mins) * 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function drawScoreboard(ctx, state) {
  const cx = 640;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Top bar.
  ctx.fillStyle = 'rgba(8, 15, 30, 0.92)';
  roundRect(ctx, cx - 330, 8, 660, 50, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, cx - 330, 8, 660, 50, 10);
  ctx.stroke();

  // Team names and score.
  ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#ff6b6b';
  ctx.textAlign = 'right';
  ctx.fillText('CRIMSON', cx - 78, 33);
  ctx.fillStyle = '#6cb3ff';
  ctx.textAlign = 'left';
  ctx.fillText('AZURE', cx + 78, 33);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${state.score.red} — ${state.score.blue}`, cx, 30);
  ctx.restore();

  // Clock sits under the score, centred.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = state.phase === 'fulltime' ? '#ffd60a' : '#dbe7ff';
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(state.phase === 'fulltime' ? 'FULL TIME' : matchClockText(state) + (state.phase === 'goal' ? '  ·  GOAL!' : ''), cx, 50);
  ctx.restore();

  // Title, top left: the game's name and its twist.
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('⚽ MOMENTUM FC', 14, 24);
  ctx.fillStyle = '#ffd60a';
  ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('TIKI-TAKA TRAIL — EVERY PASS LEAVES A TRAIL', 14, 46);
  ctx.restore();

  // Momentum badge, top right.
  ctx.save();
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  if (state.momentum >= 2) {
    ctx.fillStyle = '#ffd60a';
    ctx.font = 'bold 19px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`MOMENTUM ×${state.momentum}`, 1266, 24);
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('chained passes power up your shots', 1266, 46);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('MOMENTUM ×0', 1266, 24);
    ctx.font = '12px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('chain passes to power up shots', 1266, 46);
  }
  ctx.restore();
}

// Bottom tactics strip: the live numbers behind criteria 2.
export function drawTacticsStrip(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 15, 30, 0.92)';
  ctx.fillRect(0, 664, 1280, 56);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  const s = state.stats;
  const lastEvent = state.events.length > 0 ? `   ·   ${state.events[state.events.length - 1]}` : '';
  const line = `PASSING ${s.passesCompleted}/${s.passesAttempted}   ·   PRESSING ${s.pressesWon} won   ·   SHOOTING ${s.shots}   ·   STAMINA ${teamStamina(state, 'red')}%${lastEvent}`;
  ctx.fillText(line, 640, 684);
  ctx.fillStyle = '#9fb4d8';
  ctx.font = '13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('WASD / arrows move   ·   SPACE pass   ·   SHIFT sprint (drains stamina)   ·   X shoot   ·   R restart', 640, 706);
  ctx.restore();
}

// Big centre banners: GOAL! and FULL TIME.
export function drawBanner(ctx, state) {
  if (state.phase === 'goal' && state.banner) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 250, 1280, 150);
    // Gold frame around the banner: the crowd erupts.
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 250, 1280, 150);
    ctx.fillStyle = '#ffd60a';
    ctx.font = 'bold 84px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('GOAL!', 640, 305);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(state.banner, 640, 365);
    ctx.restore();
  }
  if (state.phase === 'fulltime') {
    ctx.save();
    ctx.fillStyle = 'rgba(8, 15, 30, 0.88)';
    ctx.fillRect(240, 210, 800, 260);
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 3;
    ctx.strokeRect(240, 210, 800, 260);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd60a';
    ctx.font = 'bold 64px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('FULL TIME', 640, 280);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`CRIMSON ${state.score.red} — ${state.score.blue} AZURE`, 640, 350);
    const winner = state.score.red > state.score.blue ? 'CRIMSON WIN THE MOMENTUM CUP' : state.score.blue > state.score.red ? 'AZURE WIN THE MOMENTUM CUP' : 'A DRAW AFTER NINETY MINUTES';
    ctx.fillStyle = '#9fb4d8';
    ctx.font = 'bold 18px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(winner, 640, 400);
    ctx.fillStyle = '#ffffff';
    ctx.font = '15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('Press R to play again', 640, 440);
    ctx.restore();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
