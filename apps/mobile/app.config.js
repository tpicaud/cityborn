require('dotenv').config();
const { mobileBuildConfig } = require('./config/build');

const IS_DEVELOPMENT = mobileBuildConfig.appVariant === 'development';
const IS_STAGING = mobileBuildConfig.appVariant === 'staging';
const invitationHost = IS_STAGING
  ? 'staging.cityborn.app'
  : mobileBuildConfig.appVariant === 'production'
    ? 'cityborn.app'
    : undefined;

const getUniqueIdentifier = () => {
  if (IS_DEVELOPMENT) return 'com.app.cityborn.dev';
  if (IS_STAGING) return 'com.app.cityborn.staging';
  return 'com.app.cityborn';
};

const locationUsageDescription = 'On n’utilise pas ta position pour l’instant.';

const getAppName = () => {
  if (IS_DEVELOPMENT) return 'Cityborn (Dev)';
  if (IS_STAGING) return 'Cityborn (Staging)';
  return 'Cityborn';
};

export default {
  expo: {
    name: getAppName(),
    owner: 'cityborn',
    slug: 'cityborn',
    scheme: 'cityborn',
    version: '0.4.2',
    orientation: 'portrait',
    userInterfaceStyle: 'light',
    icon: './assets/stores/icons/universal_icon.png',
    newArchEnabled: true,

    android: {
      package: getUniqueIdentifier(),
      intentFilters: invitationHost
        ? [
            {
              action: 'VIEW',
              autoVerify: true,
              category: ['BROWSABLE', 'DEFAULT'],
              data: [
                {
                  scheme: 'https',
                  host: invitationHost,
                  pathPrefix: '/session/multi/',
                },
              ],
            },
          ]
        : [],
      adaptiveIcon: {
        foregroundImage:
          './assets/stores/icons/android_adaptive_icon_foreground.png',
        backgroundImage:
          './assets/stores/icons/android_adaptive_icon_background.png',
      },
      predictiveBackGestureEnabled: false,
      userInterfaceStyle: 'light',
      config: {
        googleMaps: {
          apiKey: mobileBuildConfig.googleMapsAndroidApiKey,
        },
      },
    },

    ios: {
      bundleIdentifier: getUniqueIdentifier(),
      associatedDomains: invitationHost ? [`applinks:${invitationHost}`] : [],
      supportsTablet: true,
      userInterfaceStyle: 'light',
      usesAppleSignIn: true,
      infoPlist: {
        CFBundleDevelopmentRegion: 'fr',
        ITSAppUsesNonExemptEncryption: false,
        NSLocationWhenInUseUsageDescription: locationUsageDescription,
      },
    },

    locales: {
      fr: {
        ios: { NSLocationWhenInUseUsageDescription: locationUsageDescription },
      },
    },

    extra: {
      eas: {
        projectId: '2e929dee-4003-47f1-8aac-8d2b06f5dc6f',
      },
      storeUrls: {
        ios: 'https://apps.apple.com/app/id6745219519',
        android:
          'https://play.google.com/store/apps/details?id=com.app.cityborn',
      },
    },

    updates: {
      url: 'https://u.expo.dev/2e929dee-4003-47f1-8aac-8d2b06f5dc6f',
    },

    runtimeVersion: {
      policy: 'appVersion',
    },

    scripts: {
      dev: 'APP_VARIANT=development npx expo start',
    },

    plugins: [
      'expo-router',
      'expo-font',
      'expo-image',
      'expo-secure-store',
      'expo-web-browser',
      ['./expo-plugins/withGradleProperties'],
      ['expo-apple-authentication'],
      [
        'expo-build-properties',
        {
          android: {
            compileSdkVersion: 36,
            targetSdkVersion: 36,
            buildToolsVersion: '36.0.0',
          },
          ios: {},
        },
      ],
      [
        'expo-splash-screen',
        {
          image: './assets/stores/icons/universal_splash_icon.png',
          resizeMode: 'contain',
          imageWidth: 192,
          backgroundColor: '#003D7A',
        },
      ],
      [
        'expo-navigation-bar',
        {
          style: 'dark',
          hidden: false,
        },
      ],
      [
        'react-native-nitro-google-signin',
        {
          iosUrlScheme:
            'com.googleusercontent.apps.871572964929-iajpene5iktr5isun4sg6dqnjri8po0p',
        },
      ],
      [
        'react-native-maps',
        {
          iosGoogleMapsApiKey: mobileBuildConfig.googleMapsIosApiKey,
          androidGoogleMapsApiKey: mobileBuildConfig.googleMapsAndroidApiKey,
        },
      ],
      '@react-native-community/datetimepicker',
    ],

    experiments: {
      typedRoutes: true,
      reactCompiler: true,
      autolinkingModuleResolution: true,
    },
  },
};
