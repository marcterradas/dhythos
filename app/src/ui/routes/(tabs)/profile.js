import { useState } from 'react'
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import {
  AchievementTile,
  AppHeader,
  Avatar,
  Button,
  Card,
  Chip,
  Icon,
  IconButton,
  Input,
  Post,
  RankShelf,
  Row,
  Screen,
  Stat,
  Tabs,
  Text,
  Toast,
  TrainingSummary,
} from '@/ui/components'
import { useLoad } from '@/ui/hooks/useLoad'
import { api } from '@/api'
import { SEXES, bmi, bmiClass, ageFrom } from 'shared/domain/body'
import { rankShelf } from '@/ui/hooks/useRankShelf'
import { SPORT_TYPES } from 'shared/domain/catalog'
import { achievementStats, achievementsFrom } from 'shared/domain/achievements'
import { radius, space, makeStyles, useColors } from '@/ui/theme'
import { getLocale, useT } from '@/ui/i18n'

const EDITABLE = [
  'name',
  'username',
  'avatar',
  'bio',
  'location',
  'birthDate',
  'sex',
  'heightCm',
  'weightKg',
  'primarySport',
]

const oneDecimal = n =>
  n ? n.toLocaleString(getLocale(), { maximumFractionDigits: 1, minimumFractionDigits: 1 }) : '—'

async function loadProfile() {
  const [me, entries, board] = await Promise.all([api.getMe(), api.getJournal(), api.getBoardEntries()])
  const posts = await api.getUserPosts(me.username)
  return { user: me, entries, posts, shelf: rankShelf(board, me.id, true) }
}

