import { View } from 'react-native'
import { router } from 'expo-router'
import {
  Button,
  Chip,
  IconButton,
  Input,
  Loading,
  Row,
  Screen,
  Select,
  Text,
  Toast,
  WorkoutSummary,
} from '@/ui/components'
import { useNewPost } from '@/ui/hooks/useNewPost'
import { space } from '@/ui/theme'
import { useT } from '@/ui/i18n'

// Write a post: pick a workout (or only a sport), title, text, and see what of the workout will be shared.
export default function NewPostScreen() {
  const t = useT()
  const p = useNewPost()
  return (
    <View style={{ flex: 1 }}>
      <Screen style={{ gap: space[4] }}>
        <Row gap={3}>
          <IconButton
            icon="back"
            label={t('common.back')}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          />
          <Text variant="h2">{t('compose.title')}</Text>
        </Row>
        {p.loading ? (
          <Loading error={p.error} onRetry={p.retry} />
        ) : (
          <>
            <View style={{ gap: space[1] }}>
              <Text variant="label">{t('compose.workout')}</Text>
              <Select label={t('compose.workout')} options={p.workouts} />
            </View>
            {!p.hasWorkout && (
              <View style={{ gap: space[1] }}>
                <Text variant="label">{t('entry.sport')}</Text>
                <Row gap={2} wrap>
                  {p.sports.map(s => (
                    <Chip key={s.id} size="sm" active={s.active} onPress={s.onPress}>
                      {s.label}
                    </Chip>
                  ))}
                </Row>
              </View>
            )}
            <Input label={t('entry.titleLabel')} {...p.title} />
            <Input label={t('compose.text')} multiline placeholder={t('compose.textPlaceholder')} {...p.text} />
            {p.hasWorkout && (
              <>
                <WorkoutSummary post={p.post} />
                <Text variant="dim">{t('compose.private')}</Text>
              </>
            )}
            <Text variant="muted">{p.audience}</Text>
            <Button onPress={p.publish}>{t('post.publish')}</Button>
          </>
        )}
      </Screen>
      <Toast message={p.saveError} />
    </View>
  )
}
