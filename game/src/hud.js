// hud.js — scoreboard, jam pertandingan, bar stamina, dan panel pesan.
// Semua teks antarmuka digambar di atas canvas agar ikut tertangkap screenshot.

import { CANVAS_W, HUD_H } from './config.js';

export function formatClock(secondsLeft) {
  const s = Math.max(0, Math.ceil(secondsLeft));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function drawHud(ctx, state) {
  // Bilah atas gelap.
  ctx.fillStyle = '#101c26';
  ctx.fillRect(0, 0, CANVAS_W, HUD_H);
  ctx.fillStyle = '#ffd60a';
  ctx.fillRect(0, HUD_H - 3, CANVAS_W, 3);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Nama liga kecil di kiri.
  ctx.fillStyle = '#9fb3c8';
  ctx.font = 'bold 11px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LIGA NUSANTARA', 14, 16);
  ctx.fillStyle = '#e8f1f8';
  ctx.font = '11px Verdana, sans-serif';
  ctx.fillText('Garuda FC vs Komodo FC', 14, 36);

  // Scoreboard tengah: nama — skor — nama, jam di bawah skor.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff5a6e';
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.fillText('GARUDA', CANVAS_W / 2 - 108, 20);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${state.scoreHome}  -  ${state.scoreAway}`, CANVAS_W / 2, 20);
  ctx.fillStyle = '#5ea8ff';
  ctx.fillText('KOMODO', CANVAS_W / 2 + 108, 20);
  ctx.fillStyle = '#ffd60a';
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillText(`⏱ ${formatClock(state.timeLeft)}`, CANVAS_W / 2, 43);

  // Bar stamina pemain yang dikontrol, kanan atas.
  const p = state.controlled;
  if (p && state.phase === 'play') {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#9fb3c8';
    ctx.font = 'bold 10px Verdana, sans-serif';
    ctx.fillText(`STAMINA #${p.num} ${p.role}`, CANVAS_W - 14, 14);
    ctx.fillStyle = '#26343f';
    ctx.fillRect(CANVAS_W - 154, 22, 140, 10);
    ctx.fillStyle = p.stamina > 30 ? '#37d67a' : '#ff6b6b';
    ctx.fillRect(CANVAS_W - 154, 22, Math.round(140 * (p.stamina / 100)), 10);
    ctx.fillStyle = '#e8f1f8';
    ctx.font = '11px Verdana, sans-serif';
    ctx.fillText(p.sprinting ? 'SPRINT!' : 'WASD gerak • Shift sprint', CANVAS_W - 14, 44);
  }
}

export function drawBanner(ctx, text, sub) {
  ctx.fillStyle = 'rgba(8,20,28,0.82)';
  ctx.fillRect(0, 250, CANVAS_W, 110);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd60a';
  ctx.font = 'bold 44px Verdana, sans-serif';
  ctx.fillText(text, CANVAS_W / 2, 292);
  if (sub) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '18px Verdana, sans-serif';
    ctx.fillText(sub, CANVAS_W / 2, 332);
  }
}

export function drawFullTime(ctx, scoreHome, scoreAway) {
  ctx.fillStyle = 'rgba(8,20,28,0.88)';
  ctx.fillRect(0, 0, CANVAS_W, 640);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd60a';
  ctx.font = 'bold 52px Verdana, sans-serif';
  ctx.fillText('FULL TIME', CANVAS_W / 2, 220);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Verdana, sans-serif';
  ctx.fillText(`GARUDA ${scoreHome} - ${scoreAway} KOMODO`, CANVAS_W / 2, 300);
  let result = 'HASIL SERI — pertandingan berakhir imbang.';
  if (scoreHome > scoreAway) result = 'GARUDA FC MENANG! 🏆';
  if (scoreHome < scoreAway) result = 'KOMODO FC MENANG — Garuda kalah.';
  ctx.fillStyle = scoreHome >= scoreAway ? '#37d67a' : '#ff6b6b';
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillText(result, CANVAS_W / 2, 360);
  ctx.fillStyle = '#cfe8d4';
  ctx.font = '16px Verdana, sans-serif';
  ctx.fillText('Tekan R atau klik untuk main lagi', CANVAS_W / 2, 420);
}
