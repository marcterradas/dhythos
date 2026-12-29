import { useMemo, useState } from 'react'
import { facets, filterExercises } from 'shared/domain/exercises'
import { modeLabel } from '@/ui/format'
import { useT } from '@/ui/i18n'

export const PICKER_TABS = ['all', 'recent', 'favorites']
const NO_FILTERS = { sport: null, mode: null, muscle: null, equipment: null }

// Exercise picker state (brief §6.6): search, tabs, filters, multi-select (or one pick when `single`, to replace).
export function useExercisePicker({ exercises, recent, single = false, onAdd }) {
  const t = useT()
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState('all')
  const [filters, setFilters] = useState(NO_FILTERS)
  const [showFilters, setShowFilters] = useState(false)
  const [selected, setSelected] = useState([])
  const [info, setInfo] = useState(null)

  const results = useMemo(
    () => filterExercises(exercises, { query, tab, ...filters }, recent),
    [exercises, query, tab, filters, recent],
  )
  const f = useMemo(() => facets(exercises), [exercises])
  const activeFilters = Object.values(filters).filter(Boolean).length

  return {
    query,
    setQuery,
    tab,
    setTab,
    showFilters,
    info,
    toggleFilters: () => setShowFilters(s => !s),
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
  }
}
