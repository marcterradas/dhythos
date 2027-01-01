import { useState } from 'react'
import { api } from '@/api'
import { useAction } from '@/ui/hooks/useAction'
import { timeAgo } from '@/ui/format'
import { COMMENT_MAX, validateComment } from 'shared/domain/posts'
import { useT } from '@/ui/i18n'

// One timeline post: kudos, comments, the media carousel, reporting a fake video and, on its own page, deleting.
// Likes show at once and roll back if saving fails.
export function usePost(post, me, detail, trackRef, onDeleted) {
  const t = useT()
  const [kudos, setKudos] = useState(post.kudos ?? 0)
  const [liked, setLiked] = useState(!!post.kudoed)
  const [commenting, setCommenting] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [allComments, setAllComments] = useState(detail)
  const [comments, setComments] = useState(post.comments ?? [])
  const [deleting, setDeleting] = useState(null) // what the dialog asks about: 'post' | a comment | null
  const { act, error: deleteError } = useAction()
  const [activeMedia, setActiveMedia] = useState(0)
  const [mediaW, setMediaW] = useState(0)
  const [reported, setReported] = useState(!!post.reported)
  const [seen, setSeen] = useState(post)

  // The screen reloaded: show the saved numbers (the like may have been given on the post's own page).
  if (post !== seen) {
    setSeen(post)
    setKudos(post.kudos)
    setLiked(!!post.kudoed)
    setComments(post.comments)
    setReported(!!post.reported)
  }

  const media = (post.media ?? (post.image ? [{ type: 'image', url: post.image }] : [])).map(m => ({
    uri: m.url,
    video: m.type === 'video',
  }))
  // Fake-video reports replace review: only on someone else's post that has a video.
  const mine = post.user.id === me?.id
  const canReport = media.some(m => m.video) && !mine
  const report = async () => {
    await api.reportVideo(post.id)
    setReported(true)
  }
  const hidden = allComments ? 0 : Math.max(0, comments.length - 2)

  const showKudos = on => {
    setKudos(k => k + (on ? 1 : -1))
    setLiked(on)
  }
  const toggleKudos = () => {
    showKudos(!liked)
    api.setKudos(post.id, !liked).catch(() => showKudos(liked))
  }
  const goToMedia = i => {
    trackRef.current?.scrollTo({ x: i * mediaW, animated: true })
    setActiveMedia(i)
  }
  const addComment = async () => {
    if (validateComment(commentText)) return
    setCommentText('') // cleared first, so a second tap can't send it twice
    try {
      const comment = await api.addComment(post.id, commentText)
      setComments(list => [...list, comment])
    } catch {
      return setCommentText(commentText)
    }
    setCommenting(false)
    setAllComments(true)
  }

  const remove = async () => {
    const isPost = deleting === 'post'
    if (!(await act(() => (isPost ? api.deletePost(post.id) : api.deleteComment(deleting.id))))) return
    setDeleting(null)
    if (isPost) onDeleted?.()
    else setComments(list => list.filter(c => c.id !== deleting.id))
  }

  // Outline icon = off, filled = on. ponytail: share is a dead button until there's a share sheet.
  const actions = [
    {
      icon: 'chatbubble',
      label: t('post.comment'),
      on: commenting,
      count: comments.length,
      onPress: () => setCommenting(!commenting),
    },
    {
      icon: 'heart',
      label: t(liked ? 'post.unlike' : 'post.like'),
      on: liked,
      toggle: true,
      count: kudos,
      onPress: toggleKudos,
    },
    { icon: 'share-social', label: t('post.share') },
  ].map(a => ({
    ...a,
    key: a.icon,
    name: a.on ? a.icon : `${a.icon}-outline`,
    tone: a.on ? 'default' : 'dim',
    showCount: a.count > 0,
    on: a.toggle ? !!a.on : undefined,
  }))

  return {
    profileHref: `/u/${post.user.username}`,
    postHref: `/post/${post.id}`,
    byline: `@${post.user.username} · ${timeAgo(post.createdAt)}`,
    hasBody: !!(post.title || post.text || post.badge),
    actions,
    comments: (allComments ? comments : comments.slice(0, 2)).map(c => ({
      ...c,
      askDelete: detail && (mine || c.user.id === me?.id) ? () => setDeleting(c) : null,
    })),
    askDelete: detail && mine ? () => setDeleting('post') : null,
    deleting: !!deleting,
    deleteTitle: t(deleting === 'post' ? 'post.deleteQ' : 'post.deleteCommentQ'),
    deleteText: t(deleting === 'post' ? 'post.deleteText' : 'post.deleteCommentText'),
    deleteError,
    keep: () => setDeleting(null),
    remove,
    showComments: comments.length > 0 || commenting,
    moreLabel: hidden > 0 ? t('post.moreComments', { count: hidden }) : null,
    showAllComments: () => setAllComments(true),
    commenting,
    commentText,
    setCommentText,
    addComment,
    canPost: !validateComment(commentText),
    commentMax: COMMENT_MAX,
    media,
    mediaW,
    mediaH: Math.min(mediaW * 0.5625, 300),
    onMediaLayout: e => setMediaW(e.nativeEvent.layout.width),
    onMediaScroll: e => setActiveMedia(Math.round(e.nativeEvent.contentOffset.x / mediaW)),
    multi: media.length > 1,
    showDots: !media[activeMedia]?.video, // they would cover the player's controls
    activeMedia,
    counter: `${activeMedia + 1}/${media.length}`,
    prev: activeMedia > 0 ? () => goToMedia(activeMedia - 1) : null,
    next: activeMedia < media.length - 1 ? () => goToMedia(activeMedia + 1) : null,
    goToMedia,
    canReport,
    reported,
    report,
    reportLabel: t(reported ? 'post.reported' : 'post.report'),
  }
}
