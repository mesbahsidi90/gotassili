import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * app.json, plus one setting for the website build: `npm run web:build` serves the web app
 * under /app on gotassili.com (the landing page is the site's root). The phone app is unchanged.
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const base = process.env.GOTASSILI_WEB_BASE;
  if (!base) return config as ExpoConfig;
  return { ...config, experiments: { ...config.experiments, baseUrl: base } } as ExpoConfig;
};
