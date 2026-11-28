// Canonical origin, no trailing slash. Set in frontend/.env (VITE_SITE_URL).
export const siteUrl: string = (
  import.meta.env.VITE_SITE_URL ?? 'https://frugaldomain.online'
).replace(/\/$/, '')

/** Site owner. email is the public inbox; the contact form also lands there (CONTACT_INBOX). */
export const owner = {
  name: 'Muhammed Nasser Edden',
  email: 'info@frugaldomain.online',
  github: 'https://github.com/mhamdNaser',
  linkedin: 'https://www.linkedin.com/in/muhammed-naser-edden',
} as const
