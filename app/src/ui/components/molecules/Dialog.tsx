import type { ReactNode } from 'react'
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { colors, radius, space } from '@/ui/theme'
import IconButton from '@/ui/components/atoms/IconButton'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'

const copy = { close: 'Close' }
const noop = () => {}

type Props = {
  open: boolean
  onClose: () => void
  title: string
  sub?: string
  children?: ReactNode
}

/** Centered modal with header and scrollable body. Tapping the backdrop closes it. */
export default function Dialog({ open, onClose, title, sub, children }: Props) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={st.backdrop} onPress={onClose}>
        <Pressable style={st.panel} onPress={noop}>
          <Row gap={3} align="flex-start" style={st.head}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="h3">{title}</Text>
              {!!sub && <Text variant="dim">{sub}</Text>}
            </View>
            <IconButton icon="close" label={copy.close} size={28} onPress={onClose} />
          </Row>
          <ScrollView contentContainerStyle={st.body}>{children}</ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const st = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center', padding: space[4] },
  panel: { width: '100%', maxWidth: 560, maxHeight: '85%', backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, overflow: 'hidden' },
  head: { padding: space[4], borderBottomWidth: 1, borderBottomColor: colors.border },
  body: { padding: space[4], gap: space[3] },
})
