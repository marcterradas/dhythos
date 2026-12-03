import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import { colors, fs, fw, radius, sport } from '@/ui/theme'
import Icon, { type IconName } from '@/ui/components/atoms/Icon'

const TONES = { neutral: colors.textMuted, accent: colors.accent, success: colors.success, warning: colors.warning, danger: colors.danger, mood: colors.mood, ...sport }

type Props = {
  children: ReactNode
  /** Semantic tone or a sport id (sport colour). */
  tone?: keyof typeof TONES
  icon?: IconName
}

/** Small coloured label. */
export default function Badge({ children, tone = 'neutral', icon }: Props) {
  const c = TONES[tone] ?? colors.textMuted
  return (
    <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 2, paddingHorizontal: 8, borderRadius: radius.sm, backgroundColor: c + '22' }}>
      {!!icon && <Icon name={icon} size={fs.xs} color={colors.textMuted} />}
      <Text style={{ color: c, fontSize: fs.xs, fontWeight: fw.semibold }}>{children}</Text>
    </View>
  )
}
