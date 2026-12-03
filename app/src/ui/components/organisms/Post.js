import { useRef } from 'react'
import { Image, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Link } from 'expo-router'
import Avatar from '@/ui/components/base/Avatar'
import Badge from '@/ui/components/base/Badge'
import Button from '@/ui/components/base/Button'
import Icon from '@/ui/components/base/Icon'
import Row from '@/ui/components/base/Row'
import SportIcon from '@/ui/components/base/SportIcon'
import Text from '@/ui/components/base/Text'
import UserLink from '@/ui/components/base/UserLink'
import WorkoutSummary from '@/ui/components/organisms/WorkoutSummary'
import { usePost } from '@/ui/hooks/usePost'
import { fs, radius, space, makeStyles, useColors } from '@/ui/theme'
import { useT } from '@/ui/i18n'

// The only post format (Strava-style): who/when → title + text → workout data → media (secondary, 16:9 strip) → actions → comments.
// `me` = current user ({ name, avatar }) for comments you add. `detail` = post detail screen: all comments, title not a link.
// Video is a labelled poster only (ponytail: upgrade with expo-video).
export default function Post({ post, me, detail = false }) {
  const colors = useColors()
  const st = useSt()
  const trackRef = useRef(null)
  const p = usePost(post, me, detail, trackRef)
  const t = useT()
  return (
    <View style={st.post}>
      <Row gap={3}>
        <Link href={p.profileHref} asChild>
          <Pressable accessibilityLabel={t('common.profileOf', { name: post.user.name })}>
            <Avatar src={post.user.avatar} size="md" />
          </Pressable>
        </Link>
        <View style={st.who}>
          <Text numberOfLines={1}>
            <UserLink user={post.user}>{post.user.name}</UserLink>
            <Text variant="dim">{p.byline}</Text>
          </Text>
        </View>
        {!!post.sport && <SportIcon sport={post.sport} size="sm" />}
      </Row>

      {p.hasBody && (
        <View style={st.body}>
          {!!post.title && detail && <Text variant="h3">{post.title}</Text>}
          {!!post.title && !detail && (
            <Link href={p.postHref} asChild>
              <Pressable accessibilityRole="link">
                <Text weight="semibold">{post.title}</Text>
              </Pressable>
            </Link>
          )}
          {!!post.text && <Text variant="muted">{post.text}</Text>}
          {!!post.badge && (
            <Badge tone="accent" icon={post.badge.icon}>
              {post.badge.label}
            </Badge>
          )}
        </View>
      )}

      <WorkoutSummary post={post} />

      {p.media.length > 0 && (
        <View style={st.media} onLayout={p.onMediaLayout}>
          {p.mediaW > 0 && (
            <ScrollView
              ref={trackRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              scrollEventThrottle={16}
              onScroll={p.onMediaScroll}
            >
              {p.media.map((m, i) => (
                <View key={i} style={{ width: p.mediaW, height: p.mediaH }}>
                  <Image
                    source={{ uri: m.uri }}
                    style={StyleSheet.absoluteFill}
                    resizeMode="cover"
                    accessibilityLabel={post.title || t('post.media')}
                  />
                  {m.video && (
                    <View style={st.videoTag}>
                      <Ionicons name="videocam" size={14} color="#fff" />
                      <Text variant="dim" weight="medium" tone="default">
                        {t('post.videoPreview')}
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>
          )}
          {!!p.prev && (
            <Pressable
              style={[st.arrow, { left: space[3] }]}
              onPress={p.prev}
              accessibilityLabel={t('common.previous')}
            >
              <Ionicons name="chevron-back" size={18} color="#fff" />
            </Pressable>
          )}
          {!!p.next && (
            <Pressable style={[st.arrow, { right: space[3] }]} onPress={p.next} accessibilityLabel={t('common.next')}>
              <Ionicons name="chevron-forward" size={18} color="#fff" />
            </Pressable>
          )}
          {p.multi && (
            <>
              <View style={st.counter}>
                <Text variant="dim" weight="medium" tone="default">
                  {p.counter}
                </Text>
              </View>
              <View style={st.dots}>
                {p.media.map((_, i) => (
                  <Pressable
                    key={i}
                    onPress={() => p.goToMedia(i)}
                    style={[st.dot, i === p.activeMedia && st.dotActive]}
                    accessibilityLabel={t('post.mediaN', { n: i + 1 })}
                  />
                ))}
              </View>
            </>
          )}
        </View>
      )}

      {p.canReport && (
        <View style={st.report}>
          <Button variant="ghost" size="sm" onPress={p.report} disabled={p.reported}>
            {p.reportLabel}
          </Button>
        </View>
      )}

      <View style={st.actions}>
        {p.actions.map(a => (
          <Pressable
            key={a.key}
            style={({ pressed }) => [st.btn, pressed && { opacity: 0.6 }]}
            onPress={a.onPress}
            accessibilityRole="button"
            accessibilityLabel={a.label}
            accessibilityState={a.state}
          >
            <Icon name={a.name} tone={a.tone} />
            {a.showCount && (
              <Text variant="dim" weight="medium" tone={a.tone}>
                {a.count}
              </Text>
            )}
          </Pressable>
        ))}
      </View>

      {p.showComments && (
        <View style={st.comments}>
          {p.comments.map((c, i) => (
            <Row key={i} align="flex-start" gap={2}>
              <Avatar src={c.avatar} size="xs" />
              <Text variant="small" fill>
                <Text variant="small" weight="semibold">
                  {c.user}{' '}
                </Text>
                <Text variant="muted">{c.text}</Text>
              </Text>
            </Row>
          ))}
          {!!p.moreLabel && (
            <View style={st.more}>
              <Button variant="ghost" size="sm" onPress={p.showAllComments}>
                {p.moreLabel}
              </Button>
            </View>
          )}
          {p.commenting && (
            <View style={st.commentRow}>
              <Avatar src={me.avatar} size="xs" />
              <TextInput
                autoFocus
                value={p.commentText}
                onChangeText={p.setCommentText}
                onSubmitEditing={p.addComment}
                placeholder={t('post.addComment')}
                placeholderTextColor={colors.textDim}
                returnKeyType="send"
                maxLength={500}
                accessibilityLabel={t('post.comment')}
                style={st.commentInput}
              />
              <Button size="sm" onPress={p.addComment} disabled={!p.canPost}>
                {t('post.publish')}
              </Button>
            </View>
          )}
        </View>
      )}
    </View>
  )
}

const overlay = { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.55)' }
// Timeline item, not a boxed card: hairline separator between posts.
const useSt = makeStyles(colors =>
  StyleSheet.create({
    report: { alignSelf: 'flex-start' },
    post: {
      paddingVertical: space[4],
      gap: space[3],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },

    who: { flex: 1, minWidth: 0, gap: 2 },

    body: { gap: space[1] },

    media: {
      borderRadius: radius.md,
      overflow: 'hidden',
      backgroundColor: colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    videoTag: {
      ...overlay,
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[1],
      left: space[3],
      bottom: space[3],
      paddingVertical: 3,
      paddingHorizontal: 8,
      borderRadius: radius.sm,
    },
    arrow: {
      ...overlay,
      top: '50%',
      marginTop: -16,
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    counter: {
      ...overlay,
      top: space[3],
      right: space[3],
      paddingVertical: 2,
      paddingHorizontal: 8,
      borderRadius: radius.sm,
      overflow: 'hidden',
    },
    dots: {
      position: 'absolute',
      bottom: space[3],
      left: 0,
      right: 0,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
    },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.38)' },
    dotActive: { width: 18, backgroundColor: '#fff' },

    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: space[2],
      marginHorizontal: -space[2],
    },
    btn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 44,
      minWidth: 44,
      paddingHorizontal: space[2],
      borderRadius: radius.md,
    },

    comments: { gap: space[2] },
    more: { alignSelf: 'flex-start' },
    commentRow: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingTop: space[1] },
    commentInput: {
      flex: 1,
      backgroundColor: colors.surface2,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingVertical: space[2],
      paddingHorizontal: space[3],
      color: colors.text,
      fontSize: fs.sm,
    },
  }),
)
