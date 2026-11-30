const MARKER = '// CampusOps: configure private release signing.';

function configureAppBuildGradle(contents) {
  if (contents.includes(MARKER)) {
    return contents;
  }

  const buildTypesStart = contents.indexOf('\n    buildTypes {');
  const signingConfigsStart = contents.indexOf('\n    signingConfigs {');
  const signingConfigsEnd = contents.indexOf('\n    }\n    buildTypes {', signingConfigsStart);
  const releaseBlockStart = contents.indexOf('\n        release {', buildTypesStart);
  const releaseBlockEnd = contents.indexOf('\n        }', releaseBlockStart);
  const releaseDebugSigning = contents.indexOf(
    'signingConfig signingConfigs.debug',
    releaseBlockStart,
  );
  const androidBlockStart = contents.indexOf('\nandroid {');

  if (
    buildTypesStart < 0 ||
    signingConfigsStart < 0 ||
    signingConfigsEnd < 0 ||
    releaseBlockStart < 0 ||
    releaseBlockEnd < 0 ||
    releaseDebugSigning < releaseBlockStart ||
    releaseDebugSigning > releaseBlockEnd ||
    androidBlockStart < 0
  ) {
    throw new Error('Expo Android Gradle template is missing expected signing blocks.');
  }

  const signingValidation = `${MARKER}
def campusOpsReleaseStoreFile = System.getenv("CAMPUSOPS_RELEASE_STORE_FILE")
def campusOpsReleaseStorePassword = System.getenv("CAMPUSOPS_RELEASE_STORE_PASSWORD")
def campusOpsReleaseKeyAlias = System.getenv("CAMPUSOPS_RELEASE_KEY_ALIAS")
def campusOpsReleaseKeyPassword = System.getenv("CAMPUSOPS_RELEASE_KEY_PASSWORD")

gradle.taskGraph.whenReady { taskGraph ->
    if (taskGraph.allTasks.any { it.name.toLowerCase().contains("release") }) {
        def missingSigningValues = [
            "CAMPUSOPS_RELEASE_STORE_FILE": campusOpsReleaseStoreFile,
            "CAMPUSOPS_RELEASE_STORE_PASSWORD": campusOpsReleaseStorePassword,
            "CAMPUSOPS_RELEASE_KEY_ALIAS": campusOpsReleaseKeyAlias,
            "CAMPUSOPS_RELEASE_KEY_PASSWORD": campusOpsReleaseKeyPassword
        ].findAll { name, value -> !value }.keySet()
        if (!missingSigningValues.isEmpty()) {
            throw new GradleException(
                "Missing Android release signing environment variables: \${missingSigningValues.join(', ')}"
            )
        }
    }
}
`;

  const releaseSigningConfig = `
        campusOpsRelease {
            storeFile file(campusOpsReleaseStoreFile ?: "missing-release-signing-key.jks")
            storePassword campusOpsReleaseStorePassword ?: ""
            keyAlias campusOpsReleaseKeyAlias ?: ""
            keyPassword campusOpsReleaseKeyPassword ?: ""
        }`;

  const withSigningConfig =
    contents.slice(0, signingConfigsEnd) +
    releaseSigningConfig +
    contents.slice(signingConfigsEnd);
  const withReleaseSigning =
    withSigningConfig.slice(0, androidBlockStart) +
    signingValidation +
    withSigningConfig.slice(androidBlockStart);
  const configuredBuildTypesStart = withReleaseSigning.indexOf('\n    buildTypes {');
  const configuredReleaseBlockStart = withReleaseSigning.indexOf(
    '\n        release {',
    configuredBuildTypesStart,
  );
  const releaseSigningIndex = withReleaseSigning.indexOf(
    'signingConfig signingConfigs.debug',
    configuredReleaseBlockStart,
  );

  if (configuredReleaseBlockStart < 0 || releaseSigningIndex < configuredReleaseBlockStart) {
    throw new Error('Expo Android release build type is missing its signingConfig.');
  }

  return (
    withReleaseSigning.slice(0, releaseSigningIndex) +
    'signingConfig signingConfigs.campusOpsRelease' +
    withReleaseSigning.slice(releaseSigningIndex + 'signingConfig signingConfigs.debug'.length)
  );
}

function withCampusOpsReleaseSigning(config) {
  const { withAppBuildGradle } = require('expo/config-plugins');

  return withAppBuildGradle(config, (config) => {
    config.modResults.contents = configureAppBuildGradle(config.modResults.contents);
    return config;
  });
}

module.exports = withCampusOpsReleaseSigning;
module.exports.configureAppBuildGradle = configureAppBuildGradle;
