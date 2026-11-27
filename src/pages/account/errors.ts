import { ApiError } from '../../api/client.ts'
import { t, type Locale, type UiKey } from '../../i18n.ts'

const errorKeys: Record<string, UiKey> = {
  invalid_credentials: 'errInvalidCredentials',
  too_many_requests: 'errTooMany',
  network_error: 'errNetwork',
  invalid_reset_token: 'errInvalidReset',
}

/** Form-level message; null when the problem is shown next to the fields instead. */
export function formError(locale: Locale, error: unknown): string | null {
  if (!error) return null
  if (error instanceof ApiError) {
    if (error.code === 'validation_failed') return null
    const key = errorKeys[error.code]
    if (key) return t(locale, key)
  }
  return t(locale, 'errGeneric')
}

/** Server validation messages are English; Arabic users get a localized generic hint. */
export function fieldError(
  locale: Locale,
  error: unknown,
  field: string,
): string | null {
  if (!(error instanceof ApiError)) return null
  const message = error.details[field]?.[0]
  if (!message) return null
  return locale === 'en' ? message : t(locale, 'fieldInvalid')
}
