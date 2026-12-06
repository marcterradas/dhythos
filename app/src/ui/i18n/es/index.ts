import type { Dict } from '@/ui/i18n'
import { common } from '@/ui/i18n/es/common'
import { home } from '@/ui/i18n/es/home'
import { journal } from '@/ui/i18n/es/journal'
import { workout } from '@/ui/i18n/es/workout'
import { explore } from '@/ui/i18n/es/explore'
import { rankeds } from '@/ui/i18n/es/rankeds'
import { profile } from '@/ui/i18n/es/profile'
import { auth } from '@/ui/i18n/es/auth'
import { notifications } from '@/ui/i18n/es/notifications'
import { chat } from '@/ui/i18n/es/chat'

export const es: Dict = {
  ...common,
  ...home,
  ...journal,
  ...workout,
  ...explore,
  ...rankeds,
  ...profile,
  ...auth,
  ...notifications,
  ...chat,
}

const parts = [common, home, journal, workout, explore, rankeds, profile, auth, notifications, chat]
if (Object.keys(es).length !== parts.reduce((n, p) => n + Object.keys(p).length, 0))
  throw new Error('i18n/es: a key is defined in two domain files')
