import { Pressable, StyleSheet, View } from 'react-native'
import HitArea from '@/ui/components/base/HitArea'
import Text from '@/ui/components/base/Text'
import { radius, rem, space, touch, makeStyles } from '@/ui/theme'
import type { SegmentedProps as Props } from '@/ui/components/types'

const INSET = rem(0.1875)

function useSegmented<T extends string>({ options, value, onChange }: Props<T>) {
  return options.map(o => ({
    ...o,
    selected: o.id === value,
    tone: o.id === value ? ('inverse' as const) : ('muted' as const),
    onPress: () => onChange(o.id),
  }))
}

export default function Segmented<T extends string>(props: Props<T>) {
  const st = useSt()
  const options = useSegmented(props)
  return (
    <View
      style={[st.segmented, props.fill && st['segmented--fill']]}
      accessibilityRole="radiogroup"
      accessibilityLabel={props.label}
    >
      {options.map(o => (
        <Pressable
          key={o.id}
          style={({ hovered }: { pressed: boolean; hovered?: boolean }) => [
            st.segmented__option,
            props.fill && st['segmented__option--fill'],
            hovered && st['segmented__option--hovered'],
            o.selected && st['segmented__option--selected'],
          ]}
          onPress={o.onPress}
          accessibilityRole="radio"
          aria-checked={o.selected}
        >
          <HitArea y={INSET} />
          <Text variant="small" weight="semibold" tone={o.tone} numberOfLines={1}>
            {o.label}
          </Text>
        </Pressable>
      ))}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    segmented: {
      flexDirection: 'row',
      alignSelf: 'flex-start',
      gap: rem(0.125),
      padding: INSET,
      minHeight: touch,
      borderRadius: radius.md,
      backgroundColor: colors.surface2,
    },
    'segmented--fill': { alignSelf: 'stretch' },
    segmented__option: {
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: touch,
      paddingHorizontal: space[3],
      borderRadius: radius.md - INSET,
    },
    'segmented__option--fill': { flex: 1 },
    'segmented__option--hovered': { backgroundColor: colors.surfaceHover },
    'segmented__option--selected': { backgroundColor: colors.accent },
  }),
)
