export type SupportedModel = {
  /** Model ID on OpenRouter. */
  id: string
  label: string
  /** Fixed request parameters, sent as they are. */
  parameters: Record<string, unknown>
}

// Translation needs no reasoning, and turning it off keeps responses quick.
export const SUPPORTED_MODELS: readonly SupportedModel[] = [
  {
    id: 'anthropic/claude-haiku-5.5',
    label: 'Claude Haiku 5.5',
    parameters: { reasoning_effort: 'none' },
  },
  {
    id: 'openai/gpt-6-luna',
    label: 'GPT-6 Luna',
    parameters: { reasoning_effort: 'none' },
  },
  {
    id: 'deepseek/deepseek-v4.1-flash-1214',
    label: 'DeepSeek V4.1 Flash 1214',
    parameters: { reasoning_effort: 'none' },
  },
]

export const DEFAULT_MODEL = SUPPORTED_MODELS[0]!

export function findModel(id: unknown): SupportedModel | undefined {
  return SUPPORTED_MODELS.find((model) => model.id === id)
}
