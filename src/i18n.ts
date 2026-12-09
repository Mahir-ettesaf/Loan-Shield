import { createContext } from 'preact'
import { useContext } from 'preact/hooks'
import type { Lang } from './domain/types'

export type { Lang }

export const LangContext = createContext<Lang>('bn')

export const useLang = (): Lang => useContext(LangContext)

/** Pick a string for the active language. Bangla comes first by design. */
export const tr = (lang: Lang, bn: string, en: string): string => (lang === 'bn' ? bn : en)

/** Pick a whole record of bilingual strings, e.g. `{ bn: '…', en: '…' }`. */
export const pick = (lang: Lang, value: Record<Lang, string>): string => value[lang]

export const HTML_LANG: Record<Lang, string> = { bn: 'bn-BD', en: 'en' }
