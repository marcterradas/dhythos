import { useCallback, useState } from 'react'
import { Share } from 'react-native'
import { router } from 'expo-router'
import { api } from '@/api'
import { useAction } from '@/ui/hooks/useAction'
import { useLoad } from '@/ui/hooks/useLoad'
import { useVideoPicker } from '@/ui/hooks/useVideoPicker'
import { sportOf } from 'shared/domain/catalog'
import { parseYmd } from 'shared/domain/dates'
import { candidates } from 'shared/domain/rankeds'
import { editLoggedSets } from 'shared/domain/session'
import { VIDEO_MAX_SEC } from 'shared/domain/video'
import { longDate } from '@/ui/format'
import { useT } from '@/ui/i18n'

async function loadDetail(id) {
  const entry = await api.getJournalEntry(id)
  return { entry, videoUrl: entry?.video ? await api.getVideoUrl(entry.video) : null }
}

/** Entry → what the detail screen shows besides the exercise cards (the same as the Journal), display-ready. */
export function buildDetail(entry, t) {
  return {
    title: entry.title,
    sub: [
      longDate(parseYmd(entry.date)),
      sportOf(entry.sport) ? t(`sport.${entry.sport}`) : entry.sport,
      entry.mood && t(`mood.${entry.mood}`),
      entry.source === 'manual' && t('entry.manual'),
    ]
      .filter(Boolean)
      .join(' · '),
    videoText:
      entry.video || candidates([entry], false).length
        ? t(entry.video ? 'session.videoOn' : 'session.videoOff', { sec: VIDEO_MAX_SEC })
        : null,
    hasVideo: !!entry.video,
  }
}

const shareText = (entry, t) =>
  [
    entry.title,
    ...(entry.exercises ?? []).map(x =>
      t('workout.shareLine', { name: x.name, sets: t('count.sets', { count: x.sets.length }) }),
    ),
  ].join('\n')

// Completed workout screen: what the Journal shows (title, date line, exercises), looking like the live workout (same
// exercise cards). Each set has its own edit button: its values become editable in place, ✓ saves just that set
// (re-validated, like ticking it), or it can be removed. The title has its own edit button too. Delete asks first.
// Share never includes the private note.
export function useWorkoutDetail(id) {
  const t = useT()
  const { data, error: loadError, reload } = useLoad(useCallback(() => loadDetail(id), [id]))
  const { act, error: saveError } = useAction(reload)
  const [setEdit, setSetEdit] = useState(null) // null | { xi, si, set }: the one set being edited
  const [title, setTitle] = useState(null) // null = not editing the title
  const [error, setError] = useState(null)
  const [setErrors, setSetErrors] = useState({})
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [confirmVideo, setConfirmVideo] = useState(false)
  const [uploading, setUploading] = useState(false)
  const { pick, preparing, error: videoError } = useVideoPicker()
  const entry = data?.entry
  const view = entry && buildDetail(entry, t)
  const exercises = entry?.exercises ?? []

  const save = patch =>
    act(() =>
      api.updateJournalEntry(id, {
        title: entry.title,
        notes: entry.notes ?? '',
        satisfaction: entry.satisfaction ?? null,
        ...patch,
      }),
    )
  const withSets = (xi, fn) => exercises.map((x, i) => (i === xi ? { ...x, sets: fn(x.sets) } : x))
  const stopSetEdit = () => {
    setSetEdit(null)
    setSetErrors({})
  }

  return {
    loading: !data,
    loadError,
    retry: reload,
    saveError: saveError || videoError,
    missing: !!data && !entry,
    view,
    confirmDelete,
    cards: exercises.map((x, xi) => {
      const editingSet = setEdit?.xi === xi ? setEdit.si : null
      return {
        exercise: {
          ...x,
          previous: x.previous ?? [],
          sets: editingSet == null ? x.sets : x.sets.map((s, j) => (j === editingSet ? setEdit.set : s)),
        },
        index: xi,
        editingSet,
        errors: setErrors,
        onUpdate: next => setSetEdit(e => ({ ...e, set: next.sets[e.si] })),
        onEditSet: si => {
          setSetErrors({})
          setSetEdit({ xi, si, set: x.sets[si] })
        },
        onCancelSet: stopSetEdit,
        onSaveSet: async () => {
          const next = withSets(xi, sets => sets.map((s, j) => (j === setEdit.si ? setEdit.set : s)))
          const { errors } = editLoggedSets(next)
          setSetErrors(errors)
          if (Object.keys(errors).length) return
          if (await save({ exercises: next })) stopSetEdit()
        },
        onRemoveSet: async si => {
          if (await save({ exercises: withSets(xi, sets => sets.filter((_, j) => j !== si)) })) stopSetEdit()
        },
      }
    }),

    editingTitle: title != null,
    title,
    titleError: error,
    editTitle: () => setTitle(entry.title),
    setTitle,
    cancelTitle: () => {
      setTitle(null)
      setError(null)
    },
    saveTitle: async () => {
      if (!title.trim()) return setError(t('error.entry.title.required'))
      setError(null)
      if (await save({ title })) setTitle(null)
    },

    back: () => (router.canGoBack() ? router.back() : router.replace('/journal')),
    askDelete: () => setConfirmDelete(true),
    cancelDelete: () => setConfirmDelete(false),
    remove: async () => {
      if (!(await act(() => api.deleteJournalEntry(id)))) return
      if (router.canGoBack()) router.back()
      else router.replace('/journal')
    },
    postHref: `/post/new?workout=${id}`,
    videoUrl: data?.videoUrl,
    videoBusy: preparing ? t('session.videoPreparing') : uploading ? t('session.videoUploading') : null,
    attachVideo: async () => {
      const video = await pick()
      if (!video) return
      setUploading(true)
      await act(() => api.setEntryVideo(id, video))
      setUploading(false)
    },
    confirmVideo,
    askRemoveVideo: () => setConfirmVideo(true),
    keepVideo: () => setConfirmVideo(false),
    removeVideo: async () => {
      setConfirmVideo(false)
      await act(() => api.setEntryVideo(id, null))
    },
    share: () => Share.share({ title: entry.title, message: shareText(entry, t) }).catch(() => {}),
  }
}
