// Usage: node scripts/stills.mjs 40 200 330 ...   (renders PNG stills into out/stills/)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const frames = process.argv.slice(2).map(Number);
const candidates = [
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
  '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',
];
const browserExecutable = candidates.find((p) => fs.existsSync(p)) ?? null;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const chromiumOptions = {gl: 'angle'};
const comp = await selectComposition({serveUrl, id: 'AirlockFilm', chromiumOptions, browserExecutable});
for (const frame of frames) {
  const out = `out/stills/f${String(frame).padStart(4, '0')}.png`;
  const t = Date.now();
  await renderStill({composition: comp, serveUrl, frame, output: out, chromiumOptions, browserExecutable, timeoutInMS: 120000});
  console.log(out, ((Date.now() - t) / 1000).toFixed(1) + 's');
}
