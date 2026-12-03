// Fixed catalogs the whole app shares. Colors are presentation: see ui/theme.js `sport`.
// `icon` = Ionicons glyph name (vector, same on every platform); the UI renders it via the Icon atom.
export const SPORT_TYPES = [
  { id: 'strength', label: 'Strength', icon: 'barbell-outline' },
  { id: 'running', label: 'Running', icon: 'footsteps-outline' },
  { id: 'cycling', label: 'Cycling', icon: 'bicycle-outline' },
  { id: 'yoga', label: 'Yoga', icon: 'body-outline' },
  { id: 'swimming', label: 'Swimming', icon: 'water-outline' },
  { id: 'cardio', label: 'Cardio', icon: 'pulse-outline' },
]

export const MOODS = [
  { id: 'energized', label: 'Energized' },
  { id: 'focused', label: 'Focused' },
  { id: 'tired', label: 'Tired' },
  { id: 'happy', label: 'Happy' },
  { id: 'sore', label: 'Sore' },
  { id: 'proud', label: 'Proud' },
]

export const sportOf = id => SPORT_TYPES.find(s => s.id === id) || null

export const WEEKDAYS = [
  { id: 'mon', label: 'Mon', long: 'Monday' },
  { id: 'tue', label: 'Tue', long: 'Tuesday' },
  { id: 'wed', label: 'Wed', long: 'Wednesday' },
  { id: 'thu', label: 'Thu', long: 'Thursday' },
  { id: 'fri', label: 'Fri', long: 'Friday' },
  { id: 'sat', label: 'Sat', long: 'Saturday' },
  { id: 'sun', label: 'Sun', long: 'Sunday' },
]

// Exercise media license (hasaneyldrm/exercises-dataset NOTICE): keep the credit visible next to the images.
export const EXERCISE_MEDIA_CREDIT = '© Gym visual — https://gymvisual.com/'
