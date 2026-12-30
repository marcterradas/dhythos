import { useCallback, useState } from 'react'
import { useLocalSearchParams } from 'expo-router'
import { api } from '@/api'
import { useAction } from '@/ui/hooks/useAction'
import { followButton } from '@/ui/hooks/useFollow'
import { useLoad } from '@/ui/hooks/useLoad'
import { usePostLimit } from '@/ui/hooks/usePostLimit'
import { rankShelf } from '@/ui/hooks/useRankShelf'
import { topAchievements } from 'shared/domain/achievements'
import { nextDateOf, plannedIds } from 'shared/domain/plan'
import { weekdayName } from '@/ui/format'
import { useT } from '@/ui/i18n'

async function loadAthlete(handle, limit) {
  const [me, person, workouts, posts, board] = await Promise.all([
    api.getMe(),
    api.getUser(handle),
    api.getUserWorkouts(handle),
    api.getUserPosts(handle, limit),
    api.getBoardEntries(),
  ])
  return { me, person, workouts, posts, shelf: person ? rankShelf(board, person.id, false) : null }
}

// Someone else's profile: follow, and copy one of their workouts into my week.
export function useAthlete() {
  const t = useT()
  const handle = String(useLocalSearchParams().handle || '').replace(/^@/, '')
  // The loader depends on the URL param, so memoize it per handle (useLoad needs a stable function).
  const { limit, showMore } = usePostLimit()
  const { data, error, reload } = useLoad(useCallback(() => loadAthlete(handle, limit), [handle, limit]))
  const [picking, setPicking] = useState(null) // workout index waiting for a weekday
  const { act, toast, error: copyError } = useAction()
  const { act: actFollow, error: followError } = useAction(reload)
  const { me, person, workouts, posts, shelf } = data ?? {}

  // Copy = an imported routine (attribution kept) planned every <weekday> from the next one on.
  async function copyTo(workout, dayId) {
    const { id: _id, ...rest } = workout
    const copied = await act(
      async () => {
        const routine = await api.saveRoutine({
          ...rest,
          notes: '',
          from: { name: person.name, username: person.username },
          exercises: rest.exercises.map(({ id: _x, ...x }) => x),
        })
        const date = nextDateOf(dayId, new Date())
        const plan = await api.getPlan()
        await api.setPlannedRoutines(date, [...plannedIds(plan, date), routine.id], 'series')
      },
      t('athlete.copied', { day: weekdayName(dayId) }),
    )
    if (copied) setPicking(null)
  }

  return {
    loading: !data,
    error,
    retry: reload,
    handle,
    isMe: !!person && person.id === me.id,
    me,
    person,
    workouts,
    posts,
    showMore: showMore(posts),
    shelf,
    awards: person ? topAchievements({ ...person, bestTier: shelf.bestTier }) : [],
    subtitle:
      person &&
      [`@${person.username}`, person.primarySport && t(`sport.${person.primarySport}`), person.location]
        .filter(Boolean)
        .join(' · '),
    hidden: !!person?.isPrivate && person.follow !== 'following',
    hiddenText:
      person &&
      t(person.follow === 'requested' ? 'athlete.privateAsked' : 'athlete.privateText', { name: person.name }),
    followKey: person && followButton(person.follow).followKey,
    followVariant: person?.follow === 'none' ? 'primary' : 'secondary',
    toggleFollow: () => actFollow(() => api.setFollow(person.id, person.follow === 'none')),
    picking,
    setPicking,
    copyTo,
    toast,
    saveError: copyError || followError,
  }
}
