import { Text, View } from 'react-native'
import { colors, fs, fw, radius, sport } from '@/ui/theme'
import Icon from '@/ui/components/atoms/Icon'

// Small colored label. icon = optional Ionicons name. tone: neutral | accent | success | warning | danger | mood | <sport id>
const TONE = { neutral: colors.textMuted, accent: colors.accent, success: colors.success, warning: colors.warning, danger: colors.danger, mood: colors.mood, ...sport }
export default function Badge({ children, tone = 'neutral', icon }) {
  const c = TONE[tone] || colors.textMuted
  return (
    <View style={{ alignSelf: 'flex-start', paddingVertical: 2, paddingHorizontal: 8, borderRadius: radius.sm, backgroundColor: c + '22' }}>
      <Text style={{ color: c, fontSize: fs.xs, fontWeight: fw.semibold }}>{!!icon && <Icon name={icon} size={fs.xs} color={colors.textMuted} />}{icon ? ' ' : ''}{children}</Text>
    </View>
  )
}
