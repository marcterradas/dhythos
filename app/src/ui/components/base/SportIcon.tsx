import { StyleSheet, View } from 'react-native'
import { sportOf } from 'shared/domain/catalog'
import { radius, makeStyles } from '@/ui/theme'
import Icon from '@/ui/components/base/Icon'
import type { SportIconProps as Props, IconName, IconSize } from '@/ui/components/types'

const SIZES = {
  sm: { box: 28, icon: 'xs' },
  md: { box: 40, icon: 'md' },
  lg: { box: 48, icon: 'xl' },
} satisfies Record<string, { box: number; icon: IconSize }>

function useSportIcon({ sport, size = 'md' }: Props) {
  const st = useSt()
  const s = SIZES[size]
  return {
    box: [st.sportIcon, { width: s.box, height: s.box }],
    icon: s.icon,
    glyph: (sportOf(sport)?.icon as IconName) || 'fitness-outline',
  }
}

export default function SportIcon(props: Props) {
  const s = useSportIcon(props)
  return (
    <View style={s.box}>
      <Icon name={s.glyph} size={s.icon} tone="muted" />
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    sportIcon: {
      borderRadius: radius.md,
      backgroundColor: colors.surface2,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
)
