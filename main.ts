// main.ts — program penyerahan entri (Node 22 stdlib-only).
// Menyalin game/ + screenshots/ dari repo ini ke /output (atau MAKEFUN_OUTPUT_DIR)
// dan menulis /output/dossier.json via buildDossier dari vendor/makefun-game.ts.
// Deterministik: dua run menulis byte yang identik.
// Sumber dibaca dari MAKEFUN_BOT_DIR bila ada, kalau tidak dari folder file ini.
// Output SELALU ke path absolut MAKEFUN_OUTPUT_DIR || /output (bukan via MAKEFUN_BOT_DIR).

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = process.env.MAKEFUN_BOT_DIR || fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Bersihkan hasil run sebelumnya di dalam folder output agar run kedua
// byte-identik dengan run pertama (tidak ada file basi yang tertinggal).
rmSync(join(out, 'game'), { recursive: true, force: true });
rmSync(join(out, 'screenshots'), { recursive: true, force: true });
rmSync(join(out, 'dossier.json'), { force: true });
mkdirSync(out, { recursive: true });

cpSync(join(repoRoot, 'game'), join(out, 'game'), { recursive: true });
console.log('game/ copied to ' + join(out, 'game'));
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(
    join(out, 'dossier.json'),
    buildDossier(out, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      game_max_files: 993,
      game_max_bytes: 50331648,
      game_path_max_bytes: 1000,
    }),
  );
  console.log('dossier.json written to ' + join(out, 'dossier.json'));
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
