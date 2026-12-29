import 'expo-sqlite/localStorage/install' // gives phones the browser's localStorage; does nothing on the web
import { Platform } from 'react-native'
import { createClient, type Session } from '@supabase/supabase-js'

const KEY = 'fj.session'
export const isWeb = Platform.OS === 'web'

export const supabase = createClient(process.env.EXPO_PUBLIC_SUPABASE_URL!, process.env.EXPO_PUBLIC_SUPABASE_KEY!, {
  // Email links carry the session in the URL, and only the web app opens them (see auth.ts).
  auth: { storage: localStorage, storageKey: KEY, detectSessionInUrl: isWeb },
  // With one bar of signal a request can hang forever: fail, so the screen can say so.
  db: { timeout: 15000 },
})

/**
 * The data of a query; its error is thrown.
 * ponytail: rows are `any`, only their column names are checked (api/tests/columns.test.js). Upgrade: generated types.
 */
export async function run(query: PromiseLike<{ data: any; error: unknown }>): Promise<any> {
  const { data, error } = await query
  if (error) throw error
  return data
}

export const byId = (table: string, id: string) => run(supabase.from(table).select().eq('id', id).maybeSingle())

/** Whose session this device keeps, read without the network: an expired one still counts, it renews when back online. */
export function storedUserId(): string | null {
  try {
    return (JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null)?.user?.id ?? null
  } catch {
    return null
  }
}
