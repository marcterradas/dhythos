import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { Button, Input, Row, Screen, Text, Wordmark } from '@/ui/components'
import { validateAuth } from 'shared/domain/authRules'
import { radius, space, makeStyles, rem } from '@/ui/theme'
import { useT } from '@/ui/i18n'

export default function LoginScreen() {
  const st = useSt()
  const t = useT()
  // ponytail: mode state instead of /login /signup /forgot routes. Split when they need deep links.
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const field = key => ({
    value: form[key],
    onChangeText: v => setForm(f => ({ ...f, [key]: v })),
    error: errors[key] && t(`error.auth.${key}.${errors[key]}`),
  })

  function switchMode(next) {
    setMode(next)
    setSent(false)
    setErrors({})
  }

  // ponytail: no API yet. Swap branch bodies for auth calls when the backend lands.
  function submit() {
    const next = validateAuth(mode, form)
    setErrors(next)
    if (Object.keys(next).length) return
    if (mode === 'forgot') setSent(true)
    else router.replace('/')
  }

  return (
    <Screen edges={['top', 'bottom']} style={st.login}>
      <View style={{ alignItems: 'center', gap: space[2], paddingVertical: space[6] }}>
        <Wordmark size="lg" />
        <Text variant="dim">{t('login.tagline')}</Text>
      </View>
      <View style={{ gap: space[1] }}>
        <Text variant="h1">{t(`login.${mode}.title`)}</Text>
        <Text variant="muted">{t(`login.${mode}.subtitle`)}</Text>
      </View>

      {sent ? (
        <View style={st.login__notice}>
          <Text variant="small" accessibilityRole="alert">
            {t('login.sent', { email: form.email })}
          </Text>
        </View>
      ) : (
        <View style={{ gap: space[4] }}>
          {mode === 'signup' && (
            <Input
              label={t('login.name')}
              placeholder={t('login.namePlaceholder')}
              autoComplete="name"
              {...field('name')}
            />
          )}
          <Input
            label={t('login.email')}
            placeholder={t('login.emailPlaceholder')}
            autoComplete="email"
            keyboardType="email-address"
            autoCapitalize="none"
            {...field('email')}
          />
          {mode !== 'forgot' && (
            <Input
              label={t('login.password')}
              placeholder="••••••••"
              secureTextEntry
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              {...field('password')}
            />
          )}
          {mode === 'signup' && (
            <Input
              label={t('login.confirm')}
              placeholder="••••••••"
              secureTextEntry
              autoComplete="new-password"
              {...field('confirm')}
            />
          )}
          {mode === 'login' && (
            <View style={st.login__forgot}>
              <Button variant="ghost" size="sm" onPress={() => switchMode('forgot')}>
                {t('login.forgotLink')}
              </Button>
            </View>
          )}
          <Button size="lg" onPress={submit}>
            {t(`login.${mode}.submit`)}
          </Button>
        </View>
      )}

      {mode !== 'forgot' && (
        <>
          <Row gap={3}>
            <View style={st.login__divider} />
            <Text variant="dim">{t('login.orContinue')}</Text>
            <View style={st.login__divider} />
          </Row>
          <Row gap={3}>
            <Button variant="secondary" size="lg" icon="google" fill onPress={() => router.replace('/')}>
              Google
            </Button>
            <Button variant="secondary" size="lg" icon="apple" fill onPress={() => router.replace('/')}>
              Apple
            </Button>
          </Row>
        </>
      )}

      <Row gap={1} justify="center">
        <Text variant="muted">{t(mode === 'login' ? 'login.noAccount' : 'login.haveAccount')}</Text>
        <Button variant="secondary" size="sm" onPress={() => switchMode(mode === 'login' ? 'signup' : 'login')}>
          {t(mode === 'login' ? 'login.signup.submit' : 'login.login.submit')}
        </Button>
      </Row>
    </Screen>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    login: { maxWidth: rem(24), gap: space[5], paddingVertical: space[8], flexGrow: 1, justifyContent: 'center' },
    login__notice: {
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accent,
      borderRadius: radius.md,
      padding: space[4],
      overflow: 'hidden',
    },
    login__forgot: { alignSelf: 'flex-end', marginTop: -space[2] },
    login__divider: { flex: 1, height: rem(0.0625), backgroundColor: colors.border },
  }),
)
