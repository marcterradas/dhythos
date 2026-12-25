import type { ApiContract } from 'shared/api'
import type { Ports } from '@/api/ports'
import { eventOf, groupOf, marksFrom } from 'shared/domain/rankeds'

type RankedApi = Pick<ApiContract, 'getRankeds' | 'getBoardEntries'>

// Marks are derived from the Journal on every read: entries with video only, no review (MVP).
export function rankedUseCases({ journal, people, rankeds }: Pick<Ports, 'journal' | 'people' | 'rankeds'>): RankedApi {
  const getRankeds: RankedApi['getRankeds'] = async () => {
    const [competitor, entries] = await Promise.all([rankeds.competitor(), journal.list()])
    return { competitor, marks: marksFrom(entries, competitor) }
  }
  return {
    getRankeds,
    /** Public view: my marks join the others; my bodyweight becomes its category (lower bound) and is dropped. */
    async getBoardEntries() {
      const [me, { competitor, marks }, others] = await Promise.all([people.me(), getRankeds(), rankeds.board()])
      const mine = marks.map(m => ({
        id: m.id,
        athlete: { id: me.id, name: me.name, username: me.username, avatar: me.avatar },
        followed: false,
        me: true,
        region: competitor?.region ?? null,
        eventId: m.eventId,
        division: m.division,
        category:
          eventOf(m.eventId)!.kind === 'strength'
            ? (groupOf(m.eventId, m.division, m.bodyweightKg)?.lower ?? null)
            : null,
        value: m.value,
        date: m.date,
      }))
      return [...others, ...mine]
    },
  }
}
