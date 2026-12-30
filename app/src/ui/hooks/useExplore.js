import { useCallback } from 'react'
import { router, useLocalSearchParams } from 'expo-router'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'
import { usePostLimit } from '@/ui/hooks/usePostLimit'
import { useT } from '@/ui/i18n'

async function loadExplore(limit) {
  const [me, suggestions, latest, board, rankeds] = await Promise.all([
    api.getMe(),
    api.getSuggestions(),
    api.getLatestPosts(limit),
    api.getBoardEntries(),
    api.getRankeds(),
  ])
  return { me, suggestions, latest, board, rankeds }
}

const TABS = ['discover', 'rankeds']

// Explore = discovery + Rankeds in one tab (brief §5, §7).
// The segment lives in the URL (?tab=) so a reload or deep link lands on the same one.
export function useExplore() {
  const t = useT()
  const { tab: param } = useLocalSearchParams()
  const { limit, showMore } = usePostLimit()
  const { data, error, reload } = useLoad(useCallback(() => loadExplore(limit), [limit]))
  const tab = TABS.includes(param) ? param : 'discover'
  const setTab = id => router.setParams({ tab: id === 'discover' ? undefined : id })
  return {
    data,
    showMore: showMore(data?.latest),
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
