// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Header } from './Header'
import { DEFAULT_MODEL, SUPPORTED_MODELS } from '../translation'
import type { ConnectionStatus } from './types'

afterEach(cleanup)

function renderHeader(
  connectionStatus: ConnectionStatus,
  onModelSelect = vi.fn(),
) {
  return render(
    <Header
      connectionStatus={connectionStatus}
      modelId={DEFAULT_MODEL.id}
      onModelSelect={onModelSelect}
      onSettingsOpen={vi.fn()}
    />,
  )
}

describe('Header', () => {
  it('switches between the supported models', async () => {
    const user = userEvent.setup()
    const onModelSelect = vi.fn()
    renderHeader('ready', onModelSelect)

    const select = screen.getByRole('combobox', { name: 'モデル' })
    expect(select.textContent).toBe(DEFAULT_MODEL.label)
    await user.click(select)
    expect(
      screen.getAllByRole('option').map((option) => option.textContent),
    ).toEqual(SUPPORTED_MODELS.map((model) => model.label))

    await user.click(
      screen.getByRole('option', { name: SUPPORTED_MODELS[1]!.label }),
    )
    expect(onModelSelect).toHaveBeenCalledWith(SUPPORTED_MODELS[1]!.id)
  })

  it('shows no connection status unless the connection has a problem', () => {
    for (const status of ['unconfigured', 'ready', 'checking'] as const) {
      renderHeader(status)
      expect(screen.queryByRole('status')).toBeNull()
      cleanup()
    }
  })

  it('shows an error chip when OpenRouter is unreachable', () => {
    renderHeader('unavailable')

    expect(screen.getByRole('status').textContent).toBe('未接続')
  })

  it('shows an error chip when the API key is rejected', () => {
    renderHeader('auth-failed')

    expect(screen.getByRole('status').textContent).toBe('認証エラー')
  })
})
