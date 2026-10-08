import { motion } from 'framer-motion';
import { useProfileTheme } from '@/theme/ThemeProvider';

/**
 * Renders one `Link` document as a themed button on a public profile page.
 * Must be used inside a <ProfileThemeProvider> — it reads --profile-button-*
 * CSS vars set there, so it never needs its own color/shape props. This is the
 * single component both the real public page and the Designer Canvas preview
 * should render, so a link never looks different in preview vs. live.
 *
 * @param {{ title: string, url: string, isFeatured?: boolean }} link - a Link document
 */
export function ProfileLinkButton({ link, onClick }) {
  const { animations } = useProfileTheme();
  const hoverAnimation =
    animations.buttonHover === 'scale' ? { scale: 1.02 } : animations.buttonHover === 'lift' ? { y: -2 } : {};

  return (
    <motion.a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      whileHover={hoverAnimation}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.15 }}
      className="flex w-full items-center justify-center px-4 py-3 text-center text-sm font-medium shadow-sm"
      style={{
        backgroundColor: 'var(--profile-button-bg)',
        color: 'var(--profile-button-fg)',
        borderRadius: 'var(--profile-button-radius)',
        border: 'var(--profile-button-border)',
        outline: link.isFeatured ? '2px solid var(--profile-accent)' : 'none',
        outlineOffset: '2px',
      }}
    >
      {link.title}
    </motion.a>
  );
}
