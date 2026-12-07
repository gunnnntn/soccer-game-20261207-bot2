// players.js — tim, formasi, AI rekan setim, pressing lawan, dan kiper.
// Pemain yang dikontrol manusia selalu yang terdekat dengan bola (auto-switch).

import {
  AWAY, CONTROL_R, FORMATION, HOME, PASS_SPEED, PITCH, PLAYER_R,
  SHOT_LIFT, SHOT_SPEED, SPRINT_DRAIN, SPRINT_SPEED, STAMINA_REGEN, WALK_SPEED,
} from './config.js';
import { kickBall } from './ball.js';

const NUMBERS = [1, 4, 5, 9, 10];

export function createTeam(def, isHome) {
  const players = FORMATION.map((slot, i) => ({
    role: slot.role, num: NUMBERS[i], x: 0, y: 0, vx: 0, vy: 0,
    stamina: 100, sprinting: false, home: isHome, slot,
  }));
  return { def, isHome, players };
}

export function placeKickoff(home, away) {
  for (const team of [home, away]) {
    team.players.forEach((p) => {
      // Posisi formasi diukur dari sisi tim sendiri; tim tamu dicerminkan.
      const fx = team.isHome ? p.slot.x : 1 - p.slot.x;
      p.x = PITCH.x + fx * PITCH.w;
      p.y = PITCH.y + p.slot.y * PITCH.h;
      p.vx = 0; p.vy = 0;
    });
  }
  // Dua penyerang di lingkaran tengah untuk kickoff.
  home.players[4].x = PITCH.x + PITCH.w / 2 - 26;
  home.players[4].y = PITCH.y + PITCH.h / 2;
  home.players[3].x = PITCH.x + PITCH.w / 2 - 60;
  home.players[3].y = PITCH.y + PITCH.h / 2 + 40;
}

export function nearestToBall(team, ball) {
  let best = team.players[0];
  let bd = Infinity;
  for (const p of team.players) {
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}

function moveToward(p, tx, ty, speed, dt) {
  const dx = tx - p.x;
  const dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 2) return;
  const s = Math.min(speed, d / dt);
  p.x += (dx / d) * s * dt;
  p.y += (dy / d) * s * dt;
  p.vx = (dx / d) * s;
  p.vy = (dy / d) * s;
}

function clampPitch(p) {
  p.x = Math.max(PITCH.x + PLAYER_R, Math.min(PITCH.x + PITCH.w - PLAYER_R, p.x));
  p.y = Math.max(PITCH.y + PLAYER_R, Math.min(PITCH.y + PITCH.h - PLAYER_R, p.y));
}

function applyStamina(p, wantSprint, dt) {
  p.sprinting = wantSprint && p.stamina > 1;
  if (p.sprinting) p.stamina = Math.max(0, p.stamina - SPRINT_DRAIN * dt);
  else p.stamina = Math.min(100, p.stamina + STAMINA_REGEN * dt);
}

// Gerakkan pemain yang dikontrol manusia sesuai input.
export function updateControlled(p, mv, sprintKey, dt) {
  const wantSprint = sprintKey && (mv.x !== 0 || mv.y !== 0);
  applyStamina(p, wantSprint, dt);
  const speed = p.sprinting ? SPRINT_SPEED : WALK_SPEED;
  p.x += mv.x * speed * dt;
  p.y += mv.y * speed * dt;
  p.vx = mv.x * speed;
  p.vy = mv.y * speed;
  clampPitch(p);
}

// AI rekan setim: jaga slot formasi yang bergeser mengikuti bola.
export function updateTeammateAI(p, ball, dt) {
  const fx = p.home ? p.slot.x : 1 - p.slot.x;
  const anchorX = PITCH.x + fx * PITCH.w + (ball.x - (PITCH.x + PITCH.w / 2)) * 0.22;
  const anchorY = PITCH.y + p.slot.y * PITCH.h + (ball.y - (PITCH.y + PITCH.h / 2)) * 0.18;
  applyStamina(p, false, dt);
  moveToward(p, anchorX, anchorY, WALK_SPEED * 0.62, dt);
  clampPitch(p);
}

// AI lawan: dua pemain terdekat menekan pembawa bola, sisanya menutup ruang.
export function updateOpponentAI(team, ball, dt) {
  const sorted = [...team.players].sort(
    (a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y),
  );
  team.players.forEach((p) => {
    applyStamina(p, false, dt);
    if (p.role === 'GK') { updateGoalkeeper(p, ball, dt); return; }
    const rank = sorted.indexOf(p);
    if (rank === 0) moveToward(p, ball.x, ball.y, SPRINT_SPEED * 0.92, dt);
    else if (rank === 1) moveToward(p, ball.x, ball.y, WALK_SPEED * 0.95, dt);
    else {
      // Menutup ruang di antara bola dan gawang sendiri.
      const gx = p.home ? PITCH.x : PITCH.x + PITCH.w;
      const tx = ball.x + (gx - ball.x) * 0.35;
      const ty = ball.y + (PITCH.y + PITCH.h / 2 - ball.y) * 0.25;
      moveToward(p, tx, ty, WALK_SPEED * 0.7, dt);
    }
    clampPitch(p);
  });
}

// Kiper: berdiri di garis gawang, bergeser mengikuti bola, menukik bila bola dekat.
export function updateGoalkeeper(p, ball, dt) {
  const gx = p.home ? PITCH.x + 14 : PITCH.x + PITCH.w - 14;
  const cy = PITCH.y + PITCH.h / 2;
  const ballNear = Math.abs(ball.x - gx) < 260;
  const ty = ballNear ? ball.y : cy + (ball.y - cy) * 0.3;
  moveToward(p, gx, ty, ballNear ? SPRINT_SPEED : WALK_SPEED * 0.8, dt);
  clampPitch(p);
}

// Kontak pemain-bola: dorong bola pelan saat bersentuhan (dribel).
export function dribbleContact(p, ball) {
  const dx = ball.x - p.x;
  const dy = ball.y - p.y;
  const d = Math.hypot(dx, dy);
  const min = PLAYER_R + 7;
  if (d < min && d > 0.01) {
    const push = Math.hypot(p.vx, p.vy) * 0.9 + 40;
    ball.vx = (dx / d) * push;
    ball.vy = (dy / d) * push;
    ball.x = p.x + (dx / d) * min;
    ball.y = p.y + (dy / d) * min;
  }
}

// Umpan atau tembakan dari pemain yang menguasai bola, ke arah titik (tx, ty).
// Di sepertiga akhir lapangan: tembakan melambung ke gawang. Jika tidak: umpan.
export function kickToward(p, ball, tx, ty, sfx) {
  const goalX = p.home ? PITCH.x + PITCH.w : PITCH.x;
  const goalY = PITCH.y + PITCH.h / 2;
  const distGoal = Math.hypot(goalX - ball.x, goalY - ball.y);
  const inFinalThird = p.home ? ball.x > PITCH.x + PITCH.w * 0.66 : ball.x < PITCH.x + PITCH.w * 0.34;
  if (inFinalThird || distGoal < 240) {
    const aimY = goalY + (ty - goalY) * 0.25;
    kickBall(ball, goalX, aimY, SHOT_SPEED, SHOT_LIFT);
    if (sfx) sfx.shoot();
    return 'shoot';
  }
  kickBall(ball, tx, ty, PASS_SPEED, 0);
  if (sfx) sfx.pass();
  return 'pass';
}

export function teamBySide(home, away, isHome) { return isHome ? home : away; }
export { HOME, AWAY };
