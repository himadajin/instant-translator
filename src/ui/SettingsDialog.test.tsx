// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SettingsDialog } from './SettingsDialog'

afterEach(cleanup)

function renderDialog(apiKey: string) {
  const props = { open: true, apiKey, onSave: vi.fn(), onClose: vi.fn() }
  const view = render(<SettingsDialog {...props} />)
  return {
    ...view,
    props,
    field: screen.getByLabelText('OpenRouter の API キー') as HTMLInputElement,
    save: screen.getByRole('button', { name: '保存' }),
  }
}

describe('SettingsDialog', () => {
  it('saves the entered API key and closes', async () => {
    const user = userEvent.setup()
    const { props, field, save } = renderDialog('')
    expect(field.type).toBe('password')
    expect(save).toHaveProperty('disabled', true)

    await user.type(field, 'or-key')
    await user.click(save)

    expect(props.onSave).toHaveBeenCalledWith('or-key')
    expect(props.onClose).toHaveBeenCalledTimes(1)
  })

  it('saves with the Enter key', async () => {
    const user = userEvent.setup()
    const { props, field } = renderDialog('')
    await user.type(field, 'or-key{Enter}')
    expect(props.onSave).toHaveBeenCalledWith('or-key')
  })

  it('deletes the saved key when it is saved empty', async () => {
    const user = userEvent.setup()
    const { props, field, save } = renderDialog('or-key')
    expect(field.value).toBe('or-key')

    await user.clear(field)
    await user.click(save)

    expect(props.onSave).toHaveBeenCalledWith('')
  })

  it('discards the input when cancelled', async () => {
    const user = userEvent.setup()
    const { props, field } = renderDialog('or-key')
    await user.type(field, '-2')
    await user.click(screen.getByRole('button', { name: 'キャンセル' }))

    expect(props.onSave).not.toHaveBeenCalled()
    expect(props.onClose).toHaveBeenCalledTimes(1)
  })
})
