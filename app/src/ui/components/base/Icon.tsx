import Ionicons from '@expo/vector-icons/Ionicons'
import { useTones, rem } from '@/ui/theme'
import type { IconAlias, IconProps as Props, IconName, IconSize } from '@/ui/components/types'

const ALIASES = {
  house: 'home',
  book: 'book',
  search: 'search',
  message: 'chatbubble-ellipses',
  user: 'person',
  bell: 'notifications',
  gear: 'settings',
  send: 'send',
  camera: 'camera',
  heart: 'heart',
  google: 'logo-google',
  apple: 'logo-apple',
  back: 'arrow-back',
  close: 'close',
} as const satisfies Record<IconAlias, keyof typeof Ionicons.glyphMap>
const SIZES: Record<IconSize, number> = {
  xs: rem(0.875),
  sm: rem(1),
  md: rem(1.125),
  lg: rem(1.25),
  xl: rem(1.5),
  xxl: rem(2),
}

const glyphOf = (name: IconName) =>
  name in ALIASES ? ALIASES[name as keyof typeof ALIASES] : (name as keyof typeof Ionicons.glyphMap)

export default function Icon({ name, size = 'lg', tone = 'default' }: Props) {
  const tones = useTones()
  return <Ionicons name={glyphOf(name)} size={SIZES[size]} color={tones[tone]} />
}
