import Ionicons from '@expo/vector-icons/Ionicons'
import { colors } from '@/ui/theme'

const ALIASES = {
  house: 'home', book: 'book', search: 'search', message: 'chatbubble-ellipses', user: 'person',
  bell: 'notifications', gear: 'settings', send: 'send', camera: 'camera', heart: 'heart',
  google: 'logo-google', apple: 'logo-apple', back: 'arrow-back', close: 'close',
} as const

/** Any Ionicons name, or one of the old SVG icon aliases. */
export type IconName = keyof typeof ALIASES | keyof typeof Ionicons.glyphMap

type Props = {
  name: IconName
  size?: number
  color?: string
}

export default function Icon({ name, size = 20, color = colors.text }: Props) {
  const glyph = name in ALIASES ? ALIASES[name as keyof typeof ALIASES] : (name as keyof typeof Ionicons.glyphMap)
  return <Ionicons name={glyph} size={size} color={color} />
}
