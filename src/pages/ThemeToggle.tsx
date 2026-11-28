import { useSyncExternalStore } from 'react'
import { t, type Locale } from '../i18n.ts'

type Theme = 'dark' | 'light'
const KEY = 'fd:theme'
const listeners = new Set<() => void>()

const current = (): Theme =>
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'

function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // storage blocked: the choice lasts for this page only
  }
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** Dark is the default (set before paint by /theme.js); this flips and remembers it. */
export function ThemeToggle({ locale }: { locale: Locale }) {
  // 'dark' on the server and during hydration, so markup always matches.
  const theme = useSyncExternalStore(subscribe, current, () => 'dark' as Theme)
  const next: Theme = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={t(locale, next === 'light' ? 'themeToLight' : 'themeToDark')}
      onClick={() => setTheme(next)}
    >
      {theme === 'dark' ? (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path
            d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  )
}
