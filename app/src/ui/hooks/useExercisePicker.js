import { useMemo, useState } from 'react'
import {
  blankCustomExercise,
  customExerciseForm,
  facets,
  filterExercises,
  findDuplicate,
  validateCustomExercise,
} from 'shared/domain/exercises'
import { MODES_ORDER, modeLabel } from '@/ui/format'
import { useT } from '@/ui/i18n'

export const PICKER_TABS = ['all', 'recent', 'favorites', 'custom']
const NO_FILTERS = { sport: null, mode: null, muscle: null, equipment: null }

// Exercise picker state (brief §6.6): search, tabs, filters, multi-select (or one pick when `single`, to replace),
// create / edit custom (with duplicate check). The form has an `id` when editing.
// API calls stay with the caller: onAdd(exercises), onCreate(form) → Promise<Exercise>, onEdit(form) → Promise.
export function useExercisePicker({ exercises, recent, single = false, onAdd, onCreate, onEdit }) {
  const t = useT()
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState('all')
  const [filters, setFilters] = useState(NO_FILTERS)
  const [showFilters, setShowFilters] = useState(false)
  const [selected, setSelected] = useState([])
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [info, setInfo] = useState(null)

  const results = useMemo(
    () => filterExercises(exercises, { query, tab, ...filters }, recent),
    [exercises, query, tab, filters, recent],
  )
  const f = useMemo(() => facets(exercises), [exercises])
  const duplicate = form && findDuplicate(exercises, form.name, form.id)
  const activeFilters = Object.values(filters).filter(Boolean).length

  return {
    query,
    setQuery,
    tab,
    setTab,
    showFilters,
    info,
    form,
    nameError: errors.name && t(`error.exercise.name.${errors.name}`),
    duplicate,
    toggleFilters: () => setShowFilters(s => !s),
    createLabel: query ? t('picker.createNamed', { query }) : t('picker.createCustom'),
    filterLabel: activeFilters ? t('picker.filtersN', { count: activeFilters }) : t('picker.filters'),
    filterGroups: [
      ['sport', t('entry.sport'), f.sports.map(s => [s, t(`sport.${s}`)])],
      ['mode', t('picker.type'), f.modes.map(m => [m, modeLabel(m)])],
      ['muscle', t('picker.muscle'), f.muscles.map(m => [m, m])],
      ['equipment', t('picker.equipment'), f.equipment.map(m => [m, m])],
    ].map(([key, label, options]) => ({
      key,
      label,
      options: options.map(([value, text]) => ({ value, text, active: filters[key] === value })),
    })),
    pickFilter: (key, value) => setFilters(x => ({ ...x, [key]: x[key] === value ? null : value })),
    clearFilters: () => setFilters(NO_FILTERS),
    rows: results.map(e => ({
      id: e.id,
      name: e.name,
      image: e.image,
      favorite: !!e.favorite,
      editable: !!e.custom && !!onEdit,
      sub: [e.muscle, e.equipment, e.mode && modeLabel(e.mode)].filter(Boolean).join(' · '),
      selected: selected.includes(e.id),
    })),
    empty: !results.length,
    toggle: id => setSelected(s => (s.includes(id) ? s.filter(x => x !== id) : single ? [id] : [...s, id])),
    openInfo: id => setInfo(exercises.find(e => e.id === id)),
    closeInfo: () => setInfo(null),
    title: t(single ? 'picker.replaceTitle' : 'picker.title'),
    addLabel: single
      ? t(selected.length ? 'picker.replaceWith' : 'picker.selectOne', {
          name: exercises.find(e => e.id === selected[0])?.name,
        })
      : selected.length
        ? t('picker.add', { count: selected.length })
        : t('picker.select'),
    canAdd: selected.length > 0,
    add: () => {
      onAdd(selected.map(id => exercises.find(e => e.id === id)).filter(Boolean))
      setSelected([])
    },
    startCreate: () => setForm({ ...blankCustomExercise(), name: query }),
    startEdit: id => setForm(customExerciseForm(exercises.find(e => e.id === id))),
    formTitle: t(form?.id ? 'picker.editExercise' : 'picker.newExercise'),
    submitLabel: t(form?.id ? 'common.save' : duplicate ? 'picker.createAnyway' : 'picker.create'),
    cancelCreate: () => {
      setForm(null)
      setErrors({})
    },
    setField: (k, v) => setForm(x => ({ ...x, [k]: v })),
    modeOptions: MODES_ORDER.map(m => [m, modeLabel(m)]),
    create: async () => {
      const e = validateCustomExercise(form)
      setErrors(e)
      if (Object.keys(e).length) return
      if (form.id) {
        await onEdit(form)
        setForm(null)
        return
      }
      const created = await onCreate(form)
      setSelected(s => (single ? [created.id] : [...s, created.id]))
      setForm(null)
      setTab('all')
      setQuery(created.name)
    },
  }
}
