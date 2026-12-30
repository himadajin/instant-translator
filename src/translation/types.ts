import type { Profile } from './profiles'

export type Language = 'japanese' | 'english'

export type SourceLanguage = 'unspecified' | Language

export type Tone = 'standard' | 'chat' | 'technical' | 'casual'

export type TranslationStatus =
  | 'idle'
  | 'waiting'
  | 'translating'
  | 'complete'
  | 'connection-failed'
  | 'auth-failed'
  | 'rate-limited'
  | 'translation-failed'

/** `unconfigured` means no profile is registered, so there is no target yet. */
export type ConnectionStatus =
  'unconfigured' | 'checking' | 'ready' | 'unavailable' | 'auth-failed'

export type ChatMessage = {
  role: 'user'
  content: string
}

export type WorkState = {
  source: string
  completedTranslation: string
  completedSource: string
  completedSourceLanguage: SourceLanguage | null
  completedTargetLanguage: Language | null
  completedIdiomatic: boolean | null
  completedTone: Tone | null
  sourceLanguage: SourceLanguage
  targetLanguage: Language
  idiomatic: boolean
  tone: Tone
}

export type WorkspaceState = WorkState & {
  translation: string
  translationIsCurrent: boolean
  translationStatus: TranslationStatus
  connectionStatus: ConnectionStatus
}

export type WorkspaceSnapshot = {
  source: string
  translation: string
  translationIsCurrent: boolean
  sourceLanguage: SourceLanguage
  targetLanguage: Language
  idiomatic: boolean
  tone: Tone
  translationStatus: TranslationStatus
  connectionStatus: ConnectionStatus
  sourceLength: number
  overLimit: boolean
}

export type SessionSnapshot = WorkspaceSnapshot & {
  profiles: readonly Profile[]
  /** Null exactly while no profile is registered. */
  selectedProfileId: string | null
  /** Whether a cleared source is kept and the current source is still empty. */
  canRestoreCleared: boolean
}

export type KeyValueStorage = {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}
