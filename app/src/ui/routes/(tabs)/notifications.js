import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { Avatar, Button, EmptyState, Icon, IconButton, Loading, Row, Screen, Text, Toast } from '@/ui/components'
import { useNotifications } from '@/ui/hooks/useNotifications'
import { useWide } from '@/ui/hooks/useWide'
import { space, makeStyles, rem } from '@/ui/theme'
import { timeAgo } from '@/ui/format'
import { useT } from '@/ui/i18n'

export default function NotificationsScreen() {
  const st = useSt()
  const t = useT()
  const wide = useWide() // a sidebar tab on wide screens (no back), reached from the top-bar bell on phones
  const n = useNotifications()

  return (
    <View style={{ flex: 1 }}>
      <Screen style={{ gap: space[5] }}>
        <Row gap={3}>
          {!wide && <IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />}
          <Text variant="h2" fill>
            {t('nav.notifications')}
          </Text>
          {n.unread && (
            <Button variant="ghost" size="sm" onPress={n.markAllRead}>
              {t('notif.markAll')}
            </Button>
          )}
        </Row>

        {n.loading ? (
          <Loading error={n.error} onRetry={n.retry} />
        ) : n.items.length ? (
          <View>
            {n.items.map((x, i) => (
              <View key={x.id} style={[st.notifications__item, i > 0 && st['notifications__item--sep']]}>
                <Pressable style={st.notifications__main} onPress={x.open} accessibilityRole="button">
                  {x.actor ? (
                    <Avatar src={x.actor.avatar} size="md" />
                  ) : (
                    <View style={st.notifications__glyph}>
                      <Icon name="trophy-outline" size="md" tone="muted" />
                    </View>
                  )}
                  <View style={st.notifications__content}>
                    <Text variant="muted" tone={x.read ? undefined : 'default'}>
                      {!!x.actor && (
                        <Text variant="muted" weight="semibold" tone="default">
                          {x.actor.name}{' '}
                        </Text>
                      )}
                      {t(`notif.type.${x.type}`)}
                    </Text>
                    {!!x.content && (
                      <Text variant="muted" tone="dim" numberOfLines={1}>
                        {x.content}
                      </Text>
                    )}
                    <Text variant="dim">{timeAgo(x.createdAt)}</Text>
                  </View>
                  {!x.read && <View style={st.notifications__unread} accessibilityLabel={t('notif.unread')} />}
                </Pressable>
                {!!x.accept && (
                  <Row gap={2}>
                    <Button size="sm" variant="secondary" onPress={x.accept}>
                      {t('notif.accept')}
                    </Button>
                    <Button size="sm" variant="ghost" onPress={x.decline}>
                      {t('notif.decline')}
                    </Button>
                  </Row>
                )}
              </View>
            ))}
          </View>
        ) : (
          <EmptyState
            icon="notifications-off-outline"
            title={t('notif.emptyTitle')}
            description={t('notif.emptyText')}
          />
        )}
      </Screen>
      <Toast message={n.saveError} />
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    notifications__item: { gap: space[3], paddingVertical: space[4] },
    notifications__main: { flexDirection: 'row', alignItems: 'flex-start', gap: space[3] },
    'notifications__item--sep': { borderTopWidth: 1, borderTopColor: colors.border },
    notifications__glyph: {
      width: rem(2.5),
      height: rem(2.5),
      borderRadius: rem(1.25),
      backgroundColor: colors.surface2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    notifications__content: { flex: 1, minWidth: 0, gap: rem(0.125) },
    notifications__unread: {
      alignSelf: 'center',
      width: rem(0.375),
      height: rem(0.375),
      borderRadius: rem(0.1875),
      backgroundColor: colors.accent,
    },
  }),
)
