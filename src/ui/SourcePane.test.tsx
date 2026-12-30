// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SourcePane } from './SourcePane'

// error.main of the default MUI theme, #d32f2f.
const ERROR_COLOR = 'rgb(211, 47, 47)'

afterEach(cleanup)

function renderSource(
  overrides: Partial<Parameters<typeof SourcePane>[0]> = {},
) {
  const props: Parameters<typeof SourcePane>[0] = {
    sourceText: '',
    sourceLength: 0,
    overLimit: false,
    inputLimit: 4000,
    inputWarnAt: 3200,
    sourceLanguage: 'unspecified',
    targetLanguage: 'english',
    onSourceLanguageChange: vi.fn(),
    onSourceTextChange: vi.fn(),
    onClear: vi.fn(),
    canRestoreCleared: false,
    onRestoreCleared: vi.fn(),
    ...overrides,
  }

  return { ...render(<SourcePane {...props} />), props }
}

function ControlledSourcePane({
  onSourceTextChange,
  onClear,
}: Pick<Parameters<typeof SourcePane>[0], 'onSourceTextChange' | 'onClear'>) {
  const [sourceText, setSourceText] = useState('')
  const [clearedSource, setClearedSource] = useState('')

  return (
    <SourcePane
      sourceText={sourceText}
      sourceLength={sourceText.length}
      overLimit={false}
      inputLimit={4000}
      inputWarnAt={3200}
      sourceLanguage="unspecified"
      targetLanguage="english"
      onSourceLanguageChange={vi.fn()}
      onSourceTextChange={(nextSourceText) => {
        onSourceTextChange(nextSourceText)
        setSourceText(nextSourceText)
      }}
      onClear={() => {
        onClear()
        setClearedSource(sourceText)
        setSourceText('')
      }}
      canRestoreCleared={clearedSource !== '' && sourceText === ''}
      onRestoreCleared={() => setSourceText(clearedSource)}
    />
  )
}

describe('SourcePane', () => {
  it('defaults to the unspecified source and disables the selected target language', async () => {
    const user = userEvent.setup()
    renderSource({
      sourceText: 'Hello, world.',
      sourceLength: 13,
    })

    expect(
      screen.getByRole('combobox', { name: '原文の言語' }).textContent,
    ).toBe('指定しない')
    await user.click(screen.getByRole('combobox', { name: '原文の言語' }))
    expect(
      screen
        .getByRole('option', { name: 'English' })
        .getAttribute('aria-disabled'),
    ).toBe('true')
  })

  it('changes the source language through the pane header', async () => {
    const user = userEvent.setup()
    const onSourceLanguageChange = vi.fn()
    renderSource({
      targetLanguage: 'japanese',
      onSourceLanguageChange,
    })

    await user.click(screen.getByRole('combobox', { name: '原文の言語' }))
    await user.click(screen.getByRole('option', { name: 'English' }))
    expect(onSourceLanguageChange).toHaveBeenCalledWith('english')
  })

  it('hides the counter until the source passes the warning threshold', () => {
    renderSource({
      sourceText: 'この原文の長さとは異なる値',
      sourceLength: 3200,
    })

    expect(screen.queryByText('3,200 / 4,000')).toBeNull()
  })

  it('renders the supplied grapheme count and input limit without recounting source text', () => {
    renderSource({
      sourceText: 'この原文の長さとは異なる値',
      sourceLength: 4001,
      inputLimit: 5000,
      inputWarnAt: 4000,
    })

    expect(screen.getByText('4,001 / 5,000').textContent).toBe('4,001 / 5,000')
  })

  it('shows the exact over-limit amount alongside the counter', () => {
    renderSource({
      sourceText: 'x',
      sourceLength: 4001,
      overLimit: true,
    })

    const warning = screen.getByText('原文が 4,000 文字を 1 文字超過しています')
    expect(getComputedStyle(warning).color).toBe(ERROR_COLOR)
    expect(screen.getByText('4,001 / 4,000')).toBeDefined()
  })

  it('keeps the clear action in the toolbar and disables it while the source is empty', async () => {
    const user = userEvent.setup()
    const onSourceTextChange = vi.fn()
    const onClear = vi.fn()
    render(
      <ControlledSourcePane
        onSourceTextChange={onSourceTextChange}
        onClear={onClear}
      />,
    )
    const source = screen.getByRole('textbox', { name: '原文' })

    expect(screen.getByRole('button', { name: '消去' })).toHaveProperty(
      'disabled',
      true,
    )
    await user.type(source, 'abc')
    expect(onSourceTextChange).toHaveBeenLastCalledWith('abc')
    expect(source).toHaveProperty('value', 'abc')
    await user.click(screen.getByRole('button', { name: '消去' }))
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(source).toHaveProperty('value', '')
    expect(screen.getByRole('button', { name: '消去' })).toHaveProperty(
      'disabled',
      true,
    )
  })

  it('restores the cleared source through the undo action', async () => {
    const user = userEvent.setup()
    render(
      <ControlledSourcePane onSourceTextChange={vi.fn()} onClear={vi.fn()} />,
    )
    const source = screen.getByRole('textbox', { name: '原文' })

    expect(screen.getByRole('button', { name: '元に戻す' })).toHaveProperty(
      'disabled',
      true,
    )
    await user.type(source, 'abc')
    expect(screen.getByRole('button', { name: '元に戻す' })).toHaveProperty(
      'disabled',
      true,
    )
    await user.click(screen.getByRole('button', { name: '消去' }))
    await user.click(screen.getByRole('button', { name: '元に戻す' }))
    expect(source).toHaveProperty('value', 'abc')
    expect(screen.getByRole('button', { name: '元に戻す' })).toHaveProperty(
      'disabled',
      true,
    )
  })

  it('disables the undo action while no cleared source is kept', () => {
    renderSource({ sourceText: '', sourceLength: 0, canRestoreCleared: false })

    expect(screen.getByRole('button', { name: '元に戻す' })).toHaveProperty(
      'disabled',
      true,
    )
  })

  it('enables the undo action while a cleared source is kept', async () => {
    const user = userEvent.setup()
    const onRestoreCleared = vi.fn()
    renderSource({ canRestoreCleared: true, onRestoreCleared })

    await user.click(screen.getByRole('button', { name: '元に戻す' }))
    expect(onRestoreCleared).toHaveBeenCalledTimes(1)
  })
})
