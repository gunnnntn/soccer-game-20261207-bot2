// shots.js — pose deterministik untuk screenshot (?shot=cover|goal|kickoff|fulltime).
// Setiap pose mengatur skor, jam, dan posisi pemain/bola ke nilai TETAP
// (tanpa acak), sehingga screenshot bisa diulang dan cover menampilkan
// semua elemen kriteria juri #1 dalam satu frame.

import { GOAL_CELEBRATE_S, PITCH } from './config.js';

function midPositions(ctx) {
  // Pertandingan tengah berjalan: bola di tengah, kedua tim tersebar,
  // kedua gawang terlihat, skor 1-0, jam 01:13.
  const { home, away, ball } = ctx;
  const state = ctx.state;
  state.scoreHome = 1;
  state.scoreAway = 0;
  state.timeLeft = 73;
  state.phase = 'play';
  ball.x = PITCH.x + PITCH.w * 0.52;
  ball.y = PITCH.y + PITCH.h * 0.46;
  ball.vx = 120; ball.vy = 40; ball.z = 0; ball.vz = 0;
  const hx = [0.42, 0.30, 0.30, 0.55, 0.62];
  const hy = [0.50, 0.24, 0.76, 0.30, 0.68];
  home.players.forEach((p, i) => {
    if (p.role === 'GK') { p.x = PITCH.x + 16; p.y = PITCH.y + PITCH.h / 2; }
    else { p.x = PITCH.x + hx[i] * PITCH.w; p.y = PITCH.y + hy[i] * PITCH.h; }
  });
  const ax = [0.58, 0.70, 0.70, 0.48, 0.38];
  const ay = [0.50, 0.26, 0.74, 0.62, 0.38];
  away.players.forEach((p, i) => {
    if (p.role === 'GK') { p.x = PITCH.x + PITCH.w - 16; p.y = PITCH.y + PITCH.h / 2; }
    else { p.x = PITCH.x + ax[i] * PITCH.w; p.y = PITCH.y + ay[i] * PITCH.h; }
  });
}

function goalPositions(ctx) {
  // Momen gol: bola di dalam gawang kiri, skor 2-1, confetti + sorakan penuh.
  midPositions(ctx);
  const state = ctx.state;
  state.scoreHome = 2;
  state.scoreAway = 1;
  state.timeLeft = 41;
  state.phase = 'goal';
  state.celebrateT = GOAL_CELEBRATE_S * 0.55;
  state.excitement = 1;
  const ball = ctx.ball;
  ball.x = PITCH.x + 6;
  ball.y = PITCH.y + PITCH.h / 2 - 12;
  ball.vx = 0; ball.vy = 0;
  // Pencetak gol (penyerang #10) berlari merayakan di dekat gawang.
  ctx.home.players[4].x = PITCH.x + 70;
  ctx.home.players[4].y = PITCH.y + PITCH.h / 2 + 30;
  state.confetti = seedConfetti();
}

function kickoffPositions(ctx) {
  const state = ctx.state;
  const ball = ctx.ball;
  state.scoreHome = 0;
  state.scoreAway = 0;
  state.timeLeft = 120;
  state.phase = 'kickoff';
  state.kickoffT = 0.9;
  ball.x = PITCH.x + PITCH.w / 2;
  ball.y = PITCH.y + PITCH.h / 2;
  ball.vx = 0; ball.vy = 0;
}

function fulltimePositions(ctx) {
  midPositions(ctx);
  const state = ctx.state;
  state.scoreHome = 2;
  state.scoreAway = 1;
  state.timeLeft = 0;
  state.phase = 'fulltime';
}

export function seedConfetti() {
  // Confetti pose tetap (seeded) — bukan Math.random — agar shot goal stabil.
  const colors = ['#ffd60a', '#ef476f', '#06d6a0', '#ffffff', '#5ea8ff'];
  const pieces = [];
  let seed = 987654321;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 110; i++) {
    pieces.push({
      x: PITCH.x + 60 + rnd() * (PITCH.w - 120),
      y: PITCH.y + 20 + rnd() * (PITCH.h - 120),
      vy: 30 + rnd() * 60,
      color: colors[i % colors.length],
    });
  }
  return pieces;
}

export function applyShotPose(ctx, name) {
  const state = ctx.state;
  if (name === 'cover') midPositions(ctx);
  else if (name === 'goal') goalPositions(ctx);
  else if (name === 'kickoff') kickoffPositions(ctx);
  else if (name === 'fulltime') fulltimePositions(ctx);
  else return false;
  state.frozen = true; // pose diam: jam dan fisika tidak berjalan saat screenshot
  return true;
}
