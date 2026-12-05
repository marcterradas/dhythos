import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import IconButton from '@/ui/components/base/IconButton'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import { radius, space, makeStyles, rem } from '@/ui/theme'
import { useT } from '@/ui/i18n'
import type { SheetProps as Props } from '@/ui/components/types'

const noop = () => {}

export default function Sheet({ visible, onClose, title, overline, children, footer }: Props) {
  const st = useSt()
  const t = useT()
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={st.sheet} onPress={onClose}>
        <Pressable style={st.sheet__panel} onPress={noop} accessibilityLabel={title}>
          <ScrollView contentContainerStyle={st.sheet__body} keyboardShouldPersistTaps="handled">
            <View style={st.sheet__handle} />
            <Row justify="space-between" align="flex-start">
              <View style={st.sheet__title}>
                {!!overline && <Text variant="overline">{overline}</Text>}
                <Text variant="h2">{title}</Text>
              </View>
              <IconButton icon="close" label={t('common.close')} variant="filled" size="sm" onPress={onClose} />
            </Row>
            {children}
          </ScrollView>
          {!!footer && <View style={st.sheet__footer}>{footer}</View>}
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    sheet: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'flex-end', alignItems: 'center' },
    sheet__panel: {
      width: '100%',
      maxWidth: rem(36),
      maxHeight: '88%',
      backgroundColor: colors.bgElevated,
      borderTopWidth: 1,
      borderColor: colors.border,
      borderTopLeftRadius: radius.xl,
      borderTopRightRadius: radius.xl,
      paddingTop: space[4],
      paddingHorizontal: space[5],
      paddingBottom: space[6],
    },
    sheet__body: { gap: space[3] },
    sheet__title: { flex: 1, gap: space[1] },
    sheet__footer: { paddingTop: space[3], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    sheet__handle: {
      width: rem(2.5),
      height: rem(0.25),
      backgroundColor: colors.borderStrong,
      borderRadius: radius.pill,
      alignSelf: 'center',
      marginBottom: space[2],
    },
  }),
)
