// Body metrics: pure helpers.

export const SEXES = [
  { id: 'female', label: 'Female' },
  { id: 'male', label: 'Male' },
  { id: 'other', label: 'Other' },
  { id: 'unset', label: 'Rather not say' },
]

export function bmi(weightKg, heightCm) {
  if (!weightKg || !heightCm) return null
  return weightKg / (heightCm / 100) ** 2
}

/** BMI class code ('under' | 'healthy' | 'over' | 'obese'), null without a value. The UI translates it. */
export function bmiClass(value) {
  if (value === null) return null
  if (value < 18.5) return 'under'
  if (value < 25) return 'healthy'
  if (value < 30) return 'over'
  return 'obese'
}

export function ageFrom(birthDate, now = new Date()) {
  if (!birthDate) return null
  const b = new Date(birthDate)
  let age = now.getFullYear() - b.getFullYear()
  const before = now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())
  return before ? age - 1 : age
}
