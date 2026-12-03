import { useState } from 'react'
import { api } from '@/api'
import { useT } from '@/ui/i18n'

// One timeline post: kudos, repost, save, comments, the media carousel and reporting a fake video.
// ponytail: all local state until the API has like/comment/save endpoints.
export function usePost(post, me, detail, trackRef) {
  const t = useT()
  const [kudos, setKudos] = useState(post.kudos ?? 0)
  const [liked, setLiked] = useState(!!post.kudoed)
  const [commenting, setCommenting] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [allComments, setAllComments] = useState(detail)
  const [comments, setComments] = useState(post.comments ?? [])
  const [reposted, setReposted] = useState(false)
  const [saved, setSaved] = useState(false)
  const [activeMedia, setActiveMedia] = useState(0)
  const [mediaW, setMediaW] = useState(0)
  const [reported, setReported] = useState(!!post.reported)

  const media = (post.media ?? (post.image ? [{ type: 'image', url: post.image }] : [])).map(m => ({
    uri: m.type === 'video' ? m.thumb : m.url,
    video: m.type === 'video',
  }))
  // Fake-video reports replace review: only on someone else's post that has a video.
  const canReport = media.some(m => m.video) && post.user.username !== me?.username
  const report = async () => {
    await api.reportVideo(post.id)
    setReported(true)
  }
  const hidden = allComments ? 0 : Math.max(0, comments.length - 2)

  const toggleKudos = () => {
    setKudos(k => k + (liked ? -1 : 1))
    setLiked(!liked)
  }
  const goToMedia = i => {
    trackRef.current?.scrollTo({ x: i * mediaW, animated: true })
    setActiveMedia(i)
  }
  const addComment = () => {
    const text = commentText.trim()
    if (!text) return
    setComments([...comments, { user: me.name, avatar: me.avatar, text }])
    setCommentText('')
    setCommenting(false)
    setAllComments(true)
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
      icon: 'repeat',
      label: t(reposted ? 'post.undoRepost' : 'post.repost'),
      on: reposted,
      toggle: true,
      onPress: () => setReposted(!reposted),
    },
    {
      icon: 'heart',
      label: t(liked ? 'post.unlike' : 'post.like'),
      on: liked,
      toggle: true,
      count: kudos,
      onPress: toggleKudos,
    },
    {
      icon: 'bookmark',
      label: t(saved ? 'post.unsave' : 'post.save'),
      on: saved,
      toggle: true,
      onPress: () => setSaved(!saved),
    },
    { icon: 'share-social', label: t('post.share') },
  ].map(a => ({
    ...a,
    key: a.icon,
    name: a.on ? a.icon : `${a.icon}-outline`,
    tone: a.on ? 'default' : 'dim',
    showCount: a.count > 0,
    state: a.toggle ? { selected: !!a.on } : undefined,
  }))

  return {
    profileHref: `/u/${post.user.username}`,
    postHref: `/post/${post.id}`,
    byline: ` @${post.user.username} · ${post.when}`,
    hasBody: !!(post.title || post.text || post.badge),
    actions,
    comments: allComments ? comments : comments.slice(0, 2),
    showComments: comments.length > 0 || commenting,
    moreLabel: hidden > 0 ? t('post.moreComments', { count: hidden }) : null,
    showAllComments: () => setAllComments(true),
    commenting,
    commentText,
    setCommentText,
    addComment,
    canPost: !!commentText.trim(),
    media,
    mediaW,
    mediaH: Math.min(mediaW * 0.5625, 300),
    onMediaLayout: e => setMediaW(e.nativeEvent.layout.width),
    onMediaScroll: e => setActiveMedia(Math.round(e.nativeEvent.contentOffset.x / mediaW)),
    multi: media.length > 1,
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
