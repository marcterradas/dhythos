import { useState } from 'react'
import { router } from 'expo-router'
import { api } from '@/api'
import {
  DIVISIONS, STANDARDS_VERSION, alreadySubmitted, candidates, categoryLabel, eventOf, initialStatus, needsVideo, potentialTier,
} from 'shared/domain/rankeds'
import { MARK_STATUS, duration, gapValue, markValue, shortDate } from '@/ui/format'
import { useLoad } from '@/ui/hooks/useLoad'

async function loadSubmit() {
  const [entries, rankeds, me] = await Promise.all([api.getJournal(), api.getRankeds(), api.getMe()])
  return { entries, ...rankeds, me }
}

/**
 * Voluntary submission (brief §7.7): 1 pick a logged result → 2 division + bodyweight at that date (strength) or
 * provenance (cardio) → 3 preview + consent → 4 evidence (strength) → 5 review & submit → receipt.
 * `entryId` narrows step 1 to one Journal entry (from the session page). Cancel keeps the Journal untouched.
 */
export function useSubmitMark(entryId) {
  const { data } = useLoad(loadSubmit)
  const [step, setStep] = useState(0)
  const [pick, setPick] = useState(null)
  const [division, setDivision] = useState(null)
  const [bodyweight, setBodyweight] = useState(null)
  const [consent, setConsent] = useState(false)
  const [video, setVideo] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [receipt, setReceipt] = useState(null)

  if (!data) return { loading: true }

  const { entries, marks, competitor, me } = data
  const options = candidates(entryId ? entries.filter(e => e.id === entryId) : entries)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(c => {
      const event = eventOf(c.eventId)
      const taken = alreadySubmitted(marks, c.entryId, c.eventId)
      return {
        ...c, event, taken, entryTitle: c.title,
        title: `${event.label} · ${markValue(event, c.value)}`,
        sub: taken ? 'Already submitted' : `${shortDate(c.date)} · ${c.title}`,
        active: pick === c.key,
        onPress: () => { setPick(c.key); setError(null) },
      }
    })
  const chosen = options.find(o => o.key === pick && !o.taken)
  const event = chosen?.event
  const strength = event?.kind === 'strength'
  const div = division ?? competitor?.division ?? 'Male'
  const bw = bodyweight ?? String(competitor?.bodyweightKg ?? me.weightKg ?? '')
  const tier = chosen && potentialTier({ eventId: event.id, division: div, bodyweightKg: Number(bw.replace(',', '.')), value: chosen.value })
  const videoNeeded = !!tier && !tier.error && needsVideo(event, tier.tier.id)

  const steps = ['Result', 'Details', 'Preview', ...(strength ? ['Evidence'] : []), 'Submit']
  const name = steps[step]
  const blocked = (name === 'Result' && !chosen) || (name === 'Details' && (!tier || !!tier.error)) || (name === 'Preview' && !consent)
  const status = tier && !tier.error ? initialStatus(event, tier.tier.id, video) : null

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      const mark = await api.submitMark({ entryId: chosen.entryId, eventId: event.id, division: div, bodyweightKg: strength ? Number(bw.replace(',', '.')) : null, video, consent })
      setReceipt(mark)
    } catch (e) {
      setError(Object.values(e.errors ?? {})[0] ?? 'Could not submit. Try again.')
    } finally {
      setBusy(false)
    }
  }

  if (receipt) {
    return {
      receipt: {
        title: `${eventOf(receipt.eventId).label} · ${markValue(eventOf(receipt.eventId), receipt.value)}`,
        status: MARK_STATUS[receipt.status][0],
        tone: MARK_STATUS[receipt.status][1],
        text: receipt.status === 'pending-video' ? "Saved as Pending video. It won't count until a video is attached."
          : receipt.status === 'accepted-self' ? 'Accepted as self-reported. It counts now, labelled Self-reported.'
          : receipt.status === 'gps-check' ? 'Waiting for the GPS check (simulated in this prototype).'
          : 'Waiting for community review. Your previous official mark stays official meanwhile.',
        href: `/rankeds/mark/${receipt.id}`,
      },
    }
  }

  return {
    empty: !options.length,
    steps: steps.map((s, i) => ({ id: s, label: `${i + 1}. ${s}`, active: i === step, done: i < step })),
    step: name,
    options,
    strength,
    divisions: DIVISIONS.map(d => ({ id: d, active: d === div, onPress: () => setDivision(d) })),
    bodyweight: bw,
    setBodyweight,
    bodyweightHint: chosen && `Your bodyweight on ${shortDate(chosen.date)}. Only the category is shown publicly.`,
    detailError: tier?.error ?? null,
    provenance: chosen && !strength ? [
      { k: 'Distance', v: event.label },
      { k: 'Elapsed time', v: duration(chosen.value) },
      { k: 'Source', v: chosen.provenance },
      { k: 'GPS check', v: 'Runs after submitting (simulated)' },
    ] : [],
    preview: tier && !tier.error && {
      tier: tier.tier.id,
      label: `Potential ${tier.tier.label}`,
      lines: [
        strength && { k: 'Category', v: `${div} · ${categoryLabel(tier.group)}` },
        { k: 'Next threshold', v: tier.next ? `${tier.next.tier.label} at ${markValue(event, tier.next.threshold)} (${gapValue(event, tier.next.gap)})` : 'Highest tier reached' },
        { k: 'Verification', v: videoNeeded ? 'Video + community review' : strength ? 'Self-reported (video optional)' : 'GPS check' },
        { k: 'Rules', v: `Standards ${STANDARDS_VERSION}, provisional` },
      ].filter(Boolean),
    },
    visibility: 'Your result, division, category and status become visible on public boards. Bodyweight, notes and the source workout stay private.',
    consent,
    toggleConsent: () => setConsent(c => !c),
    video,
    toggleVideo: () => setVideo(v => !v),
    videoText: videoNeeded
      ? 'Diamond and Titan need a video and community review. Without one it is saved as Pending video and does not count.'
      : 'Optional below Diamond. With a video the mark is reviewed and labelled Video verified; without, Self-reported.',
    videoNote: 'Prototype: no file is uploaded; attaching is simulated.',
    review: chosen && [
      { k: 'Result', v: chosen.title },
      { k: 'From', v: `${chosen.entryTitle} · ${shortDate(chosen.date)}` },
      tier && !tier.error && { k: 'Potential', v: tier.tier.label },
      status && { k: 'Will start as', v: MARK_STATUS[status][0] },
    ].filter(Boolean),
    error,
    busy,
    canNext: !blocked,
    isLast: step === steps.length - 1,
    next: () => setStep(s => Math.min(s + 1, steps.length - 1)),
    prev: () => setStep(s => Math.max(s - 1, 0)),
    first: step === 0,
    submit,
    cancel: () => (router.canGoBack() ? router.back() : router.replace('/explore?tab=rankeds')),
  }
}
