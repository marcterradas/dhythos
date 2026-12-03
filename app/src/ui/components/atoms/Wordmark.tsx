import { Image } from 'react-native'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { colors, fw } from '@/ui/theme'
import logoMark from '@assets/logo-mark.png'

const NAME = 'DYTHOS'

type Props = {
  /** Font size of the name; the mark scales with it. */
  size?: number
  /** Symbol alone, for tight spots. */
  markOnly?: boolean
}

/** Temple/path mark (from app/assets/logo.svg) + uppercase, wide-tracked name. */
export default function Wordmark({ size = 18, markOnly = false }: Props) {
  const mark = <Image source={logoMark} style={{ width: size * 1.6, height: size * 1.6 }} accessibilityIgnoresInvertColors />
  if (markOnly) return mark
  return (
    <Row gap={2} accessibilityRole="header" accessibilityLabel={NAME}>
      {mark}
      <Text style={{ color: colors.text, fontSize: size, fontWeight: fw.black, letterSpacing: size * 0.28 }}>{NAME}</Text>
    </Row>
  )
}
