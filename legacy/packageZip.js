// Builds the OLD no-install zip (needs Node.js on the computer) in dist/.
// The desktop app is built with `npm run dist` instead.
// Only files on the INCLUDE list go in, so .env, presets, settings, logs,
// samples (serial number, token) and the PixelFlow manual never ship.
//
// Run: npm run package:legacy

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const NAME = 'mvr-presets-node';
const INCLUDE = [
  'legacy/README.md',
  'legacy/.env.example',
  'legacy/start.command',
  'legacy/start.bat',
  'package.json',
  'server.js',
  'src',
  'public',
  'tools/probeMvr.js',
  'tools/testPlanner.js',
];

const { version } = require(path.join(ROOT, 'package.json'));
const distDir = path.join(ROOT, 'dist');
const stageDir = path.join(distDir, NAME);
const zipPath = path.join(distDir, `${NAME}-${version}.zip`);

fs.rmSync(stageDir, { recursive: true, force: true });
fs.rmSync(zipPath, { force: true });
fs.mkdirSync(stageDir, { recursive: true });

for (const rel of INCLUDE) {
  const src = path.join(ROOT, rel);
  if (!fs.existsSync(src)) throw new Error(`Missing ${rel}`);
  fs.cpSync(src, path.join(stageDir, rel), { recursive: true });
}
fs.chmodSync(path.join(stageDir, 'legacy', 'start.command'), 0o755);

// zip keeps the executable bit on start.command so it double-clicks on a Mac.
execFileSync('zip', ['-r', '-X', '-q', zipPath, NAME], { cwd: distDir });
fs.rmSync(stageDir, { recursive: true, force: true });

const kb = Math.round(fs.statSync(zipPath).size / 1024);
console.log(`Built ${path.relative(ROOT, zipPath)} (${kb} KB)`);
