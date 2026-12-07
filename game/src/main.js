// main.js — loop game + state machine: kickoff → play → goal → kickoff → fulltime.
// Menghubungkan input, pemain, bola, render, HUD, dan audio.

import {
  AWAY, CANVAS_H, CANVAS_W, GOAL_CELEBRATE_S, HOME, KICKOFF_PAUSE_S,
  MATCH_SECONDS, PITCH,
} from './config.js';
import { createInput } from './input.js';
import { checkGoal, clampBehindGoal, createBall, resetBall, updateBall } from './ball.js';
import {
  createTeam, dribbleContact, kickToward, nearestToBall, placeKickoff,
  updateControlled, updateGoalkeeper, updateOpponentAI, updateTeammateAI,
} from './players.js';
import { drawBall, drawConfetti, drawCrowd, drawGoals, drawPitch, drawPlayer, makeCrowd } from './render.js';
import { drawBanner, drawFullTime, drawHud } from './hud.js';
import { createSfx } from './audio.js';
import { applyShotPose, seedConfetti } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const sfx = createSfx();

const state = {
  phase: 'kickoff', // kickoff | play | goal | fulltime
  timeLeft: MATCH_SECONDS,
  scoreHome: 0,
  scoreAway: 0,
  kickoffT: KICKOFF_PAUSE_S,
  celebrateT: 0,
  goalScorer: '',
  excitement: 0,
  confetti: [],
  frozen: false,
  controlled: null,
};

const home = createTeam(HOME, true);
const away = createTeam(AWAY, false);
const ball = createBall(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2);
const crowd = makeCrowd();
let elapsed = 0;
let lastShootAt = -1; // jeda antar-tembakan agar spasi yang ditahan tidak spam

function resetMatch() {
  state.scoreHome = 0;
  state.scoreAway = 0;
  state.timeLeft = MATCH_SECONDS;
  state.excitement = 0;
  state.confetti = [];
  startKickoff();
}

function startKickoff() {
  placeKickoff(home, away);
  resetBall(ball, PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2);
  state.phase = 'kickoff';
  state.kickoffT = KICKOFF_PAUSE_S;
  state.celebrateT = 0;
}

function spawnConfetti() {
  state.confetti = seedConfetti().map((c) => ({ ...c, vy: 40 + Math.random() * 80 }));
}

function onGoal(scorer) {
  if (scorer === 'home') { state.scoreHome += 1; state.goalScorer = 'GARUDA FC MENCETAK GOL!'; }
  else { state.scoreAway += 1; state.goalScorer = 'KOMODO FC MENCETAK GOL!'; }
  state.phase = 'goal';
  state.celebrateT = GOAL_CELEBRATE_S;
  state.excitement = 1;
  spawnConfetti();
  sfx.cheer();
  sfx.whistle(1);
}

function endMatch() {
  state.phase = 'fulltime';
  state.timeLeft = 0;
  sfx.whistle(3);
}

function update(dt) {
  // Jam hanya berjalan saat bola dimainkan.
  if (state.phase === 'play') {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { endMatch(); return; }
  }

  // Pemain yang dikontrol: rekan Garuda terdekat bola.
  state.controlled = nearestToBall(home, ball);

  if (state.phase === 'kickoff') {
    state.kickoffT -= dt;
    if (state.kickoffT <= 0) { state.phase = 'play'; sfx.whistle(1); }
  } else if (state.phase === 'goal') {
    state.celebrateT -= dt;
    updateBall(ball, dt);
    if (state.celebrateT <= 0) startKickoff();
  } else if (state.phase === 'play') {
    // Manusia menggerakkan pemain terdekat bola.
    const mv = input.moveVector();
    updateControlled(state.controlled, mv, input.sprinting(), dt);
    // Kiper Garuda + rekan setim AI.
    home.players.forEach((p) => {
      if (p === state.controlled) return;
      if (p.role === 'GK') updateGoalkeeper(p, ball, dt);
      else updateTeammateAI(p, ball, dt);
    });
    updateOpponentAI(away, ball, dt);
    // Dribel: semua pemain bisa mendorong bola.
    for (const p of [...home.players, ...away.players]) dribbleContact(p, ball);
    updateBall(ball, dt);
    // Tendangan pemain: klik = umpan/tembak ke kursor, spasi = tembak.
    const click = input.consumeClick();
    const nearBall = Math.hypot(state.controlled.x - ball.x, state.controlled.y - ball.y) < 34;
    if (nearBall && click) {
      sfx.unlock();
      kickToward(state.controlled, ball, click.x, click.y, sfx);
    } else if (nearBall && input.shootPressed() && elapsed - lastShootAt > 0.35) {
      sfx.unlock();
      lastShootAt = elapsed;
      const goalX = PITCH.x + PITCH.w;
      kickToward(state.controlled, ball, goalX, PITCH.y + PITCH.h / 2, sfx);
    }
    // Gol?
    const scorer = checkGoal(ball);
    if (scorer) onGoal(scorer);
    else clampBehindGoal(ball);
  }

  // Confetti jatuh + penonton tenang kembali perlahan.
  for (const c of state.confetti) { c.y += c.vy * dt; c.x += Math.sin(elapsed * 3 + c.y * 0.05) * 12 * dt; }
  state.confetti = state.confetti.filter((c) => c.y < PITCH.y + PITCH.h + 20);
  state.excitement = Math.max(0, state.excitement - dt * 0.25);
}

function draw() {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawPitch(ctx);
  drawGoals(ctx);
  drawCrowd(ctx, crowd, state.excitement, elapsed);
  // Pemain digambar urut tinggi layar agar yang bawah menutupi yang atas.
  const all = [...home.players, ...away.players].sort((a, b) => a.y - b.y);
  for (const p of all) drawPlayer(ctx, p, p === state.controlled && state.phase === 'play');
  drawBall(ctx, ball);
  drawConfetti(ctx, state.confetti);
  drawHud(ctx, state);
  if (state.phase === 'kickoff') drawBanner(ctx, 'KICK OFF', 'Garuda FC vs Komodo FC — Liga Nusantara');
  else if (state.phase === 'goal') drawBanner(ctx, 'GOOOL!', state.goalScorer);
  else if (state.phase === 'fulltime') drawFullTime(ctx, state.scoreHome, state.scoreAway);
}

function frame(t) {
  const now = t / 1000;
  let dt = Math.min(0.05, now - (frame.last || now));
  frame.last = now;
  elapsed = now;
  if (!state.frozen) update(dt);
  draw();
  requestAnimationFrame(frame);
}

function boot() {
  startKickoff();
  // Pose screenshot deterministik (?shot=cover|goal|kickoff|fulltime).
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot) {
    // Kickoff dulu agar formasi terisi, lalu pose menimpanya dengan nilai tetap.
    if (applyShotPose({ state, home, away, ball }, shot)) state.controlled = nearestToBall(home, ball);
  }
  // Klik di layar akhir = main lagi.
  canvas.addEventListener('pointerdown', () => {
    if (state.phase === 'fulltime') resetMatch();
  });
  window.addEventListener('keydown', (e) => {
    if ((e.key === 'r' || e.key === 'R') && state.phase === 'fulltime') resetMatch();
  });
  // Hook debug untuk playtest headless (membaca state dari luar game).
  window.__soccer = { state, ball, home, away };
  requestAnimationFrame(frame);
}

boot();
