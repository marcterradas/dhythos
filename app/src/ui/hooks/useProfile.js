import { useState } from 'react'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'
import { rankShelf } from '@/ui/hooks/useRankShelf'
import { SEXES, bmi, bmiClass } from 'shared/domain/body'
import { SPORT_TYPES } from 'shared/domain/catalog'
import { achievementStats, achievementsFrom } from 'shared/domain/achievements'
import { dayInfo, journalOverview } from 'shared/domain/journal'
import { parseYmd } from 'shared/domain/dates'
import { getLocale, useT } from '@/ui/i18n'

const EDITABLE = [
  'name',
  'username',
  'avatar',
  'bio',
  'location',
  'birthDate',
  'sex',
  'heightCm',
  'weightKg',
  'primarySport',
]

const oneDecimal = n =>
  n ? n.toLocaleString(getLocale(), { maximumFractionDigits: 1, minimumFractionDigits: 1 }) : '—'

async function loadProfile() {
  const [me, journal, board] = await Promise.all([api.getMe(), api.getJournal(), api.getBoardEntries()])
  const posts = await api.getUserPosts(me.username)
  const { todayKey, entries } = journalOverview(journal, new Date())
  return {
    user: me,
    entries,
    todayKey,
    posts,
    shelf: rankShelf(board, me.id, true),
  }
}

// Profile tab: my header, rank shelf, achievements (summary + full sheet), calendar of workouts, posts and the edit sheet.
export function useProfile() {
  const t = useT()
  const { data, reload } = useLoad(loadProfile)
  const [awardsOpen, setAwardsOpen] = useState(false)
  const [selected, setSelected] = useState(null) // calendar day, null = today
  const [achFilter, setAchFilter] = useState('all')
  const [form, setForm] = useState(null) // null = edit sheet closed
  const [toast, setToast] = useState('')

  if (!data) return { data }
  const { user, entries, posts, shelf, todayKey } = data
  const day = selected ?? todayKey

  const achievements = achievementsFrom(achievementStats({ user, entries, bestTier: shelf.bestTier }))
  // A ladder can be cleared many times over, so progress counts rungs, not achievements.
  const rungs = achievements.reduce((a, x) => ({ done: a.done + x.level, total: a.total + x.levels }), {
    done: 0,
    total: 0,
  })
  const nextUp = achievements.filter(a => !a.done).sort((x, y) => y.progress - x.progress)[0]
  const achShown = achievements.filter(a =>
    achFilter === 'earned' ? a.earned : achFilter === 'locked' ? !a.done : true,
  )

  const bmiText = v => (v ? t(`bmi.${bmiClass(v)}`) : '—')
  const formBmi = form && bmi(Number(form.weightKg), Number(form.heightCm))
  const canSave = !!(form?.name?.trim() && form?.username?.trim())

  function openEdit() {
    const f = {}
    for (const k of EDITABLE) f[k] = user[k] == null ? '' : String(user[k])
    f.weeklyGoal = String(user.stats.weeklyGoal)
    setForm(f)
  }
  const set = k => v => setForm(f => ({ ...f, [k]: v }))

  async function save() {
    if (!canSave) return
    const patch = {}
    for (const k of EDITABLE) {
      const v = form[k].trim()
      patch[k] = k === 'heightCm' || k === 'weightKg' ? Number(v) || user[k] : v
    }
    patch.stats = { ...user.stats, weeklyGoal: Number(form.weeklyGoal) || user.stats.weeklyGoal }
    await api.updateMe(patch)
    reload()
    setForm(null)
    setToast(t('profile.updated'))
    setTimeout(() => setToast(''), 2000)
  }

  return {
    data,
    user,
    entries,
    posts,
    shelf,
    toast,
    subtitle: [`@${user.username}`, user.location].filter(Boolean).join(' · '),
    stats: [
      [user.stats.workouts, t('profile.workouts')],
      [user.stats.followers, t('profile.followers')],
      [user.stats.following, t('profile.following')],
      [user.stats.streakDays, t('profile.streak')],
    ],

    postCount: String(posts.length),

    // Training history: calendar of done workouts only (no plan), and the selected day's workouts.
    today: parseYmd(todayKey),
    selected: day,
    setSelected,
    day: dayInfo(parseYmd(day), entries, null, todayKey),
    awardsOpen,
    openAwards: () => setAwardsOpen(true),
    closeAwards: () => setAwardsOpen(false),

    tiersOf: t('profile.tiersOf', { done: rungs.done, total: rungs.total }),
    tiersCleared: t('profile.tiersCleared', { done: rungs.done, total: rungs.total }),
    highlights: achievements
      .filter(a => a.earned)
      .sort((a, b) => b.level - a.level || b.progress - a.progress)
      .slice(0, 3),
    nextUp: nextUp && {
      ...nextUp,
      chip: t('profile.nextChip', { name: nextUp.label, pct: Math.round(nextUp.progress * 100) }),
      title: t('profile.nextUp', { name: nextUp.label }),
      width: `${nextUp.progress * 100}%`,
    },
    achFilters: [
      ['all', t('common.all')],
      ['earned', t('profile.earned')],
      ['locked', t('profile.inProgress')],
    ].map(([id, label]) => ({ id, label, active: achFilter === id, onPress: () => setAchFilter(id) })),
    achGroups: [...new Set(achShown.map(a => a.group))].map(g => ({
      name: g,
      items: achShown.filter(a => a.group === g),
    })),

    form,
    set,
    canSave,
    openEdit,
    closeEdit: () => setForm(null),
    save,
    sports: SPORT_TYPES.map(sp => ({ id: sp.id, label: t(`sport.${sp.id}`) })),
    sexes: SEXES.map(sx => ({ id: sx.id, label: t(`sex.${sx.id}`) })),
    bmiPreview: form && t('profile.bmiPreview', { value: oneDecimal(formBmi), class: bmiText(formBmi) }),
  }
}
