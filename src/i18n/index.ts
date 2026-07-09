import cs from './cs.json'
import en from './en.json'

export const messages = { cs, en } as const

export type Lang = keyof typeof messages

// Helper type to get all nested keys with dot notation
type NestedKeys<T extends Record<string, any>, P extends string = ''> = {
  [K in keyof T]: T[K] extends Record<string, any>
    ? NestedKeys<T[K], P extends '' ? `${K & string}` : `${P}.${K & string}`>
    : `${P extends '' ? `${K & string}` : `${P}.${K & string}`}`
}[keyof T]

export type MessageKey = NestedKeys<typeof cs>

export const SUPPORTED_LANGS = Object.keys(messages) as Lang[]
export const DEFAULT_LANG: Lang = 'cs'
export const STORAGE_KEY = 'cubesolver-lang'
