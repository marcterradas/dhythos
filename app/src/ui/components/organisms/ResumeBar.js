import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Icon from '@/ui/components/atoms/Icon'
import Text from '@/ui/components/atoms/Text'
import { clock, elapsedMs, progress } from 'shared/domain/session'
import { colors, radius, space } from '@/ui/theme'

// "Workout in progress" strip shown in every tab (brief §6.5). Elapsed comes from startedAt, so it is
// right after navigation or reload. Props: session, onPress
export default function ResumeBar({ session, onPress }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const p = progress(session)
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Resume ${session.title}`} style={({ pressed }) => [st.bar, pressed && { opacity: 0.8 }]}>
      <View style={st.live} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="small" weight="semibold" numberOfLines={1}>{session.title}</Text>
        <Text variant="dim">{clock(elapsedMs(session, now))} · {p.done}/{p.total} sets</Text>
      </View>
      <Text variant="small" weight="semibold">Resume</Text>
      <Icon name="chevron-forward" size={16} />
    </Pressable>
  )
}

const st = StyleSheet.create({
  bar: {
    flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 52, paddingHorizontal: space[4], paddingVertical: space[2],
    backgroundColor: colors.surface2, borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderStrong,
  },
  live: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.text },
})
