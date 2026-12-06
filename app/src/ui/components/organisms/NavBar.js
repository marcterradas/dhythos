import { Pressable, StyleSheet, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import Text from '@/ui/components/base/Text'
import Wordmark from '@/ui/components/base/Wordmark'
import ResumeBar from '@/ui/components/organisms/ResumeBar'
import { radius, space, makeStyles, useColors, rem } from '@/ui/theme'
import { useT } from '@/ui/i18n'

// [route, label key, icon]. Home first; Journal second in the bottom bar.
// Messages + Notifications: mobile top bar; on desktop at the foot of the sidebar, above Settings.
const ITEMS = [
  ['index', 'nav.home', 'home'],
  ['journal', 'nav.journal', 'book'],
  ['explore', 'nav.explore', 'compass'],
  ['messages', 'nav.messages', 'chatbubbles'],
  ['notifications', 'nav.notifications', 'notifications'],
  ['profile', 'nav.profile', 'person'],
]

const MOBILE_ORDER = ['index', 'journal', 'explore', 'profile']
const NOTIFICATIONS = ITEMS.find(i => i[0] === 'notifications')

// Custom tab bar for expo-router <Tabs tabBar>: left sidebar when `wide`, bottom bar otherwise.
// Active item = filled icon + cream text; inactive = outline icon + dim.
// `session` = running workout: a resume strip above the bottom bar / at the foot of the sidebar.
export default function NavBar({ state, navigateToTab, insets, wide, session }) {
  const colors = useColors()
  const st = useSt()
  const t = useT()
  const active = state.routes[state.index]?.name
  const items = wide ? ITEMS.filter(i => i !== NOTIFICATIONS) : MOBILE_ORDER.map(n => ITEMS.find(i => i[0] === n))

  const item = ([name, labelKey, icon]) => {
    const label = t(labelKey)
    const route = state.routes.find(r => r.name === name)
    if (!route) return null
    const on = active === name
    const color = on ? colors.text : colors.textDim
    const tone = on ? 'default' : 'dim'
    return (
      <Pressable
        key={name}
        onPress={() => navigateToTab(route.key)}
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected: on }}
        style={({ pressed }) => [
          wide ? st.navBar__sideTab : st.navBar__tab,
          wide && on && st['navBar__sideTab--active'],
          pressed && { opacity: 0.7 },
        ]}
      >
        <Ionicons name={on ? icon : `${icon}-outline`} size={wide ? 22 : 24} color={color} />
        <Text variant={wide ? 'body' : 'dim'} tone={tone} weight={on ? 'semibold' : 'medium'}>
          {label}
        </Text>
      </Pressable>
    )
  }

  const resume = session && active !== 'workout' && (
    <ResumeBar session={session} onPress={() => router.push('/workout')} />
  )

  if (!wide) {
    return (
      <View>
        {!!resume && <View style={st.navBar__resume}>{resume}</View>}
        <View
          accessibilityRole="tablist"
          style={[st.navBar__bottomBar, { paddingBottom: Math.max(insets.bottom, space[2]) }]}
        >
          {items.map(item)}
        </View>
      </View>
    )
  }

  return (
    <View style={[st.navBar__sidebar, { paddingTop: insets.top + space[6] }]}>
      <View style={st.navBar__brand}>
        <Wordmark />
      </View>
      <View accessibilityRole="tablist" style={{ gap: space[1] }}>
        {items.map(item)}
      </View>
      <View style={{ flex: 1 }} />
      {resume}
      {item(NOTIFICATIONS)}
      <Pressable
        onPress={() => router.push('/settings')}
        accessibilityRole="link"
        style={({ pressed }) => [st.navBar__sideTab, pressed && { opacity: 0.7 }]}
      >
        <Ionicons name="settings-outline" size={rem(1.375)} color={colors.textDim} />
        <Text tone="dim" weight="medium">
          {t('nav.settings')}
        </Text>
      </Pressable>
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    navBar__bottomBar: {
      flexDirection: 'row',
      backgroundColor: colors.bgElevated,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.borderStrong,
      paddingTop: space[2],
    },
    navBar__resume: { paddingHorizontal: space[3], paddingBottom: space[2], backgroundColor: colors.bg },
    navBar__tab: { flex: 1, alignItems: 'center', gap: rem(0.125), minHeight: rem(2.75), justifyContent: 'center' },

    navBar__sidebar: {
      width: rem(14.5),
      paddingHorizontal: space[4],
      paddingBottom: space[6],
      gap: space[6],
      backgroundColor: colors.bgElevated,
      borderRightWidth: StyleSheet.hairlineWidth,
      borderRightColor: colors.borderStrong,
    },
    navBar__brand: { paddingHorizontal: space[3], paddingBottom: space[2] },
    navBar__sideTab: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
      paddingVertical: space[3],
      paddingHorizontal: space[3],
      borderRadius: radius.md,
      minHeight: rem(2.75),
    },
    'navBar__sideTab--active': { backgroundColor: colors.surface },
  }),
)
