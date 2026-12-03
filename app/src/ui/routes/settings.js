import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { Avatar, IconButton, Row, Screen, Text } from '@/ui/components'
import { useLoad } from '@/ui/hooks/useLoad'
import { api } from '@/api'
import { LANGS, setLang, useLang, useT } from '@/ui/i18n'
import { radius, space, makeStyles, setTheme, THEMES, useThemePref } from '@/ui/theme'

const TOGGLES = ['push', 'publicProfile']
const LINKS = ['settings.help', 'settings.terms']

export default function SettingsScreen() {
  const st = useSt()
  const { data: me } = useLoad(api.getMe)
  // ponytail: local state only, no persistence. Wire to a store/API when settings must survive reload.
  const [settings, setSettings] = useState({ push: true, publicProfile: true, units: 'metric' })
  const set = (key, value) => setSettings(x => ({ ...x, [key]: value }))
  const t = useT()
  const lang = useLang()
  const theme = useThemePref()
  const segments = [
    {
      label: 'settings.units',
      value: settings.units,
      options: ['metric', 'imperial'],
      prefix: 'units.',
      pick: u => set('units', u),
    },
    { label: 'settings.language', value: lang, options: LANGS, prefix: 'lang.', pick: setLang },
    { label: 'settings.theme', value: theme, options: THEMES, prefix: 'theme.', pick: setTheme },
  ]

  return (
    <Screen style={{ gap: space[5] }}>
      <Row gap={3}>
        <IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />
        <Text variant="h2">{t('nav.settings')}</Text>
      </Row>

      <View>
        <Pressable style={st.row} onPress={() => router.push('/profile')}>
          <Avatar src={me?.avatar} size="md" />
          <View style={st.main}>
            <Text>{me?.name ?? ' '}</Text>
            <Text variant="muted" tone="dim">
              {me ? `@${me.username}` : ' '}
            </Text>
          </View>
          <Text variant="h3" weight="regular" tone="dim">
            ›
          </Text>
        </Pressable>

        {TOGGLES.map(key => {
          const on = settings[key]
          return (
            <Pressable
              key={key}
              style={[st.row, st.sep]}
              onPress={() => set(key, !on)}
              accessibilityRole="switch"
              accessibilityState={{ checked: on }}
            >
              <View style={st.main}>
                <Text>{t(`settings.${key}`)}</Text>
              </View>
              <View style={[st.toggle, on && st.toggleOn]}>
                <View style={[st.thumb, on && st.thumbOn]} />
              </View>
            </Pressable>
          )
        })}

        {segments.map(seg => (
          <View key={seg.label} style={[st.row, st.sep]}>
            <View style={st.main}>
              <Text>{t(seg.label)}</Text>
            </View>
            <View style={st.seg} accessibilityRole="radiogroup" accessibilityLabel={t(seg.label)}>
              {seg.options.map(o => {
                const on = seg.value === o
                return (
                  <Pressable
                    key={o}
                    style={[st.segOpt, on && st.segOptOn]}
                    onPress={() => seg.pick(o)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                  >
                    <Text variant="muted" tone={on ? 'accent' : 'dim'} weight={on ? 'semibold' : undefined}>
                      {t(seg.prefix + o)}
                    </Text>
                  </Pressable>
                )
              })}
            </View>
          </View>
        ))}

        {LINKS.map(l => (
          <Pressable key={l} style={[st.row, st.sep]}>
            <View style={st.main}>
              <Text>{t(l)}</Text>
            </View>
            <Text variant="h3" weight="regular" tone="dim">
              ›
            </Text>
          </Pressable>
        ))}

        <Pressable style={[st.row, st.sep]} onPress={() => router.replace('/login')}>
          <Text tone="danger">{t('settings.logout')}</Text>
        </Pressable>
      </View>

      <Text variant="dim" align="center">
        DYTHOS · v0.1
      </Text>
    </Screen>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[4] },
    sep: { borderTopWidth: 1, borderTopColor: colors.border },
    main: { flex: 1, minWidth: 0, gap: 2 },

    toggle: {
      width: 42,
      height: 24,
      borderRadius: radius.pill,
      backgroundColor: colors.surface2,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 2,
    },
    toggleOn: { backgroundColor: colors.accent, borderColor: colors.accent },
    thumb: { width: 18, height: 18, borderRadius: 9, backgroundColor: colors.textMuted },
    thumbOn: { backgroundColor: colors.accentInk, transform: [{ translateX: 18 }] },

    seg: { flexDirection: 'row', gap: space[1] },
    segOpt: { paddingVertical: space[1], paddingHorizontal: space[3], borderRadius: radius.pill },
    segOptOn: { backgroundColor: colors.accentSoft },
  }),
)
