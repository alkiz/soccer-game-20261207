// Lapangan Senja — all drawing is code: a dusk kampung pitch, two goals,
// two teams, the ball, the scoreboard and the clock.
import {
  BALL_R, GOAL_DEPTH, GOAL_HALF, H, PITCH, PLAYER_R, TEAMS, W, fmtClock, midY,
} from './config.js';
import { resultText } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, s) {
  // Dusk gradient, low sun, kampung rooftops and a few lit windows.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2b1e4e');
  g.addColorStop(0.45, '#7a3b5e');
  g.addColorStop(0.75, '#e2703a');
  g.addColorStop(1, '#f7b267');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Sun sinking behind the rooftops.
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(1060, 96, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 209, 102, .25)';
  ctx.beginPath();
  ctx.arc(1060, 96, 64, 0, Math.PI * 2);
  ctx.fill();
  // Rooftops along the bottom edge, behind the pitch apron.
  ctx.fillStyle = '#241a33';
  const roofs = [[0, 40, 180, 26], [180, 26, 220, 40], [420, 44, 200, 22], [640, 30, 240, 36], [900, 46, 190, 24], [1110, 34, 170, 32]];
  for (const [x, w, h, rise] of roofs) {
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.lineTo(x, H - h);
    ctx.lineTo(x + w / 2, H - h - rise);
    ctx.lineTo(x + w, H - h);
    ctx.lineTo(x + w, H);
    ctx.closePath();
    ctx.fill();
  }
  // A few warm windows.
  ctx.fillStyle = '#ffd166';
  for (const [x, y] of [[120, 742], [300, 736], [520, 748], [760, 740], [980, 744], [1160, 738]]) {
    ctx.fillRect(x, y, 12, 14);
  }
  // Spectator dots along the top edge, watching the match.
  const dots = ['#ef4b2e', '#2f7fe8', '#ffd166', '#f4f1de', '#7bc96f', '#e07a9a'];
  for (let i = 0; i < 46; i++) {
    ctx.fillStyle = dots[i % dots.length];
    ctx.beginPath();
    ctx.arc(40 + i * 27 + (i % 3) * 4, 92 + (i % 2) * 10, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPitch(ctx) {
  // Apron, then mown stripes.
  ctx.fillStyle = '#0e3d24';
  roundRect(ctx, PITCH.x - 26, PITCH.y - 26, PITCH.w + 52, PITCH.h + 52, 14);
  ctx.fill();
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f9e44' : '#2a8c3c';
    ctx.fillRect(PITCH.x + (i * PITCH.w) / 12, PITCH.y, PITCH.w / 12, PITCH.h);
  }
  // Lines.
  ctx.strokeStyle = 'rgba(255,255,255,.9)';
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.beginPath();
  ctx.moveTo(PITCH.x + PITCH.w / 2, PITCH.y);
  ctx.lineTo(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, midY(), 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, midY(), 5, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes.
  ctx.strokeRect(PITCH.x, midY() - 150, 150, 300);
  ctx.strokeRect(PITCH.x + PITCH.w - 150, midY() - 150, 150, 300);
  ctx.strokeRect(PITCH.x, midY() - 80, 62, 160);
  ctx.strokeRect(PITCH.x + PITCH.w - 62, midY() - 80, 62, 160);
}

function drawGoals(ctx) {
  for (const side of ['left', 'right']) {
    const gx = side === 'left' ? PITCH.x : PITCH.x + PITCH.w;
    const dir = side === 'left' ? -1 : 1;
    // Net.
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    ctx.fillRect(Math.min(gx, gx + dir * GOAL_DEPTH), midY() - GOAL_HALF, GOAL_DEPTH, GOAL_HALF * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.75)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 4; i++) {
      const y = midY() - GOAL_HALF + (i * GOAL_HALF * 2) / 4;
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx + dir * GOAL_DEPTH, y);
      ctx.stroke();
    }
    // Posts and crossbar.
    ctx.strokeStyle = '#f4f1de';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(gx, midY() - GOAL_HALF);
    ctx.lineTo(gx, midY() + GOAL_HALF);
    ctx.stroke();
  }
}

function drawPlayer(ctx, p, isControlled) {
  const t = TEAMS[p.team];
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath();
  ctx.ellipse(p.x + 3, p.y + 12, PLAYER_R, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (isControlled) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, PLAYER_R + 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Shirt.
  ctx.fillStyle = t.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, PLAYER_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = t.dark;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Trim ring + number.
  ctx.strokeStyle = t.trim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(p.x, p.y, PLAYER_R - 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.num), p.x, p.y + 1);
  if (p.role === 'gk') {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 10px "Segoe UI", sans-serif';
    ctx.fillText('GK', p.x, p.y - PLAYER_R - 9);
  }
}

function drawBall(ctx, b) {
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath();
  ctx.ellipse(b.x + 2, b.y + 7, BALL_R, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8f9fa';
  ctx.beginPath();
  ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#343a40';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#343a40';
  ctx.beginPath();
  ctx.arc(b.x, b.y, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawScoreboard(ctx, s) {
  const bw = 560;
  const bx = (W - bw) / 2;
  ctx.fillStyle = 'rgba(12, 16, 28, .88)';
  roundRect(ctx, bx, 14, bw, 62, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.textBaseline = 'middle';
  // Home chip.
  ctx.fillStyle = TEAMS.home.color;
  roundRect(ctx, bx + 12, 28, 118, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(TEAMS.home.name, bx + 71, 46);
  // Away chip.
  ctx.fillStyle = TEAMS.away.color;
  roundRect(ctx, bx + bw - 130, 28, 118, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText(TEAMS.away.name, bx + bw - 71, 46);
  // Score + clock.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px "Segoe UI", sans-serif';
  ctx.fillText(`${s.scoreH} – ${s.scoreA}`, W / 2, 40);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 17px "Segoe UI", sans-serif';
  ctx.fillText(fmtClock(s.clock), W / 2, 64);
  ctx.fillStyle = '#9aa7bd';
  ctx.font = '13px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LAPANGAN SENJA', 24, 40);
  ctx.textAlign = 'right';
  ctx.fillText(s.phase === 'play' ? 'BABAK BERJALAN' : s.phase === 'title' ? 'SEPAK BOLA JALANAN' : s.phase === 'goal' ? 'GOL!' : 'SELESAI', W - 24, 40);
  ctx.textAlign = 'center';
}

function drawTitle(ctx, s) {
  ctx.fillStyle = 'rgba(10, 10, 26, .55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 30px "Segoe UI", sans-serif';
  ctx.fillText('SEPAK BOLA JALANAN · 4 LAWAN 4', W / 2, 218);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 96px "Segoe UI", sans-serif';
  ctx.fillText('LAPANGAN SENJA', W / 2, 316);
  ctx.fillStyle = '#ffe8c2';
  ctx.font = '24px "Segoe UI", sans-serif';
  ctx.fillText('Senja FC melawan Pantai FC di lapangan kampung — 2 menit, gol terbanyak menang.', W / 2, 372);
  // Start button.
  ctx.fillStyle = '#ef4b2e';
  roundRect(ctx, W / 2 - 190, 428, 380, 68, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px "Segoe UI", sans-serif';
  ctx.fillText('▶  MULAI MAIN', W / 2, 463);
  ctx.fillStyle = '#dfe6f2';
  ctx.font = '19px "Segoe UI", sans-serif';
  ctx.fillText('WASD / panah — bergerak      Spasi — tendang      X / klik — oper', W / 2, 540);
  ctx.fillText('Kamu mengendalikan pemain Senja berlingkar kuning — yang paling dekat dengan bola.', W / 2, 572);
  ctx.fillStyle = '#9aa7bd';
  ctx.font = '16px "Segoe UI", sans-serif';
  ctx.fillText('Tekan Enter atau klik tombol untuk mulai.', W / 2, 620);
}

function drawBanner(ctx, text, sub) {
  ctx.fillStyle = 'rgba(10, 10, 26, .45)';
  ctx.fillRect(0, 300, W, 150);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 72px "Segoe UI", sans-serif';
  ctx.fillText(text, W / 2, 372);
  if (sub) {
    ctx.fillStyle = '#fff';
    ctx.font = '26px "Segoe UI", sans-serif';
    ctx.fillText(sub, W / 2, 420);
  }
}

function drawFulltime(ctx, s) {
  ctx.fillStyle = 'rgba(10, 10, 26, .62)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 34px "Segoe UI", sans-serif';
  ctx.fillText('PELUIT PANJANG — PERTANDINGAN SELESAI', W / 2, 250);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 64px "Segoe UI", sans-serif';
  ctx.fillText(resultText(s), W / 2, 340);
  ctx.fillStyle = '#ffe8c2';
  ctx.font = '26px "Segoe UI", sans-serif';
  ctx.fillText(`Senja FC ${s.scoreH} – ${s.scoreA} Pantai FC`, W / 2, 398);
  ctx.fillStyle = '#ef4b2e';
  roundRect(ctx, W / 2 - 170, 448, 340, 62, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px "Segoe UI", sans-serif';
  ctx.fillText('↻  MAIN LAGI  (R)', W / 2, 480);
  ctx.fillStyle = '#9aa7bd';
  ctx.font = '17px "Segoe UI", sans-serif';
  ctx.fillText('Terima kasih sudah main di Lapangan Senja.', W / 2, 560);
}

export function render(ctx, s) {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, s);
  drawPitch(ctx);
  drawGoals(ctx);
  // Players sorted so the lower ones draw last (a touch of depth).
  const players = [...s.players].sort((a, b) => a.y - b.y);
  for (const p of players) drawPlayer(ctx, p, s.phase === 'play' && p === s.controlled);
  drawBall(ctx, s.ball);
  if (s.goalFlash > 0) {
    ctx.fillStyle = `rgba(255, 209, 102, ${0.22 * s.goalFlash})`;
    ctx.fillRect(0, 0, W, H);
  }
  drawScoreboard(ctx, s);
  if (s.phase === 'title') drawTitle(ctx, s);
  if (s.phase === 'goal') drawBanner(ctx, 'GOL!', s.banner);
  if (s.phase === 'fulltime') drawFulltime(ctx, s);
  if (s.phase === 'play' && s.controlled) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KAMU', s.controlled.x, s.controlled.y - PLAYER_R - 12);
  }
}
