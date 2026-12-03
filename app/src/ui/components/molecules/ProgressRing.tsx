import type { ReactNode } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import { colors } from '@/ui/theme'

type Props = {
  /** 0..1, clamped. */
  value: number
  size?: number
  stroke?: number
  color?: string
  trackColor?: string
  /** Centered inside the ring. */
  children?: ReactNode
}

function useProgressRing({ value, size = 96, stroke = 8, color = colors.accent, trackColor = colors.surface2 }: Props) {
  const p = Math.max(0, Math.min(1, value))
  const half = size / 2
  const arc = (rot: number, left: number): ViewStyle => ({
    position: 'absolute', left, top: 0, width: size, height: size, borderRadius: half, borderWidth: stroke,
    borderColor: 'transparent', borderTopColor: color, borderRightColor: color,
    transform: [{ rotate: `${rot}deg` }],
  })
  return {
    box: { width: size, height: size, alignItems: 'center', justifyContent: 'center' } as ViewStyle,
    track: { borderRadius: half, borderWidth: stroke, borderColor: trackColor } as ViewStyle,
    rightHalf: { position: 'absolute', left: half, top: 0, width: half, height: size, overflow: 'hidden' } as ViewStyle,
    leftHalf: { position: 'absolute', left: 0, top: 0, width: half, height: size, overflow: 'hidden' } as ViewStyle,
    rightArc: arc(-135 + 360 * Math.min(p, 0.5), -half),
    leftArc: arc(45 + 360 * Math.max(0, p - 0.5), 0),
  }
}

/**
 * Circular progress without SVG: two clipped halves, each rotating a ring whose top + right borders form a 180° arc.
 * ponytail: square line caps, no animation. Upgrade: react-native-svg.
 */
export default function ProgressRing(props: Props) {
  const r = useProgressRing(props)
  return (
    <View style={r.box}>
      <View style={[StyleSheet.absoluteFill, r.track]} />
      <View style={r.rightHalf}><View style={r.rightArc} /></View>
      <View style={r.leftHalf}><View style={r.leftArc} /></View>
      <View style={{ alignItems: 'center' }}>{props.children}</View>
    </View>
  )
}
