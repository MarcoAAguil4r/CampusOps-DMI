const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const repositoryRoot = path.resolve(path.dirname(require.resolve('./package-android-release.cjs')), '..');
const signingVariables = [
  'CAMPUSOPS_RELEASE_STORE_FILE',
  'CAMPUSOPS_RELEASE_STORE_PASSWORD',
  'CAMPUSOPS_RELEASE_KEY_ALIAS',
  'CAMPUSOPS_RELEASE_KEY_PASSWORD',
];

function fail(message) {
  console.error(`Android release build failed: ${message}`);
  process.exitCode = 1;
}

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

function runBatch(batchFile, args, workingDirectory, label) {
  if (process.platform !== 'win32') {
    run(batchFile, args, workingDirectory, label);
    return;
  }

  const command = [
    'call',
    `"${batchFile}"`,
    ...args.map((argument) => `"${argument}"`),
  ].join(' ');
  const environment = {
    ...process.env,
    JAVA_TOOL_OPTIONS: [process.env.JAVA_TOOL_OPTIONS, '-Dfile.encoding=UTF-8']
      .filter(Boolean)
      .join(' '),
  };
  const result = spawnSync(
    process.env.ComSpec || 'cmd.exe',
    ['/d', '/c', command],
    {
      cwd: workingDirectory,
      env: environment,
      stdio: 'inherit',
      windowsHide: true,
      windowsVerbatimArguments: true,
    },
  );
  if (result.error) {
    throw new Error(`${label}: ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(`${label} exited with status ${result.status}`);
  }
}

function requireToolchain() {
  const sdkRoot = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
  if (!sdkRoot) {
    throw new Error('Set ANDROID_HOME or ANDROID_SDK_ROOT to the installed Android SDK.');
  }

  const requiredSdkPaths = [
    path.join(sdkRoot, 'platforms', 'android-35', 'android.jar'),
    path.join(sdkRoot, 'build-tools', '35.0.0'),
    path.join(sdkRoot, 'ndk', '27.1.12297006', 'source.properties'),
  ];
  const missingSdkPaths = requiredSdkPaths.filter((requiredPath) => !fs.existsSync(requiredPath));
  if (missingSdkPaths.length > 0) {
    throw new Error(`Android SDK components are missing: ${missingSdkPaths.join(', ')}`);
  }

  const javaCommand = process.env.JAVA_HOME
    ? path.join(process.env.JAVA_HOME, 'bin', process.platform === 'win32' ? 'java.exe' : 'java')
    : 'java';
  const javaVersion = spawnSync(javaCommand, ['-version'], { encoding: 'utf8', windowsHide: true });
  const versionOutput = `${javaVersion.stdout || ''}\n${javaVersion.stderr || ''}`;
  if (javaVersion.error || javaVersion.status !== 0 || !/version "17(?:\.|")/.test(versionOutput)) {
    throw new Error('This repository requires JDK 17. Set JAVA_HOME to a JDK 17 installation.');
  }

  const buildToolsDirectory = path.join(sdkRoot, 'build-tools', '35.0.0');
  const signerNames =
    process.platform === 'win32'
      ? ['apksigner.bat', 'apksigner.exe']
      : ['apksigner'];
  const apksigner = signerNames
    .map((name) => path.join(buildToolsDirectory, name))
    .find((candidate) => fs.existsSync(candidate));
  if (!apksigner) {
    throw new Error(`Android build-tools 35.0.0 must include apksigner in ${buildToolsDirectory}.`);
  }

  return { sdkRoot, apksigner };
}

function requireSigningInputs() {
  const missing = signingVariables.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Set the private signing values in the process environment: ${missing.join(', ')}`);
  }

  const keystorePath = process.env.CAMPUSOPS_RELEASE_STORE_FILE;
  if (!path.isAbsolute(keystorePath)) {
    throw new Error('CAMPUSOPS_RELEASE_STORE_FILE must be an absolute path outside the repository.');
  }
  if (!fs.existsSync(keystorePath)) {
    throw new Error('The configured Android release keystore does not exist.');
  }
}

function main() {
  requireSigningInputs();
  const { apksigner } = requireToolchain();

  run(
    process.execPath,
    [path.join(repositoryRoot, 'tools', 'prebuild-android.cjs')],
    repositoryRoot,
    'Expo Android prebuild',
  );

  const androidDirectory = path.join(repositoryRoot, 'android');
  const gradleWrapper =
    process.platform === 'win32'
      ? path.join(androidDirectory, 'gradlew.bat')
      : path.join(androidDirectory, 'gradlew');
  if (!fs.existsSync(gradleWrapper)) {
    throw new Error(`Expo did not generate the Android Gradle wrapper at ${gradleWrapper}.`);
  }

  runBatch(
    gradleWrapper,
    ['assembleRelease', '--max-workers=4', '--no-daemon'],
    androidDirectory,
    'Gradle assembleRelease',
  );

  const generatedApk = path.join(
    androidDirectory,
    'app',
    'build',
    'outputs',
    'apk',
    'release',
    'app-release.apk',
  );
  if (!fs.existsSync(generatedApk) || fs.statSync(generatedApk).size === 0) {
    throw new Error(`Gradle did not produce a non-empty APK at ${generatedApk}.`);
  }

  runBatch(
    apksigner,
    ['verify', '--verbose', '--print-certs', generatedApk],
    repositoryRoot,
    'APK signature verification',
  );

  const artifactDirectory = path.join(repositoryRoot, 'release', 'artifacts');
  const artifactPath = path.join(artifactDirectory, 'campusops-android-release.apk');
  fs.mkdirSync(artifactDirectory, { recursive: true });
  fs.copyFileSync(generatedApk, artifactPath);
  console.log(`Signed Android artifact: ${path.relative(repositoryRoot, artifactPath)}`);
}

try {
  main();
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
