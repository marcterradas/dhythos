import { ScrollView, StyleSheet, TextInput, View } from 'react-native'
import BarRow from '@/ui/components/base/BarRow'
import Button from '@/ui/components/base/Button'
import Chip from '@/ui/components/base/Chip'
import Icon from '@/ui/components/base/Icon'
import IconButton from '@/ui/components/base/IconButton'
import Row from '@/ui/components/base/Row'
import SportIcon from '@/ui/components/base/SportIcon'
import Text from '@/ui/components/base/Text'
import EmptyState from '@/ui/components/base/EmptyState'
import Sheet from '@/ui/components/base/Sheet'
import { useSavedSheet } from '@/ui/hooks/useSavedSheet'
import { useT } from '@/ui/i18n'
import { fs, radius, space, makeStyles, useColors, rem } from '@/ui/theme'

// Saved (brief §6.9), as a sheet over the Journal: Routines (templates: start, edit, duplicate, delete) and Weekly plan
// (what repeats each weekday). Deleting a routine only removes it from future plan days; logged workouts never change.
// Props: data (journal), view ('routines' | 'plan' | null = closed), onView(v), onClose, onStart(id), onDuplicate(id),
// onDelete(id), onPlan(ymd, scope), onGoal(goal | {}), onOpenRoutine(id | 'new')
export default function SavedSheet({ data, view, onView, onClose, ...actions }) {
  const colors = useColors()
  const st = useSt()
  const s = useSavedSheet(data, actions)
  const t = useT()
  return (
    <Sheet visible={!!view} onClose={onClose} title={t('journal.library')}>
      <View style={st.savedSheet__views}>
        <Chip size="sm" active={view === 'routines'} onPress={() => onView('routines')}>
          {t('plan.routines')}
        </Chip>
        <Chip size="sm" active={view === 'plan'} onPress={() => onView('plan')}>
          {t('saved.weekly')}
        </Chip>
      </View>

      {view === 'routines' && (
        <>
          <Row gap={2}>
            <View style={st.savedSheet__search}>
              <Icon name="search-outline" size="md" tone="dim" />
              <TextInput
                value={s.query}
                onChangeText={s.setQuery}
                placeholder={t('saved.search')}
                placeholderTextColor={colors.textDim}
                style={st.savedSheet__input}
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel={t('saved.searchLabel')}
              />
            </View>
            <Button onPress={s.newRoutine}>{t('saved.new')}</Button>
          </Row>
          {s.filters.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2] }}>
              {s.filters.map(f => (
                <Chip key={f.id} size="sm" active={f.active} onPress={f.onPress}>
                  {f.label}
                </Chip>
              ))}
            </ScrollView>
          )}
          {s.empty && (
            <EmptyState icon="bookmark-outline" title={t('saved.emptyTitle')} description={t('saved.emptyText')} />
          )}
          {s.noMatch && <Text variant="muted">{t('saved.noMatch')}</Text>}
          {s.routines.map(r => (
            <View key={r.id} style={[st.savedSheet__routine, !r.last && st['savedSheet__routine--separated']]}>
              <Row gap={3} align="flex-start">
                <SportIcon sport={r.sport} size="sm" />
                <View style={st.savedSheet__body}>
                  <View style={st.savedSheet__head}>
                    <Text weight="semibold" numberOfLines={1}>
                      {r.title}
                    </Text>
                    <Text variant="dim">{r.meta}</Text>
                    {!!r.fromLabel && <Text variant="dim">{r.fromLabel}</Text>}
                  </View>
                  {!!r.notes && (
                    <Text variant="muted" numberOfLines={2}>
                      {r.notes}
                    </Text>
                  )}
                  {r.confirming ? (
                    <View style={st.savedSheet__confirm}>
                      <Text variant="small">{t('saved.confirmDelete', { title: r.title })}</Text>
                      <Row gap={2}>
                        <Button variant="danger" size="sm" onPress={r.remove}>
                          {t('common.delete')}
                        </Button>
                        <Button variant="secondary" size="sm" onPress={r.keep}>
                          {t('common.keep')}
                        </Button>
                      </Row>
                    </View>
                  ) : (
                    <Row gap={2}>
                      <Button size="sm" onPress={r.start}>
                        {t('common.start')}
                      </Button>
                      <Button variant="secondary" size="sm" onPress={r.edit}>
                        {t('common.edit')}
                      </Button>
                      <Button variant="secondary" size="sm" onPress={r.duplicate}>
                        {t('saved.duplicate')}
                      </Button>
                      <View style={st.savedSheet__spacer} />
                      <IconButton
                        icon="trash-outline"
                        tone="dim"
                        label={t('saved.deleteLabel', { title: r.title })}
                        onPress={r.askDelete}
                      />
                    </Row>
                  )}
                </View>
              </Row>
            </View>
          ))}
        </>
      )}

      {view === 'plan' && (
        <>
          <View style={st.savedSheet__goal}>
            {s.weekGoal.label ? (
              <BarRow label={s.weekGoal.label} value={s.weekGoal.value} pct={s.weekGoal.pct} tag={s.weekGoal.tag} />
            ) : (
              <Text variant="muted">{t('saved.goalHint')}</Text>
            )}
            <Row gap={2}>
              <Text variant="dim" fill>
                {t('saved.goalNoStreak')}
              </Text>
              <Button variant="secondary" size="sm" onPress={s.weekGoal.edit}>
                {s.weekGoal.action}
              </Button>
            </Row>
          </View>
          <Text variant="muted">{t('saved.planHint')}</Text>
          <View>
            {s.week.map(d => (
              <View key={d.id} style={st.savedSheet__day}>
                <View style={st.savedSheet__weekday}>
                  <Text weight="semibold">{d.label}</Text>
                </View>
                <Text variant="small" tone={d.rest ? 'dim' : 'default'} fill numberOfLines={2}>
                  {d.titles}
                </Text>
                <Button variant="secondary" size="sm" onPress={d.edit}>
                  {t('saved.change')}
                </Button>
              </View>
            ))}
          </View>
        </>
      )}
    </Sheet>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    savedSheet__views: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
    savedSheet__search: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[2],
      flex: 1,
      backgroundColor: colors.surface2,
      borderRadius: radius.md,
      paddingHorizontal: space[3],
      minHeight: rem(2.75),
    },
    savedSheet__input: { flex: 1, color: colors.text, fontSize: fs.md, paddingVertical: space[2] },
    savedSheet__routine: { paddingVertical: space[4] },
    'savedSheet__routine--separated': {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
    savedSheet__body: { flex: 1, minWidth: 0, gap: space[3] },
    savedSheet__head: { gap: rem(0.125), minHeight: rem(1.75), justifyContent: 'center' },
    savedSheet__spacer: { flex: 1, minWidth: 0 },
    savedSheet__confirm: { gap: space[2], padding: space[3], borderRadius: radius.md, backgroundColor: colors.surface },
    savedSheet__day: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
      minHeight: rem(3.5),
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    savedSheet__weekday: { width: rem(6) },
    savedSheet__goal: { gap: space[2], padding: space[4], borderRadius: radius.md, backgroundColor: colors.surface },
  }),
)
