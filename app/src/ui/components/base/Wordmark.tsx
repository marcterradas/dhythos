import { Image, Text } from 'react-native'
import Row from '@/ui/components/base/Row'
import { fs, fw, useColors } from '@/ui/theme'
import logoMark from '@assets/logo-mark.png'
import type { WordmarkProps as Props } from '@/ui/components/types'

const NAME = 'DYTHOS'
const SIZES = { md: fs.lg, lg: fs.xxl }

function useWordmark({ size = 'md' }: Props) {
  const colors = useColors()
  const f = SIZES[size]
  return {
    mark: { width: f * 1.6, height: f * 1.6, tintColor: colors.text },
    name: { color: colors.text, fontSize: f, fontWeight: fw.black, letterSpacing: f * 0.28 },
  }
}

export default function Wordmark(props: Props) {
  const w = useWordmark(props)
  const mark = <Image source={logoMark} style={w.mark} accessibilityIgnoresInvertColors />
  if (props.markOnly) return mark
  return (
    <Row gap={2} accessibilityRole="header" accessibilityLabel={NAME}>
      {mark}
      <Text style={w.name}>{NAME}</Text>
    </Row>
  )
}
