import { DEFAULT_THEME_SETTINGS, TYPOGRAPHY_PRESETS, BUTTON_STYLE_PRESETS, settingsToCssVars } from './themeTokens';

function deepMerge(base, patch) {
  if (!patch) return base;
  const out = { ...base };
  for (const key of Object.keys(patch)) {
    const value = patch[key];
    out[key] =
      value && typeof value === 'object' && !Array.isArray(value)
        ? deepMerge(base[key] ?? {}, value)
        : value;
  }
  return out;
}

/**
 * Resolves a public page's final visual settings from the master Theme document plus
 * that Profile's overrides, in precedence order (low to high):
 *   1. DEFAULT_THEME_SETTINGS (fallback so a missing field never renders broken)
 *   2. theme.settings           (Super-Admin-curated master theme)
 *   3. named typography/buttonStyle presets from profile.themeOverrides
 *   4. profile.themeOverrides.customCss (raw escape hatch, highest precedence)
 *
 * This mirrors the backend doc's design intent: the shared Theme stays reusable across
 * every profile that applies it, while each profile layers only its own deltas on top.
 */
export function resolveTheme(theme, themeOverrides) {
  let settings = deepMerge(DEFAULT_THEME_SETTINGS, theme?.settings);

  const typographyPreset = themeOverrides?.typography && TYPOGRAPHY_PRESETS[themeOverrides.typography];
  if (typographyPreset) {
    settings = deepMerge(settings, { typography: typographyPreset });
  }

  const buttonPreset = themeOverrides?.buttonStyle && BUTTON_STYLE_PRESETS[themeOverrides.buttonStyle];
  if (buttonPreset) {
    settings = deepMerge(settings, { buttonStyle: buttonPreset });
  }

  if (themeOverrides?.customCss) {
    settings = deepMerge(settings, themeOverrides.customCss);
  }

  return settings;
}

/** Convenience: theme + overrides straight to a CSS custom-property style object. */
export function resolveThemeToCssVars(theme, themeOverrides) {
  return settingsToCssVars(resolveTheme(theme, themeOverrides));
}
