import { useRef } from 'react'
import { Image, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Link } from 'expo-router'
import Avatar from '@/ui/components/base/Avatar'
import Badge from '@/ui/components/base/Badge'
import Button from '@/ui/components/base/Button'
import Dialog from '@/ui/components/base/Dialog'
import HitArea from '@/ui/components/base/HitArea'
import Icon from '@/ui/components/base/Icon'
import IconButton from '@/ui/components/base/IconButton'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import UserLink from '@/ui/components/base/UserLink'
import WorkoutSummary from '@/ui/components/organisms/WorkoutSummary'
import { usePost } from '@/ui/hooks/usePost'
import { fs, radius, space, touch, makeStyles, useColors, rem } from '@/ui/theme'
import { useT } from '@/ui/i18n'

// The only post format (Strava-style): who/when → title + text → workout data → media (secondary, 16:9 strip) → actions → comments.
// `me` = current user ({ name, avatar }) for comments you add. `detail` = post detail screen: all comments, title not a link,
// delete my post (then `onDeleted`) and the comments I may.
// Video is a labelled poster only (ponytail: upgrade with expo-video).
export default function Post({ post, me, detail = false, onDeleted }) {
  const colors = useColors()
  const st = useSt()
  const trackRef = useRef(null)
  const p = usePost(post, me, detail, trackRef, onDeleted)
  const t = useT()
  return (
    <View style={st.post}>
      <Row gap={3}>
        <Link href={p.profileHref} asChild>
          <Pressable accessibilityLabel={t('common.profileOf', { name: post.user.name })}>
            <HitArea y={space[1]} x={space[1]} />
            <Avatar src={post.user.avatar} size="md" />
          </Pressable>
        </Link>
        <View style={st.post__author}>
          <Text numberOfLines={1}>
            <UserLink user={post.user}>{post.user.name}</UserLink>
          </Text>
          <Text variant="muted" numberOfLines={1}>
            {p.byline}
          </Text>
        </View>
        {!!p.askDelete && <IconButton icon="trash-outline" tone="dim" label={t('post.delete')} onPress={p.askDelete} />}
      </Row>

      {p.hasBody && (
        <View style={st.post__body}>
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
        <View style={st.post__media} onLayout={p.onMediaLayout}>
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
                    <View style={st.post__videoTag}>
                      <Ionicons name="videocam" size={rem(0.875)} color="#fff" />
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
              style={[st.post__arrow, { left: space[3] }]}
              onPress={p.prev}
              accessibilityLabel={t('common.previous')}
            >
              <Ionicons name="chevron-back" size={rem(1.375)} color="#fff" />
            </Pressable>
          )}
          {!!p.next && (
            <Pressable
              style={[st.post__arrow, { right: space[3] }]}
              onPress={p.next}
              accessibilityLabel={t('common.next')}
            >
              <Ionicons name="chevron-forward" size={rem(1.375)} color="#fff" />
            </Pressable>
          )}
          {p.multi && (
            <>
              <View style={st.post__counter}>
                <Text variant="dim" weight="medium" tone="default">
                  {p.counter}
                </Text>
              </View>
              <View style={st.post__dots}>
                {p.media.map((_, i) => (
                  <Pressable
                    key={i}
                    onPress={() => p.goToMedia(i)}
                    style={[st.post__dot, i === p.activeMedia && st['post__dot--active']]}
                    accessibilityLabel={t('post.mediaN', { n: i + 1 })}
                  />
                ))}
              </View>
            </>
          )}
        </View>
      )}

      {p.canReport && (
        <View style={st.post__report}>
          <Button variant="ghost" size="sm" onPress={p.report} disabled={p.reported}>
            {p.reportLabel}
          </Button>
        </View>
      )}

      <View style={st.post__actions}>
        {p.actions.map(a => (
          <Pressable
            key={a.key}
            style={({ pressed }) => [st.post__action, pressed && { opacity: 0.6 }]}
            onPress={a.onPress}
            accessibilityRole="button"
            accessibilityLabel={a.label}
            aria-selected={a.on}
            aria-pressed={a.on}
          >
            <Icon name={a.name} tone={a.tone} size="xl" />
            {a.showCount && (
              <Text variant="label" tone={a.tone}>
                {a.count}
              </Text>
            )}
          </Pressable>
        ))}
      </View>

      {p.showComments && (
        <View style={st.post__comments}>
          {p.comments.map(c => (
            <Row key={c.id} align="flex-start" gap={2}>
              <Avatar src={c.user.avatar} size="xs" />
              <Text variant="small" fill>
                <Text variant="small" weight="semibold">
                  {c.user.name}{' '}
                </Text>
                <Text variant="muted">{c.text}</Text>
              </Text>
              {!!c.askDelete && (
                <IconButton
                  icon="trash-outline"
                  tone="dim"
                  size="sm"
                  label={t('post.deleteComment')}
                  onPress={c.askDelete}
                />
              )}
            </Row>
          ))}
          {!!p.moreLabel && (
            <View style={st.post__more}>
              <Button variant="ghost" size="sm" onPress={p.showAllComments}>
                {p.moreLabel}
              </Button>
            </View>
          )}
          {p.commenting && (
            <View style={st.post__commentForm}>
              <Avatar src={me.avatar} size="xs" />
              <TextInput
                autoFocus
                value={p.commentText}
                onChangeText={p.setCommentText}
                onSubmitEditing={p.addComment}
                placeholder={t('post.addComment')}
                placeholderTextColor={colors.textDim}
                returnKeyType="send"
                maxLength={p.commentMax}
                accessibilityLabel={t('post.comment')}
                style={st.post__commentInput}
              />
              <Button onPress={p.addComment} disabled={!p.canPost}>
                {t('post.publish')}
              </Button>
            </View>
          )}
        </View>
      )}

      {p.deleting && (
        <Dialog open onClose={p.keep} title={p.deleteTitle}>
          <Text variant="muted">{p.deleteText}</Text>
          {!!p.deleteError && (
            <Text variant="small" tone="danger">
              {p.deleteError}
            </Text>
          )}
          <Row>
            <Button variant="danger" fill onPress={p.remove}>
              {t('common.delete')}
            </Button>
            <Button variant="secondary" fill onPress={p.keep}>
              {t('common.keep')}
            </Button>
          </Row>
        </Dialog>
      )}
    </View>
  )
}

