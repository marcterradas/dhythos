// Pure form validation for the auth screens. Returns a field -> error code map
// ('required' | 'format' | 'short' | 'mismatch'); empty object means valid. The UI translates codes.
// Modes: login, signup, forgot (ask for the reset email), reset (choose the new password).
export function validateAuth(mode, form) {
  const errors = {}
  const newPassword = mode === 'signup' || mode === 'reset'

  if (mode === 'signup' && !form.name?.trim()) errors.name = 'required'

  if (mode !== 'reset') {
    const email = form.email?.trim()
    if (!email) errors.email = 'required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'format'
  }

  if (mode !== 'forgot') {
    if (!form.password) errors.password = 'required'
    else if (newPassword && form.password.length < 8) errors.password = 'short'
  }

  if (newPassword && form.confirm !== form.password) errors.confirm = 'mismatch'

  return errors
}
