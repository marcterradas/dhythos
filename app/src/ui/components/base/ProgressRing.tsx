import { StyleSheet, View, type ViewStyle } from 'react-native'
import { makeStyles, useColors, rem } from '@/ui/theme'
import type { ProgressRingProps as Props } from '@/ui/components/types'

const SIZES = { sm: { d: rem(3), stroke: rem(0.3125) }, md: { d: rem(6), stroke: rem(0.5) } }

function useProgressRing({ value, size = 'md' }: Props) {
  const colors = useColors()
  const st = useSt()
  const { d, stroke } = SIZES[size]
  const p = Math.max(0, Math.min(1, value))
  const half = d / 2
  const arc = (rot: number, left: number): ViewStyle => ({
    position: 'absolute',
    left,
    top: 0,
    width: d,
    height: d,
    borderRadius: half,
    borderWidth: stroke,
    borderColor: 'transparent',
    borderTopColor: colors.accent,
    borderRightColor: colors.accent,
    transform: [{ rotate: `${rot}deg` }],
  })
  return {
    box: [st.progressRing, { width: d, height: d }],
    track: [StyleSheet.absoluteFill, st.progressRing__track, { borderRadius: half, borderWidth: stroke }],
    rightHalf: [st.progressRing__half, { left: half, width: half, height: d }],
    leftHalf: [st.progressRing__half, { left: 0, width: half, height: d }],
    rightArc: arc(-135 + 360 * Math.min(p, 0.5), -half),
    leftArc: arc(45 + 360 * Math.max(0, p - 0.5), 0),
  }
}

/** ponytail: two clipped halves rotating a half-bordered ring (no SVG); square caps, no animation. Upgrade: react-native-svg. */
export default function ProgressRing(props: Props) {
  const st = useSt()
  const r = useProgressRing(props)
  return (
    <View style={r.box}>
      <View style={r.track} />
      <View style={r.rightHalf}>
        <View style={r.rightArc} />
      </View>
      <View style={r.leftHalf}>
        <View style={r.leftArc} />
      </View>
      <View style={st.progressRing__center}>{props.children}</View>
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    progressRing: { alignItems: 'center', justifyContent: 'center' },
    progressRing__track: { borderColor: colors.surface2 },
    progressRing__half: { position: 'absolute', top: 0, overflow: 'hidden' },
    progressRing__center: { alignItems: 'center' },
  }),
)
