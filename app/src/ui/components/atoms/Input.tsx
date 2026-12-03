import { Text, TextInput, View, type TextInputProps } from 'react-native'
import { colors, fs, fw, radius, space } from '@/ui/theme'

type Props = TextInputProps & {
  label?: string
  /** Shown under the field; also turns the border red. */
  error?: string | null
}

/** Text field with optional label and error. Other props go to TextInput. */
export default function Input({ label, error, style, ...props }: Props) {
  return (
    <View style={{ gap: space[1] }}>
      {!!label && <Text style={{ color: colors.textMuted, fontSize: fs.sm, fontWeight: fw.medium }}>{label}</Text>}
      <TextInput
        placeholderTextColor={colors.textDim}
        accessibilityLabel={label}
        style={[
          { backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 14, color: colors.text, fontSize: fs.md },
          !!error && { borderColor: colors.danger },
          style,
        ]}
        {...props}
      />
      {!!error && <Text style={{ color: colors.danger, fontSize: fs.xs }}>{error}</Text>}
    </View>
  )
}
