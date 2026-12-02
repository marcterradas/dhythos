import { useRef, useState } from 'react'
import { Image, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import Avatar from '@/ui/components/atoms/Avatar'
import Badge from '@/ui/components/atoms/Badge'
import Button from '@/ui/components/atoms/Button'
import Row from '@/ui/components/atoms/Row'
import SportIcon from '@/ui/components/atoms/SportIcon'
import Text from '@/ui/components/atoms/Text'
import UserLink from '@/ui/components/molecules/UserLink'
import WorkoutSummary from '@/ui/components/organisms/WorkoutSummary'
import { colors, fs, fw, radius, space } from '@/ui/theme'

// The only post format (Strava-style): who/when → title + text → workout data (always visible) → media (secondary) → actions → comments.
// `me` = current user ({ name, avatar }), used for the comments you add.
// `detail` = post detail screen: all comments, title not a link.
export default function Post({ post, me, detail = false }) {
  const [kudos, setKudos] = useState(post.kudos ?? 0)
  const [liked, setLiked] = useState(!!post.kudoed)
  const [showCommentInput, setShowCommentInput] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [showAllComments, setShowAllComments] = useState(detail)
  const [comments, setComments] = useState(post.comments ?? [])
  const [reposted, setReposted] = useState(false)
  const [saved, setSaved] = useState(false) // private: no count shown
  const [activeMedia, setActiveMedia] = useState(0)
  const [mediaW, setMediaW] = useState(0)
  const trackRef = useRef(null)

  const media = post.media ?? (post.image ? [{ type: 'image', url: post.image }] : [])
  const visibleComments = showAllComments ? comments : comments.slice(0, 2)
  const hiddenCount = Math.max(0, comments.length - 2)

  function toggleKudos() {
    setKudos(k => k + (liked ? -1 : 1))
    setLiked(!liked)
  }

  function addComment() {
    const text = commentText.trim()
    if (!text) return
    setComments([...comments, { user: me.name, avatar: me.avatar, text }])
    setCommentText('')
    setShowCommentInput(false)
    setShowAllComments(true)
  }

  function goToMedia(i) {
    trackRef.current?.scrollTo({ x: i * mediaW, animated: true })
    setActiveMedia(i)
  }

  // Media is secondary to the workout data: short 16:9 strip, capped on desktop.
  const mediaH = Math.min(mediaW * 0.5625, 300)

  // Action row: comment, repost, like, save, share. Outline icon = off, filled = on.
  const actions = [
    { icon: 'chatbubble', label: 'Comment', on: showCommentInput, count: comments.length, onPress: () => setShowCommentInput(!showCommentInput) },
    { icon: 'repeat', label: reposted ? 'Undo repost' : 'Repost', on: reposted, onPress: () => setReposted(!reposted) },
    { icon: 'heart', label: liked ? 'Unlike' : 'Like', on: liked, count: kudos, onPress: toggleKudos, onColor: colors.mood },
    { icon: 'bookmark', label: saved ? 'Remove from saved' : 'Save', on: saved, onPress: () => setSaved(!saved) },
    // ponytail: share is a dead button until there's a share sheet (expo-sharing / Web Share API).
    { icon: 'share-social', label: 'Share' },
  ]

  return (
    <View style={st.post}>
      <Row gap={3}>
        {/* /u/<me> redirects to /profile */}
        <Pressable onPress={() => router.push(`/u/${post.user.username}`)} accessibilityLabel={`${post.user.name}'s profile`}>
          <Avatar src={post.user.avatar} size="md" />
        </Pressable>
        <View style={st.who}>
          <Text numberOfLines={1}>
            <UserLink user={post.user} style={st.name}>{post.user.name}</UserLink>
            <Text variant="dim"> @{post.user.username} · {post.when}</Text>
          </Text>
        </View>
        {!!post.sport && <SportIcon sport={post.sport} size="sm" />}
      </Row>

      {!!(post.title || post.text || post.badge) && (
        <View style={st.body}>
          {!!post.title && (detail
            ? <Text variant="h3">{post.title}</Text>
            : (
              <Pressable onPress={() => router.push(`/post/${post.id}`)} accessibilityRole="link">
                <Text weight="semibold">{post.title}</Text>
              </Pressable>
            ))}
          {!!post.text && <Text variant="small" color={colors.textMuted} style={{ lineHeight: 21 }}>{post.text}</Text>}
          {!!post.badge && <Badge tone="accent" icon={post.badge.icon}>{post.badge.label}</Badge>}
        </View>
      )}

      <WorkoutSummary post={post} />

      {media.length > 0 && (
        <View style={st.media} onLayout={e => setMediaW(e.nativeEvent.layout.width)}>
          {mediaW > 0 && (
            <ScrollView
              ref={trackRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              scrollEventThrottle={16}
              onScroll={e => setActiveMedia(Math.round(e.nativeEvent.contentOffset.x / mediaW))}
            >
              {media.map((m, i) => (
                <View key={i} style={{ width: mediaW, height: mediaH }}>
                  <Image
                    source={{ uri: m.type === 'video' ? m.thumb : m.url }}
                    style={StyleSheet.absoluteFill}
                    resizeMode="cover"
                    accessibilityLabel={post.title || 'Post media'}
                  />
                  {/* ponytail: poster only, labelled as such (no fake play icon). Upgrade: expo-video. */}
                  {m.type === 'video' && (
                    <Row gap={1} style={st.videoTag}>
                      <Ionicons name="videocam" size={12} color="#fff" />
                      <Text variant="dim" weight="medium" color="#fff">Video preview</Text>
                    </Row>
                  )}
                </View>
              ))}
            </ScrollView>
          )}
          {media.length > 1 && (
            <>
              {activeMedia > 0 && (
                <Pressable style={[st.arrow, { left: space[3] }]} onPress={() => goToMedia(activeMedia - 1)} accessibilityLabel="Previous">
                  <Ionicons name="chevron-back" size={18} color="#fff" />
                </Pressable>
              )}
              {activeMedia < media.length - 1 && (
                <Pressable style={[st.arrow, { right: space[3] }]} onPress={() => goToMedia(activeMedia + 1)} accessibilityLabel="Next">
                  <Ionicons name="chevron-forward" size={18} color="#fff" />
                </Pressable>
              )}
              <Text variant="dim" weight="medium" color="#fff" style={st.counter}>{activeMedia + 1}/{media.length}</Text>
              <Row gap={1} justify="center" style={st.dots}>
                {media.map((_, i) => (
                  <Pressable key={i} onPress={() => goToMedia(i)} style={[st.dot, i === activeMedia && st.dotActive]} accessibilityLabel={`Media ${i + 1}`} />
                ))}
              </Row>
            </>
          )}
        </View>
      )}

      <Row justify="space-between" style={st.actions}>
        {actions.map(a => {
          const color = a.on ? (a.onColor ?? colors.text) : colors.textDim
          return (
            <Pressable
              key={a.icon}
              style={({ pressed }) => [st.btn, pressed && { opacity: 0.6 }]}
              onPress={a.onPress}
              accessibilityRole="button"
              accessibilityLabel={a.label}
              accessibilityState={a.onPress && a.icon !== 'chatbubble' ? { selected: !!a.on } : undefined}
            >
              <Ionicons name={a.on ? a.icon : `${a.icon}-outline`} size={19} color={color} />
              {a.count > 0 && <Text variant="dim" weight="medium" color={color}>{a.count}</Text>}
            </Pressable>
          )
        })}
      </Row>

      {(comments.length > 0 || showCommentInput) && (
        <View style={st.comments}>
          {visibleComments.map((c, i) => (
            <Row key={i} align="flex-start" gap={2}>
              <Avatar src={c.avatar} size="xs" />
              <Text variant="small" style={{ flex: 1 }}>
                <Text variant="small" weight="semibold">{c.user}  </Text>
                <Text variant="muted">{c.text}</Text>
              </Text>
            </Row>
          ))}

          {hiddenCount > 0 && !showAllComments && (
            <Pressable onPress={() => setShowAllComments(true)} accessibilityRole="button">
              <Text variant="dim">View {hiddenCount} more {hiddenCount === 1 ? 'comment' : 'comments'}</Text>
            </Pressable>
          )}

          {showCommentInput && (
            <Row style={{ paddingTop: space[1] }}>
              <Avatar src={me.avatar} size="xs" />
              <TextInput
                autoFocus
                value={commentText}
                onChangeText={setCommentText}
                onSubmitEditing={addComment}
                placeholder="Add a comment…"
                placeholderTextColor={colors.textDim}
                returnKeyType="send"
                maxLength={500}
                accessibilityLabel="Comment"
                style={st.commentInput}
              />
              <Button size="sm" onPress={addComment} disabled={!commentText.trim()}>Post</Button>
            </Row>
          )}
        </View>
      )}
    </View>
  )
}

const overlay = { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.55)' }
// Timeline item, not a boxed card: hairline separator between posts.
const st = StyleSheet.create({
  post: { paddingVertical: space[4], gap: space[3], borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },

  who: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontWeight: fw.semibold, color: colors.text },

  body: { gap: space[1] },

  media: { borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  videoTag: { ...overlay, left: space[3], bottom: space[3], paddingVertical: 3, paddingHorizontal: 8, borderRadius: radius.sm },
  arrow: { ...overlay, top: '50%', marginTop: -16, width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  counter: { ...overlay, top: space[3], right: space[3], paddingVertical: 2, paddingHorizontal: 8, borderRadius: radius.sm, overflow: 'hidden' },
  dots: { position: 'absolute', bottom: space[3], left: 0, right: 0, gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.38)' },
  dotActive: { width: 18, backgroundColor: '#fff' },

  actions: { marginHorizontal: -space[2] },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40, minWidth: 40, paddingHorizontal: space[2], borderRadius: radius.md },

  comments: { gap: space[2] },
  commentInput: {
    flex: 1, backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    paddingVertical: space[2], paddingHorizontal: space[3], color: colors.text, fontSize: fs.sm,
  },
})
