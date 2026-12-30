import { useState, type FormEvent } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

type SettingsFormProps = {
  apiKey: string
  onSave: (apiKey: string) => void
  onClose: () => void
}

export function SettingsDialog({
  open,
  ...formProps
}: SettingsFormProps & { open: boolean }) {
  return (
    <Dialog
      open={open}
      onClose={formProps.onClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="settings-title"
      aria-describedby="data-handling"
    >
      {/* Mounted on every opening, so an unsaved input never lingers. */}
      <SettingsForm {...formProps} />
    </Dialog>
  )
}

function DataHandlingNotice() {
  return (
    <Stack id="data-handling" spacing={1} sx={{ color: 'text.secondary' }}>
      <Typography variant="body2">
        原文は、このブラウザから OpenRouter
        へ直接送られ、選んだモデルの提供元へ転送されます。
      </Typography>
      <Typography variant="body2">
        API キー、原文、訳文は、このブラウザの中に保存されます。API キーは
        OpenRouter 以外へは送られません。
      </Typography>
      <Typography variant="body2">
        共用の端末では API キーを保存しないでください。
      </Typography>
    </Stack>
  )
}

function SettingsForm({ apiKey, onSave, onClose }: SettingsFormProps) {
  const [value, setValue] = useState(apiKey)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSave(value)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogTitle id="settings-title">設定</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <DataHandlingNotice />
          <TextField
            label="OpenRouter の API キー"
            type="password"
            autoComplete="off"
            autoFocus
            fullWidth
            value={value}
            onChange={(event) => setValue(event.target.value)}
            helperText={
              apiKey !== '' &&
              '空にして保存すると、保存済みのキーを削除します。'
            }
          />
          <Typography variant="body2">
            API キーは{' '}
            <Link
              href="https://openrouter.ai/settings/keys"
              target="_blank"
              rel="noreferrer"
            >
              OpenRouter のキー管理画面
            </Link>{' '}
            で発行できます。
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>キャンセル</Button>
        <Button type="submit" disabled={value.trim() === apiKey}>
          保存
        </Button>
      </DialogActions>
    </form>
  )
}
