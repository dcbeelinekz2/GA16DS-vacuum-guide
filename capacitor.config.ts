import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ru.nissan.primera.ga16ds',
  appName: 'Primera GA16DS',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#F5F6F8',
    allowMixedContent: false,
  },
};

export default config;
