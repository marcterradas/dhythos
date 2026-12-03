import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { Button, Input, Row, Screen, Text, Wordmark } from '@/ui/components'
import { validateAuth } from 'shared/domain/authRules'
import { colors, radius, space } from '@/ui/theme'

const COPY = {
  login: { title: 'Welcome back', subtitle: 'Log in to keep your streak alive.', submit: 'Log in' },
  signup: { title: 'Create account', subtitle: 'Start tracking your training today.', submit: 'Sign up' },
  forgot: { title: 'Reset password', subtitle: "We'll email you a reset link.", submit: 'Send reset link' },
}

export default function LoginScreen() {
  // ponytail: mode state instead of /login /signup /forgot routes. Split when they need deep links.
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const copy = COPY[mode]

  const field = key => ({ value: form[key], onChangeText: v => setForm(f => ({ ...f, [key]: v })), error: errors[key] })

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
    <Screen edges={['top', 'bottom']} style={st.auth}>
      <View style={{ alignItems: 'center', gap: space[2], paddingVertical: space[6] }}>
        <Wordmark size="lg" />
        <Text variant="dim">Own Your Journey.</Text>
      </View>
      <View style={{ gap: space[1] }}>
        <Text variant="h1">{copy.title}</Text>
        <Text variant="muted">{copy.subtitle}</Text>
      </View>

      {sent ? (
        <View style={st.notice}>
          <Text variant="small" accessibilityRole="alert">
            If an account exists for{' '}
            <Text variant="small" weight="bold">
              {form.email}
            </Text>
            , a reset link is on its way.
          </Text>
        </View>
      ) : (
        <View style={{ gap: space[4] }}>
          {mode === 'signup' && <Input label="Name" placeholder="Alex Ryder" autoComplete="name" {...field('name')} />}
          <Input
            label="Email"
            placeholder="you@example.com"
            autoComplete="email"
            keyboardType="email-address"
            autoCapitalize="none"
            {...field('email')}
          />
          {mode !== 'forgot' && (
            <Input
              label="Password"
              placeholder="••••••••"
              secureTextEntry
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              {...field('password')}
            />
          )}
          {mode === 'signup' && (
            <Input
              label="Confirm password"
              placeholder="••••••••"
              secureTextEntry
              autoComplete="new-password"
              {...field('confirm')}
            />
          )}
          {mode === 'login' && (
            <View style={st.forgot}>
              <Button variant="ghost" size="sm" onPress={() => switchMode('forgot')}>
                Forgot password?
              </Button>
            </View>
          )}
          <Button size="lg" onPress={submit}>
            {copy.submit}
          </Button>
        </View>
      )}

      {mode !== 'forgot' && (
        <>
          <Row gap={3}>
            <View style={st.line} />
            <Text variant="dim">or continue with</Text>
            <View style={st.line} />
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
        <Text variant="muted">{mode === 'login' ? 'No account?' : 'Already have an account?'}</Text>
        <Button variant="secondary" size="sm" onPress={() => switchMode(mode === 'login' ? 'signup' : 'login')}>
          {mode === 'login' ? 'Sign up' : 'Log in'}
        </Button>
      </Row>
    </Screen>
  )
}

const st = StyleSheet.create({
  auth: { maxWidth: 384, gap: space[5], paddingVertical: space[8], flexGrow: 1, justifyContent: 'center' },
  notice: {
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.md,
    padding: space[4],
    overflow: 'hidden',
  },
  forgot: { alignSelf: 'flex-end', marginTop: -space[2] },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
})
