// Neon Apex Circuit entrypoint: gathers the game and its screenshots, then
// asks the vendor dossier builder to produce the submission dossier.
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outputDir, { recursive: true });

const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: {
    max: 4,
    max_bytes: 262144,
  },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(relative: string): void {
  cpSync(join(repoRoot, relative), join(outputDir, relative), {
    recursive: true,
  });
}

copyIntoOutput('game');
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
const localShots = join(repoRoot, 'screenshots');
if (existsSync(localShots)) {
  copyIntoOutput('screenshots');
  if (readdirSync(localShots).length === 0) {
    console.warn('warning: screenshots directory is empty; building without shots');
  }
} else {
  console.warn('warning: screenshots directory missing; building without shots');
}

const dossierPath = join(outputDir, 'dossier.json');
try {
  writeFileSync(dossierPath, buildDossier(outputDir, limits));
  const written = statSync(dossierPath).size;
  console.log(`dossier ready: ${written} bytes written to ${dossierPath}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier build failed: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
