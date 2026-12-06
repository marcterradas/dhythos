import { common } from '@/ui/i18n/en/common'
import { home } from '@/ui/i18n/en/home'
import { journal } from '@/ui/i18n/en/journal'
import { workout } from '@/ui/i18n/en/workout'
import { explore } from '@/ui/i18n/en/explore'
import { rankeds } from '@/ui/i18n/en/rankeds'
import { profile } from '@/ui/i18n/en/profile'
import { auth } from '@/ui/i18n/en/auth'
import { notifications } from '@/ui/i18n/en/notifications'
import { chat } from '@/ui/i18n/en/chat'

export const en = {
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
if (Object.keys(en).length !== parts.reduce((n, p) => n + Object.keys(p).length, 0))
  throw new Error('i18n/en: a key is defined in two domain files')
