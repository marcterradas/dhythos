// Pure form validation for the auth screens. Returns a field -> error code map
// ('required' | 'format' | 'short' | 'mismatch'); empty object means valid. The UI translates codes.
export function validateAuth(mode, form) {
  const errors = {}

  if (mode === 'signup' && !form.name?.trim()) errors.name = 'required'

  if (!form.email?.trim()) errors.email = 'required'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'format'

  if (mode !== 'forgot') {
    if (!form.password) errors.password = 'required'
    else if (mode === 'signup' && form.password.length < 8) errors.password = 'short'
  }

  if (mode === 'signup' && form.confirm !== form.password) errors.confirm = 'mismatch'

  return errors
}
