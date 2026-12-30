import { useCallback } from 'react'
import { router, useLocalSearchParams } from 'expo-router'
import { EmptyState, IconButton, Loading, Post, Row, Screen, Text } from '@/ui/components'
import { useLoad } from '@/ui/hooks/useLoad'
import { api } from '@/api'
import { space } from '@/ui/theme'
import { useT } from '@/ui/i18n'

async function loadPost(id) {
  const [me, post] = await Promise.all([api.getMe(), api.getPost(id)])
  return { me, post }
}

const leave = () => (router.canGoBack() ? router.back() : router.replace('/'))

// Activity detail: the same Post, fully expanded (all exercises/splits, all comments).
export default function PostScreen() {
  const t = useT()
  const id = String(useLocalSearchParams().id || '')
  const { data, error, reload } = useLoad(useCallback(() => loadPost(id), [id]))

  return (
    <Screen style={{ gap: space[2] }}>
      <Row gap={3}>
        <IconButton icon="back" label={t('common.back')} onPress={leave} />
        <Text variant="h2">{t('post.activity')}</Text>
      </Row>
      {!data && <Loading error={error} onRetry={reload} />}
      {data &&
        (data.post ? (
          <Post post={data.post} me={data.me} detail onDeleted={leave} />
        ) : (
          <EmptyState icon="search-outline" title={t('post.unavailable')} description={t('post.unavailableText')} />
        ))}
    </Screen>
  )
}
