import { useState } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import Button from '@/ui/components/base/Button'
import Icon from '@/ui/components/base/Icon'
import Sheet from '@/ui/components/base/Sheet'
import Text from '@/ui/components/base/Text'
import { radius, space, touch, makeStyles, rem } from '@/ui/theme'
import type { SelectProps as Props, SelectOption } from '@/ui/components/types'

function useSelect(options: SelectOption[]) {
  const [open, setOpen] = useState(false)
  return {
    open,
    show: () => setOpen(true),
    hide: () => setOpen(false),
    current: options.find(o => o.active)?.label ?? options[0]?.label,
    pick: (o: SelectOption) => () => {
      setOpen(false)
      o.onPress()
    },
  }
}

export default function Select({ label, options }: Props) {
  const st = useSt()
  const s = useSelect(options)
  return (
    <>
      <Pressable
        style={({ pressed }) => [st.select, pressed && st['select--pressed']]}
        onPress={s.show}
        hitSlop={(touch - rem(2.25)) / 2}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${s.current}`}
      >
        <Text variant="small" weight="semibold">
          {s.current}
        </Text>
        <Icon name="chevron-down" size="sm" tone="muted" />
      </Pressable>
      <Sheet visible={s.open} onClose={s.hide} title={label}>
        {options.map(o => (
          <Button
            key={o.id}
            variant={o.active ? 'primary' : 'secondary'}
            icon={o.active ? 'checkmark' : undefined}
            onPress={s.pick(o)}
          >
            {o.label}
          </Button>
        ))}
      </Sheet>
    </>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    select: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[1],
      minHeight: rem(2.25),
      paddingHorizontal: space[3],
      borderWidth: 1,
      borderColor: colors.borderStrong,
      borderRadius: radius.md,
      alignSelf: 'flex-start',
    },
    'select--pressed': { opacity: 0.7 },
  }),
)
