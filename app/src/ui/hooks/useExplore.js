import { router, useLocalSearchParams } from 'expo-router'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'
import { useT } from '@/ui/i18n'

async function loadExplore() {
  const [me, suggestions, feed, board, rankeds] = await Promise.all([
    api.getMe(),
    api.getSuggestions(),
    api.getFeed(),
    api.getBoardEntries(),
    api.getRankeds(),
  ])
  return { me, suggestions, feed, board, rankeds }
}

const TABS = ['discover', 'rankeds']

// Explore = discovery + Rankeds in one tab (brief §5, §7).
// The segment lives in the URL (?tab=) so a reload or deep link lands on the same one.
export function useExplore() {
  const t = useT()
  const { tab: param } = useLocalSearchParams()
  const { data, error, reload } = useLoad(loadExplore)
  const tab = TABS.includes(param) ? param : 'discover'
  const setTab = id => router.setParams({ tab: id === 'discover' ? undefined : id })
  return {
    data,
    error,
    retry: reload,
    tab,
    setTab,
    tabs: [
      { id: 'discover', label: t('explore.discover') },
      { id: 'rankeds', label: t('nav.rankeds') },
    ],
    title: t('nav.explore'),
    rankedsIntro: t('explore.rankedsIntro'),
  }
}
