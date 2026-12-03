import { useState } from 'react'
import { router } from 'expo-router'
import { api } from '@/api'
import { OFFICIAL, OWNER_ACTIONS, REJECT_REASONS, actionsFor, categoryLabel, eventOf, groupOf, potentialTier } from 'shared/domain/rankeds'
import { MARK_STATUS, markValue, shortDate } from '@/ui/format'
import { useLoad } from '@/ui/hooks/useLoad'
import { useToast } from '@/ui/hooks/useToast'

const loadRankeds = () => api.getRankeds()
const ACTION_LABEL = {
  attach: 'Attach video', appeal: 'Appeal', withdraw: 'Withdraw',
  approve: 'Approve', reject: 'Reject…', dispute: 'Dispute', pass: 'Pass GPS check', flag: 'Flag for review',
}
const when = iso => new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))

/**
 * One submitted mark (brief §7.8): status, potential tier, evidence, timeline (actor · time · reason · version),
 * owner actions (attach / appeal / withdraw) and the labelled demo admin (approve / reject with reason / GPS pass…).
 */
export function useMark(id) {
  const { data, reload } = useLoad(loadRankeds)
  const [rejecting, setRejecting] = useState(false)
  const [confirmWithdraw, setConfirmWithdraw] = useState(false)
  const [busy, setBusy] = useState(false)
  const [toast, showToast] = useToast()

  if (!data) return { loading: true }
  const mark = data.marks.find(m => m.id === id)
  if (!mark) return { missing: true }

  const event = eventOf(mark.eventId)
  const tier = potentialTier({ eventId: event.id, division: mark.division, bodyweightKg: mark.bodyweightKg, value: mark.value })
  const official = OFFICIAL.includes(mark.status)
  const [status, tone] = MARK_STATUS[mark.status]
  const allowed = actionsFor(mark, event)
  const act = async (action, reason = null) => {
    setBusy(true)
    try {
      await api.actOnMark(mark.id, action, reason)
      setRejecting(false)
      setConfirmWithdraw(false)
      showToast(`${ACTION_LABEL[action].replace('…', '')}: done`)
      reload()
    } catch (e) {
      showToast(e.message)
    } finally {
      setBusy(false)
    }
  }
  const button = a => ({
    id: a,
    label: ACTION_LABEL[a],
    variant: a === 'withdraw' || a === 'reject' ? 'danger' : 'secondary',
    onPress: a === 'reject' ? () => setRejecting(r => !r) : a === 'withdraw' ? () => setConfirmWithdraw(true) : () => act(a),
  })

  return {
    heading: `${event.label} · ${markValue(event, mark.value)}`,
    tier: tier.tier?.id ?? 'unranked',
    tierLabel: tier.tier ? `${official ? '' : 'Potential '}${tier.tier.label}` : 'Unranked',
    pending: !official,
    status,
    tone,
    context: [shortDate(mark.date), mark.division, categoryLabel(groupOf(event.id, mark.division, mark.bodyweightKg))].filter(Boolean).join(' · '),
    evidence: event.kind === 'cardio' ? 'GPS route (simulated check)' : mark.video ? 'Video attached (simulated)' : 'No video',
    issue: mark.history.at(-1)?.reason ?? null,
    sourceHref: mark.sourceId ? `/session/${mark.sourceId}` : null,
    eventHref: `/rankeds/${event.id}`,
    timeline: [...mark.history].reverse().map((h, i) => ({
      key: `${i}`,
      status: MARK_STATUS[h.status][0],
      meta: `${h.actor} · ${when(h.at)} · ${h.version}`,
      reason: h.reason,
    })),
    owner: allowed.filter(a => OWNER_ACTIONS.includes(a)).map(button),
    admin: allowed.filter(a => !OWNER_ACTIONS.includes(a)).map(button),
    adminNote: 'Demo admin, prototype only. Real validation needs reviewers, a quorum and rules that are not decided yet; nothing here verifies identity or prevents fraud.',
    rejecting,
    reasons: REJECT_REASONS.map(r => ({ id: r, onPress: () => act('reject', r) })),
    confirmWithdraw,
    withdraw: () => act('withdraw'),
    keep: () => setConfirmWithdraw(false),
    withdrawText: 'Withdraw from competition? The result leaves Rankeds; your Journal workout stays as it is.',
    busy,
    toast,
    back: () => (router.canGoBack() ? router.back() : router.replace('/explore?tab=rankeds')),
  }
}
