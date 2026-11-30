const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const repositoryRoot = path.resolve(path.dirname(require.resolve('./prebuild-android.cjs')), '..');
const androidRoot = path.join(repositoryRoot, 'android');

function run(command, args, workingDirectory, label) {
  const result = spawnSync(command, args, {
    cwd: workingDirectory,
    stdio: 'inherit',
    windowsHide: true,
  });

  if (result.error) {
    throw new Error(`${label}: ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(`${label} exited with status ${result.status}`);
  }
}

function hasMainApplication(directory) {
  if (!fs.existsSync(directory)) {
    return false;
  }
  return fs.readdirSync(directory, { withFileTypes: true }).some((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      return hasMainApplication(entryPath);
    }
    return /^MainApplication\.(java|kt)$/.test(entry.name);
  });
}

function seedAndroidTemplate() {
  if (fs.existsSync(androidRoot)) {
    if (hasMainApplication(path.join(androidRoot, 'app', 'src', 'main', 'java'))) {
      return;
    }
    if (fs.readdirSync(androidRoot).length > 0) {
      throw new Error(
        'The existing android/ project has no MainApplication source. Inspect it before regenerating.',
      );
    }
    fs.rmdirSync(androidRoot);
  }

  const expoPackage = require.resolve('expo/package.json', { paths: [repositoryRoot] });
  const templateArchive = path.join(path.dirname(expoPackage), 'template.tgz');
  if (!fs.existsSync(templateArchive)) {
    throw new Error(`Expo SDK template archive is missing: ${templateArchive}`);
  }
  const temporaryBase = path.join(repositoryRoot, 'node_modules', '.cache');
  fs.mkdirSync(temporaryBase, { recursive: true });
  const temporaryDirectory = fs.mkdtempSync(
    path.join(temporaryBase, 'campusops-android-template-'),
  );
  try {
    run(
      process.platform === 'win32' ? 'tar.exe' : 'tar',
      [
        '-xzf',
        templateArchive,
        '-C',
        temporaryDirectory,
        '--strip-components=1',
        'package/android',
      ],
      repositoryRoot,
      'Extract Expo Android template',
    );
    const sourceAndroid = path.join(temporaryDirectory, 'android');
    if (!hasMainApplication(path.join(sourceAndroid, 'app', 'src', 'main', 'java'))) {
      throw new Error('The installed Expo template does not contain MainApplication.');
    }
    fs.renameSync(sourceAndroid, androidRoot);
  } finally {
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  }
}

function main() {
  seedAndroidTemplate();
  const expoCli = require.resolve('expo/bin/cli', { paths: [repositoryRoot] });
  run(
    process.execPath,
    [expoCli, 'prebuild', '--platform', 'android', '--no-install', '--no-clean'],
    repositoryRoot,
    'Expo Android prebuild',
  );
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error(`Android prebuild failed: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}

module.exports = { hasMainApplication, seedAndroidTemplate };
