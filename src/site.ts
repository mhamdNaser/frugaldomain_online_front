// Canonical origin, no trailing slash. Set in frontend/.env (VITE_SITE_URL).
export const siteUrl: string = (
  import.meta.env.VITE_SITE_URL ?? 'https://frugaldomain.online'
).replace(/\/$/, '')

/** Site owner, taken from the previous project (Desktop/frugaldomain). */
export const owner = {
  name: 'Muhammed Nasser Edden',
  email: 'medo@frugaldomain.site',
  github: 'https://github.com/mhamdNaser',
  linkedin: 'https://www.linkedin.com/in/muhammed-naser-edden',
} as const
