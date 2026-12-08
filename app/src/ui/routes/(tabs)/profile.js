import { StyleSheet, View } from 'react-native'
import {
  AchievementTile,
  AppHeader,
  Avatar,
  Badge,
  Button,
  Chip,
  Icon,
  Input,
  JournalEntry,
  Post,
  RankShelf,
  Row,
  Screen,
  SectionTitle,
  Sheet,
  Stat,
  Text,
  Toast,
  WorkoutCalendar,
} from '@/ui/components'
import { useDayPanel } from '@/ui/hooks/useDayPanel'
import { useProfile } from '@/ui/hooks/useProfile'
import { radius, space, makeStyles, useColors, rem } from '@/ui/theme'
import { useT } from '@/ui/i18n'

export default function ProfileScreen() {
  const st = useSt()
  const t = useT()
  const p = useProfile()
  const header = <AppHeader title={t('nav.profile')} />
  if (!p.data) return <Screen header={header} />

  return (
    <View style={{ flex: 1 }}>
      <Screen style={{ gap: space[5] }} header={header}>
        <View style={st.profile__head}>
          <Row gap={4}>
            <Avatar src={p.user.avatar} size="xl" ring="accent" />
            <View style={st.profile__name}>
              <Text variant="h2" numberOfLines={2}>
                {p.user.name}
              </Text>
              <Text variant="muted" tone="dim" numberOfLines={1}>
                {p.subtitle}
              </Text>
            </View>
          </Row>
          {!!p.user.bio && <Text tone="muted">{p.user.bio}</Text>}
          <Button variant="secondary" size="sm" onPress={p.openEdit}>
            {t('profile.edit')}
          </Button>
        </View>

        <View style={st.profile__stats}>
          {p.stats.map(([value, label]) => (
            <Stat key={label} value={value} label={label} />
          ))}
        </View>

        <View style={st.profile__block}>
          <RankShelf shelf={p.shelf} />
        </View>

        <View style={st.profile__block}>
          <SectionTitle meta={p.tiersOf} action={t('common.seeAll')} onAction={p.openAwards}>
            {t('profile.achievements')}
          </SectionTitle>
          <Row gap={1} wrap>
            {p.highlights.map(a => (
              <Badge key={a.id} tone="accent" icon={a.icon}>
                {a.earnedLabel}
              </Badge>
            ))}
            {!!p.nextUp && <Badge>{p.nextUp.chip}</Badge>}
          </Row>
        </View>

        <View style={st.profile__block}>
          <SectionTitle>{t('profile.training')}</SectionTitle>
          <WorkoutCalendar
            entries={p.entries}
            schedule={null}
            today={p.today}
            selected={p.selected}
            onSelect={p.setSelected}
          />
          <HistoryDay day={p.day} />
        </View>
        <View style={st.profile__block}>
          <SectionTitle meta={p.postCount}>{t('profile.posts')}</SectionTitle>
          {p.posts.map(post => (
            <Post key={post.id} post={post} me={p.user} />
          ))}
        </View>
      </Screen>

      <AwardsSheet p={p} />
      <EditSheet p={p} />
      <Toast message={p.toast} />
    </View>
  )
}

function HistoryDay({ day }) {
  const st = useSt()
  const d = useDayPanel(day)
  return (
    <View style={st.profile__day}>
      <Text variant="overline">{d.title}</Text>
      {d.entries.map(x => (
        <JournalEntry key={x.entry.id} entry={x.entry} last={x.last} readOnly />
      ))}
      {!!d.emptyText && <Text variant="muted">{d.emptyText}</Text>}
    </View>
  )
}

function AwardsSheet({ p }) {
  const colors = useColors()
  const st = useSt()
  const t = useT()
  return (
    <Sheet visible={p.awardsOpen} onClose={p.closeAwards} overline={p.tiersCleared} title={t('profile.achievements')}>
      <View style={st.profile__form}>
        {!!p.nextUp && (
          <View style={st.profile__next}>
            <Icon name={p.nextUp.icon} size="xl" tone="accent" />
            <View style={{ flex: 1, gap: space[2] }}>
              <Text variant="small" weight="semibold">
                {p.nextUp.title}
              </Text>
              <View style={st.profile__progress}>
                <View style={{ height: '100%', width: p.nextUp.width, backgroundColor: colors.accent }} />
              </View>
            </View>
            <Text variant="dim">{p.nextUp.valueLabel}</Text>
          </View>
        )}

        <Row wrap>
          {p.achFilters.map(f => (
            <Chip key={f.id} size="sm" active={f.active} onPress={f.onPress}>
              {f.label}
            </Chip>
          ))}
        </Row>

        {p.achGroups.map(g => (
          <View key={g.name} style={{ gap: space[2] }}>
            <Text variant="overline">{g.name}</Text>
            <Row wrap align="stretch">
              {g.items.map(a => (
                <View key={a.id} style={st.profile__tile}>
                  <AchievementTile a={a} />
                </View>
              ))}
            </Row>
          </View>
        ))}
      </View>
    </Sheet>
  )
}

