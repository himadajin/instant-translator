import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

/** Shown in place of the translation until an API key is saved. */
export function ApiKeySetup({ onSetup }: { onSetup: () => void }) {
  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
      <Typography>
        翻訳を始めるには、OpenRouter の API キーを設定してください
      </Typography>
      <Button variant="outlined" onClick={onSetup}>
        API キーを設定する
      </Button>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        原文と訳文は OpenRouter へ送られます。
      </Typography>
    </Stack>
  )
}
