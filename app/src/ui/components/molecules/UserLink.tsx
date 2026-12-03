import { StyleSheet } from 'react-native'
import { Link } from 'expo-router'
import { colors, fw } from '@/ui/theme'
import Text from '@/ui/components/atoms/Text'
import type { UserLinkProps as Props } from '@/ui/components/types'

const handleOf = (user: Props['user']) => (typeof user === 'string' ? user : user?.username || '').replace(/^@/, '')

export default function UserLink({ user, children }: Props) {
  const handle = handleOf(user)
  if (!handle) return <Text weight="semibold">{children}</Text>
  return (
    <Link href={`/u/${handle}`} style={st.link}>
      {children ?? `@${handle}`}
    </Link>
  )
}

const st = StyleSheet.create({
  link: { color: colors.text, fontWeight: fw.semibold },
})
