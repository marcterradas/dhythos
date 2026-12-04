import { StyleSheet, View } from 'react-native'
import Badge from '@/ui/components/base/Badge'
import Button from '@/ui/components/base/Button'
import Chip from '@/ui/components/base/Chip'
import Input from '@/ui/components/base/Input'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import EmptyState from '@/ui/components/base/EmptyState'
import StatRow from '@/ui/components/base/StatRow'
import { useFinishReview } from '@/ui/hooks/useFinishReview'
import { useT } from '@/ui/i18n'
import { space, makeStyles } from '@/ui/theme'

// Finish review (brief §6.7): what was done, PRs, vs last time, then optional satisfaction + private note.
// Nothing is published from here. Props: summary (domain finishSummary), saving, onSave({ satisfaction, reflection }),
// onBack(), onDiscard()
export default function FinishReview({ summary, saving, onSave, onBack, onDiscard }) {
  const st = useSt()
  const f = useFinishReview(summary, saving, onSave)
  const t = useT()

  if (f.nothingDone) {
    return (
      <EmptyState icon="hourglass-outline" title={t('finish.noSets')} description={t('finish.noSetsText')}>
        <Row>
          <Button onPress={onBack}>{t('workout.backToWorkout')}</Button>
          <Button variant="danger" onPress={onDiscard}>
            {t('common.discard')}
          </Button>
        </Row>
      </EmptyState>
    )
  }

  return (
    <View style={{ gap: space[5] }}>
      <StatRow stats={f.stats} />

      <View style={st.finishReview__list}>
        {f.rows.map(r => (
          <View key={r.name} style={st.finishReview__item}>
            <Text variant="small" fill numberOfLines={1}>
              {r.name}
            </Text>
            {r.pr && (
              <Badge tone="accent" variant="solid">
                {t('table.pr')}
              </Badge>
            )}
            <Text variant="muted">{r.setsLabel}</Text>
          </View>
        ))}
      </View>

      {f.showNotes && (
        <View style={{ gap: space[1] }}>
          {!!f.prs && <Text variant="small">{f.prs}</Text>}
          {!!f.vsLast && <Text variant="dim">{f.vsLast}</Text>}
          <Text variant="dim">{t('finish.volumeNote')}</Text>
        </View>
      )}

      {!!f.missed && <Text variant="muted">{f.missed}</Text>}

      <View style={{ gap: space[2] }}>
        <Text variant="label">{t('finish.feel')}</Text>
        <Row wrap gap={2}>
          {f.feelings.map(x => (
            <Chip key={x.label} size="sm" active={x.active} onPress={x.onPress}>
              {x.label}
            </Chip>
          ))}
        </Row>
      </View>

      <Input
        label={t('finish.note')}
        value={f.reflection}
        onChangeText={f.setReflection}
        multiline
        placeholder={t('finish.notePlaceholder')}
      />

      <View style={{ gap: space[2] }}>
        <Button size="lg" disabled={saving} onPress={f.save}>
          {f.saveLabel}
        </Button>
        <Button variant="ghost" onPress={onBack}>
          {t('workout.backToWorkout')}
        </Button>
      </View>
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    finishReview__list: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    finishReview__item: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[2],
      paddingVertical: space[2],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
  }),
)
