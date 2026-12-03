import { StyleSheet, View } from 'react-native'
import Badge from '@/ui/components/atoms/Badge'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { colors, radius, space } from '@/ui/theme'
import type { BarRowProps as Props } from '@/ui/components/types'

const width = (p: number) => `${p * 100}%` as const

function useBarRow({ label, value, pct = 0, secondaryPct, tag, caption }: Props) {
  return {
    a11y: [`${label}: ${value}`, tag, caption].filter(Boolean).join(', '),
    fill: [st.fill, { width: width(pct) }],
    secondary: secondaryPct != null && [st.fill, st.secondary, { width: width(secondaryPct) }],
  }
}

export default function BarRow(props: Props) {
  const b = useBarRow(props)
  return (
    <View style={st.row} accessible accessibilityLabel={b.a11y}>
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
      <View style={st.track}>
        <View style={b.fill} />
      </View>
      {!!b.secondary && (
        <View style={st.track}>
          <View style={b.secondary} />
        </View>
      )}
      {!!props.caption && <Text variant="dim">{props.caption}</Text>}
    </View>
  )
}

const st = StyleSheet.create({
  row: { gap: 4, paddingVertical: space[1] },
  track: { height: 6, borderRadius: radius.pill, backgroundColor: colors.surface2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.textDim },
})
