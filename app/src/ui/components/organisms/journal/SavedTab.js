import { ScrollView, StyleSheet, TextInput, View } from 'react-native'
import Button from '@/ui/components/atoms/Button'
import Chip from '@/ui/components/atoms/Chip'
import Icon from '@/ui/components/atoms/Icon'
import IconButton from '@/ui/components/atoms/IconButton'
import Row from '@/ui/components/atoms/Row'
import SportIcon from '@/ui/components/atoms/SportIcon'
import Text from '@/ui/components/atoms/Text'
import EmptyState from '@/ui/components/molecules/EmptyState'
import { useSavedTab } from '@/ui/hooks/useSavedTab'
import { colors, fs, radius, space } from '@/ui/theme'

// Saved (brief §6.9): Routines (templates: start, edit, duplicate, delete) and Weekly plan (what repeats each weekday).
// Deleting a routine only removes it from future plan days; logged workouts are snapshots and never change.
// Props: data (journal), view ('routines' | 'plan'), onView(v), onStart(id), onDuplicate(id), onDelete(id), onPlan(ymd, scope)
export default function SavedTab({ data, view, onView, ...actions }) {
  const s = useSavedTab(data, actions)
  return (
    <>
      <View style={st.top}>
        <Chip size="sm" active={view === 'routines'} onPress={() => onView('routines')}>
          Routines
        </Chip>
        <Chip size="sm" active={view === 'plan'} onPress={() => onView('plan')}>
          Weekly plan
        </Chip>
      </View>

      {view === 'routines' && (
        <>
          <Row gap={2}>
            <View style={st.search}>
              <Icon name="search-outline" size="md" tone="dim" />
              <TextInput
                value={s.query}
                onChangeText={s.setQuery}
                placeholder="Search routines or exercises"
                placeholderTextColor={colors.textDim}
                style={st.input}
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Search routines"
              />
            </View>
            <Button href="/routine/new">+ New</Button>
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
            <EmptyState
              icon="bookmark-outline"
              title="No routines yet"
              description="Create one, or save a workout from another athlete's profile."
            />
          )}
          {s.noMatch && <Text variant="muted">No routine matches that search.</Text>}
          {s.routines.map(r => (
            <View key={r.id} style={[st.item, !r.last && st.sep]}>
              <Row gap={3} align="flex-start">
                <SportIcon sport={r.sport} size="sm" />
                <View style={st.body}>
                  <View style={st.head}>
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
                    <View style={st.confirm}>
                      <Text variant="small">
                        Delete “{r.title}”? It leaves your future plan days. Past workouts stay.
                      </Text>
                      <Row gap={2}>
                        <Button variant="danger" size="sm" onPress={r.remove}>
                          Delete
                        </Button>
                        <Button variant="secondary" size="sm" onPress={r.keep}>
                          Keep
                        </Button>
                      </Row>
                    </View>
                  ) : (
                    <Row gap={2}>
                      <Button size="sm" onPress={r.start}>
                        Start
                      </Button>
                      <Button variant="secondary" size="sm" href={r.editHref}>
                        Edit
                      </Button>
                      <Button variant="secondary" size="sm" onPress={r.duplicate}>
                        Duplicate
                      </Button>
                      <View style={st.grow} />
                      <IconButton icon="trash-outline" tone="dim" label={`Delete ${r.title}`} onPress={r.askDelete} />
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
          <Text variant="muted">Repeats every week. To change a single date, tap it in the Log calendar.</Text>
          <View>
            {s.week.map(d => (
              <View key={d.id} style={st.day}>
                <View style={st.weekday}>
                  <Text weight="semibold">{d.label}</Text>
                </View>
                <Text variant="small" tone={d.rest ? 'dim' : 'default'} fill numberOfLines={2}>
                  {d.titles}
                </Text>
                <Button variant="secondary" size="sm" onPress={d.edit}>
                  Change
                </Button>
              </View>
            ))}
          </View>
        </>
      )}
    </>
  )
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingTop: space[4] },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    flex: 1,
    backgroundColor: colors.surface2,
    borderRadius: radius.md,
    paddingHorizontal: space[3],
    minHeight: 44,
  },
  input: { flex: 1, color: colors.text, fontSize: fs.md, paddingVertical: space[2] },
  item: { paddingVertical: space[4] },
  sep: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
  body: { flex: 1, minWidth: 0, gap: space[3] },
  head: { gap: 2, minHeight: 28, justifyContent: 'center' },
  grow: { flex: 1, minWidth: 0 },
  confirm: { gap: space[2], padding: space[3], borderRadius: radius.md, backgroundColor: colors.surface },
  day: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  weekday: { width: 96 },
})
