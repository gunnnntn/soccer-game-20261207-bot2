// render.js — semua gambar: lapangan bergaris, gawang, pemain, bola, penonton, confetti.
// Tidak ada logika game di sini; hanya menggambar state yang diberikan main.js.

import { BALL_R, CANVAS_H, CANVAS_W, GOAL_DEPTH, GOAL_MOUTH, HUD_H, PITCH, PLAYER_R } from './config.js';

export function makeCrowd() {
  // Penonton: titik-titik warna-warni di tribun sekeliling lapangan (posisi tetap).
  const dots = [];
  let seed = 1234567;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const colors = ['#ffd166', '#ef476f', '#06d6a0', '#f8f9fa', '#ffb703', '#8ecae6'];
  for (let i = 0; i < 220; i++) {
    const side = i % 4;
    let x; let y;
    if (side === 0) { x = 8 + rnd() * (CANVAS_W - 16); y = HUD_H + 4 + rnd() * 8; }
    else if (side === 1) { x = 8 + rnd() * (CANVAS_W - 16); y = CANVAS_H - 12 + rnd() * 8; }
    else if (side === 2) { x = 6 + rnd() * 8; y = PITCH.y + rnd() * PITCH.h; }
    else { x = CANVAS_W - 14 + rnd() * 8; y = PITCH.y + rnd() * PITCH.h; }
    dots.push({ x, y, c: colors[i % colors.length], ph: rnd() * Math.PI * 2 });
  }
  return dots;
}

export function drawPitch(ctx) {
  ctx.fillStyle = '#1b5e20';
  ctx.fillRect(0, HUD_H, CANVAS_W, CANVAS_H - HUD_H);
  // Lajur rumput belang.
  for (let i = 0; i < 11; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2e7d32' : '#35853a';
    ctx.fillRect(PITCH.x + (i * PITCH.w) / 11, PITCH.y, PITCH.w / 11 + 1, PITCH.h);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 2;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  // Garis tengah + lingkaran tengah.
  ctx.beginPath();
  ctx.moveTo(PITCH.x + PITCH.w / 2, PITCH.y);
  ctx.lineTo(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, 3, 0, Math.PI * 2);
  ctx.fill();
  // Kotak penalti + kotak gawang, kiri dan kanan.
  for (const left of [true, false]) {
    const bx = left ? PITCH.x : PITCH.x + PITCH.w - 132;
    ctx.strokeRect(bx, PITCH.y + PITCH.h / 2 - 132, 132, 264);
    const gx = left ? PITCH.x : PITCH.x + PITCH.w - 52;
    ctx.strokeRect(gx, PITCH.y + PITCH.h / 2 - 66, 52, 132);
    ctx.beginPath();
    ctx.arc(left ? PITCH.x + 96 : PITCH.x + PITCH.w - 96, PITCH.y + PITCH.h / 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawGoals(ctx) {
  const cy = PITCH.y + PITCH.h / 2;
  for (const left of [true, false]) {
    const x0 = left ? PITCH.x - GOAL_DEPTH : PITCH.x + PITCH.w;
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(x0, cy - GOAL_MOUTH / 2, GOAL_DEPTH, GOAL_MOUTH);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(x0, cy - GOAL_MOUTH / 2, GOAL_DEPTH, GOAL_MOUTH);
    // Tutup tiang gawang: titik putih di ujung atas/bawah mulut gawang.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(left ? PITCH.x : PITCH.x + PITCH.w, cy - GOAL_MOUTH / 2, 4, 0, Math.PI * 2);
    ctx.arc(left ? PITCH.x : PITCH.x + PITCH.w, cy + GOAL_MOUTH / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    // Jaring: garis tipis menyilang.
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x0 + (GOAL_DEPTH * i) / 4, cy - GOAL_MOUTH / 2);
      ctx.lineTo(x0 + (GOAL_DEPTH * i) / 4, cy + GOAL_MOUTH / 2);
      ctx.stroke();
    }
  }
}

export function drawCrowd(ctx, crowd, excitement, t) {
  for (const d of crowd) {
    const jump = excitement > 0.15 ? Math.abs(Math.sin(t * 9 + d.ph)) * 5 * excitement : 0;
    ctx.fillStyle = d.c;
    ctx.fillRect(d.x, d.y - jump, 4, 4);
  }
}

export function drawPlayer(ctx, p, controlled) {
  // Bayangan.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(p.x + 2, p.y + 4, PLAYER_R, PLAYER_R * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  // Badan (lingkaran seragam) + nomor punggung.
  ctx.fillStyle = p.home ? '#d7263d' : '#2563eb';
  ctx.beginPath();
  ctx.arc(p.x, p.y, PLAYER_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.num), p.x, p.y + 0.5);
  // Cincin kuning = pemain yang sedang dikontrol.
  if (controlled) {
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, PLAYER_R + 5, 0, Math.PI * 2);
    ctx.stroke();
    // Panah arah gerak.
    const sp = Math.hypot(p.vx, p.vy);
    if (sp > 30) {
      ctx.strokeStyle = '#ffd60a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + (p.vx / sp) * 20, p.y + (p.vy / sp) * 20);
      ctx.stroke();
    }
  }
}

export function drawBall(ctx, ball) {
  // Jejak saat bola melaju kencang: bola tetap terbaca di kecepatan tinggi.
  ball.trail.forEach((t, i) => {
    ctx.fillStyle = `rgba(255,255,255,${0.10 + (i / ball.trail.length) * 0.18})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y - t.z * 0.4, BALL_R * 0.7, 0, Math.PI * 2);
    ctx.fill();
  });
  // Bayangan di tanah (tetap di rumput walau bola melambung).
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 3, BALL_R, BALL_R * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Bola: putih dengan bercak hitam, terangkat setinggi z.
  const by = ball.y - ball.z * 0.45;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ball.x, by, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#222222';
  ctx.beginPath();
  ctx.arc(ball.x - 2, by - 2, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x + 3, by + 2, 1.6, 0, Math.PI * 2);
  ctx.fill();
}

export function drawConfetti(ctx, pieces) {
  for (const c of pieces) {
    ctx.fillStyle = c.color;
    ctx.fillRect(c.x, c.y, 6, 9);
  }
}
