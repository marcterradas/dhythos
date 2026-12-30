import { useState } from 'react'
import { router, useLocalSearchParams } from 'expo-router'
import { api } from '@/api'
import { useAction } from '@/ui/hooks/useAction'
import { useLoad } from '@/ui/hooks/useLoad'
import { longDate } from '@/ui/format'
import { SPORT_TYPES } from 'shared/domain/catalog'
import { parseYmd } from 'shared/domain/dates'
import { sortByDateDesc } from 'shared/domain/journal'
import { POST_TEXT_MAX, POST_TITLE_MAX, postFromEntry, validatePost } from 'shared/domain/posts'
import { useT } from '@/ui/i18n'

const RECENT = 10

async function loadNewPost() {
  const [me, journal] = await Promise.all([api.getMe(), api.getJournal()])
  return { me, journal: sortByDateDesc(journal) }
}

// Write a post, alone or about a workout of the Journal (?workout=<id> picks it). What a workout shares: postFromEntry.
export function useNewPost() {
  const t = useT()
  const params = useLocalSearchParams()
  const { data, error, reload } = useLoad(loadNewPost)
  const { act, error: saveError } = useAction()
  const [workoutId, setWorkoutId] = useState(params.workout ?? null)
  const [sport, setSport] = useState(null) // null = my main sport
  const [title, setTitle] = useState(null) // null = not touched: the workout's own title
  const [text, setText] = useState('')
  const [errors, setErrors] = useState({})

  if (!data) return { loading: true, error, retry: reload }
  const { me, journal } = data
  const workout = journal.find(e => e.id === workoutId)
  const shared = workout ? postFromEntry(workout) : { sport: sport ?? me.primarySport ?? 'strength', title: '' }
  const post = { ...shared, title: title ?? shared.title, text }
  const errorOf = field => errors[field] && t(`error.post.${field}.${errors[field]}`)

  return {
    saveError,
    post,
    workouts: [
      { id: 'none', label: t('compose.noWorkout'), active: !workout, onPress: () => setWorkoutId(null) },
      ...journal
        .filter((e, i) => i < RECENT || e === workout)
        .map(e => ({
          id: e.id,
          label: `${e.title} · ${longDate(parseYmd(e.date))}`,
          active: e === workout,
          onPress: () => setWorkoutId(e.id),
        })),
    ],
    hasWorkout: !!workout,
    sports: SPORT_TYPES.map(s => ({
      id: s.id,
      label: t(`sport.${s.id}`),
      active: post.sport === s.id,
      onPress: () => setSport(s.id),
    })),
    title: { value: post.title, onChangeText: setTitle, maxLength: POST_TITLE_MAX, error: errorOf('title') },
    text: { value: text, onChangeText: setText, maxLength: POST_TEXT_MAX, error: errorOf('text') },
    audience: t(me.isPrivate ? 'compose.forFollowers' : 'compose.forEveryone'),
    publish: async () => {
      const invalid = validatePost(post)
      setErrors(invalid)
      if (Object.keys(invalid).length) return
      let created
      if (await act(async () => (created = await api.createPost(post)))) router.replace(`/post/${created.id}`)
    },
  }
}
