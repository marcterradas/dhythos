import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { Avatar, IconButton, Row, Screen, Text } from '@/ui/components'
import { useLoad } from '@/ui/hooks/useLoad'
import { api } from '@/api'
import { LANGS, setLang, useLang, useT } from '@/ui/i18n'
import { radius, space, makeStyles, setTheme, THEMES, useThemePref, rem } from '@/ui/theme'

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
        <Pressable style={st.settings__row} onPress={() => router.push('/profile')}>
          <Avatar src={me?.avatar} size="md" />
          <View style={st.settings__label}>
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
              style={[st.settings__row, st['settings__row--sep']]}
              onPress={() => set(key, !on)}
              accessibilityRole="switch"
              accessibilityState={{ checked: on }}
            >
              <View style={st.settings__label}>
                <Text>{t(`settings.${key}`)}</Text>
              </View>
              <View style={[st.settings__toggle, on && st['settings__toggle--on']]}>
                <View style={[st.settings__thumb, on && st['settings__thumb--on']]} />
              </View>
            </Pressable>
          )
        })}

        {segments.map(seg => (
          <View key={seg.label} style={[st.settings__row, st['settings__row--sep']]}>
            <View style={st.settings__label}>
              <Text>{t(seg.label)}</Text>
            </View>
            <View style={st.settings__segments} accessibilityRole="radiogroup" accessibilityLabel={t(seg.label)}>
              {seg.options.map(o => {
                const on = seg.value === o
                return (
                  <Pressable
                    key={o}
                    style={[st.settings__option, on && st['settings__option--on']]}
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
          <Pressable key={l} style={[st.settings__row, st['settings__row--sep']]}>
            <View style={st.settings__label}>
              <Text>{t(l)}</Text>
            </View>
            <Text variant="h3" weight="regular" tone="dim">
              ›
            </Text>
          </Pressable>
        ))}

        <Pressable style={[st.settings__row, st['settings__row--sep']]} onPress={() => router.replace('/login')}>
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
    settings__row: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[4] },
    'settings__row--sep': { borderTopWidth: 1, borderTopColor: colors.border },
    settings__label: { flex: 1, minWidth: 0, gap: rem(0.125) },

    settings__toggle: {
      width: rem(2.625),
      height: rem(1.5),
      borderRadius: radius.pill,
      backgroundColor: colors.surface2,
      borderWidth: 1,
      borderColor: colors.border,
      padding: rem(0.125),
    },
    'settings__toggle--on': { backgroundColor: colors.accent, borderColor: colors.accent },
    settings__thumb: {
      width: rem(1.125),
      height: rem(1.125),
      borderRadius: rem(0.5625),
      backgroundColor: colors.textMuted,
    },
    'settings__thumb--on': { backgroundColor: colors.accentInk, transform: [{ translateX: rem(1.125) }] },

    settings__segments: { flexDirection: 'row', gap: space[1] },
    settings__option: { paddingVertical: space[1], paddingHorizontal: space[3], borderRadius: radius.pill },
    'settings__option--on': { backgroundColor: colors.accentSoft },
  }),
)