function EditSheet({ p }) {
  const st = useSt()
  const t = useT()
  const { form, set } = p
  return (
    <Sheet
      visible={!!form}
      onClose={p.closeEdit}
      overline={t('nav.profile')}
      title={t('profile.edit')}
      footer={
        <Row>
          <Button variant="secondary" onPress={p.closeEdit} fill>
            {t('common.cancel')}
          </Button>
          <Button disabled={!p.canSave} onPress={p.save} fill>
            {t('profile.saveChanges')}
          </Button>
        </Row>
      }
    >
      {!!form && (
        <View style={st.profile__form}>
          <Row gap={3} align="flex-end">
            <Avatar src={form.avatar} size="lg" ring="accent" />
            <Field
              label={t('profile.avatarUrl')}
              value={form.avatar}
              onChangeText={set('avatar')}
              placeholder="https://…"
              autoCapitalize="none"
            />
          </Row>

          <Row gap={3} wrap align="flex-start">
            <Field label={t('login.name')} value={form.name} onChangeText={set('name')} />
            <Field
              label={t('profile.username')}
              value={form.username}
              onChangeText={set('username')}
              autoCapitalize="none"
            />
          </Row>

          <Input
            label={t('profile.bio')}
            value={form.bio}
            onChangeText={set('bio')}
            multiline
            placeholder={t('profile.bioPlaceholder')}
          />

          <Row gap={3} wrap align="flex-start">
            <Field label={t('profile.location')} value={form.location} onChangeText={set('location')} />
            {/* ponytail: plain YYYY-MM-DD text, no date picker (would need a dep) */}
            <Field
              label={t('profile.birthDate')}
              value={form.birthDate}
              onChangeText={set('birthDate')}
              placeholder={t('entry.datePlaceholder')}
            />
          </Row>

          <Row gap={3} wrap align="flex-start">
            <Field
              label={t('profile.heightCm')}
              value={form.heightCm}
              onChangeText={set('heightCm')}
              keyboardType="numeric"
            />
            <Field
              label={t('profile.weightKg')}
              value={form.weightKg}
              onChangeText={set('weightKg')}
              keyboardType="decimal-pad"
            />
            <Field
              label={t('profile.sessionsWeek')}
              value={form.weeklyGoal}
              onChangeText={set('weeklyGoal')}
              keyboardType="numeric"
            />
          </Row>

          <ChipField
            label={t('profile.mainSport')}
            options={p.sports}
            value={form.primarySport}
            pick={set('primarySport')}
          />
          <ChipField label={t('profile.sex')} options={p.sexes} value={form.sex} pick={set('sex')} />

          <Text variant="muted">{p.bmiPreview}</Text>
        </View>
      )}
    </Sheet>
  )
}

// Input that shares a wrapping row with its siblings.
function Field(props) {
  const st = useSt()
  return (
    <View style={st.profile__field}>
      <Input {...props} />
    </View>
  )
}

function ChipField({ label, options, value, pick }) {
  return (
    <View style={{ gap: space[1] }}>
      <Text variant="label">{label}</Text>
      <Row wrap>
        {options.map(o => (
          <Chip key={o.id} size="sm" active={value === o.id} onPress={() => pick(o.id)}>
            {o.label}
          </Chip>
        ))}
      </Row>
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    profile__head: { gap: space[4] },
    profile__name: { flex: 1, minWidth: 0, gap: space[1] },
    profile__stats: { flexDirection: 'row', justifyContent: 'space-around', gap: space[3] },
    profile__day: {
      gap: space[2],
      paddingTop: space[3],
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    profile__block: {
      gap: space[5],
      paddingTop: space[5],
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.borderStrong,
    },

    profile__next: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
    profile__progress: {
      height: rem(0.25),
      borderRadius: radius.pill,
      backgroundColor: colors.surface2,
      overflow: 'hidden',
    },
    profile__tile: { flexBasis: rem(6.25), flexGrow: 1, maxWidth: '33%' },

    profile__form: { gap: space[4] },
    profile__field: { flex: 1, minWidth: rem(7) },
  }),
)
