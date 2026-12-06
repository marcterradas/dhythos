import { FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { AppHeader, Avatar, Badge, EmptyState, IconButton, Input, Row, Screen, Text } from '@/ui/components'
import { useMessages } from '@/ui/hooks/useMessages'
import { space, radius, makeStyles, rem } from '@/ui/theme'
import { useT } from '@/ui/i18n'

// Chat with friends. A sidebar tab on wide screens; on phones reached from the top-bar chat icon.
export default function MessagesScreen() {
  const st = useSt()
  const t = useT()
  const m = useMessages()

  const list = (
    <View style={st.messages__list}>
      {m.conversations.map(c => (
        <Pressable
          key={c.id}
          onPress={() => m.select(c.id)}
          accessibilityRole="button"
          accessibilityLabel={c.name}
          style={[st.messages__item, m.wide && c.id === m.selectedId && st['messages__item--active']]}
        >
          <Avatar src={c.avatar} size="md" />
          <View style={st.messages__itemText}>
            <Row justify="space-between">
              <Text weight={c.unread ? 'semibold' : 'medium'} numberOfLines={1} fill>
                {c.name}
              </Text>
              <Text variant="dim">{c.time}</Text>
            </Row>
            <Row>
              <Text variant="muted" tone={c.unread ? 'default' : 'muted'} numberOfLines={1} fill>
                {c.preview}
              </Text>
              {c.unread > 0 && (
                <Badge tone="accent" variant="solid">
                  {String(c.unread)}
                </Badge>
              )}
            </Row>
          </View>
        </Pressable>
      ))}
    </View>
  )

  const thread = m.open && (
    <KeyboardAvoidingView
      style={st.messages__thread}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={rem(6)}
    >
      <View style={st.messages__threadHead}>
        <Row gap={3}>
          {!m.wide && <IconButton icon="back" label={t('common.back')} onPress={m.close} />}
          <Avatar src={m.open.avatar} size="sm" />
          <Text weight="semibold" numberOfLines={1} fill>
            {m.open.name}
          </Text>
        </Row>
      </View>
      <FlatList
        inverted
        data={m.open.newestFirst}
        keyExtractor={msg => String(msg.id)}
        contentContainerStyle={st.messages__bubbles}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item: msg }) => (
          <View style={[st.messages__bubble, msg.isMe && st['messages__bubble--me']]}>
            <Text tone={msg.isMe ? 'inverse' : 'default'}>{msg.text}</Text>
            <Text variant="dim" tone={msg.isMe ? 'inverse' : 'dim'} align="right">
              {msg.time}
            </Text>
          </View>
        )}
      />
      <Row gap={2} align="flex-start">
        <View style={st.messages__input}>
          <Input
            value={m.draft}
            onChangeText={m.setDraft}
            placeholder={t('chat.placeholder')}
            accessibilityLabel={t('chat.placeholder')}
            onSubmitEditing={m.send}
            returnKeyType="send"
            error={m.error}
          />
        </View>
        <IconButton icon="send" label={t('chat.send')} variant="filled" onPress={m.send} disabled={!m.canSend} />
      </Row>
    </KeyboardAvoidingView>
  )

  return (
    <Screen scroll={false} style={st.messages} header={<AppHeader title={t('nav.messages')} />}>
      {!m.wide && !m.open && (
        <Row gap={3}>
          <IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />
          <Text variant="h2" fill>
            {t('nav.messages')}
          </Text>
        </Row>
      )}
      {!m.loading && !m.conversations.length ? (
        <EmptyState icon="chatbubbles-outline" title={t('chat.emptyTitle')} description={t('chat.emptyText')} />
      ) : m.wide ? (
        <View style={st.messages__panes}>
          <ScrollView style={st.messages__side}>{list}</ScrollView>
          {thread}
        </View>
      ) : m.open ? (
        thread
      ) : (
        <ScrollView>{list}</ScrollView>
      )}
    </Screen>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    messages: { paddingBottom: space[4] },
    messages__panes: { flex: 1, flexDirection: 'row', gap: space[4] },
    messages__side: {
      width: rem(16),
      flexGrow: 0,
      borderRightWidth: StyleSheet.hairlineWidth,
      borderRightColor: colors.border,
    },
    messages__list: { gap: space[1] },
    messages__item: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
      padding: space[2],
      borderRadius: radius.md,
      minHeight: rem(2.75),
    },
    'messages__item--active': { backgroundColor: colors.surface },
    messages__itemText: { flex: 1, minWidth: 0, gap: rem(0.125) },
    messages__thread: { flex: 1, gap: space[3] },
    messages__threadHead: {
      paddingBottom: space[3],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    messages__bubbles: { gap: space[2], paddingVertical: space[2] },
    messages__bubble: {
      maxWidth: '80%',
      alignSelf: 'flex-start',
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      paddingVertical: space[2],
      paddingHorizontal: space[3],
      gap: rem(0.125),
    },
    'messages__bubble--me': { alignSelf: 'flex-end', backgroundColor: colors.accent },
    messages__input: { flex: 1 },
  }),
)
