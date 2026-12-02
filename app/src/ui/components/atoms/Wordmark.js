import Text from '@/ui/components/atoms/Text'
import { colors, fw } from '@/ui/theme'

// DYTHOS wordmark: uppercase, wide tracking, cream.
// ponytail: text only — the official temple/path SVG mark isn't in the repo yet.
// Upgrade: add it to assets (react-native-svg or a PNG) and render it beside the text.
export default function Wordmark({ size = 18 }) {
  return (
    <Text accessibilityRole="header" style={{ color: colors.text, fontSize: size, fontWeight: fw.black, letterSpacing: size * 0.28 }}>
      DYTHOS
    </Text>
  )
}
