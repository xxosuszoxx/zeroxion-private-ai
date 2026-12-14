const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const root = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';
const npx = isWin ? 'npx.cmd' : 'npx';
function run(command, args, cwd = root) {
  console.log(`\n> ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, { cwd, stdio: 'inherit', shell: isWin });
  if (result.status !== 0) process.exit(result.status || 1);
}

// 1. Build the actual Zeroxion desktop app as an unpacked Windows payload.
run(npx, ['electron-builder', '--win', 'dir', '--config', 'build/app-payload.yml']);

// 2. Embed that payload into the separate dark-mode setup application.
const builtPayload = path.join(root, 'dist-payload', 'win-unpacked');
const targetPayload = path.join(root, 'installer-app', 'payload');
if (!fs.existsSync(path.join(builtPayload, 'Zeroxion Private AI.exe'))) {
  throw new Error('The application payload was not created. Check the app build output above.');
}
fs.rmSync(targetPayload, { recursive: true, force: true });
fs.cpSync(builtPayload, targetPayload, { recursive: true });

// Keep the nested application archive opaque while the portable bootstrapper
// is being packaged. Some portable extraction paths can expand a nested file
// named exactly `app.asar` into a directory. The installer restores its name
// during installation, so the installed Electron app keeps its normal layout.
const resourcesDir = path.join(targetPayload, 'resources');
const appAsar = path.join(resourcesDir, 'app.asar');
const stagedAppAsar = path.join(resourcesDir, 'app.asar.payload');
if (!fs.existsSync(appAsar) || !fs.statSync(appAsar).isFile()) {
  throw new Error(`Expected a regular app.asar file at: ${appAsar}`);
}
if (fs.existsSync(stagedAppAsar)) {
  fs.rmSync(stagedAppAsar, { recursive: true, force: true });
}
fs.renameSync(appAsar, stagedAppAsar);
console.log('Staged nested app.asar as resources/app.asar.payload for portable packaging.');

// 3. Install the bootstrapper's own Electron runtime, then package it as one portable EXE.
const installerNodeModules = path.join(root, 'installer-app', 'node_modules');
if (!fs.existsSync(path.join(installerNodeModules, 'electron', 'dist', 'electron.exe'))) {
  run(npmCommand(), ['install', '--no-audit', '--no-fund'], path.join(root, 'installer-app'));
}
run(npx, ['electron-builder', '--win', 'portable', '--projectDir', 'installer-app']);
console.log('\nSetup build completed. Look inside dist-installer for the Zeroxion setup EXE.');
function npmCommand() { return isWin ? 'npm.cmd' : 'npm'; }
