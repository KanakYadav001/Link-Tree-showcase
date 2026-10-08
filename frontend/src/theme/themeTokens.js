/**
 * JS-level contract for the `Theme.settings` Mixed field and `Profile.themeOverrides`.
 * Mongoose stores these loosely (Schema.Types.Mixed) because a Gaming theme and a
 * Minimal theme genuinely don't share a shape — but the Designer Canvas, the Public
 * Profile renderer, and the theme preview all need to agree on SOME shape. This file
 * is that agreement. Keep it in sync with backend/src/models/Theme.js.
 */

export const DEFAULT_THEME_SETTINGS = {
  background: {
    type: 'solid', // 'solid' | 'gradient' | 'image'
    color: '#ffffff',
    gradient: null, // e.g. 'linear-gradient(180deg, #6d28d9, #db2777)'
    imageUrl: null,
    overlayOpacity: 0,
  },
  typography: {
    fontFamily: "'Inter', sans-serif",
    headingFontFamily: "'Inter', sans-serif",
    textColor: '#111111',
  },
  buttonStyle: {
    shape: 'rounded', // 'rounded' | 'pill' | 'square'
    backgroundColor: '#111111',
    textColor: '#ffffff',
    border: 'none',
  },
  layout: {
    maxWidth: 640,
    spacing: 'comfortable', // 'compact' | 'comfortable' | 'spacious'
  },
  animations: {
    pageEnter: 'fade', // 'none' | 'fade' | 'slide-up'
    buttonHover: 'scale', // 'none' | 'scale' | 'lift'
    speedMs: 200,
  },
};

/** Named presets a Profile.themeOverrides.typography / .buttonStyle string can reference. */
export const TYPOGRAPHY_PRESETS = {
  classic: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Inter', sans-serif" },
  elegant: { fontFamily: "'Playfair Display', serif", headingFontFamily: "'Playfair Display', serif" },
  bold: { fontFamily: "'Poppins', sans-serif", headingFontFamily: "'Poppins', sans-serif" },
};

export const BUTTON_STYLE_PRESETS = {
  solid: { shape: 'rounded', border: 'none' },
  pill: { shape: 'pill', border: 'none' },
  outline: { shape: 'rounded', border: '2px solid currentColor' },
  square: { shape: 'square', border: 'none' },
};

const SHAPE_TO_RADIUS = {
  rounded: '0.75rem',
  pill: '999px',
  square: '0.125rem',
};

/** Maps a resolved settings object to the --profile-* CSS custom properties from index.css. */
export function settingsToCssVars(settings) {
  const { background, typography, buttonStyle, layout, animations } = settings;

  return {
    '--profile-bg': background.type === 'gradient' ? 'transparent' : background.color,
    '--profile-bg-image':
      background.type === 'gradient'
        ? background.gradient
        : background.type === 'image' && background.imageUrl
          ? `url(${background.imageUrl})`
          : 'none',
    '--profile-fg': typography.textColor,
    '--profile-font': typography.fontFamily,
    '--profile-heading-font': typography.headingFontFamily,
    '--profile-button-bg': buttonStyle.backgroundColor,
    '--profile-button-fg': buttonStyle.textColor,
    '--profile-button-radius': SHAPE_TO_RADIUS[buttonStyle.shape] ?? SHAPE_TO_RADIUS.rounded,
    '--profile-button-border': buttonStyle.border,
    '--profile-max-width': `${layout.maxWidth}px`,
    '--profile-animation-speed': `${animations.speedMs}ms`,
  };
}
