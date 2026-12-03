import { router, useLocalSearchParams } from 'expo-router'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'

async function loadExplore() {
  const [suggestions, workoutPlans, exercises, challenges, feed, friendsBoard, globalBoard, queue, reviewerStats] = await Promise.all([
    api.getSuggestions(), api.getWorkoutPlans(), api.getExercises(), api.getChallenges(), api.getFeed(),
    api.getFriendsBoard(), api.getGlobalBoard(), api.getReviewQueue(), api.getReviewerStats(),
  ])
  return { suggestions, workoutPlans, exercises, challenges, feed, friendsBoard, globalBoard, queue, reviewerStats }
}

const TABS = ['discover', 'rankeds', 'review']

// Explore = discovery + Rankeds + the community review queue in one tab (brief §5, §7).
// The segment lives in the URL (?tab=) so a reload or deep link lands on the same one.
export function useExplore() {
  const { tab: param } = useLocalSearchParams()
  const { data, reload } = useLoad(loadExplore)
  const tab = TABS.includes(param) ? param : 'discover'
  const pending = data ? data.queue.filter(s => !s.myVote).length : 0
  const setTab = id => router.setParams({ tab: id === 'discover' ? undefined : id })
  return {
    data,
    tab,
    setTab,
    tabs: [
      { id: 'discover', label: 'Discover' },
      { id: 'rankeds', label: 'Rankeds' },
      { id: 'review', label: pending ? `Review ${pending}` : 'Review' },
    ],
    vote: async (id, verdict) => {
      await api.voteReview(id, verdict)
      reload()
    },
  }
}
