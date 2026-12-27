import { useState } from 'react'
import type { AuthErrorCode, AuthForm, AuthMode } from 'shared/types'
import { api } from '@/api'
import { useSession } from '@/ui/hooks/useSession'
import { useT, type Key } from '@/ui/i18n'
import { validateAuth } from 'shared/domain/authRules'

type Errors = Partial<Record<keyof AuthForm, string>> & { form?: AuthErrorCode }

// No navigation here: when the session starts, the root layout replaces this screen with the app.
export function useLogin() {
  const t = useT()
  const recovering = useSession() === 'recovery'
  // ponytail: mode state instead of /login /signup /forgot routes. Split when they need deep links.
  const [chosen, setMode] = useState<AuthMode>('login')
  const mode = recovering ? 'reset' : chosen
  const [form, setForm] = useState<AuthForm>({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const actions: Record<AuthMode, () => Promise<string | null>> = {
    login: () => api.signIn(form).then(() => null),
    signup: async () =>
      (await api.signUp(form)).confirm ? t('login.confirmSent', { email: form.email.trim() }) : null,
    forgot: () => api.requestPasswordReset(form).then(() => t('login.sent', { email: form.email.trim() })),
    reset: () => api.changePassword(form).then(() => null),
  }

  async function submit() {
    if (busy) return
    const invalid: Errors = validateAuth(mode, form)
    setErrors(invalid)
    if (Object.keys(invalid).length) return
    setBusy(true)
    try {
      setNotice(await actions[mode]())
    } catch (e) {
      setErrors((e as { errors?: Errors }).errors ?? { form: 'unknown' })
    }
    setBusy(false)
  }

  return {
    mode,
    busy,
    notice,
    formError: errors.form && t(`error.auth.form.${errors.form}`),
    submit,
    switchMode(next: AuthMode) {
      setMode(next)
      setNotice(null)
      setErrors({})
    },
    field: (key: keyof AuthForm) => ({
      value: form[key],
      onChangeText: (v: string) => setForm(f => ({ ...f, [key]: v })),
      onSubmitEditing: submit,
      error: errors[key] && t(`error.auth.${key}.${errors[key]}` as Key),
    }),
  }
}
