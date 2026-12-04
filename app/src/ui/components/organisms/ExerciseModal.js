import { Image, StyleSheet, View } from 'react-native'
import { EXERCISE_MEDIA_CREDIT } from 'shared/domain/catalog'
import { radius, space, makeStyles } from '@/ui/theme'
import Badge from '@/ui/components/base/Badge'
import Icon from '@/ui/components/base/Icon'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import Dialog from '@/ui/components/base/Dialog'
import { useT } from '@/ui/i18n'

// Open whenever `exercise` is set; onClose clears it in the parent.
export default function ExerciseModal({ exercise, onClose }) {
  const st = useSt()
  const e = exercise
  const t = useT()
  return (
    <Dialog
      open={!!e}
      onClose={onClose}
      title={e?.name}
      sub={e && [e.bodyPart, e.equipment].filter(Boolean).join(' · ')}
    >
      {!!e && (
        <>
          {!!e.image && (
            <View style={st.exerciseModal__video}>
              <Image source={e.image} style={st.exerciseModal__frame} resizeMode="contain" />
              <View style={st.exerciseModal__play}>
                <Icon name="play" tone="muted" />
              </View>
              <View style={st.exerciseModal__soon}>
                <Text variant="dim" tone="muted">
                  {t('exModal.videoSoon')}
                </Text>
              </View>
            </View>
          )}

          <Row wrap>
            {!!e.muscle && <Badge tone="accent">{e.muscle}</Badge>}
            {e.secondary.map(m => (
              <Badge key={m}>{m}</Badge>
            ))}
          </Row>

          <View style={{ gap: space[2] }}>
            {e.steps.map((s, i) => (
              <Row key={i} align="flex-start">
                <View style={st.exerciseModal__stepNum}>
                  <Text variant="small" weight="bold" tone="accent">
                    {i + 1}.
                  </Text>
                </View>
                <Text variant="muted" fill>
                  {s}
                </Text>
              </Row>
            ))}
          </View>

          {!e.steps.length && <Text variant="muted">{t(e.custom ? 'exModal.custom' : 'exModal.soon')}</Text>}
          {!!e.image && <Text variant="dim">{EXERCISE_MEDIA_CREDIT}</Text>}
        </>
      )}
    </Dialog>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    exerciseModal__video: {
      height: 200,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface2,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    exerciseModal__stepNum: { minWidth: 18 },
    exerciseModal__frame: { width: 180, height: 180 },
    exerciseModal__play: {
      position: 'absolute',
      width: 48,
      height: 48,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: 'rgba(0,0,0,0.55)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    exerciseModal__soon: {
      position: 'absolute',
      bottom: space[2],
      paddingVertical: 2,
      paddingHorizontal: 8,
      borderRadius: radius.pill,
      overflow: 'hidden',
      backgroundColor: colors.scrim,
    },
  }),
)
