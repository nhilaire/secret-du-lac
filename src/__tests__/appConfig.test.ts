// T-01 / AC-15 support: identity, launcher names per language, landscape, immersive plugin, privacy.
const appJson = require('../../app.json');
const makeConfig = require('../../app.config.js');
const meta = require('../../factory-app.json');

describe('Expo config', () => {
  const config = makeConfig({ config: appJson.expo });
  const plugins = config.plugins.map((p: string | [string, unknown]) => (Array.isArray(p) ? p[0] : p));

  it('shows "Secret du Lac" under the icon in French and in English', () => {
    expect(meta.displayName).toBe('Secret du Lac');
    expect(config.name).toBe('Secret du Lac');
    expect(config.locales.fr.android.app_name).toBe('Secret du Lac');
    expect(config.locales.en.android.app_name).toBe('Secret du Lac');
  });

  it('is the package io.github.nhilaire.secretdulac', () => {
    expect(config.android.package).toBe('io.github.nhilaire.secretdulac');
    expect(config.slug).toBe('secret-du-lac');
  });

  it('runs in landscape, fullscreen, with release signing', () => {
    expect(config.orientation).toBe('landscape');
    expect(plugins).toContain('./plugins/with-fullscreen');
    expect(plugins).toContain('./plugins/with-release-signing');
    expect(plugins).toContain('expo-localization');
  });

  it('exports the fullscreen plugin as a config plugin function', () => {
    expect(typeof require('../../plugins/with-fullscreen')).toBe('function');
  });

  it('asks for no vibration: the game has no haptics', () => {
    expect(config.android.blockedPermissions).toContain('android.permission.VIBRATE');
  });

  it('blocks the advertising ID', () => {
    expect(config.android.blockedPermissions).toContain('com.google.android.gms.permission.AD_ID');
  });
});
