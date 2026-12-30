import { useCallback, useState } from 'react'
import { router } from 'expo-router'
import { api } from '@/api'
import { useAction } from '@/ui/hooks/useAction'
import { useLoad } from '@/ui/hooks/useLoad'
import { usePhotoPicker } from '@/ui/hooks/usePhotoPicker'
import { usePostLimit } from '@/ui/hooks/usePostLimit'
import { rankShelf } from '@/ui/hooks/useRankShelf'
import { SEXES } from 'shared/domain/body'
import { PIN_MAX, achievementStats, achievementsFrom, highlightsOf, togglePin } from 'shared/domain/achievements'
import { dayInfo, journalOverview } from 'shared/domain/journal'
import { parseYmd } from 'shared/domain/dates'
import { profileFromForm, validateProfile } from 'shared/domain/profile'
import { useT } from '@/ui/i18n'

const EDITABLE = ['name', 'username', 'bio', 'location', 'sex', 'heightCm', 'weightKg']

async function loadProfile(limit) {
  const [me, journal, board, follows] = await Promise.all([
    api.getMe(),
    api.getJournal(),
    api.getBoardEntries(),
    api.getFollows(),
  ])
  const posts = await api.getUserPosts(me.username, limit)
  const { todayKey, entries } = journalOverview(journal, new Date())
  return {
    user: me,
    entries,
    todayKey,
    posts,
    follows,
    shelf: rankShelf(board, me.id, true),
  }
}

// Profile tab: my header, followers/following dialog, rank shelf, achievements (3 pinned + full sheet where I pick them), calendar of workouts, posts and the edit sheet.
export function useProfile() {
  const t = useT()
  const { limit, showMore } = usePostLimit()
  const { data, error, reload } = useLoad(useCallback(() => loadProfile(limit), [limit]))
  const { act, toast, error: saveError } = useAction(reload)
  const { pick, error: photoError } = usePhotoPicker({ side: 512, square: true })
  const [awardsOpen, setAwardsOpen] = useState(false)
  const [selected, setSelected] = useState(null) // calendar day, null = today
  const [achFilter, setAchFilter] = useState('all')
  const [form, setForm] = useState(null) // null = edit sheet closed
  const [errors, setErrors] = useState({})
  const [peopleOpen, setPeopleOpen] = useState(null) // 'followers' | 'following' | null

  if (!data) return { data, error, retry: reload }
  const { user, entries, posts, shelf, todayKey, follows } = data
  const pins = user.pinnedAchievements ?? []
  const day = selected ?? todayKey
  const more = showMore(posts)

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

  const canSave = !!(form?.name?.trim() && form?.username?.trim())

  function openEdit() {
    const f = {}
    for (const k of EDITABLE) f[k] = user[k] == null ? '' : String(user[k])
    setErrors({})
    setForm(f)
  }
  const set = k => v => setForm(f => ({ ...f, [k]: v }))

  const pin = id => act(() => api.updateMe({ pinnedAchievements: togglePin(pins, id) }))

  function openPerson(username) {
    setPeopleOpen(null)
    router.push(`/u/${username}`)
  }

  async function save() {
    const patch = profileFromForm(form)
    const invalid = validateProfile(patch)
    setErrors(invalid)
    if (Object.keys(invalid).length) return
    // A taken username is the form's problem, not a failed save.
    let rejected = null
    const saved = await act(async () => {
      try {
        await api.updateMe(patch)
      } catch (e) {
        if (!e.errors) throw e
        rejected = e.errors
      }
    })
    if (rejected) setErrors(rejected)
    else if (saved) setForm(null)
  }

  return {
    data,
    user,
    entries,
    posts,
    shelf,
    toast,
    saveError: saveError || photoError,
    needsBio: !user.bio,
    subtitle: [`@${user.username}`, user.location].filter(Boolean).join(' · '),
    stats: [
      { value: entries.length, label: t('profile.workouts') },
      { value: user.stats.followers, label: t('profile.followers'), onPress: () => setPeopleOpen('followers') },
      { value: user.stats.following, label: t('profile.following'), onPress: () => setPeopleOpen('following') },
    ],

    peopleOpen: !!peopleOpen,
    peopleTitle: peopleOpen && t(`profile.${peopleOpen}Title`),
    people: peopleOpen
      ? follows[peopleOpen].map(u => ({
          ...u,
          handle: `@${u.username}`,
          onPress: () => openPerson(u.username),
          // Following someone is undone on their profile; a follower only from here.
          remove: peopleOpen === 'followers' ? () => act(() => api.setFollower(u.id, false)) : null,
        }))
      : [],
    peopleEmpty: peopleOpen && t(peopleOpen === 'followers' ? 'profile.noFollowers' : 'profile.noFollowing'),
    closePeople: () => setPeopleOpen(null),
    findAthletes: () => {
      setPeopleOpen(null)
      router.push('/explore')
    },

    postCount: `${posts.length}${more ? '+' : ''}`,
    showMore: more,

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
    highlights: highlightsOf(achievements, pins).map(a => ({
      ...a,
      levelLabel: t('profile.level', { level: a.level, levels: a.levels }),
    })),
    pinHint: t('profile.pinHint', { n: pins.length, max: PIN_MAX }),
    nextUp: nextUp && {
      ...nextUp,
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
      items: achShown
        .filter(a => a.group === g)
        .map(a => {
          const pinned = pins.includes(a.id)
          const canPin = a.earned && (pinned || pins.length < PIN_MAX)
          return { a, pinned, onPress: canPin ? () => pin(a.id) : undefined }
        }),
    })),

    form,
    field: key => ({
      value: form[key],
      onChangeText: set(key),
      error: errors[key] && t(`error.profile.${key}.${errors[key]}`),
    }),
    set,
    canSave,
    changePhoto: async () => {
      const [photo] = await pick()
      if (photo) await act(() => api.setAvatar(photo), t('profile.photoSaved'))
    },
    removePhoto: user.avatar ? () => act(() => api.setAvatar(null)) : null,
    openEdit,
    closeEdit: () => setForm(null),
    save,
    sexes: SEXES.map(sx => ({ id: sx.id, label: t(`sex.${sx.id}`) })),
  }
}
