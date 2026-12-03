import { StyleSheet, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import {
  Avatar,
  Button,
  EmptyState,
  IconButton,
  Row,
  Screen,
  SportIcon,
  StatRow,
  Text,
  Toast,
  UserLink,
} from '@/ui/components'
import { usePublicRoutine } from '@/ui/hooks/usePublicRoutine'
import { useT } from '@/ui/i18n'
import { space, makeStyles } from '@/ui/theme'

// Published routine (Explore › Workouts, brief §5.3): who made it, the sequence, Save to Journal, star rating.
export default function PublicRoutineScreen() {
  const st = useSt()
  const { id } = useLocalSearchParams()
  const r = usePublicRoutine(String(id))
  const t = useT()

  if (r.loading) return <Screen />
  if (r.missing) {
    return (
      <Screen>
        <EmptyState icon="search-outline" title={t('public.notFound')} description={t('public.notFoundText')}>
          <Button href="/explore">{t('public.backExplore')}</Button>
        </EmptyState>
      </Screen>
    )
  }

  return (
    <View style={st.screen}>
      <Screen style={st.body}>
        <Row gap={2}>
          <IconButton icon="back" label={t('common.back')} onPress={r.back} />
          <Text variant="overline">{t('public.workout')}</Text>
        </Row>

        <Row gap={3} align="flex-start">
          <SportIcon sport={r.sport} size="md" />
          <View style={st.grow}>
            <Text variant="h2">{r.title}</Text>
            <Row gap={2}>
              <Avatar src={r.creator.avatar} size="xs" />
              <UserLink user={r.creator}>{r.creator.name}</UserLink>
            </Row>
          </View>
        </Row>

        <StatRow stats={r.stats} />
        <Text variant="dim">{r.meta}</Text>
        <Text variant="muted">{r.description}</Text>

        <View style={st.section}>
          <Text variant="label">{t('public.equipment')}</Text>
          <Text>{r.equipment}</Text>
        </View>

        <View style={st.section}>
          <Text variant="label">{t('routine.exercises')}</Text>
          {r.lines.map(l => (
            <View key={l.key} style={st.line}>
              <View style={st.n}>
                <Text variant="small" weight="bold" tone="dim" align="center">
                  {l.n}
                </Text>
              </View>
              <View style={st.grow}>
                <Text weight="semibold">{l.name}</Text>
                <Text variant="dim">{l.target}</Text>
              </View>
              {!!l.rest && <Text variant="dim">{l.rest}</Text>}
            </View>
          ))}
        </View>

        <View style={st.section}>
          {r.saved ? (
            <>
              <Text variant="muted">{r.savedText}</Text>
              <Button href={r.openHref}>{t('public.open')}</Button>
              <Button variant="ghost" onPress={r.save} disabled={r.busy}>
                {t('public.saveAnother')}
              </Button>
            </>
          ) : (
            <Button size="lg" onPress={r.save} disabled={r.busy}>
              {t('public.save')}
            </Button>
          )}
        </View>

        <View style={st.section}>
          <Text variant="label">{t('public.rate')}</Text>
          <Row gap={1}>
            {r.stars.map(s => (
              <IconButton key={s.n} icon={s.icon} tone={s.tone} label={s.label} size="lg" onPress={s.onPress} />
            ))}
          </Row>
          <Text variant="dim">{r.ratingText}</Text>
        </View>
      </Screen>
      <Toast message={r.toast} />
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    body: { gap: space[4], paddingBottom: space[10] },
    grow: { flex: 1, minWidth: 0, gap: space[1] },
    section: {
      gap: space[3],
      paddingTop: space[4],
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.borderStrong,
    },
    line: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 44 },
    n: { width: 20 },
  }),
)
