import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native'
import { router } from 'expo-router'
import { Button, Chip, EmptyState, ExerciseTable, Icon, IconButton, Row, Screen, SectionTitle, SportIcon, StatRow, Text } from '@/ui/components'
import { useLoad } from '@/ui/hooks/useLoad'
import { api } from '@/api'
import { SPORT_TYPES, WEEKDAYS } from 'shared/domain/catalog'
import { formatMinutes } from 'shared/domain/journal'
import { colors, fs, radius, space } from '@/ui/theme'

const dow = new Date().getDay()
const todayKey = dow === 0 ? 'sun' : WEEKDAYS[dow - 1].id

const blankSession = (day) => ({ id: `t_${day}_${Date.now()}`, title: 'New session', sport: 'strength', durationMin: 30, exercises: [] })

export default function TemplatesScreen() {
  const [selectedDay, setSelectedDay] = useState(todayKey)
  const { data: schedule, reload } = useLoad(api.getWeekPlan)
  const [editing, setEditing] = useState(false)
  const [newName, setNewName] = useState('')

  if (!schedule) return <Screen />

  const current = schedule[selectedDay]
  const dayMeta = WEEKDAYS.find(d => d.id === selectedDay)
  const totalSessions = Object.values(schedule).filter(Boolean).length

  // Every edit saves the selected day through the API, then reloads the plan.
  const updateDay = async (fn) => { await api.setPlanDay(selectedDay, fn(schedule[selectedDay])); reload() }

  function selectDay(id) {
    setSelectedDay(id)
    setEditing(false)
  }

  function addExercise() {
    const name = newName.trim()
    if (!name) return
    updateDay(day => {
      const base = day || blankSession(selectedDay)
      return { ...base, exercises: [...base.exercises, { id: `ex_${Date.now()}`, name, sets: 3, reps: '8-10' }] }
    })
    setNewName('')
  }

  const removeExercise = (id) => updateDay(day => ({ ...day, exercises: day.exercises.filter(e => e.id !== id) }))
  const setSport = (sport) => updateDay(day => ({ ...day, sport }))

  function clearDay() {
    updateDay(() => null)
    setEditing(false)
  }

  // Old view's "+ Plan a session" only toggled edit mode on an empty card; create a blank session instead.
  function planSession() {
    updateDay(() => blankSession(selectedDay))
    setEditing(true)
  }

  return (
    <Screen style={{ gap: space[4] }}>
      <Row gap={2}>
        <IconButton icon="back" label="Back" onPress={() => router.back()} />
        <View style={{ flex: 1 }}>
          <Text variant="h2">Weekly plan</Text>
          <Text variant="dim">{totalSessions} of 7 days planned</Text>
        </View>
        <Button size="sm" variant={editing ? 'primary' : 'secondary'} onPress={() => setEditing(!editing)}>
          {editing ? 'Done' : 'Edit'}
        </Button>
      </Row>

      {/* Week strip, same language as the Journal: planned = grey + cream dot, today = ring, selected = cream */}
      <View style={st.week}>
        {WEEKDAYS.map(d => {
          const active = selectedDay === d.id
          const has = !!schedule[d.id]
          return (
            <Pressable key={d.id} style={st.dayCol} onPress={() => selectDay(d.id)} accessibilityRole="button"
              accessibilityState={{ selected: active }} accessibilityLabel={`${d.long}: ${has ? schedule[d.id].title : 'rest'}`}>
              <View style={[st.circle, has && st.planned, todayKey === d.id && st.today, active && st.active]}>
                <Text variant="small" weight="semibold" color={active ? colors.accentInk : has ? colors.text : colors.textDim}>{d.label.slice(0, 2)}</Text>
              </View>
              <View style={[st.mark, has && { backgroundColor: colors.accent }]} />
            </Pressable>
          )
        })}
      </View>

      <View style={st.section}>
        {current ? (
          <>
            <Row gap={3}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text variant="overline">{dayMeta.long}</Text>
                <Text variant="h2">{current.title}</Text>
              </View>
              <SportIcon sport={current.sport} size="md" />
            </Row>
            <StatRow stats={[['Time', formatMinutes(current.durationMin)], ['Exercises', current.exercises.length]]} />

            {editing && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[1] }}>
                {SPORT_TYPES.map(s => (
                  <Chip key={s.id} size="sm" active={current.sport === s.id} onPress={() => setSport(s.id)}>{s.label}</Chip>
                ))}
              </ScrollView>
            )}

            {editing ? (
              <View style={st.table}>
                {current.exercises.map(ex => (
                  <Row key={ex.id} gap={2} style={{ minHeight: 40 }}>
                    <Text variant="small" style={{ flex: 1 }} numberOfLines={1}>{ex.name}</Text>
                    <Text variant="small" color={colors.textMuted}>{ex.sets} × {ex.reps}</Text>
                    <IconButton label={`Remove ${ex.name}`} size={32} onPress={() => removeExercise(ex.id)}>
                      <Icon name="close" size={16} color={colors.textDim} />
                    </IconButton>
                  </Row>
                ))}
                <Row gap={2}>
                  <TextInput
                    style={st.addInput}
                    value={newName}
                    onChangeText={setNewName}
                    onSubmitEditing={addExercise}
                    placeholder="Add exercise (e.g. Pull ups)"
                    placeholderTextColor={colors.textDim}
                    returnKeyType="done"
                    accessibilityLabel="New exercise name"
                  />
                  <Button size="sm" onPress={addExercise}>Add</Button>
                </Row>
              </View>
            ) : current.exercises.length
              ? <ExerciseTable exercises={current.exercises} />
              : <Text variant="dim">No exercises yet: tap Edit to add some.</Text>}

            <Button onPress={() => router.push('/workout')}>Start session</Button>
            {editing && <Button variant="ghost" onPress={clearDay}>Make it a rest day</Button>}
          </>
        ) : (
          <EmptyState icon="moon-outline" title="Rest day" description={`No session planned for ${dayMeta.long}. Recovery is part of training.`}>
            <Button onPress={planSession}>Plan a session</Button>
          </EmptyState>
        )}
      </View>

      <View style={{ gap: 0 }}>
        <SectionTitle>Full week</SectionTitle>
        {WEEKDAYS.map(d => {
          const day = schedule[d.id]
          return (
            <Pressable key={d.id} onPress={() => selectDay(d.id)} accessibilityRole="button"
              style={({ pressed }) => [st.allRow, pressed && { opacity: 0.7 }]}>
              <Text variant="small" weight={selectedDay === d.id ? 'bold' : 'semibold'} style={{ width: 96 }}>{d.long}</Text>
              <Text variant="small" color={day ? colors.text : colors.textDim} style={{ flex: 1 }} numberOfLines={1}>{day ? day.title : 'Rest'}</Text>
              <Text variant="dim">{day ? `${day.exercises.length} ex · ${formatMinutes(day.durationMin)}` : ''}</Text>
            </Pressable>
          )
        })}
      </View>
    </Screen>
  )
}

const st = StyleSheet.create({
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCol: { flex: 1, alignItems: 'center', gap: space[2], minHeight: 44 },
  circle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  planned: { backgroundColor: colors.surface2 },
  today: { borderWidth: 1.5, borderColor: colors.accent },
  active: { backgroundColor: colors.accent },
  mark: { width: 4, height: 4, borderRadius: 2 },
  section: { gap: space[3], paddingVertical: space[5], borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.borderStrong },
  table: { gap: space[1], paddingTop: space[3], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  addInput: { flex: 1, height: 40, backgroundColor: colors.surface2, color: colors.text, paddingHorizontal: space[3], borderRadius: radius.sm, fontSize: fs.sm },
  allRow: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 48, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
})
