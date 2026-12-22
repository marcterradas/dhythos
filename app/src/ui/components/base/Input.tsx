import { StyleSheet, Text, TextInput, View } from 'react-native'
import { fs, fw, radius, space, makeStyles, useColors, rem } from '@/ui/theme'
import type { InputProps as Props } from '@/ui/components/types'

export default function Input({ label, error, multiline, ...props }: Props) {
  const colors = useColors()
  const st = useSt()
  return (
    <View style={st.input}>
      {!!label && <Text style={st.input__label}>{label}</Text>}
      <TextInput
        placeholderTextColor={colors.textDim}
        accessibilityLabel={label}
        multiline={multiline}
        aria-invalid={!!error}
        style={[st.input__field, multiline && st['input__field--multiline'], !!error && st['input__field--error']]}
        {...props}
      />
      {!!error && (
        <Text accessibilityLiveRegion="polite" style={st.input__error}>
          {error}
        </Text>
      )}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    input: { gap: space[1] },
    input__label: { color: colors.textMuted, fontSize: fs.sm, fontWeight: fw.medium },
    input__field: {
      backgroundColor: colors.surface2,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingVertical: rem(0.75),
      paddingHorizontal: rem(0.875),
      color: colors.text,
      fontSize: fs.md,
    },
    'input__field--multiline': { minHeight: rem(4.5), textAlignVertical: 'top' },
    'input__field--error': { borderColor: colors.danger },
    input__error: { color: colors.danger, fontSize: fs.xs },
  }),
)
