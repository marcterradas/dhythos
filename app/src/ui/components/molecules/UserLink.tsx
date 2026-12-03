import type { ReactNode } from 'react'
import type { TextStyle } from 'react-native'
import { Link } from 'expo-router'
import type { UserRef } from 'shared/types'
import { colors, fw } from '@/ui/theme'
import Text from '@/ui/components/atoms/Text'

type Props = {
  /** User object or handle (with or without @). */
  user?: Pick<UserRef, 'username'> | string | null
  /** Defaults to `@handle`. */
  children?: ReactNode
  style?: TextStyle
}

const handleOf = (user: Props['user']) => (typeof user === 'string' ? user : user?.username || '').replace(/^@/, '')

/** A person's name/@handle that opens their profile (/u/<handle>, which redirects to /profile when it's me). */
export default function UserLink({ user, children, style }: Props) {
  const handle = handleOf(user)
  const textStyle = [{ color: colors.text, fontWeight: fw.semibold }, style]
  if (!handle) return <Text style={textStyle}>{children}</Text>
  return <Link href={`/u/${handle}`} style={textStyle}>{children ?? `@${handle}`}</Link>
}
