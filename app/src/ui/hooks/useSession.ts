import { useSyncExternalStore } from 'react'
import { api } from '@/api'

/** Whether someone is logged in. Re-renders when it changes; the root layout then swaps login and the app. */
export const useSession = () => useSyncExternalStore(api.onSession, api.sessionStatus)