const overlay = { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.55)' }
// Timeline item, not a boxed card: hairline separator between posts.
const useSt = makeStyles(colors =>
  StyleSheet.create({
    post__report: { alignSelf: 'flex-start' },
    post: {
      paddingVertical: space[4],
      gap: space[3],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },

    post__author: { flex: 1, minWidth: 0, gap: rem(0.125) },

    post__body: { gap: space[1] },

    post__media: {
      borderRadius: radius.md,
      overflow: 'hidden',
      backgroundColor: colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    post__videoTag: {
      ...overlay,
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[1],
      left: space[3],
      bottom: space[3],
      paddingVertical: rem(0.1875),
      paddingHorizontal: rem(0.5),
      borderRadius: radius.sm,
    },
    post__arrow: {
      ...overlay,
      top: '50%',
      marginTop: -touch / 2,
      width: touch,
      height: touch,
      borderRadius: radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    post__counter: {
      ...overlay,
      top: space[3],
      right: space[3],
      paddingVertical: rem(0.125),
      paddingHorizontal: rem(0.5),
      borderRadius: radius.sm,
      overflow: 'hidden',
    },
    post__dots: {
      position: 'absolute',
      bottom: space[3],
      left: 0,
      right: 0,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: rem(0.3125),
    },
    post__dot: {
      width: rem(0.375),
      height: rem(0.375),
      borderRadius: rem(0.1875),
      backgroundColor: 'rgba(255,255,255,0.38)',
    },
    'post__dot--active': { width: rem(1.125), backgroundColor: '#fff' },

    post__actions: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: space[2],
      marginHorizontal: -space[2],
    },
    post__action: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[2],
      minHeight: rem(3),
      minWidth: rem(3),
      paddingHorizontal: space[2],
      borderRadius: radius.md,
    },

    post__comments: { gap: space[2] },
    post__more: { alignSelf: 'flex-start' },
    post__commentForm: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingTop: space[1] },
    post__commentInput: {
      flex: 1,
      backgroundColor: colors.surface2,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingVertical: space[2],
      paddingHorizontal: space[3],
      color: colors.text,
      fontSize: fs.md,
    },
  }),
)
