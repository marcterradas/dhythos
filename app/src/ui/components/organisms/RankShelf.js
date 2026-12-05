import { Pressable, StyleSheet, View } from 'react-native'
import { Link } from 'expo-router'
import Button from '@/ui/components/base/Button'
import RankEmblem from '@/ui/components/base/RankEmblem'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import { radius, space, makeStyles, rem } from '@/ui/theme'

// Profile rank shelf (brief §7.11): up to three event ranks, best first; no overall rank, no points.
// Props: shelf (rankShelf()), href (Rankeds link).
export default function RankShelf({ shelf, href = '/explore?tab=rankeds' }) {
  const st = useSt()
  return (
    <View style={st.rankShelf}>
      <Row justify="space-between">
        <Text variant="overline">{shelf.title}</Text>
        <Button size="sm" variant="secondary" href={href}>
          {shelf.action}
        </Button>
      </Row>
      {!shelf.ranks.length && <Text variant="muted">{shelf.emptyText}</Text>}
      <Row gap={2} wrap>
        {shelf.ranks.map(r => (
          <Link key={r.id} href={r.href} asChild>
            <Pressable
              style={st.rankShelf__rank}
              accessibilityRole="link"
              accessibilityLabel={`${r.event}: ${r.tierLabel}, ${r.value}`}
            >
              <RankEmblem tier={r.tier} size="md" />
              <Text weight="semibold">{r.tierLabel}</Text>
              <Text variant="dim" numberOfLines={1}>
                {r.event}
              </Text>
              <Text variant="small">{r.value}</Text>
            </Pressable>
          </Link>
        ))}
      </Row>
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    rankShelf: { gap: space[3], padding: space[4], borderRadius: radius.md, backgroundColor: colors.surface },
    rankShelf__rank: {
      flexGrow: 1,
      flexBasis: rem(6),
      alignItems: 'center',
      gap: rem(0.125),
      padding: space[2],
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
  }),
)
