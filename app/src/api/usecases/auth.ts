import type { ApiContract } from 'shared/api'
import type { AuthMode } from 'shared/types'
import type { Ports } from '@/api/ports'
import { validateAuth } from 'shared/domain/authRules'

type AuthApi = Pick<
  ApiContract,
  'sessionStatus' | 'onSession' | 'signIn' | 'signUp' | 'signOut' | 'requestPasswordReset' | 'changePassword'
>

function check(mode: AuthMode, form: object) {
  const errors = validateAuth(mode, form)
  if (Object.keys(errors).length) throw Object.assign(new Error('Invalid form'), { errors })
}

export const authUseCases = ({ auth }: Pick<Ports, 'auth'>): AuthApi => ({
  sessionStatus: auth.status,
  onSession: auth.subscribe,
  async signIn(form) {
    check('login', form)
    await auth.signIn(form.email.trim(), form.password)
  },
  async signUp(form) {
    check('signup', form)
    return auth.signUp(form.name.trim(), form.email.trim(), form.password)
  },
  signOut: () => auth.signOut(),
  async requestPasswordReset(form) {
    check('forgot', form)
    await auth.sendReset(form.email.trim())
  },
  async changePassword(form) {
    check('reset', form)
    await auth.setPassword(form.password)
  },
})
