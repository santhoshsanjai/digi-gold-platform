
import type { ExpoConfig } from 'expo/config'

/**
 * One codebase, one app per client.
 */
// test
const config: ExpoConfig = {
  name: process.env.APP_NAME ?? 'Digi Gold',
  slug: process.env.APP_SLUG ?? 'digi-gold',
  version: '0.1.0',
  orientation: 'portrait',
  scheme: process.env.APP_SCHEME ?? 'digigold',
  userInterfaceStyle: 'automatic',

  ios: {
    supportsTablet: false,
    bundleIdentifier: process.env.APP_ID ?? 'com.example.digigold',
  },

  android: {
    package: process.env.APP_ID ?? 'com.example.digigold',
  },

  web: {
    bundler: 'metro',
    output: 'single',
  },

  plugins: ['expo-router', 'expo-secure-store'],

  experiments: {
    typedRoutes: false,
  },

  extra: {
    eas: {
      projectId: '260da36e-a99a-48cd-887c-acdc6ead4411',
    },
  },
}

export default config