export default function ProfileScreen() {
  const colors = useColors()
  const st = useSt()
  const t = useT()
  const { data, reload } = useLoad(loadProfile)
  const [tab, setTab] = useState('posts')
  const [achFilter, setAchFilter] = useState('all')
  const [form, setForm] = useState(null) // null = edit sheet closed
  const [toast, setToast] = useState('')

  if (!data)
    return (
      <Screen>
        <AppHeader />
      </Screen>
    )
  const { user, entries, posts: userPosts, shelf } = data

  const achievements = achievementsFrom(achievementStats({ user, entries, bestTier: shelf.bestTier }))
  // A ladder can be cleared many times over, so progress counts rungs, not achievements.
  const rungs = achievements.reduce((a, x) => ({ done: a.done + x.level, total: a.total + x.levels }), {
    done: 0,
    total: 0,
  })
  const nextUp = achievements.filter(a => !a.done).sort((x, y) => y.progress - x.progress)[0]
  const highlights = achievements
    .filter(a => a.earned)
    .sort((a, b) => b.level - a.level || b.progress - a.progress)
    .slice(0, 3)
  const achShown = achievements.filter(a =>
    achFilter === 'earned' ? a.earned : achFilter === 'locked' ? !a.done : true,
  )
  const groups = [...new Set(achShown.map(a => a.group))]

  const age = ageFrom(user.birthDate)
  const bmiValue = bmi(user.weightKg, user.heightCm)
  const sportLabel = SPORT_TYPES.some(sp => sp.id === user.primarySport) ? t(`sport.${user.primarySport}`) : '—'
  const bmiText = v => (v ? t(`bmi.${bmiClass(v)}`) : '—')

  function openEdit() {
    const f = {}
    for (const k of EDITABLE) f[k] = user[k] == null ? '' : String(user[k])
    f.weeklyGoal = String(user.stats.weeklyGoal)
    setForm(f)
  }
  const set = k => v => setForm(f => ({ ...f, [k]: v }))
  const canSave = !!(form?.name?.trim() && form?.username?.trim())

  async function saveProfile() {
    if (!canSave) return
    const patch = {}
    for (const k of EDITABLE) {
      const v = form[k].trim()
      patch[k] = k === 'heightCm' || k === 'weightKg' ? Number(v) || user[k] : v
    }
    patch.stats = { ...user.stats, weeklyGoal: Number(form.weeklyGoal) || user.stats.weeklyGoal }
    await api.updateMe(patch)
    reload()
    setForm(null)
    setToast(t('profile.updated'))
    setTimeout(() => setToast(''), 2000)
  }

  const formBmi = form && bmi(Number(form.weightKg), Number(form.heightCm))
  const tabs = [
    { id: 'posts', label: t('profile.tab.posts', { count: userPosts.length }) },
    { id: 'stats', label: t('profile.tab.stats') },
    { id: 'awards', label: t('profile.tab.awards', { count: rungs.done }) },
  ]
  const body = [
    [user.heightCm || '—', 'cm', t('profile.height')],
    [user.weightKg || '—', 'kg', t('profile.weight')],
    [oneDecimal(bmiValue), '', t('profile.bmi', { class: bmiText(bmiValue) })],
    [age ?? '—', '', t('profile.age')],
    [sportLabel, '', t('profile.mainSport'), true],
    [user.stats.weeklyDone, `/${user.stats.weeklyGoal}`, t('profile.weeklyGoal')],
  ]

  return (
    <View style={{ flex: 1 }}>
      <Screen style={{ gap: space[5] }}>
        <AppHeader />

        <Card padding="lg">
          <Row justify="space-between" align="flex-start">
            <Avatar src={user.avatar} size="xl" ring="accent" />
            <Row wrap>
              <Button variant="secondary" size="sm" onPress={openEdit}>
                {t('profile.edit')}
              </Button>
              <IconButton
                icon="settings-outline"
                label={t('nav.settings')}
                variant="filled"
                onPress={() => router.push('/settings')}
              />
            </Row>
          </Row>
          <View style={{ gap: space[2] }}>
            <Text variant="h1">{user.name}</Text>
            <Text variant="muted" tone="dim">
              @{user.username} · {user.location}
            </Text>
            <Text tone="muted">{user.bio}</Text>
          </View>

          <RankShelf shelf={shelf} />

          {/* Achievement highlights, so awards read without switching tabs */}
          <Pressable style={st.highlights} onPress={() => setTab('awards')} accessibilityRole="button">
            <Row align="baseline" justify="space-between">
              <Text variant="overline">{t('profile.achievements')}</Text>
              <Text variant="dim" tone="accent">
                {t('profile.tiersOf', { done: rungs.done, total: rungs.total })} ›
              </Text>
            </Row>
            <Row gap={1} wrap>
              {highlights.map(a => (
                <View key={a.id} style={st.hlChip}>
                  <Text variant="dim" weight="semibold" tone="accent">
                    {a.earnedLabel}
                  </Text>
                </View>
              ))}
              {!!nextUp && (
                <View style={[st.hlChip, { backgroundColor: colors.surface }]}>
                  <Text variant="dim" weight="semibold">
                    {t('profile.nextChip', { name: nextUp.label, pct: Math.round(nextUp.progress * 100) })}
                  </Text>
                </View>
              )}
            </Row>
          </Pressable>

          <View style={st.stats}>
            <Stat value={user.stats.workouts} label={t('profile.workouts')} />
            <Stat value={user.stats.followers} label={t('profile.followers')} />
            <Stat value={user.stats.following} label={t('profile.following')} />
            <Stat value={user.stats.streakDays} label={t('profile.streak')} />
          </View>
        </Card>

        <Tabs tabs={tabs} value={tab} onChange={setTab} />

        {tab === 'posts' && (
          <View style={{ gap: space[4] }}>
            {userPosts.map(p => (
              <Post key={p.id} post={p} me={user} />
            ))}
          </View>
        )}

        {tab === 'stats' && (
          <>
            <Card padding="lg">
              <TrainingSummary entries={entries} />
            </Card>
            <View style={{ gap: space[3] }}>
              <Text variant="overline" tone="muted">
                {t('profile.body')}
              </Text>
              <Card padding="md">
                <View style={st.bodyGrid}>
                  {body.map(([v, u, l, isText]) => (
                    <View key={l} style={st.bodyItem}>
                      <Text variant={isText ? 'body' : 'h2'} weight="bold">
                        {v}
                        {!!u && (
                          <Text variant="muted" tone="dim">
                            {' '}
                            {u}
                          </Text>
                        )}
                      </Text>
                      <Text variant="overline" weight="regular" numberOfLines={1}>
                        {l}
                      </Text>
                    </View>
                  ))}
                </View>
              </Card>
            </View>
          </>
        )}

        {tab === 'awards' && (
          <View style={{ gap: space[4] }}>
            <Row gap={3} justify="space-between">
              <Text variant="overline" tone="muted">
                {t('profile.achievements')}
              </Text>
              <Text variant="dim">{t('profile.tiersCleared', { done: rungs.done, total: rungs.total })}</Text>
            </Row>

            {!!nextUp && (
              <Card padding="md">
                <View style={st.next}>
                  <Icon name={nextUp.icon} size="xl" tone="accent" />
                  <View style={{ flex: 1, gap: space[2] }}>
                    <Text variant="small" weight="semibold">
                      {t('profile.nextUp', { name: nextUp.label })}
                    </Text>
                    <View style={st.lp}>
                      <View
                        style={{ height: '100%', width: `${nextUp.progress * 100}%`, backgroundColor: colors.accent }}
                      />
                    </View>
                  </View>
                  <Text variant="dim">{nextUp.valueLabel}</Text>
                </View>
              </Card>
            )}

            <Row wrap>
              <Chip size="sm" active={achFilter === 'all'} onPress={() => setAchFilter('all')}>
                {t('common.all')}
              </Chip>
              <Chip size="sm" active={achFilter === 'earned'} onPress={() => setAchFilter('earned')}>
                {t('profile.earned')}
              </Chip>
              <Chip size="sm" active={achFilter === 'locked'} onPress={() => setAchFilter('locked')}>
                {t('profile.inProgress')}
              </Chip>
            </Row>

            {groups.map(g => (
              <View key={g} style={{ gap: space[2] }}>
                <Text variant="overline">{g}</Text>
                <Row wrap align="stretch">
                  {achShown
                    .filter(a => a.group === g)
                    .map(a => (
                      <View key={a.id} style={st.tile}>
                        <AchievementTile a={a} />
                      </View>
                    ))}
                </Row>
              </View>
            ))}
          </View>
        )}
      </Screen>

      {/* Edit profile sheet */}
      <Modal visible={!!form} transparent animationType="slide" onRequestClose={() => setForm(null)}>
        <Pressable style={st.backdrop} onPress={() => setForm(null)}>
          {/* inner Pressable swallows taps so only the backdrop closes the sheet */}
          <Pressable style={st.panel} onPress={() => {}}>
            {!!form && (
              <ScrollView contentContainerStyle={{ gap: space[3] }} keyboardShouldPersistTaps="handled">
                <View style={st.handleBar} />
                <Row gap={3} justify="space-between" align="flex-start">
                  <View>
                    <Text variant="overline" weight="medium">
                      {t('nav.profile')}
                    </Text>
                    <Text variant="h2">{t('profile.edit')}</Text>
                  </View>
                  <IconButton
                    icon="close"
                    label={t('common.close')}
                    size="sm"
                    variant="filled"
                    onPress={() => setForm(null)}
                  />
                </Row>

                <Row wrap>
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

                <Field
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

                <View style={st.field}>
                  <Text variant="label">{t('profile.mainSport')}</Text>
                  <Row wrap>
                    {SPORT_TYPES.map(sp => (
                      <Chip
                        key={sp.id}
                        size="sm"
                        active={form.primarySport === sp.id}
                        onPress={() => set('primarySport')(sp.id)}
                      >
                        {t(`sport.${sp.id}`)}
                      </Chip>
                    ))}
                  </Row>
                </View>

                <View style={st.field}>
                  <Text variant="label">{t('profile.sex')}</Text>
                  <Row wrap>
                    {SEXES.map(sx => (
                      <Chip key={sx.id} size="sm" active={form.sex === sx.id} onPress={() => set('sex')(sx.id)}>
                        {t(`sex.${sx.id}`)}
                      </Chip>
                    ))}
                  </Row>
                </View>

                <View style={st.hint}>
                  <Text variant="muted">
                    {t('profile.bmiPreview', { value: oneDecimal(formBmi), class: bmiText(formBmi) })}
                  </Text>
                </View>

                <View style={st.actions}>
                  <Button variant="secondary" onPress={() => setForm(null)} fill>
                    {t('common.cancel')}
                  </Button>
                  <Button disabled={!canSave} onPress={saveProfile} fill>
                    {t('profile.saveChanges')}
                  </Button>
                </View>
              </ScrollView>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      <Toast message={toast} />
    </View>
  )
}

// Input that shares a wrapping row with its siblings.
function Field(props) {
  const st = useSt()
  return (
    <View style={st.field}>
      <Input {...props} />
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    stats: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      gap: space[3],
      paddingTop: space[4],
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },

    lp: { height: 4, borderRadius: 999, backgroundColor: colors.surface2, overflow: 'hidden' },
    // ponytail: tier pips hidden below ~400px would need useWindowDimensions; they just wrap instead

    highlights: {
      gap: space[2],
      padding: space[3],
      backgroundColor: colors.surface2,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
    },
    hlChip: {
      paddingVertical: 2,
      paddingHorizontal: 8,
      borderRadius: radius.pill,
      overflow: 'hidden',
      backgroundColor: colors.accentSoft,
    },

    bodyGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space[4], columnGap: 0 },
    bodyItem: { width: '33.33%', gap: 2, paddingRight: space[2] },

    tile: { flexBasis: 100, flexGrow: 1, maxWidth: '33%' },
    next: { flexDirection: 'row', alignItems: 'center', gap: space[3] },

    backdrop: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'flex-end', alignItems: 'center' },
    panel: {
      width: '100%',
      maxWidth: 576,
      maxHeight: '88%',
      backgroundColor: colors.bgElevated,
      borderTopWidth: 1,
      borderColor: colors.border,
      borderTopLeftRadius: radius.xl,
      borderTopRightRadius: radius.xl,
      paddingTop: space[4],
      paddingHorizontal: space[5],
      paddingBottom: space[6],
    },
    handleBar: {
      alignSelf: 'center',
      width: 40,
      height: 4,
      borderRadius: radius.pill,
      backgroundColor: colors.borderStrong,
      marginBottom: space[2],
    },
    field: { gap: space[1], flex: 1, minWidth: 112 },
    hint: {
      backgroundColor: colors.surface,
      paddingVertical: space[2],
      paddingHorizontal: space[3],
      borderRadius: radius.md,
      overflow: 'hidden',
    },
    actions: { flexDirection: 'row', alignItems: 'center', gap: space[2], marginTop: space[2] },
  }),
)
