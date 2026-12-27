import { StyleSheet, View } from 'react-native'
import { Button, Input, Row, Screen, Text, Wordmark } from '@/ui/components'
import { useLogin } from '@/ui/hooks/useLogin'
import { radius, space, makeStyles, rem } from '@/ui/theme'
import { useT } from '@/ui/i18n'

export default function LoginScreen() {
  const st = useSt()
  const t = useT()
  const { mode, switchMode, field, formError, notice, busy, submit } = useLogin()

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

      {notice ? (
        <View style={st.login__notice}>
          <Text variant="small" accessibilityRole="alert">
            {notice}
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
          {mode !== 'reset' && (
            <Input
              label={t('login.email')}
              placeholder={t('login.emailPlaceholder')}
              autoComplete="email"
              keyboardType="email-address"
              autoCapitalize="none"
              {...field('email')}
            />
          )}
          {mode !== 'forgot' && (
            <Input
              label={t('login.password')}
              placeholder="••••••••"
              secureTextEntry
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              {...field('password')}
            />
          )}
          {(mode === 'signup' || mode === 'reset') && (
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
          {!!formError && (
            <Text variant="small" tone="danger" accessibilityRole="alert">
              {formError}
            </Text>
          )}
          <Button size="lg" onPress={submit} disabled={busy}>
            {t(`login.${mode}.submit`)}
          </Button>
        </View>
      )}

      {mode !== 'reset' && (
        <Row gap={1} justify="center">
          <Text variant="muted">{t(mode === 'login' ? 'login.noAccount' : 'login.haveAccount')}</Text>
          <Button variant="secondary" size="sm" onPress={() => switchMode(mode === 'login' ? 'signup' : 'login')}>
            {t(mode === 'login' ? 'login.signup.submit' : 'login.login.submit')}
          </Button>
        </Row>
      )}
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
  }),
)
