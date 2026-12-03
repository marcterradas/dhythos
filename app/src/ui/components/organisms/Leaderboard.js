import { ScrollView, StyleSheet, View } from 'react-native'
import Avatar from '@/ui/components/atoms/Avatar'
import Button from '@/ui/components/atoms/Button'
import Card from '@/ui/components/atoms/Card'
import Chip from '@/ui/components/atoms/Chip'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import Icon from '@/ui/components/atoms/Icon'
import RankInfo from '@/ui/components/organisms/RankInfo'
import UserLink from '@/ui/components/molecules/UserLink'
import { POINTS_FORMULA } from 'shared/domain/ranking'
import { useLeaderboard } from '@/ui/hooks/useLeaderboard'
import { colors, fs, radius, space } from '@/ui/theme'


// Leaderboard (all-time, never resets). `friendsBoard` = rows, `globalBoard` = { totalAthletes, top, me }.
export default function Leaderboard({ friendsBoard, globalBoard }) {
  const b = useLeaderboard(friendsBoard, globalBoard)
  return (
    <View style={{ gap: space[4] }}>
      <Row>
        {b.scopes.map(s => <Chip key={s.id} size="sm" active={s.active} onPress={s.onPress}>{s.label}</Chip>)}
        <Text variant="dim" style={styles.right}>All-time · never resets</Text>
      </Row>

      <Card padding="lg" style={styles.podium}>
        {b.podium.map(u => (
          <View key={u.id} style={[styles.spot, u.first && styles.spotFirst]}>
            <Text variant="h3" color={u.first ? colors.text : colors.textDim}>{u.pos}</Text>
            <Avatar src={u.avatar} size={u.first ? 'xl' : 'lg'} ring={u.first ? 'accent' : 'none'} />
            <UserLink user={u} style={[styles.podiumName, u.me && styles.meName]}>{u.name}</UserLink>
            <Text variant="small" weight="bold">{u.pts}</Text>
            <Text variant="dim" color={u.tierColor}>{u.tier}</Text>
          </View>
        ))}
      </Card>

      <Card padding="none" style={styles.list}>
        {b.rest.map(u => (
          <Row key={u.id} gap={3} style={[styles.row, u.me && styles.rowMe]}>
            <Text variant="small" weight="bold" color={colors.textDim} style={styles.pos}>{u.pos}</Text>
            <Avatar src={u.avatar} size="sm" />
            <View style={styles.who}>
              <Row gap={1}>
                <UserLink user={u} style={styles.name}>{u.name}</UserLink>
                <Icon name={u.icon} size={14} color={colors.textDim} />
              </Row>
              <Text variant="dim" numberOfLines={1}>
                <UserLink user={u} style={styles.handle}>@{u.username}</UserLink>{u.meta}
              </Text>
            </View>
            <Text variant="dim" color={u.delta.color}>{u.delta.text}</Text>
            <Text weight="bold">{u.pts}</Text>
          </Row>
        ))}
        {!!b.me && <Text variant="dim" align="center" style={styles.gap}>···</Text>}
        {!!b.me && (
          <Row gap={3} style={[styles.row, styles.rowMe, styles.last]}>
            <Text variant="small" weight="bold" color={colors.textDim} style={styles.pos}>{b.me.pos}</Text>
            <Avatar src={b.me.avatar} size="sm" />
            <View style={styles.who}>
              <Row gap={1}>
                <Text variant="small" weight="semibold">You</Text>
                <Icon name={b.me.icon} size={14} color={colors.textDim} />
              </Row>
              <Text variant="dim">{b.me.meta}</Text>
            </View>
            <Text variant="dim" color={b.me.delta.color}>{b.me.delta.text}</Text>
            <Text weight="bold">{b.me.pts}</Text>
          </Row>
        )}
      </Card>

      <Card>
        <Row justify="space-between">
          <Text variant="overline">Tiers · strength score</Text>
          <Button variant="secondary" size="sm" onPress={b.openInfo}>How ranks work</Button>
        </Row>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2] }}>
          {b.tiers.map(t => (
            <View key={t.id} style={[styles.tier, { borderColor: t.border, backgroundColor: t.bg }]}>
              <Icon name={t.icon} size={18} color={colors.textMuted} />
              <Row gap={1}>
                <Text variant="dim" weight="semibold" color={t.color}>{t.label}</Text>
                {t.video && <Icon name="videocam-outline" size={13} color={colors.textDim} />}
              </Row>
              <Text variant="dim">{t.min}</Text>
            </View>
          ))}
        </ScrollView>
      </Card>

      <Text variant="dim" align="center">{POINTS_FORMULA}</Text>
      <Text variant="dim" align="center">Tier = best push + pull + legs 1RM, scaled to bodyweight & sex (DOTS) · from Diamond up, lifts are community-reviewed</Text>

      <RankInfo open={b.infoOpen} onClose={b.closeInfo} />
    </View>
  )
}

const styles = StyleSheet.create({
  right: { marginLeft: 'auto' },
  spotFirst: { paddingBottom: space[4] },
  meName: { color: colors.accent },
  list: { gap: 0, overflow: 'hidden' },
  name: { fontSize: fs.sm },
  last: { borderBottomWidth: 0 },
  podium: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: space[6] },
  spot: { alignItems: 'center', gap: space[1], minWidth: 0 },
  podiumName: { fontSize: fs.sm, maxWidth: 112 },
  row: { paddingVertical: space[3], paddingHorizontal: space[4], borderBottomWidth: 1, borderBottomColor: colors.border },
  rowMe: { backgroundColor: colors.accentSoft, borderLeftWidth: 3, borderLeftColor: colors.accent },
  pos: { minWidth: 32, textAlign: 'center', fontVariant: ['tabular-nums'] },
  who: { flex: 1, minWidth: 0, gap: 2 },
  handle: { fontSize: fs.xs, color: colors.textDim, fontWeight: 'normal' },
  gap: { padding: space[1], letterSpacing: 4, borderBottomWidth: 1, borderBottomColor: colors.border },
  tier: { alignItems: 'center', gap: 2, paddingVertical: space[2], paddingHorizontal: space[3], borderWidth: 1, borderRadius: radius.md },
})
