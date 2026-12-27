#!/usr/bin/env node
// Buduje katalog dist/ z plikami strony do publikacji (np. na Netlify).
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'dist');
const FILES = ['index.html', 'styles.css', 'app.js', '.nojekyll'];
const DIRS = ['data', 'assets'];

await fs.rm(OUT, { recursive: true, force: true });
await fs.mkdir(OUT, { recursive: true });

for (const file of FILES) {
  await fs.copyFile(path.join(ROOT, file), path.join(OUT, file));
}
for (const dir of DIRS) {
  await fs.cp(path.join(ROOT, dir), path.join(OUT, dir), { recursive: true });
}

console.log('Zbudowano dist/');
