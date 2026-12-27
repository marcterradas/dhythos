import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { Avatar, Button, EmptyState, Icon, IconButton, Row, Screen, Text } from '@/ui/components'
import { useLoad } from '@/ui/hooks/useLoad'
import { useWide } from '@/ui/hooks/useWide'
import { api } from '@/api'
import { space, makeStyles, rem } from '@/ui/theme'
import { timeAgo } from '@/ui/format'
import { useT } from '@/ui/i18n'

export default function NotificationsScreen() {
  const st = useSt()
  const t = useT()
  const wide = useWide() // a sidebar tab on wide screens (no back), reached from the top-bar bell on phones
  const { data, reload } = useLoad(api.getNotifications)
  const notifications = data ?? []
  const unreadCount = notifications.filter(n => !n.read).length

  const markRead = async id => {
    await api.markNotificationRead(id)
    reload()
  }
  const markAllRead = async () => {
    await api.markAllNotificationsRead()
    reload()
  }

  return (
    <Screen style={{ gap: space[5] }}>
      <Row gap={3}>
        {!wide && <IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />}
        <Text variant="h2" fill>
          {t('nav.notifications')}
        </Text>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onPress={markAllRead}>
            {t('notif.markAll')}
          </Button>
        )}
      </Row>

      {notifications.length ? (
        <View>
          {notifications.map((n, i) => (
            <Pressable
              key={n.id}
              style={[st.notifications__item, i > 0 && st['notifications__item--sep']]}
              onPress={() => markRead(n.id)}
            >
              {n.avatar ? (
                <Avatar src={n.avatar} size="md" />
              ) : (
                <View style={st.notifications__glyph}>
                  <Icon name="trophy-outline" size="md" tone="muted" />
                </View>
              )}
              <View style={st.notifications__content}>
                <Text variant="muted" tone={n.read ? undefined : 'default'}>
                  {!!n.user && (
                    <Text variant="muted" weight="semibold" tone="default">
                      {n.user}{' '}
                    </Text>
                  )}
                  {t(`notif.type.${n.type}`)}
                </Text>
                {!!n.content && (
                  <Text variant="muted" tone="dim" numberOfLines={1}>
                    {n.content}
                  </Text>
                )}
                <Text variant="dim">{timeAgo(n.createdAt)}</Text>
              </View>
              {!n.read && <View style={st.notifications__unread} accessibilityLabel={t('notif.unread')} />}
            </Pressable>
          ))}
        </View>
      ) : (
        <EmptyState icon="notifications-off-outline" title={t('notif.emptyTitle')} description={t('notif.emptyText')} />
      )}
    </Screen>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    notifications__item: { flexDirection: 'row', alignItems: 'flex-start', gap: space[3], paddingVertical: space[4] },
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
