import type { ReactNode } from 'react'
import type Ionicons from '@expo/vector-icons/Ionicons'
import type { TextInputProps, TextProps as RNTextProps, ViewProps, ViewStyle } from 'react-native'
import type { Href } from 'expo-router'
import type { JournalEntry, SportId, UserRef } from 'shared/types'
import type { Colors, fw, rank, SpaceKey, Tone } from '@/ui/theme'

// Design-system API: the fixed parameters of every atom and molecule. Components map these keys to styles.

export type IconAlias =
  | 'house'
  | 'book'
  | 'search'
  | 'message'
  | 'user'
  | 'bell'
  | 'gear'
  | 'send'
  | 'camera'
  | 'heart'
  | 'google'
  | 'apple'
  | 'back'
  | 'close'
/** Any Ionicons name, or one of the old SVG icon aliases. */
export type IconName = IconAlias | keyof typeof Ionicons.glyphMap
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
export type IconProps = {
  name: IconName
  size?: IconSize
  tone?: Tone
}

export type TextVariant = 'h1' | 'h2' | 'h3' | 'body' | 'small' | 'muted' | 'dim' | 'label' | 'overline'
export type TextProps = Omit<RNTextProps, 'style'> & {
  variant?: TextVariant
  /** Overrides the variant's colour. */
  tone?: Tone
  weight?: keyof typeof fw
  align?: 'left' | 'center' | 'right'
  /** Takes the free space of its row (flex: 1) so long text truncates. */
  fill?: boolean
}

export type RowProps = Omit<ViewProps, 'style'> & {
  gap?: SpaceKey
  align?: ViewStyle['alignItems']
  justify?: ViewStyle['justifyContent']
  wrap?: boolean
}

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type AvatarProps = {
  src?: string | null
  size?: AvatarSize
  /** `story` = unseen story. */
  ring?: 'none' | 'accent' | 'story'
}

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'mood' | keyof Colors['sport']
export type BadgeProps = {
  children: string
  /** Semantic tone or a sport id (sport colour). */
  tone?: BadgeTone
  /** `solid` fills with the tone (e.g. PR tags); `soft` tints it. */
  variant?: 'soft' | 'solid'
  icon?: IconName
}

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'
export type ButtonProps = {
  children: string
  /** Shown before the label. */
  icon?: IconName
  onPress?: () => void
  /** Navigates (Expo Router Link). Links render the static, unpressed look. */
  href?: Href
  variant?: ButtonVariant
  /** `sm` is 36px tall; its touch area still reaches 44px. */
  size?: ButtonSize
  disabled?: boolean
  /** Takes the free space of its row (flex: 1), e.g. side-by-side actions. */
  fill?: boolean
  accessibilityLabel?: string
}

export type CardPadding = 'none' | 'sm' | 'md' | 'lg'
export type CardVariant = 'surface' | 'elevated' | 'ghost' | 'accent'
export type CardProps = {
  children?: ReactNode
  /** Inner padding; the gap between children grows with it. */
  padding?: CardPadding
  variant?: CardVariant
}

export type ChipSize = 'sm' | 'md'
export type ChipProps = {
  children: string
  active?: boolean
  onPress?: () => void
  /** Both sizes keep a 44px touch area. */
  size?: ChipSize
}

export type IconButtonSize = 'sm' | 'md' | 'lg'
export type IconButtonProps = {
  icon: IconName
  /** Read by screen readers: the button has no visible text. */
  label: string
  onPress?: () => void
  /** Smaller sizes keep a 44px touch area. */
  size?: IconButtonSize
  variant?: 'plain' | 'filled'
  tone?: Tone
  disabled?: boolean
}

export type InputProps = Omit<TextInputProps, 'style' | 'placeholderTextColor'> & {
  label?: string
  /** Shown under the field; also turns the border red. */
  error?: string | null
}

export type RankTier = keyof typeof rank
export type RankEmblemSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type RankEmblemProps = {
  tier?: RankTier
  size?: RankEmblemSize
  /** Tier name shown under the emblem. */
  label?: string
  /** Dashed and dimmed: mark not confirmed yet. */
  pending?: boolean
}

export type SportIconSize = 'sm' | 'md' | 'lg'
export type SportIconProps = {
  sport: SportId
  size?: SportIconSize
}

export type WordmarkSize = 'md' | 'lg'
export type WordmarkProps = {
  size?: WordmarkSize
  /** Symbol alone, for tight spots. */
  markOnly?: boolean
}

