import { owner } from '../site.ts'

/** The developer's public profiles. rel="me" lets profiles verify the link back. */
export function SocialLinks() {
  return (
    <ul className="social-links">
      <li>
        <a href={owner.github} rel="me noopener noreferrer" target="_blank">
          GitHub
        </a>
      </li>
      <li>
        <a href={owner.linkedin} rel="me noopener noreferrer" target="_blank">
          LinkedIn
        </a>
      </li>
    </ul>
  )
}
