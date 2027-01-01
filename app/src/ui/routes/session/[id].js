import { StyleSheet, View } from 'react-native'
import {
  Button,
  Dialog,
  EmptyState,
  ExerciseCard,
  IconButton,
  Input,
  Loading,
  Row,
  Screen,
  Text,
  Toast,
  Video,
} from '@/ui/components'
import { useWorkoutDetail } from '@/ui/hooks/useWorkoutDetail'
import { useT } from '@/ui/i18n'
import { useLocalSearchParams } from 'expo-router'
import { radius, space, makeStyles } from '@/ui/theme'

// Completed workout (brief §6.8): what the Journal shows (title, date line, exercises) as exercise cards like the live
// workout. Each set has its own edit button (edit in place, save, delete); the title too. Delete asks first.
export default function SessionScreen() {
  const st = useSt()
  const { id } = useLocalSearchParams()
  const d = useWorkoutDetail(id)
  const t = useT()

  if (d.loading)
    return (
      <Screen>
        <Loading error={d.loadError} onRetry={d.retry} />
      </Screen>
    )
  if (d.missing) {
    return (
      <Screen>
        <EmptyState icon="search-outline" title={t('session.notFound')} description={t('session.notFoundText')}>
          <Button href="/journal">{t('common.goJournal')}</Button>
        </EmptyState>
      </Screen>
    )
  }

  const v = d.view
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Row gap={1}>
          <IconButton icon="back" label={t('common.back')} onPress={d.back} />
          <View style={st.session__spacer} />
          <IconButton icon="share-outline" label={t('session.share')} onPress={d.share} />
          <IconButton icon="trash-outline" label={t('session.delete')} onPress={d.askDelete} />
        </Row>

        <View style={st.session__section}>
          {d.editingTitle ? (
            <View style={st.session__titleForm}>
              <Input label={t('entry.titleLabel')} value={d.title} error={d.titleError} onChangeText={d.setTitle} />
              <Row gap={2} justify="flex-end">
                <Button size="sm" variant="ghost" onPress={d.cancelTitle}>
                  {t('common.cancel')}
                </Button>
                <Button size="sm" onPress={d.saveTitle}>
                  {t('common.save')}
                </Button>
              </Row>
            </View>
          ) : (
            <Row gap={2}>
              <Text variant="h1" fill>
                {v.title}
              </Text>
              <IconButton icon="create-outline" tone="dim" label={t('session.editTitle')} onPress={d.editTitle} />
            </Row>
          )}
          <Text variant="dim">{v.sub}</Text>
          <Row>
            <Button variant="secondary" size="sm" href={d.postHref}>
              {t('compose.fromWorkout')}
            </Button>
          </Row>
          {!!v.videoText && (
            <Row gap={2}>
              <Text variant="muted" fill aria-live="polite">
                {d.videoBusy ?? v.videoText}
              </Text>
              <Button
                variant="secondary"
                size="sm"
                disabled={!!d.videoBusy}
                onPress={v.hasVideo ? d.askRemoveVideo : d.attachVideo}
              >
                {t(v.hasVideo ? 'session.removeVideo' : 'session.attachVideo')}
              </Button>
            </Row>
          )}
          {!!d.videoUrl && <Video src={d.videoUrl} />}
        </View>

        {d.confirmDelete && (
          <View style={st.session__confirm}>
            <Text weight="semibold">{t('session.deleteQ')}</Text>
            <Text variant="muted">{t('session.deleteText')}</Text>
            <Row>
              <Button variant="danger" fill onPress={d.remove}>
                {t('common.delete')}
              </Button>
              <Button variant="secondary" fill onPress={d.cancelDelete}>
                {t('common.keep')}
              </Button>
            </Row>
          </View>
        )}

        {d.cards.length > 0 && (
          <View>
            {d.cards.map(c => (
              <ExerciseCard key={c.exercise.id ?? c.index} {...c} />
            ))}
          </View>
        )}
      </Screen>
      <Dialog open={d.confirmVideo} onClose={d.keepVideo} title={t('session.removeVideoQ')}>
        <Text variant="muted">{t('session.removeVideoText')}</Text>
        <Row>
          <Button variant="danger" fill onPress={d.removeVideo}>
            {t('session.removeVideo')}
          </Button>
          <Button variant="secondary" fill onPress={d.keepVideo}>
            {t('common.keep')}
          </Button>
        </Row>
      </Dialog>
      <Toast message={d.saveError} />
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    session__spacer: { flex: 1 },
    session__titleForm: { gap: space[2] },
    session__section: {
      gap: space[3],
      paddingVertical: space[5],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
    session__confirm: { gap: space[2], padding: space[4], borderRadius: radius.md, backgroundColor: colors.surface },
  }),
)
