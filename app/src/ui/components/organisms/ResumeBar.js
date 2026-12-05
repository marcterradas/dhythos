import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Icon from '@/ui/components/base/Icon'
import Text from '@/ui/components/base/Text'
import { clock, elapsedMs, progress } from 'shared/domain/session'
import { radius, space, makeStyles, rem } from '@/ui/theme'
import { useT } from '@/ui/i18n'

// "Workout in progress" strip shown in every tab (brief §6.5). Elapsed comes from startedAt, so it is
// right after navigation or reload. Props: session, onPress
export default function ResumeBar({ session, onPress }) {
  const st = useSt()
  const status = useResumeStatus(session)
  const t = useT()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('resume.label', { title: session.title })}
      style={({ pressed }) => [st.resumeBar, pressed && st['resumeBar--pressed']]}
    >
      <View style={st.resumeBar__dot} />
      <View style={st.resumeBar__info}>
        <Text variant="small" weight="semibold" numberOfLines={1}>
          {session.title}
        </Text>
        <Text variant="dim">{status}</Text>
      </View>
      <Text variant="small" weight="semibold">
        {t('resume.action')}
      </Text>
      <Icon name="chevron-forward" size="sm" />
    </Pressable>
  )
}

// Ticks every second: "12:04 · 5/18 sets".
function useResumeStatus(session) {
  const t = useT()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const p = progress(session)
  return t('resume.status', { clock: clock(elapsedMs(session, now)), done: p.done, count: p.total })
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    resumeBar__info: { flex: 1, minWidth: 0 },
    'resumeBar--pressed': { opacity: 0.8 },
    resumeBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
      minHeight: rem(3.25),
      paddingHorizontal: space[4],
      paddingVertical: space[2],
      backgroundColor: colors.surface2,
      borderRadius: radius.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.borderStrong,
    },
    resumeBar__dot: { width: rem(0.5), height: rem(0.5), borderRadius: rem(0.25), backgroundColor: colors.text },
  }),
)
