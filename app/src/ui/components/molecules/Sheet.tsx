import type { ReactNode } from 'react'
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import IconButton from '@/ui/components/atoms/IconButton'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { colors, radius, space } from '@/ui/theme'

const copy = { close: 'Close' }
const noop = () => {}

type Props = {
  visible: boolean
  onClose: () => void
  title: string
  overline?: string
  children?: ReactNode
  /** Fixed under the scrolling body (e.g. the primary action). */
  footer?: ReactNode
}

/** Bottom sheet: header (overline + title + close), scrollable body, optional fixed footer. Tapping the backdrop closes it. */
export default function Sheet({ visible, onClose, title, overline, children, footer }: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={st.backdrop} onPress={onClose}>
        <Pressable style={st.panel} onPress={noop} accessibilityLabel={title}>
          <ScrollView contentContainerStyle={{ gap: space[3] }} keyboardShouldPersistTaps="handled">
            <View style={st.handle} />
            <Row justify="space-between" align="flex-start">
              <View style={{ flex: 1 }}>
                {!!overline && <Text variant="overline" style={{ marginBottom: space[1] }}>{overline}</Text>}
                <Text variant="h2">{title}</Text>
              </View>
              <IconButton icon="close" label={copy.close} variant="filled" size={32} onPress={onClose} />
            </Row>
            {children}
          </ScrollView>
          {!!footer && <View style={st.footer}>{footer}</View>}
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const st = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end', alignItems: 'center' },
  panel: {
    width: '100%', maxWidth: 576, maxHeight: '88%', backgroundColor: colors.bgElevated, borderTopWidth: 1, borderColor: colors.border,
    borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, paddingTop: space[4], paddingHorizontal: space[5], paddingBottom: space[6],
  },
  footer: { paddingTop: space[3], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  handle: { width: 40, height: 4, backgroundColor: colors.borderStrong, borderRadius: radius.pill, alignSelf: 'center', marginBottom: space[2] },
})
