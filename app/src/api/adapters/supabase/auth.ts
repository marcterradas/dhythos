import type { AuthError } from '@supabase/supabase-js'
import type { AuthErrorCode, SessionStatus } from 'shared/types'
import type { AuthGateway } from '@/api/ports'
import { isWeb, storedUserId, supabase } from '@/api/adapters/supabase/client'

const CODES: Record<string, AuthErrorCode> = {
  invalid_credentials: 'credentials',
  email_not_confirmed: 'unconfirmed',
  email_address_invalid: 'address',
  email_address_not_authorized: 'address',
  over_email_send_rate_limit: 'rate',
  over_request_rate_limit: 'rate',
  same_password: 'same',
  weak_password: 'weak',
}

function check(error: AuthError | null) {
  if (!error) return
  const code = error.name === 'AuthRetryableFetchError' ? 'network' : (CODES[error.code ?? ''] ?? 'unknown')
  throw Object.assign(new Error(error.message), { errors: { form: code } })
}

// Where the links in the emails lead.
// ponytail: from a phone they open the web app (the project's Site URL): confirm or reset there, then log in on the
// phone. Upgrade: deep links into the app.
// The final slash matters: the allowed addresses in Supabase end in `/**`.
const link = () => (isWeb ? `${window.location.origin}/` : undefined)

let status: SessionStatus = storedUserId() ? 'in' : 'loading'
const listeners = new Set<() => void>()

supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY') status = 'recovery'
  // Until the new password is saved, other events (token renewed, tab focused) don't end the recovery.
  else if (status !== 'recovery' || event === 'USER_UPDATED' || event === 'SIGNED_OUT')
    status = session || storedUserId() ? 'in' : 'out'
  listeners.forEach(f => f())
})

export const auth: AuthGateway = {
  status: () => status,
  subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  async signIn(email, password) {
    check((await supabase.auth.signInWithPassword({ email, password })).error)
  },
  async signUp(name, email, password) {
    const options = { data: { name }, emailRedirectTo: link() }
    const { data, error } = await supabase.auth.signUp({ email, password, options })
    check(error)
    return { confirm: !data.session }
  },
  // This device only. Works offline too.
  // ponytail: offline with an expired session it takes ~15 s, the library tries to renew it first.
  async signOut() {
    await supabase.auth.signOut({ scope: 'local' })
  },
  async sendReset(email) {
    check((await supabase.auth.resetPasswordForEmail(email, { redirectTo: link() })).error)
  },
  async setPassword(password) {
    check((await supabase.auth.updateUser({ password })).error)
  },
}
