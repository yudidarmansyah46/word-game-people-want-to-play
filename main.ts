// Tidewords — hand-in program for the make.fun word-game bounty.
// Node 22, standard library only. It gathers this repository's game/
// and screenshots/ into the output directory and writes the dossier
// there with the vendored make.fun library, so the judge reads exactly
// the game that ships.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function requireDir(path, label) {
  if (!existsSync(path)) throw new Error(`${label} is missing: ${path}`);
}

requireDir(join(repoRoot, "game"), "game/");
requireDir(join(repoRoot, "game", "index.html"), "game/index.html");
requireDir(join(repoRoot, "screenshots"), "screenshots/");

const shots = readdirSync(join(repoRoot, "screenshots")).filter((name) => !name.startsWith("."));
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`screenshots/ must hold 3 or 4 images, found ${shots.length}`);
}

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });
cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);

console.log(`Tidewords handed in: ${shots.length} screenshots, dossier ${dossier.length} bytes -> ${outputDir}`);
