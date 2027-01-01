import { Image, StyleSheet, View } from 'react-native'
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
import { radius, rem, space } from '@/ui/theme'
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
            <View style={{ gap: space[2] }}>
              <Text variant="label">{p.photosLabel}</Text>
              {p.photos.length > 0 && (
                <Row gap={2} wrap>
                  {p.photos.map(x => (
                    <View key={x.uri}>
                      <Image source={{ uri: x.uri }} style={st.newPost__photo} accessibilityLabel={x.label} />
                      <View style={st.newPost__remove}>
                        <IconButton icon="close" size="sm" variant="filled" label={x.removeLabel} onPress={x.remove} />
                      </View>
                    </View>
                  ))}
                </Row>
              )}
              {!!p.addPhotos && (
                <Row>
                  <Button variant="secondary" size="sm" onPress={p.addPhotos}>
                    {t('compose.addPhotos')}
                  </Button>
                </Row>
              )}
            </View>
            {p.hasWorkout && (
              <>
                <WorkoutSummary post={p.post} />
                {!!p.video && (
                  <Row>
                    <Chip {...p.video}>{t('compose.video')}</Chip>
                  </Row>
                )}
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

const st = StyleSheet.create({
  newPost__photo: { width: rem(6), height: rem(6), borderRadius: radius.md },
  newPost__remove: { position: 'absolute', top: space[1], right: space[1] },
})
