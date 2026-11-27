import markUrl from '../brand/mark.svg'

/** Monogram (Latin f + Arabic ف sharing one stroke) + wordmark. The name stays Latin in both locales. */
export function Logo({ href }: { href: string }) {
  return (
    <a className="brand" href={href}>
      <img src={markUrl} width={36} height={36} alt="" />
      <span className="brand-text" lang="en" dir="ltr">
        <span className="brand-name">Frugal Domain</span>
        <span className="brand-sub">online</span>
      </span>
    </a>
  )
}
