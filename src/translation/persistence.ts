import { SETTINGS_STORAGE_KEY, STORAGE_KEY } from './constants'
import { DEFAULT_MODEL, findModel } from './models'
import type { KeyValueStorage, Settings, WorkState } from './types'

export function createPersistence(storage: KeyValueStorage) {
  return {
    load(): WorkState | null {
      const raw = storage.getItem(STORAGE_KEY)
      if (raw === null) {
        return null
      }
      try {
        const parsed: unknown = JSON.parse(raw)
        if (!isWorkState(parsed)) {
          return null
        }
        return parsed
      } catch {
        return null
      }
    },

    save(state: WorkState): void {
      storage.setItem(STORAGE_KEY, JSON.stringify(state))
    },

    loadSettings(): Settings {
      const saved = parseRecord(storage.getItem(SETTINGS_STORAGE_KEY))
      return {
        apiKey: typeof saved.apiKey === 'string' ? saved.apiKey : '',
        // The saved model may have been dropped from the supported models.
        modelId: (findModel(saved.modelId) ?? DEFAULT_MODEL).id,
      }
    },

    saveSettings(settings: Settings): void {
      storage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
    },
  }
}

function parseRecord(raw: string | null): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(raw ?? '{}')
    return typeof parsed === 'object' && parsed !== null
      ? (parsed as Record<string, unknown>)
      : {}
  } catch {
    return {}
  }
}

function isWorkState(value: unknown): value is WorkState {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const record = value as Record<string, unknown>
  const completedTranslation = record.completedTranslation
  const completedSource = record.completedSource
  const completedSourceLanguage = record.completedSourceLanguage
  const completedTargetLanguage = record.completedTargetLanguage
  const completedIdiomatic = record.completedIdiomatic
  const completedTone = record.completedTone
  const hasValidLanguageSelection =
    (record.sourceLanguage === 'unspecified' ||
      record.sourceLanguage === 'japanese' ||
      record.sourceLanguage === 'english') &&
    (record.targetLanguage === 'japanese' ||
      record.targetLanguage === 'english') &&
    (record.sourceLanguage === 'unspecified' ||
      record.sourceLanguage !== record.targetLanguage)

  const hasNoCompletedTranslation =
    completedTranslation === '' &&
    completedSource === '' &&
    completedSourceLanguage === null &&
    completedTargetLanguage === null &&
    completedIdiomatic === null &&
    completedTone === null
  const hasCompletedTranslation =
    typeof completedTranslation === 'string' &&
    completedTranslation.length > 0 &&
    typeof completedSource === 'string' &&
    completedSource.length > 0 &&
    (completedSourceLanguage === 'unspecified' ||
      completedSourceLanguage === 'japanese' ||
      completedSourceLanguage === 'english') &&
    (completedTargetLanguage === 'japanese' ||
      completedTargetLanguage === 'english') &&
    typeof completedIdiomatic === 'boolean' &&
    (completedTone === 'standard' ||
      completedTone === 'chat' ||
      completedTone === 'technical' ||
      completedTone === 'casual')

  return (
    typeof record.source === 'string' &&
    (hasNoCompletedTranslation || hasCompletedTranslation) &&
    hasValidLanguageSelection &&
    typeof record.idiomatic === 'boolean' &&
    (record.tone === 'standard' ||
      record.tone === 'chat' ||
      record.tone === 'technical' ||
      record.tone === 'casual')
  )
}
