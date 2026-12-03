import { useMemo, useSyncExternalStore } from 'react'
import { en } from '@/ui/i18n/en'
import { es } from '@/ui/i18n/es'

export type Key = keyof typeof en
export type Plural = { one: string; other: string }
export type Dict = Partial<Record<Key, string | Plural>>
export type Lang = 'en' | 'es'

const dicts: Record<Lang, Dict> = { en, es }
export const LANGS = Object.keys(dicts) as Lang[]

const device = Intl.DateTimeFormat().resolvedOptions().locale
let lang: Lang = LANGS.find(l => device.startsWith(l)) ?? 'en'
const listeners = new Set<() => void>()

export const getLang = () => lang
/** BCP 47 tag for `Intl`: the device locale when it speaks the active language (keeps region formats), else the language. */
export const getLocale = () => (device.startsWith(lang) ? device : lang)

// ponytail: in-memory only, resets to the device language on reload. Persist with the Settings store.
export function setLang(l: Lang) {
  lang = l
  listeners.forEach(f => f())
}

type Vars = Record<string, string | number>

function translate(l: Lang, key: Key, vars?: Vars) {
  const entry: string | Plural = dicts[l][key] ?? en[key]
  const s =
    typeof entry === 'string'
      ? entry
      : (entry[new Intl.PluralRules(l).select(Number(vars?.count)) as keyof Plural] ?? entry.other)
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => String(vars[k] ?? m)) : s
}

/** Outside React (formatters). `t('key', { name })` replaces `{name}`; `{ one, other }` entries pick by `vars.count`; missing keys fall back to English. */
export const t = (key: Key, vars?: Vars) => translate(lang, key, vars)

const subscribe = (f: () => void) => {
  listeners.add(f)
  return () => listeners.delete(f)
}

export function useLang() {
  return useSyncExternalStore(subscribe, getLang)
}

/** `const t = useT()` in components: re-renders them when the language changes. */
export function useT() {
  const l = useLang()
  return useMemo(() => (key: Key, vars?: Vars) => translate(l, key, vars), [l])
}
