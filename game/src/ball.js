// ball.js — fisika bola: gesekan, pantulan dinding, dan tembakan melambung (z).
// Bola punya ketinggian z (0 = di rumput) sehingga tembakan bisa "naik"
// dan bayangannya tetap di tanah — itulah yang membuat bola terbaca saat cepat.

import { BALL_FRICTION, BALL_R, GOAL_MOUTH, PITCH } from './config.js';

export function createBall(x, y) {
  return { x, y, vx: 0, vy: 0, z: 0, vz: 0, trail: [] };
}

export function resetBall(ball, x, y) {
  ball.x = x; ball.y = y;
  ball.vx = 0; ball.vy = 0; ball.z = 0; ball.vz = 0;
  ball.trail.length = 0;
}

export function kickBall(ball, tx, ty, speed, lift) {
  const dx = tx - ball.x;
  const dy = ty - ball.y;
  const d = Math.hypot(dx, dy) || 1;
  ball.vx = (dx / d) * speed;
  ball.vy = (dy / d) * speed;
  ball.vz = lift || 0;
}

export function updateBall(ball, dt) {
  // Jejak gerak (untuk render): hanya simpan saat bola melaju kencang.
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > 260 || ball.z > 12) {
    // Jejak juga saat bola melambung walau lajunya sedang.
    ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
    if (ball.trail.length > 9) ball.trail.shift();
  } else if (ball.trail.length > 0) {
    ball.trail.shift();
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  if (ball.z > 0) ball.vz -= 520 * dt; // gravitasi tembakan melambung
  if (ball.z <= 0) { ball.z = 0; if (ball.vz < 0) ball.vz = 0; }

  const damp = Math.exp(-BALL_FRICTION * dt);
  ball.vx *= damp;
  ball.vy *= damp;
  if (speed < 8) { ball.vx = 0; ball.vy = 0; }

  // Pantul di garis atas/bawah lapangan.
  if (ball.y < PITCH.y + BALL_R) { ball.y = PITCH.y + BALL_R; ball.vy = Math.abs(ball.vy) * 0.55; }
  if (ball.y > PITCH.y + PITCH.h - BALL_R) { ball.y = PITCH.y + PITCH.h - BALL_R; ball.vy = -Math.abs(ball.vy) * 0.55; }
}

// Apakah bola melewati garis gawang? Kembalikan 'home' bila Garuda mencetak gol
// (bola masuk gawang kiri = gawang Komodo), 'away' bila sebaliknya, null bila belum.
export function checkGoal(ball) {
  const cy = PITCH.y + PITCH.h / 2;
  const inMouth = Math.abs(ball.y - cy) < GOAL_MOUTH / 2;
  if (!inMouth) return null;
  if (ball.x < PITCH.x - 4) return 'home'; // masuk gawang kiri (Komodo kebobolan)
  if (ball.x > PITCH.x + PITCH.w + 4) return 'away';
  return null;
}

// Bola keluar lewat garis belakang di luar mulut gawang: pantulkan kembali.
export function clampBehindGoal(ball) {
  if (ball.x < PITCH.x - BALL_R) { ball.x = PITCH.x - BALL_R; ball.vx = Math.abs(ball.vx) * 0.5; }
  if (ball.x > PITCH.x + PITCH.w + BALL_R) { ball.x = PITCH.x + PITCH.w + BALL_R; ball.vx = -Math.abs(ball.vx) * 0.5; }
}
