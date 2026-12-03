import { View } from 'react-native'
import { sportOf } from 'shared/domain/catalog'
import type { SportId } from 'shared/types'
import { colors, radius } from '@/ui/theme'
import Icon, { type IconName } from '@/ui/components/atoms/Icon'

const SIZES = { sm: { box: 28, icon: 14 }, md: { box: 40, icon: 18 }, lg: { box: 48, icon: 22 } }

type Props = {
  sport: SportId
  size?: keyof typeof SIZES
}

export default function SportIcon({ sport, size = 'md' }: Props) {
  const s = SIZES[size]
  return (
    <View style={{ width: s.box, height: s.box, borderRadius: radius.md, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={(sportOf(sport)?.icon as IconName) || 'fitness-outline'} size={s.icon} color={colors.textMuted} />
    </View>
  )
}
