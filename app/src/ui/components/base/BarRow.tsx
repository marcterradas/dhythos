import { StyleSheet, View } from 'react-native'
import Badge from '@/ui/components/base/Badge'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import { radius, space, makeStyles, rem } from '@/ui/theme'
import type { BarRowProps as Props } from '@/ui/components/types'

const width = (p: number) => `${p * 100}%` as const

function useBarRow({ label, value, pct = 0, secondaryPct, tag, caption }: Props) {
  const st = useSt()
  return {
    a11y: [`${label}: ${value}`, tag, caption].filter(Boolean).join(', '),
    fill: [st.barRow__fill, { width: width(pct) }],
    secondary: secondaryPct != null && [st.barRow__fill, st['barRow__fill--secondary'], { width: width(secondaryPct) }],
  }
}

export default function BarRow(props: Props) {
  const st = useSt()
  const b = useBarRow(props)
  return (
    <View style={st.barRow} accessible accessibilityLabel={b.a11y}>
      <Row gap={2}>
        <Text variant="small" numberOfLines={1} fill>
          {props.label}
        </Text>
        {!!props.tag && (
          <Badge tone="accent" variant="solid">
            {props.tag}
          </Badge>
        )}
        <Text variant="small" weight="semibold">
          {props.value}
        </Text>
      </Row>
      <View style={st.barRow__track}>
        <View style={b.fill} />
      </View>
      {!!b.secondary && (
        <View style={st.barRow__track}>
          <View style={b.secondary} />
        </View>
      )}
      {!!props.caption && <Text variant="dim">{props.caption}</Text>}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    barRow: { gap: rem(0.25), paddingVertical: space[1] },
    barRow__track: {
      height: rem(0.375),
      borderRadius: radius.pill,
      backgroundColor: colors.surface2,
      overflow: 'hidden',
    },
    barRow__fill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.accent },
    'barRow__fill--secondary': { backgroundColor: colors.textDim },
  }),
)
