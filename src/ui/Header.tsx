import AppBar from '@mui/material/AppBar'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import FormControl from '@mui/material/FormControl'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import SettingsIcon from '@mui/icons-material/Settings'
import { useColorScheme } from '@mui/material/styles'
import type { ConnectionStatus, Profile } from './types'

const STATUS_CHIP: Partial<Record<ConnectionStatus, string>> = {
  unavailable: '未接続',
  'auth-failed': '認証エラー',
}

function ColorModeToggle() {
  const { mode, systemMode, setMode } = useColorScheme()
  const resolvedMode = mode === 'system' ? systemMode : mode
  const isDark = resolvedMode === 'dark'

  return (
    <IconButton
      aria-label={
        isDark ? 'ライトモードに切り替える' : 'ダークモードに切り替える'
      }
      onClick={() => setMode(isDark ? 'light' : 'dark')}
    >
      {isDark ? <LightModeIcon /> : <DarkModeIcon />}
    </IconButton>
  )
}

export function Header({
  connectionStatus,
  profiles,
  selectedProfileId,
  onProfileSelect,
  onSettingsOpen,
}: {
  connectionStatus: ConnectionStatus
  profiles: readonly Profile[]
  selectedProfileId: string | null
  onProfileSelect: (id: string) => void
  onSettingsOpen: () => void
}) {
  const statusLabel = STATUS_CHIP[connectionStatus]

  return (
    <AppBar position="static" color="default" elevation={0}>
      <Container maxWidth="lg" disableGutters>
        <Toolbar>
          <Typography
            variant="h6"
            component="h1"
            noWrap
            sx={{ fontWeight: 500, display: { xs: 'none', sm: 'block' } }}
          >
            Instant Translator
          </Typography>
          <Stack
            direction="row"
            spacing={3}
            sx={{ alignItems: 'center', ml: 'auto', minWidth: 0 }}
          >
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', minWidth: 0 }}
            >
              {selectedProfileId !== null && (
                <FormControl
                  size="small"
                  sx={{ minWidth: { xs: 120, sm: 160 }, maxWidth: 240 }}
                >
                  <Select
                    value={selectedProfileId}
                    inputProps={{ 'aria-label': 'プロファイル' }}
                    onChange={(event) => onProfileSelect(event.target.value)}
                  >
                    {profiles.map((profile) => (
                      <MenuItem key={profile.id} value={profile.id}>
                        {profile.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
              <IconButton
                aria-label="プロファイル設定を開く"
                onClick={onSettingsOpen}
              >
                <SettingsIcon />
              </IconButton>
              {statusLabel && (
                <Chip
                  size="small"
                  variant="outlined"
                  color="error"
                  label={statusLabel}
                  role="status"
                  aria-live="polite"
                />
              )}
            </Stack>
            <ColorModeToggle />
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  )
}
