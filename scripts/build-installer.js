const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const installerDir = path.join(root, 'installer-app');
const payloadDir = path.join(installerDir, 'payload');
const distDir = path.join(root, 'dist');
const isWin = process.platform === 'win32';
const npx = isWin ? 'npx.cmd' : 'npx';

function run(args, cwd = root) {
  console.log(`\n> ${npx} ${args.join(' ')}`);
  const result = spawnSync(npx, args, {
    cwd,
    stdio: 'inherit',
    shell: isWin
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}

function main() {
  const rootPackage = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const version = rootPackage.version;
  const nativeSetupName = `Zeroxion_Private_AI_V${version}_windowsx64.exe`;
  const nativeSetupPath = path.join(distDir, nativeSetupName);

  console.log('\n[1/4] Building the standard Electron Builder NSIS installer...');
  run(['electron-builder', '--win', 'nsis']);

  if (!fs.existsSync(nativeSetupPath) || !fs.statSync(nativeSetupPath).isFile()) {
    throw new Error(`Native NSIS setup was not produced: ${nativeSetupPath}`);
  }

  console.log('\n[2/4] Embedding the native NSIS installer into the custom HTML setup...');
  fs.mkdirSync(payloadDir, { recursive: true });
  for (const entry of fs.readdirSync(payloadDir)) {
    fs.rmSync(path.join(payloadDir, entry), { recursive: true, force: true });
  }
  fs.copyFileSync(nativeSetupPath, path.join(payloadDir, nativeSetupName));

  console.log('\n[3/4] Installing the custom installer runtime dependencies...');
  const npm = isWin ? 'npm.cmd' : 'npm';
  const installDeps = spawnSync(npm, ['install', '--no-audit', '--no-fund'], {
    cwd: installerDir,
    stdio: 'inherit',
    shell: isWin
  });
  if (installDeps.error) throw installDeps.error;
  if (installDeps.status !== 0) process.exit(installDeps.status || 1);

  console.log('\n[4/4] Building the branded Electron installer UI...');
  run(['electron-builder', '--projectDir', installerDir, '--win', 'portable']);

  console.log('\nBuild completed.');
  console.log(`Custom installer: ${path.join(root, 'dist-installer', `Zeroxion_Private_AI_Setup_V${version}.exe`)}`);
  console.log('The custom HTML window drives the embedded NSIS installer silently.');
}

try {
  main();
} catch (error) {
  console.error('\nInstaller build failed:', error.message);
  process.exit(1);
}
