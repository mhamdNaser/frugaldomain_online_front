import { t, type Locale } from '../../i18n.ts'
import type { AccountPage as Page } from '../../routes.ts'
import { accountTitleKey } from '../../seo.ts'
import { AccountOverview } from './AccountOverview.tsx'
import {
  ForgotPasswordForm,
  LoginForm,
  RegisterForm,
  ResetPasswordForm,
} from './AuthForms.tsx'

const bodies = {
  overview: AccountOverview,
  login: LoginForm,
  register: RegisterForm,
  'forgot-password': ForgotPasswordForm,
  'reset-password': ResetPasswordForm,
} satisfies Record<Page, unknown>

export function AccountPage({ locale, page }: { locale: Locale; page: Page }) {
  const Body = bodies[page]
  return (
    <div className="account">
      <h1>{t(locale, accountTitleKey[page])}</h1>
      <Body locale={locale} />
    </div>
  )
}
