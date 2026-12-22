import { createElement } from 'react'
import { Platform } from 'react-native'
import { useColors, useScheme } from '@/ui/theme'

export default function FocusRing() {
  const { accent } = useColors()
  const scheme = useScheme()
  if (Platform.OS !== 'web') return null
  return createElement(
    'style',
    null,
    `:root{color-scheme:${scheme}}
:focus-visible{outline:2px solid ${accent}!important;outline-offset:2px}
input:focus-visible,textarea:focus-visible{outline-offset:-1px}`,
  )
}
