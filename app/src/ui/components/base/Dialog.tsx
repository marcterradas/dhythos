import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { radius, space, makeStyles, rem } from '@/ui/theme'
import IconButton from '@/ui/components/base/IconButton'
import Text from '@/ui/components/base/Text'
import { useT } from '@/ui/i18n'
import type { DialogProps as Props } from '@/ui/components/types'

const noop = () => {}

export default function Dialog({ open, onClose, title, sub, children }: Props) {
  const st = useSt()
  const t = useT()
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={st.dialog} onPress={onClose}>
        <Pressable style={st.dialog__panel} onPress={noop}>
          <View style={st.dialog__head}>
            <View style={st.dialog__title}>
              <Text variant="h3">{title}</Text>
              {!!sub && <Text variant="dim">{sub}</Text>}
            </View>
            <IconButton icon="close" label={t('common.close')} size="sm" onPress={onClose} />
          </View>
          <ScrollView contentContainerStyle={st.dialog__body}>{children}</ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    dialog: {
      flex: 1,
      backgroundColor: colors.scrim,
      alignItems: 'center',
      justifyContent: 'center',
      padding: space[4],
    },
    dialog__panel: {
      width: '100%',
      maxWidth: rem(35),
      maxHeight: '85%',
      backgroundColor: colors.bgElevated,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      overflow: 'hidden',
    },
    dialog__title: { flex: 1, gap: rem(0.125) },
    dialog__head: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: space[3],
      padding: space[4],
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    dialog__body: { padding: space[4], gap: space[3] },
  }),
)
