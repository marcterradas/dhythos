import type { ReactElement, ReactNode } from 'react'
import { Text } from 'react-native'

/** ponytail: Storybook stand-in for expo-router, only `Link` (ignores href). Add hooks here when a story needs them. */
export function Link({
  asChild,
  style,
  children,
}: {
  href: string
  asChild?: boolean
  style?: object
  children?: ReactNode
}) {
  return asChild ? (children as ReactElement) : <Text style={style}>{children}</Text>
}
