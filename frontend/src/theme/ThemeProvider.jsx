import { createContext, useContext, useMemo } from 'react';
import { resolveTheme, resolveThemeToCssVars } from './resolveTheme';

const ProfileThemeContext = createContext(null);

/**
 * Scopes the --profile-* CSS variables to everything rendered inside it.
 * Use this to wrap BOTH the real Public Profile page and the Designer Canvas
 * preview — same component, same resolution logic, so "what the designer sees"
 * and "what the visitor sees" can never drift apart.
 *
 * @param {{ settings?: object }} theme - a Theme document (only `.settings` is read)
 * @param {{ typography?: string, buttonStyle?: string, customCss?: object }} themeOverrides - Profile.themeOverrides
 */
export function ProfileThemeProvider({ theme, themeOverrides, className, style, children }) {
  const resolvedSettings = useMemo(() => resolveTheme(theme, themeOverrides), [theme, themeOverrides]);
  const cssVars = useMemo(() => resolveThemeToCssVars(theme, themeOverrides), [theme, themeOverrides]);

  return (
    <ProfileThemeContext.Provider value={resolvedSettings}>
      <div
        className={className}
        style={{
          ...cssVars,
          background: 'var(--profile-bg-image, none), var(--profile-bg)',
          backgroundColor: 'var(--profile-bg)',
          backgroundImage: 'var(--profile-bg-image)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: 'var(--profile-fg)',
          fontFamily: 'var(--profile-font)',
          ...style,
        }}
      >
        {children}
      </div>
    </ProfileThemeContext.Provider>
  );
}

/** Read the fully-resolved theme settings object from inside a ProfileThemeProvider. */
export function useProfileTheme() {
  const ctx = useContext(ProfileThemeContext);
  if (!ctx) throw new Error('useProfileTheme must be used within a ProfileThemeProvider');
  return ctx;
}
