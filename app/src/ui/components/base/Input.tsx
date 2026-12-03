import { StyleSheet, Text, TextInput, View } from 'react-native'
import { fs, fw, radius, space, makeStyles, useColors } from '@/ui/theme'
import type { InputProps as Props } from '@/ui/components/types'

export default function Input({ label, error, multiline, ...props }: Props) {
  const colors = useColors()
  const st = useSt()
  return (
    <View style={st.wrap}>
      {!!label && <Text style={st.label}>{label}</Text>}
      <TextInput
        placeholderTextColor={colors.textDim}
        accessibilityLabel={label}
        multiline={multiline}
        style={[st.field, multiline && st.multiline, !!error && st.fieldError]}
        {...props}
      />
      {!!error && <Text style={st.error}>{error}</Text>}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    wrap: { gap: space[1] },
    label: { color: colors.textMuted, fontSize: fs.sm, fontWeight: fw.medium },
    field: {
      backgroundColor: colors.surface2,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingVertical: 12,
      paddingHorizontal: 14,
      color: colors.text,
      fontSize: fs.md,
    },
    multiline: { minHeight: 72, textAlignVertical: 'top' },
    fieldError: { borderColor: colors.danger },
    error: { color: colors.danger, fontSize: fs.xs },
  }),
)
