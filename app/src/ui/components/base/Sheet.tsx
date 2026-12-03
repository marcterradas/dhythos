import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import IconButton from '@/ui/components/base/IconButton'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import { radius, space, makeStyles } from '@/ui/theme'
import { useT } from '@/ui/i18n'
import type { SheetProps as Props } from '@/ui/components/types'

const noop = () => {}

export default function Sheet({ visible, onClose, title, overline, children, footer }: Props) {
  const st = useSt()
  const t = useT()
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={st.backdrop} onPress={onClose}>
        <Pressable style={st.panel} onPress={noop} accessibilityLabel={title}>
          <ScrollView contentContainerStyle={st.body} keyboardShouldPersistTaps="handled">
            <View style={st.handle} />
            <Row justify="space-between" align="flex-start">
              <View style={st.title}>
                {!!overline && <Text variant="overline">{overline}</Text>}
                <Text variant="h2">{title}</Text>
              </View>
              <IconButton icon="close" label={t('common.close')} variant="filled" size="sm" onPress={onClose} />
            </Row>
            {children}
          </ScrollView>
          {!!footer && <View style={st.footer}>{footer}</View>}
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'flex-end', alignItems: 'center' },
    panel: {
      width: '100%',
      maxWidth: 576,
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
    body: { gap: space[3] },
    title: { flex: 1, gap: space[1] },
    footer: { paddingTop: space[3], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    handle: {
      width: 40,
      height: 4,
      backgroundColor: colors.borderStrong,
      borderRadius: radius.pill,
      alignSelf: 'center',
      marginBottom: space[2],
    },
  }),
)
