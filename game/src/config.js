// config.js — semua angka penyeimbang dan identitas tim Liga Nusantara.
// Satu-satunya tempat angka-angka game didefinisikan; file lain mengimpor dari sini.

export const CANVAS_W = 960;
export const CANVAS_H = 640;
export const HUD_H = 56;

// Lapangan (area hijau tempat bola dan pemain bergerak).
export const PITCH = { x: 40, y: 76, w: 880, h: 544 };
export const GOAL_MOUTH = 120; // tinggi mulut gawang, px
export const GOAL_DEPTH = 22; // kedalaman gawang di luar garis, px
export const MATCH_SECONDS = 120; // durasi pertandingan: 2 menit

export const HOME = {
  name: 'GARUDA FC',
  short: 'GRD',
  shirt: '#d7263d',
  trim: '#ffffff',
  shorts: '#7f1d2d',
  attackDir: 1, // menyerang ke kanan
};

export const AWAY = {
  name: 'KOMODO FC',
  short: 'KMD',
  shirt: '#2563eb',
  trim: '#ffffff',
  shorts: '#1e3a8a',
  attackDir: -1, // menyerang ke kiri
};

// Formasi 5v5: posisi relatif (0..1 dari lebar/tinggi lapangan), dari sisi tim sendiri.
export const FORMATION = [
  { role: 'GK', x: 0.06, y: 0.5 },
  { role: 'DF', x: 0.28, y: 0.28 },
  { role: 'DF', x: 0.28, y: 0.72 },
  { role: 'FW', x: 0.58, y: 0.3 },
  { role: 'FW', x: 0.58, y: 0.7 },
];

export const PLAYER_R = 13;
export const BALL_R = 7;
export const WALK_SPEED = 175;
export const SPRINT_SPEED = 252;
export const SPRINT_DRAIN = 32; // stamina per detik saat sprint
export const STAMINA_REGEN = 14; // stamina per detik saat tidak sprint
export const CONTROL_R = 30; // jarak pemain ke bola agar bisa menendang
export const PASS_SPEED = 430;
export const SHOT_SPEED = 640;
export const SHOT_LIFT = 150; // kecepatan awal ketinggian tembakan melambung
export const BALL_FRICTION = 0.62; // redaman per detik (eksponensial)
export const GOAL_CELEBRATE_S = 2.6;
export const KICKOFF_PAUSE_S = 0.9;
