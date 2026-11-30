const { expect, test } = require('@jest/globals');
const { configureAppBuildGradle } = require('../../plugins/withCampusOpsReleaseSigning.cjs');

const gradleTemplate = `
android {
    signingConfigs {
        debug {
            storeFile file('debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }
    buildTypes {
        debug {
            signingConfig signingConfigs.debug
        }
        release {
            signingConfig signingConfigs.debug
            minifyEnabled false
        }
    }
}
`;

test('release builds use the private environment-backed signing config', () => {
  const configured = configureAppBuildGradle(gradleTemplate);

  expect(configured).toContain('CAMPUSOPS_RELEASE_STORE_FILE');
  expect(configured).toContain('CAMPUSOPS_RELEASE_STORE_PASSWORD');
  expect(configured).toContain('CAMPUSOPS_RELEASE_KEY_ALIAS');
  expect(configured).toContain('CAMPUSOPS_RELEASE_KEY_PASSWORD');
  expect(configured).toContain('Missing Android release signing environment variables');
  expect(configured).toMatch(/release \{\s*signingConfig signingConfigs\.campusOpsRelease/);
  expect(configured).toMatch(/debug \{\s*signingConfig signingConfigs\.debug/);
});

test('release signing modification is idempotent', () => {
  const configuredOnce = configureAppBuildGradle(gradleTemplate);

  expect(configureAppBuildGradle(configuredOnce)).toBe(configuredOnce);
});

test('unsupported Expo Gradle templates fail explicitly', () => {
  expect(() => configureAppBuildGradle('android {}')).toThrow(
    'Expo Android Gradle template is missing expected signing blocks.',
  );
});
