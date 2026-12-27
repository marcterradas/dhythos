import 'expo-sqlite/localStorage/install' // gives phones the browser's localStorage; does nothing on the web
import { Platform } from 'react-native'
import { createClient, type Session } from '@supabase/supabase-js'

const KEY = 'fj.session'
export const isWeb = Platform.OS === 'web'

export const supabase = createClient(process.env.EXPO_PUBLIC_SUPABASE_URL!, process.env.EXPO_PUBLIC_SUPABASE_KEY!, {
  // Email links carry the session in the URL, and only the web app opens them (see auth.ts).
  auth: { storage: localStorage, storageKey: KEY, detectSessionInUrl: isWeb },
})

/** Whose session this device keeps, read without the network: an expired one still counts, it renews when back online. */
export function storedUserId(): string | null {
  try {
    return (JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null)?.user?.id ?? null
  } catch {
    return null
  }
}
