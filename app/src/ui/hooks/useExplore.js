import { router, useLocalSearchParams } from 'expo-router'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'

async function loadExplore() {
  const [suggestions, routines, exercises, feed, board, rankeds] = await Promise.all([
    api.getSuggestions(),
    api.getPublicRoutines(),
    api.getExercises(),
    api.getFeed(),
    api.getBoardEntries(),
    api.getRankeds(),
  ])
  return { suggestions, routines, exercises, feed, board, rankeds }
}

const TABS = ['discover', 'rankeds']

// Explore = discovery + Rankeds in one tab (brief §5, §7).
// The segment lives in the URL (?tab=) so a reload or deep link lands on the same one.
export function useExplore() {
  const { tab: param } = useLocalSearchParams()
  const { data } = useLoad(loadExplore)
  const tab = TABS.includes(param) ? param : 'discover'
  const setTab = id => router.setParams({ tab: id === 'discover' ? undefined : id })
  return {
    data,
    tab,
    setTab,
    tabs: [
      { id: 'discover', label: 'Discover' },
      { id: 'rankeds', label: 'Rankeds' },
    ],
  }
}
