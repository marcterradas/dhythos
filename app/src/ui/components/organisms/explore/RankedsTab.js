import { Pressable, StyleSheet, View } from 'react-native'
import { Link } from 'expo-router'
import Avatar from '@/ui/components/base/Avatar'
import Icon from '@/ui/components/base/Icon'
import RankEmblem from '@/ui/components/base/RankEmblem'
import Row from '@/ui/components/base/Row'
import Select from '@/ui/components/base/Select'
import SportIcon from '@/ui/components/base/SportIcon'
import Text from '@/ui/components/base/Text'
import SectionTitle from '@/ui/components/base/SectionTitle'
import Leaderboard from '@/ui/components/organisms/Leaderboard'
import { useRankeds } from '@/ui/hooks/useRankeds'
import { radius, space, makeStyles, rem } from '@/ui/theme'

// Rankeds segment of Explore (brief §7.3): top-three official ranks, next threshold, disciplines → events, My Marks, friends' marks.
// Props: data (useExplore: rankeds, board)
export default function RankedsTab({ data }) {
  const st = useSt()
  const r = useRankeds(data.rankeds, data.board)
  return (
    <>
      <Row gap={2} wrap>
        <Select label={r.disciplineLabel} options={r.disciplineOptions} />
        {!!r.eventOptions && <Select label={r.eventLabel} options={r.eventOptions} />}
      </Row>

      <View style={st.rankedsTab__section}>
        {r.hasRanks ? (
          <>
            <Row gap={4} align="flex-end" justify="center">
              {r.top.map(t => (
                <Link key={t.id} href={t.href} asChild>
                  <Pressable style={st.rankedsTab__topRank} accessibilityRole="link" accessibilityLabel={t.a11y}>
                    <RankEmblem tier={t.tier} size={t.size} />
                    <Text weight="semibold" align="center">
                      {t.tierLabel}
                    </Text>
                    <Text variant="dim" align="center" numberOfLines={1}>
                      {t.label}
                    </Text>
                    <Text variant="small" align="center">
                      {t.value}
                    </Text>
                  </Pressable>
                </Link>
              ))}
            </Row>
            <Text variant="muted" align="center">
              {r.next}
            </Text>
          </>
        ) : (
          <>
            <Text variant="h3">{r.hasRanksTitle}</Text>
            <Text variant="muted">{r.readyText}</Text>
          </>
        )}
      </View>

      <View style={st.rankedsTab__section}>
        <SectionTitle>{r.disciplinesTitle}</SectionTitle>
        {r.disciplines.map(d => (
          <View key={d.id}>
            <Pressable
              onPress={d.toggle}
              style={st.rankedsTab__item}
              accessibilityRole="button"
              accessibilityState={{ expanded: d.open }}
            >
              <SportIcon sport={d.sport} />
              <View style={st.rankedsTab__info}>
                <Text weight="semibold">{d.label}</Text>
                <Text variant="dim">{d.sub}</Text>
              </View>
              <RankEmblem tier={d.tier} size="xs" />
              <Icon name={d.open ? 'chevron-up' : 'chevron-down'} size="md" tone="dim" />
            </Pressable>
            {d.open &&
              d.events.map(e => (
                <Link key={e.id} href={e.href} asChild>
                  <Pressable style={st.rankedsTab__event} accessibilityRole="link">
                    <RankEmblem tier={e.tier} size="xs" />
                    <View style={st.rankedsTab__info}>
                      <Text weight="medium">{e.label}</Text>
                      <Text variant="dim">{e.sub}</Text>
                    </View>
                    <Icon name="chevron-forward" size="sm" tone="dim" />
                  </Pressable>
                </Link>
              ))}
          </View>
        ))}
      </View>

      {r.marks.length > 0 && (
        <View style={st.rankedsTab__section}>
          <SectionTitle>{r.marksTitle}</SectionTitle>
          {r.marks.map(m => (
            <Link key={m.id} href={m.href} asChild>
              <Pressable style={st.rankedsTab__item} accessibilityRole="link">
                <View style={st.rankedsTab__info}>
                  <Text weight="medium">{m.title}</Text>
                  <Text variant="dim">{m.date}</Text>
                </View>
                <Icon name="chevron-forward" size="sm" tone="dim" />
              </Pressable>
            </Link>
          ))}
        </View>
      )}

      {r.friends.length > 0 && (
        <View style={st.rankedsTab__section}>
          <SectionTitle>{r.friendsTitle}</SectionTitle>
          {r.friends.map(f => (
            <Link key={f.id} href={f.href} asChild>
              <Pressable style={st.rankedsTab__item} accessibilityRole="link">
                <Avatar src={f.avatar} size="sm" />
                <View style={st.rankedsTab__info}>
                  <Text weight="medium" numberOfLines={1}>
                    {f.name}
                  </Text>
                  <Text variant="dim" numberOfLines={1}>
                    {f.title} · {f.date}
                  </Text>
                </View>
                <RankEmblem tier={f.tier} size="xs" />
              </Pressable>
            </Link>
          ))}
        </View>
      )}

      <View style={st.rankedsTab__section}>
        <SectionTitle>{r.boardsTitle}</SectionTitle>
        <Leaderboard
          key={r.boardEvent}
          entries={data.board}
          competitor={data.rankeds.competitor}
          eventId={r.boardEvent}
        />
      </View>
    </>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    rankedsTab__section: {
      gap: space[3],
      paddingVertical: space[4],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
    rankedsTab__topRank: { alignItems: 'center', gap: rem(0.125), width: rem(6.5) },
    rankedsTab__info: { flex: 1, minWidth: 0, gap: rem(0.125) },
    rankedsTab__item: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
      minHeight: rem(3.5),
      paddingVertical: space[2],
    },
    rankedsTab__event: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
      minHeight: rem(3),
      paddingVertical: space[2],
      paddingLeft: space[4],
      marginLeft: space[5],
      borderLeftWidth: 1,
      borderLeftColor: colors.border,
      borderRadius: radius.sm,
    },
  }),
)
