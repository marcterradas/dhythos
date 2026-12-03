import { useState } from 'react'
import { MOODS, SPORT_TYPES } from 'shared/domain/catalog'
import { blankEntryForm, needsDistance, needsVolume, validateEntryForm } from 'shared/domain/journal'
import { ymd } from 'shared/domain/dates'

// New-entry form state. Rules come from domain/journal; live errors show while typing, the api re-validates on save.
// ponytail: date is a plain YYYY-MM-DD field (no date picker dep); RPE is 10 tappable segments (core RN has no slider).
export function useNewEntry(date, onSave) {
  const [form, setForm] = useState(() => blankEntryForm(date))
  const [errors, setErrors] = useState({})
  const set = patch => setForm(f => ({ ...f, ...patch }))
  const live = validateEntryForm(form, ymd(new Date()))
  return {
    form,
    field: key => ({ value: form[key], onChangeText: v => set({ [key]: v }) }),
    dateError: errors.date || live.date,
    titleError: errors.title,
    sports: SPORT_TYPES.map(s => ({
      id: s.id,
      label: s.label,
      active: form.sport === s.id,
      onPress: () => set({ sport: s.id }),
    })),
    moods: MOODS.map(m => ({
      id: m.id,
      label: m.label,
      active: form.mood === m.id,
      onPress: () => set({ mood: m.id }),
    })),
    showDistance: needsDistance(form.sport),
    showVolume: needsVolume(form.sport),
    rpeLabel: `Effort (RPE) — ${form.rpe}/10`,
    rpe: Array.from({ length: 10 }, (_, i) => ({
      n: i + 1,
      on: i + 1 <= form.rpe,
      onPress: () => set({ rpe: i + 1 }),
    })),
    canSave: !Object.keys(live).length,
    save: async () => {
      const result = await onSave(form)
      if (result?.errors) setErrors(result.errors)
    },
  }
}
