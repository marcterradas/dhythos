import { StyleSheet } from 'react-native'
import { Link } from 'expo-router'
import { fw, makeStyles } from '@/ui/theme'
import Text from '@/ui/components/base/Text'
import type { UserLinkProps as Props } from '@/ui/components/types'

const handleOf = (user: Props['user']) => (typeof user === 'string' ? user : user?.username || '').replace(/^@/, '')

export default function UserLink({ user, children }: Props) {
  const st = useSt()
  const handle = handleOf(user)
  if (!handle) return <Text weight="semibold">{children}</Text>
  return (
    <Link href={`/u/${handle}`} style={st.userLink}>
      {children ?? `@${handle}`}
    </Link>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    userLink: { color: colors.text, fontWeight: fw.semibold },
  }),
)
