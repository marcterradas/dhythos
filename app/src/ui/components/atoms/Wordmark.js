import { Image } from 'react-native'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { colors, fw } from '@/ui/theme'

// Official temple/path mark (cream, transparent; rendered from app/assets/logo.svg) + DYTHOS wordmark:
// uppercase, wide tracking. `markOnly` = symbol alone for tight spots.
export default function Wordmark({ size = 18, markOnly = false }) {
  const mark = <Image source={require('@assets/logo-mark.png')} style={{ width: size * 1.6, height: size * 1.6 }} accessibilityIgnoresInvertColors />
  if (markOnly) return mark
  return (
    <Row gap={2} accessibilityRole="header" accessibilityLabel="DYTHOS">
      {mark}
      <Text style={{ color: colors.text, fontSize: size, fontWeight: fw.black, letterSpacing: size * 0.28 }}>DYTHOS</Text>
    </Row>
  )
}
