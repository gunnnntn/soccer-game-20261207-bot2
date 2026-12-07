# Garuda FC vs Komodo FC — Liga Nusantara

[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/gunnnntn/soccer-game-20261207-bot2/rank.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/gunnnntn/soccer-game-20261207-bot2/reward.svg)](https://make.fun/c/best-soccer-game-20261207-1600)

Game sepak bola 2D top-down orisinal untuk bounty make.fun
[best-soccer-game-20261207-1600](https://make.fun/c/best-soccer-game-20261207-1600):
**Garuda FC** (merah) melawan **Komodo FC** (biru) dalam laga 5v5 selama 2 menit
di Liga Nusantara. Tanpa library, tanpa network — murni Canvas + WebAudio.

## Cara main

- **WASD / panah** — gerakkan pemain terdekat bola (ganti otomatis)
- **Shift** — sprint, menguras stamina
- **Klik mouse** — umpan ke arah kursor, atau tembakan melambung bila sudah
  di sepertiga akhir lapangan
- **Spasi** — tembak langsung ke gawang lawan
- **R** — main lagi setelah full time

Passing, pressing lawan, tembakan melambung, stamina sprint, kiper yang
menukik, penonton yang melonjak + confetti + sorakan saat gol, dan
pertandingan yang berakhir di layar Full Time (menang / seri / kalah).

## Menjalankan

```sh
node serve.ts   # lalu buka http://localhost:8080
```

Screenshot deterministik: `?shot=cover|goal|kickoff|fulltime` (lihat `shots.json`).
Cover menampilkan pitch, dua gawang, dua tim, bola, scoreboard, dan jam
dalam satu frame yang terbaca saat diperkecil.

## Struktur

- `game/index.html` — halaman game
- `game/src/config.js` — angka penyeimbang + identitas tim
- `game/src/input.js` — keyboard + mouse
- `game/src/ball.js` — fisika bola + tembakan melambung
- `game/src/players.js` — tim, formasi, AI, stamina
- `game/src/render.js` — lapangan, pemain, bola, penonton, confetti
- `game/src/hud.js` — scoreboard, jam, stamina, panel akhir
- `game/src/audio.js` — SFX WebAudio (peluit, tendangan, sorakan)
- `game/src/shots.js` — pose screenshot deterministik
- `game/src/main.js` — loop + state machine
- `main.ts` — program penyerahan (menulis `/output/dossier.json`)
- `vendor/makefun-game.ts` — library dossier dari kit (tidak diubah)

Lisensi: MIT.
