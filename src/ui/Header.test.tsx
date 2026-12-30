// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Header } from './Header'
import type { ConnectionStatus } from './types'

afterEach(cleanup)

function renderHeader(connectionStatus: ConnectionStatus) {
  return render(
    <Header
      connectionStatus={connectionStatus}
      profiles={[]}
      selectedProfileId={null}
      onProfileSelect={vi.fn()}
      onSettingsOpen={vi.fn()}
    />,
  )
}

describe('Header', () => {
  it('shows no connection status unless the connection has a problem', () => {
    for (const status of ['unconfigured', 'ready', 'checking'] as const) {
      renderHeader(status)
      expect(screen.queryByRole('status')).toBeNull()
      cleanup()
    }
  })

  it('shows an error chip when the inference target is unreachable', () => {
    renderHeader('unavailable')

    expect(screen.getByRole('status').textContent).toBe('未接続')
  })

  it('shows an error chip when the API key is rejected', () => {
    renderHeader('auth-failed')

    expect(screen.getByRole('status').textContent).toBe('認証エラー')
  })
})