/** The fields of `achievementsFrom()` (shared/domain/achievements) the tile reads. */
export type Achievement = {
  icon: IconName
  label: string
  valueLabel: string
  earned: boolean
  done: boolean
  level: number
  levels: number
  /** 0..1 towards the next level. */
  progress: number
}
export type AchievementTileProps = {
  a: Achievement
  /** Shown on the profile: pin mark and accent border. */
  pinned?: boolean
  /** Makes the tile a toggle (pin / unpin). */
  onPress?: () => void
}

export type BarRowProps = {
  label: string
  value: string | number
  /** 0..1 */
  pct?: number
  /** 0..1, dimmer bar under the main one (e.g. previous session). */
  secondaryPct?: number | null
  /** Small badge, e.g. PR. */
  tag?: string
  /** Raw numbers under the bar. */
  caption?: string
}

export type DialogProps = {
  open: boolean
  onClose: () => void
  title: string
  sub?: string
  children?: ReactNode
}

export type VideoProps = {
  src: string
  /** Takes the size of its parent instead of a 16:9 box. */
  fill?: boolean
  /** false = back to the play button, e.g. swiped out of view. */
  active?: boolean
}

export type EmptyStateProps = {
  icon?: IconName
  title?: string
  description?: string
  /** Call to action, e.g. a Button. */
  children?: ReactNode
}

export type LoadingProps = {
  /** Why loading failed. Empty = still loading. */
  error?: unknown
  onRetry?: () => void
}

export type ExerciseRow = {
  name: string
  sets: number | string
  reps: number | string
  weightKg?: number | null
  pr?: boolean
}
export type ExerciseTableProps = {
  exercises?: ExerciseRow[]
  /** Adds the load to each row (bodyweight when there is none): logged sessions, not plans. */
  kg?: boolean
}

export type JournalEntryProps = {
  entry: JournalEntry
  /** Last in the list: no bottom hairline. */
  last?: boolean
  /** No "Open workout" button (e.g. on the profile). */
  readOnly?: boolean
}

export type ProgressRingSize = 'sm' | 'md'
export type ProgressRingProps = {
  /** 0..1, clamped. */
  value: number
  size?: ProgressRingSize
  /** Centered inside the ring. */
  children?: ReactNode
}

export type HitAreaProps = {
  /** dp added above and below the control. */
  y?: number
  /** dp added on each side. */
  x?: number
}

export type SegmentedProps<T extends string> = {
  /** Read by screen readers, e.g. "Calendar view". */
  label: string
  options: Tab<T>[]
  /** Selected option id. */
  value: T
  onChange: (id: T) => void
  /** Takes the full width, options share it equally. */
  fill?: boolean
}

export type SectionTitleProps = {
  children: string
  /** Dim text on the right, e.g. a count. */
  meta?: string
  /** Label of a small button on the right; needs `onAction` or `href`. */
  action?: string
  onAction?: () => void
  href?: Href
}

export type SelectOption = { id: string; label: string; active?: boolean; onPress: () => void }
export type SelectProps = {
  /** Sheet title and screen-reader name, e.g. "Period". The button shows the active option. */
  label: string
  options: SelectOption[]
}

export type SheetProps = {
  visible: boolean
  onClose: () => void
  title: string
  overline?: string
  children?: ReactNode
  /** Fixed under the scrolling body (e.g. the primary action). */
  footer?: ReactNode
  /** Why saving failed. Always in view, above the footer. */
  error?: string
}

export type StatProps = {
  value: string | number
  label: string
  align?: 'center' | 'start'
}

export type StatItem = [label: string, value: string | number]
export type StatRowProps = {
  /** Falsy entries are skipped, so callers can write `x && ['Label', x]` (missing ≠ 0). */
  stats: (StatItem | false | null | undefined | 0 | '')[]
}

export type Tab<T extends string = string> = { id: T; label: string }
export type TabsProps<T extends string> = {
  tabs: Tab<T>[]
  /** Selected tab id. */
  value: T
  onChange: (id: T) => void
}

export type ToastProps = {
  message?: string | null
  /** Label of a link after the message; needs `href`. */
  action?: string
  href?: Href
}

export type UserLinkProps = {
  /** User object or handle (with or without @). */
  user?: Pick<UserRef, 'username'> | string | null
  /** Defaults to `@handle`. */
  children?: string
}
