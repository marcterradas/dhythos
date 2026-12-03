// Fixed catalogs the whole app shares. Colors are presentation: see ui/theme.js `sport`.
// `icon` = Ionicons glyph name (vector, same on every platform); the UI renders it via the Icon atom.
export const SPORT_TYPES = [
  { id: 'strength', icon: 'barbell-outline' },
  { id: 'running', icon: 'footsteps-outline' },
  { id: 'cycling', icon: 'bicycle-outline' },
  { id: 'yoga', icon: 'body-outline' },
  { id: 'swimming', icon: 'water-outline' },
  { id: 'cardio', icon: 'pulse-outline' },
]

export const MOODS = [
  { id: 'energized' },
  { id: 'focused' },
  { id: 'tired' },
  { id: 'happy' },
  { id: 'sore' },
  { id: 'proud' },
]

export const sportOf = id => SPORT_TYPES.find(s => s.id === id) || null

export const WEEKDAYS = [
  { id: 'mon' },
  { id: 'tue' },
  { id: 'wed' },
  { id: 'thu' },
  { id: 'fri' },
  { id: 'sat' },
  { id: 'sun' },
]

// Exercise media license (hasaneyldrm/exercises-dataset NOTICE): keep the credit visible next to the images.
export const EXERCISE_MEDIA_CREDIT = '© Gym visual — https://gymvisual.com/'
