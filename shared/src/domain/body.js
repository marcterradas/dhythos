// Body metrics: pure helpers.

export const SEXES = [{ id: 'male' }, { id: 'female' }, { id: 'unset' }]

export function ageFrom(birthDate, now = new Date()) {
  if (!birthDate) return null
  const b = new Date(birthDate)
  let age = now.getFullYear() - b.getFullYear()
  const before = now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())
  return before ? age - 1 : age
}
