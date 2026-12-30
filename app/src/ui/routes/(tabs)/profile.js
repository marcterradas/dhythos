import { Pressable, StyleSheet, View } from 'react-native'
import {
  AchievementTile,
  AppHeader,
  Avatar,
  Button,
  Chip,
  Dialog,
  EmptyState,
  HitArea,
  Icon,
  Input,
  JournalEntry,
  Loading,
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
  if (!p.data)
    return (
      <Screen header={header}>
        <Loading error={p.error} onRetry={p.retry} />
      </Screen>
    )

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
          {p.needsBio && <Text variant="muted">{t('profile.addBio')}</Text>}
          <Button variant="secondary" size="sm" onPress={p.openEdit}>
            {t('profile.edit')}
          </Button>
        </View>

        <View style={st.profile__stats}>
          {p.stats.map(s =>
            s.onPress ? (
              <Pressable key={s.label} onPress={s.onPress} accessibilityRole="button" hitSlop={8}>
                <HitArea y={space[2]} />
                <Stat value={s.value} label={s.label} />
              </Pressable>
            ) : (
              <Stat key={s.label} value={s.value} label={s.label} />
            ),
          )}
        </View>

        <View style={st.profile__block}>
          <RankShelf shelf={p.shelf} />
        </View>

        <View style={st.profile__block}>
          <SectionTitle meta={p.tiersOf} action={t('common.seeAll')} onAction={p.openAwards}>
            {t('profile.achievements')}
          </SectionTitle>
          {!p.highlights.length && <Text variant="muted">{t('profile.noAchievements')}</Text>}
          <Row gap={2} wrap align="stretch">
            {p.highlights.map(a => (
              <Pressable key={a.id} onPress={p.openAwards} accessibilityRole="button" style={st.profile__award}>
                <View style={st.profile__awardIcon}>
                  <Icon name={a.icon} size="xl" tone="accent" />
                </View>
                <Text weight="semibold" align="center" numberOfLines={2}>
                  {a.earnedLabel}
                </Text>
                <Text variant="dim" numberOfLines={1}>
                  {a.group}
                </Text>
                <Text variant="small">{a.levelLabel}</Text>
              </Pressable>
            ))}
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
          <SectionTitle meta={p.postCount} action={t('compose.open')} href="/post/new">
            {t('profile.posts')}
          </SectionTitle>
          {p.posts.map(post => (
            <Post key={post.id} post={post} me={p.user} />
          ))}
          {!p.posts.length && (
            <EmptyState icon="images-outline" title={t('profile.noPosts')} description={t('profile.noPostsText')} />
          )}
          {!!p.showMore && (
            <Row justify="center">
              <Button variant="secondary" size="sm" onPress={p.showMore}>
                {t('post.showMore')}
              </Button>
            </Row>
          )}
        </View>
      </Screen>

      <PeopleDialog p={p} />
      <AwardsSheet p={p} />
      <EditSheet p={p} />
      <Toast message={p.toast || p.saveError} />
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

function PeopleDialog({ p }) {
  const st = useSt()
  const t = useT()
  return (
    <Dialog open={p.peopleOpen} onClose={p.closePeople} title={p.peopleTitle}>
      {p.people.map(u => (
        <Row key={u.username} gap={3}>
          <Pressable onPress={u.onPress} accessibilityRole="link" style={st.profile__person}>
            <Avatar src={u.avatar} size="sm" />
            <View style={st.profile__name}>
              <Text variant="small" weight="medium" numberOfLines={1}>
                {u.name}
              </Text>
              <Text variant="dim" numberOfLines={1}>
                {u.handle}
              </Text>
            </View>
          </Pressable>
          {!!u.remove && (
            <Button size="sm" variant="ghost" onPress={u.remove}>
              {t('common.remove')}
            </Button>
          )}
        </Row>
      ))}
      {!p.people.length && (
        <EmptyState icon="people-outline" title={p.peopleEmpty}>
          <Button variant="secondary" size="sm" onPress={p.findAthletes}>
            {t('profile.findAthletes')}
          </Button>
        </EmptyState>
      )}
    </Dialog>
  )
}

function AwardsSheet({ p }) {
  const colors = useColors()
  const st = useSt()
  const t = useT()
  return (
    <Sheet
      visible={p.awardsOpen}
      onClose={p.closeAwards}
      overline={p.tiersCleared}
      title={t('profile.achievements')}
      error={p.saveError}
    >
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

        <Text variant="muted">{p.pinHint}</Text>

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
              {g.items.map(x => (
                <View key={x.a.id} style={st.profile__tile}>
                  <AchievementTile a={x.a} pinned={x.pinned} onPress={x.onPress} />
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
      error={p.saveError}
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
          <Row gap={3} wrap>
            <Avatar src={p.user.avatar} size="lg" />
            <Button variant="secondary" size="sm" onPress={p.changePhoto}>
              {t('profile.changePhoto')}
            </Button>
            {!!p.removePhoto && (
              <Button variant="ghost" size="sm" onPress={p.removePhoto}>
                {t('profile.removePhoto')}
              </Button>
            )}
          </Row>
          <Row gap={3} wrap align="flex-start">
            <Field label={t('login.name')} {...p.field('name')} />
            <Field label={t('profile.username')} {...p.field('username')} autoCapitalize="none" />
          </Row>

          <Input label={t('profile.bio')} {...p.field('bio')} multiline placeholder={t('profile.bioPlaceholder')} />

          <Input label={t('profile.location')} {...p.field('location')} />

          <Row gap={3} wrap align="flex-start">
            <Field label={t('profile.heightCm')} {...p.field('heightCm')} keyboardType="numeric" />
            <Field label={t('profile.weightKg')} {...p.field('weightKg')} keyboardType="decimal-pad" />
          </Row>

          <ChipField label={t('profile.sex')} options={p.sexes} value={form.sex} pick={set('sex')} />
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
    profile__person: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: rem(2.75) },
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

    profile__award: {
      flexGrow: 1,
      flexBasis: rem(6),
      alignItems: 'center',
      gap: rem(0.125),
      padding: space[2],
      borderRadius: radius.md,
    },
    profile__awardIcon: {
      width: rem(2.75),
      height: rem(2.75),
      borderRadius: radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accent,
      marginBottom: space[1],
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
