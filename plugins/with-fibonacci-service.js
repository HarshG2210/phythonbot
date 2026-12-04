const fs = require('node:fs');
const path = require('node:path');
const {
  withAndroidManifest,
  withAppBuildGradle,
  withDangerousMod,
  withGradleProperties,
  withProjectBuildGradle,
} = require('expo/config-plugins');

const chaquopyVersion = '17.2.0';

function addClasspath(contents) {
  if (contents.includes('com.chaquo.python:gradle:')) {
    return contents;
  }

  const dependencies = /(buildscript\s*\{[\s\S]*?dependencies\s*\{)/;
  if (!dependencies.test(contents)) {
    throw new Error('Could not find buildscript dependencies in android/build.gradle.');
  }

  return contents.replace(
    dependencies,
    `$1\n    classpath("com.chaquo.python:gradle:${chaquopyVersion}")`,
  );
}

function configureAppGradle(contents) {
  if (!contents.includes('apply plugin: "com.chaquo.python"')) {
    const applicationPlugin = /apply plugin: ["']com\.android\.application["']/;
    if (!applicationPlugin.test(contents)) {
      throw new Error('Could not find the Android application plugin in app/build.gradle.');
    }
    contents = contents.replace(
      applicationPlugin,
      '$&\napply plugin: "com.chaquo.python"',
    );
  }

  if (!contents.includes('minSdkVersion 24')) {
    const minSdk = /minSdkVersion rootProject\.ext\.minSdkVersion/;
    if (minSdk.test(contents)) {
      contents = contents.replace(minSdk, 'minSdkVersion 24');
    } else {
      const defaultConfig = /(defaultConfig\s*\{)/;
      if (!defaultConfig.test(contents)) {
        throw new Error('Could not find defaultConfig in app/build.gradle.');
      }
      contents = contents.replace(defaultConfig, '$1\n        minSdkVersion 24');
    }
  }

  if (!contents.includes('abiFilters "arm64-v8a", "x86_64"')) {
    const defaultConfig = /(defaultConfig\s*\{)/;
    if (!defaultConfig.test(contents)) {
      throw new Error('Could not find defaultConfig in app/build.gradle.');
    }
    contents = contents.replace(
      defaultConfig,
      '$1\n        ndk { abiFilters "arm64-v8a", "x86_64" }',
    );
  }

  if (!contents.includes('chaquopy {')) {
    const dependencies = /\ndependencies\s*\{/;
    if (!dependencies.test(contents)) {
      throw new Error('Could not find dependencies in app/build.gradle.');
    }
    contents = contents.replace(
      dependencies,
      '\nchaquopy {\n    defaultConfig { version = "3.13" }\n}\n$&',
    );
  }

  return contents;
}

function withFibonacciService(config) {
  const appPackage = config.android && config.android.package;
  if (!appPackage) {
    throw new Error('Set expo.android.package to install the foreground service.');
  }

  config = withProjectBuildGradle(config, (modConfig) => {
    modConfig.modResults.contents = addClasspath(modConfig.modResults.contents);
    return modConfig;
  });

  config = withAppBuildGradle(config, (modConfig) => {
    modConfig.modResults.contents = configureAppGradle(modConfig.modResults.contents);
    return modConfig;
  });

  config = withGradleProperties(config, (modConfig) => {
    const architectures = modConfig.modResults.find(
      (entry) => entry.type === 'property' && entry.key === 'reactNativeArchitectures',
    );
    if (architectures) {
      architectures.value = 'arm64-v8a,x86_64';
    } else {
      modConfig.modResults.push({
        type: 'property',
        key: 'reactNativeArchitectures',
        value: 'arm64-v8a,x86_64',
      });
    }
    return modConfig;
  });

  config = withAndroidManifest(config, (modConfig) => {
    const manifest = modConfig.modResults.manifest;
    const permissions = manifest['uses-permission'] ?? [];
    const requiredPermissions = [
      'android.permission.FOREGROUND_SERVICE',
      'android.permission.FOREGROUND_SERVICE_SPECIAL_USE',
      'android.permission.POST_NOTIFICATIONS',
    ];

    for (const permission of requiredPermissions) {
      if (!permissions.some((entry) => entry.$['android:name'] === permission)) {
        permissions.push({ $: { 'android:name': permission } });
      }
    }
    manifest['uses-permission'] = permissions;

    const application = manifest.application[0];
    application.service = application.service ?? [];
    const serviceName = `${appPackage}.FibonacciForegroundService`;
    if (!application.service.some((entry) => entry.$['android:name'] === serviceName)) {
      application.service.push({
        $: {
          'android:name': serviceName,
          'android:exported': 'false',
          'android:foregroundServiceType': 'specialUse',
        },
        property: [
          {
            $: {
              'android:name': 'android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE',
              'android:value': 'Runs a user-started Fibonacci calculation using embedded Python.',
            },
          },
        ],
      });
    }

    return modConfig;
  });

  config = withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const source = path.join(
        modConfig.modRequest.projectRoot,
        'modules',
        'fib-service',
        'python',
        'fibonacci.py',
      );
      const destination = path.join(
        modConfig.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
        'python',
        'fibonacci.py',
      );

      if (!fs.existsSync(source)) {
        throw new Error(`Missing Chaquopy source file: ${source}`);
      }

      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.copyFileSync(source, destination);

      const serviceSource = path.join(
        modConfig.modRequest.projectRoot,
        'modules',
        'fib-service',
        'android',
        'app',
        'FibonacciForegroundService.kt',
      );
      const serviceDestination = path.join(
        modConfig.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
        'java',
        ...appPackage.split('.'),
        'FibonacciForegroundService.kt',
      );
      if (!fs.existsSync(serviceSource)) {
        throw new Error(`Missing foreground service source file: ${serviceSource}`);
      }
      fs.mkdirSync(path.dirname(serviceDestination), { recursive: true });
      fs.copyFileSync(serviceSource, serviceDestination);

      const wrapperProperties = path.join(
        modConfig.modRequest.platformProjectRoot,
        'gradle',
        'wrapper',
        'gradle-wrapper.properties',
      );
      if (fs.existsSync(wrapperProperties)) {
        const contents = fs.readFileSync(wrapperProperties, 'utf8');
        fs.writeFileSync(
          wrapperProperties,
          contents.replace(/^networkTimeout=\d+$/m, 'networkTimeout=120000'),
        );
      }

      return modConfig;
    },
  ]);

  return config;
}

module.exports = withFibonacciService;
