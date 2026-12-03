import { useCallback } from 'react'
import { router, useLocalSearchParams } from 'expo-router'
import { EmptyState, IconButton, Post, Row, Screen, Text } from '@/ui/components'
import { useLoad } from '@/ui/hooks/useLoad'
import { api } from '@/api'
import { space } from '@/ui/theme'

async function loadPost(id) {
  const [me, post] = await Promise.all([api.getMe(), api.getPost(id)])
  return { me, post }
}

// Activity detail: the same Post, fully expanded (all exercises/splits, all comments).
export default function PostScreen() {
  const id = String(useLocalSearchParams().id || '')
  const { data } = useLoad(useCallback(() => loadPost(id), [id]))

  return (
    <Screen style={{ gap: space[2] }}>
      <Row gap={3}>
        <IconButton
          icon="back"
          label="Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
        <Text variant="h2">Activity</Text>
      </Row>
      {data &&
        (data.post ? (
          <Post post={data.post} me={data.me} detail />
        ) : (
          <EmptyState
            icon="search-outline"
            title="Post unavailable"
            description="It was deleted or you can't see it."
          />
        ))}
    </Screen>
  )
}
