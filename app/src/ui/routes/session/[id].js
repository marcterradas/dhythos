import { StyleSheet, View } from 'react-native'
import {
  Button,
  Chip,
  EmptyState,
  IconButton,
  Input,
  Row,
  Screen,
  Sheet,
  StatRow,
  Text,
  WorkoutCharts,
} from '@/ui/components'
import { useWorkoutDetail } from '@/ui/hooks/useWorkoutDetail'
import { useT } from '@/ui/i18n'
import { useLocalSearchParams } from 'expo-router'
import { radius, space, makeStyles, rem } from '@/ui/theme'

// Completed workout (brief §6.8): header, sets, private reflection, the three charts; owner can edit (title, feeling,
// note, logged sets) or delete.
export default function SessionScreen() {
  const st = useSt()
  const { id } = useLocalSearchParams()
  const d = useWorkoutDetail(id)
  const t = useT()

  if (d.loading) return <Screen />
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
          <IconButton icon="create-outline" label={t('session.editNotes')} onPress={d.startEdit} />
          <IconButton icon="trash-outline" label={t('session.delete')} onPress={d.askDelete} />
        </Row>

        <View style={st.session__section}>
          <Text variant="h1">{v.title}</Text>
          <Text variant="dim">{v.sub}</Text>
          <StatRow stats={v.stats} />
          {!!v.prs && <Text variant="small">{v.prs}</Text>}
          {!!v.rankeds && (
            <Row gap={2}>
              <Text variant="muted" fill>
                {v.rankeds.text}
              </Text>
              <Button variant="secondary" size="sm" onPress={d.toggleVideo}>
                {v.rankeds.action}
              </Button>
            </Row>
          )}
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

        {v.exercises.length > 0 && (
          <View style={st.session__section}>
            {v.exercises.map(x => (
              <View key={x.name} style={st.session__exercise}>
                <Text weight="semibold">{x.name}</Text>
                <Text variant="small" tone="muted">
                  {x.sets}
                </Text>
              </View>
            ))}
          </View>
        )}

        {v.hasPrivate && (
          <View style={st.session__section}>
            <Text variant="overline">{t('session.private')}</Text>
            {!!v.felt && <Text variant="small">{v.felt}</Text>}
            {!!v.note && <Text tone="muted">{v.note}</Text>}
          </View>
        )}

        {!!v.charts && <WorkoutCharts charts={v.charts} />}
      </Screen>

      <Sheet visible={!!d.form} onClose={d.cancelEdit} overline={t('session.workout')} title={t('session.editNotes')}>
        {!!d.form && (
          <>
            <Input
              label={t('entry.titleLabel')}
              value={d.form.title}
              error={d.error}
              onChangeText={v => d.setField('title', v)}
            />
            <Text variant="label">{t('session.howFelt')}</Text>
            <Row wrap gap={2}>
              {d.feelings.map(f => (
                <Chip key={f.label} size="sm" active={f.active} onPress={f.onPress}>
                  {f.label}
                </Chip>
              ))}
            </Row>
            <Input
              label={t('session.privateNote')}
              value={d.form.notes}
              onChangeText={v => d.setField('notes', v)}
              multiline
            />
            {d.setRows.map(x => (
              <View key={x.key} style={st.session__editExercise}>
                <Text weight="semibold">{x.name}</Text>
                <Row gap={2}>
                  <View style={st.session__setNumber} />
                  {x.columns.map(c => (
                    <View key={c.key} style={st.session__setCell}>
                      <Text variant="overline" align="center">
                        {c.label}
                      </Text>
                    </View>
                  ))}
                  <View style={st.session__setRemove} />
                </Row>
                {x.sets.map(s => (
                  <View key={s.key}>
                    <Row gap={2}>
                      <View style={st.session__setNumber}>
                        <Text variant="small" weight="semibold" align="center">
                          {s.n}
                        </Text>
                      </View>
                      {s.inputs.map(i => (
                        <View key={i.key} style={st.session__setCell}>
                          <Input
                            value={i.value}
                            onChangeText={i.onChange}
                            keyboardType={i.keyboard}
                            accessibilityLabel={i.a11y}
                          />
                        </View>
                      ))}
                      <IconButton icon="close" tone="dim" size="sm" label={s.removeA11y} onPress={s.remove} />
                    </Row>
                    {!!s.error && (
                      <Text variant="dim" tone="danger">
                        {s.error}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            ))}
            <Button onPress={d.saveEdit}>{t('common.save')}</Button>
          </>
        )}
      </Sheet>
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    session__spacer: { flex: 1 },
    session__exercise: { gap: rem(0.125) },
    session__editExercise: { gap: space[2] },
    session__setNumber: { width: rem(1.5) },
    session__setCell: { flex: 1, minWidth: 0 },
    session__setRemove: { width: rem(2) },
    session__section: {
      gap: space[3],
      paddingVertical: space[5],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
    session__confirm: { gap: space[2], padding: space[4], borderRadius: radius.md, backgroundColor: colors.surface },
  }),
)
