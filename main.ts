// Lapangan Senja — the entry program (Node 22, standard library only).
// It hands the game in: every file under game/ and screenshots/ is copied
// into the output directory, then /output/dossier.json is written with the
// kit's buildDossier. The run is deterministic — the same repository files
// always produce the same output bytes — because nothing here reads the
// clock, the environment (other than MAKEFUN_OUTPUT_DIR), or any random
// source.
//
// Local run (outside the grader):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const root = resolve(import.meta.dirname ?? new URL('.', import.meta.url).pathname);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps for this competition: at most 4 screenshots of
// 256 KiB, a game tree of at most 993 entries / 48 MiB, and a dossier of
// at most 160 KiB of text. buildDossier refuses anything over them.
const DOSSIER_TEXT_LIMIT = 163840;
const SHOT_LIMIT = 4;
const SHOT_BYTES_LIMIT = 262144;
const GAME_ENTRIES_LIMIT = 993;
const GAME_BYTES_LIMIT = 50331648;

function copyTree(fromDir, toDir) {
  mkdirSync(toDir, { recursive: true });
  for (const entry of readdirSync(fromDir, { withFileTypes: true })) {
    const from = join(fromDir, entry.name);
    const to = join(toDir, entry.name);
    if (entry.isDirectory()) copyTree(from, to);
    else if (entry.isFile()) writeFileSync(to, readFileSync(from));
    else throw new Error(`cannot hand in ${from}: not a plain file or directory`);
  }
}

function fail(message) {
  console.error(`main.ts: ${message}`);
  process.exitCode = 1;
  throw new Error(message);
}

function main() {
  const gameDir = join(root, 'game');
  const shotsDir = join(root, 'screenshots');
  if (!existsSync(join(gameDir, 'index.html'))) fail('game/index.html is missing');
  if (!lstatSync(shotsDir).isDirectory()) fail('screenshots/ is missing');
  if (readdirSync(shotsDir).filter((n) => !n.startsWith('.')).length === 0) {
    fail('screenshots/ holds no image');
  }

  mkdirSync(outDir, { recursive: true });
  copyTree(gameDir, join(outDir, 'game'));
  copyTree(shotsDir, join(outDir, 'screenshots'));

  const dossier = buildDossier(outDir, {
    text_max_bytes: DOSSIER_TEXT_LIMIT,
    screenshots: { max: SHOT_LIMIT, max_bytes: SHOT_BYTES_LIMIT },
    game_max_files: GAME_ENTRIES_LIMIT,
    game_max_bytes: GAME_BYTES_LIMIT,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`main.ts: wrote ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
}

main();
