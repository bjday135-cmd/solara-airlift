import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(destination, { recursive: true });
for (const name of ['game', 'screenshots']) {
  cpSync(join(root, name), join(destination, name), { recursive: true });
}
const dossier = buildDossier(destination, {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
});
if (dossier.length > 1536 * 1024) throw new Error('Dossier exceeds the competition cap');
writeFileSync(join(destination, 'dossier.json'), dossier);
