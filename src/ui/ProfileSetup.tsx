import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { LOCAL_PROFILE_DRAFT, OPENROUTER_PROFILE_DRAFT } from '../translation'
import type { ProfileDraft } from './types'

const CHOICES: readonly {
  label: string
  description: string
  draft: ProfileDraft
}[] = [
  {
    label: 'OpenRouter を使う',
    description:
      'OpenRouter の API キーが必要。原文と訳文は OpenRouter へ送られる。',
    draft: OPENROUTER_PROFILE_DRAFT,
  },
  {
    label: 'ローカルの llama.cpp を使う',
    description: 'この PC で llama.cpp のサーバを起動しておく必要がある。',
    draft: LOCAL_PROFILE_DRAFT,
  },
]

/** Shown in place of the translation until the first profile is saved. */
export function ProfileSetup({
  onSelect,
}: {
  onSelect: (draft: ProfileDraft) => void
}) {
  return (
    <Stack spacing={3}>
      <Typography>翻訳を始めるには、推論先を設定してください</Typography>
      {CHOICES.map(({ label, description, draft }) => (
        <Stack key={label} spacing={0.5} sx={{ alignItems: 'flex-start' }}>
          {/* Labels keep product names as written, not uppercased. */}
          <Button
            variant="outlined"
            sx={{ textTransform: 'none' }}
            onClick={() => onSelect(draft)}
          >
            {label}
          </Button>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {description}
          </Typography>
        </Stack>
      ))}
    </Stack>
  )
}
