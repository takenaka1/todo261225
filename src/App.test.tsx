import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import App from './App'
import { STORAGE_KEY } from './storage'
import type { Todo } from './todos'

const milk: Todo = { id: 1, text: '牛乳を買う', completed: false }
const bill: Todo = { id: 2, text: '請求書を送る', completed: true }

function setup(todos: Todo[] = []) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  render(<App />)
  return userEvent.setup()
}

function shownTasks() {
  return screen
    .queryAllByRole('checkbox')
    .map((checkbox) => checkbox.closest('label')?.textContent)
}

const newTaskField = () => screen.getByRole('textbox', { name: '新しいタスク' })
const button = (name: string) => screen.getByRole('button', { name })

describe('追加', () => {
  test('Enterで先頭に加わり、続けて入力できる', async () => {
    const user = setup([milk])

    await user.type(newTaskField(), '本を返す{Enter}')

    expect(shownTasks()).toEqual(['本を返す', '牛乳を買う'])
    expect(screen.getByText('残り2件')).toBeInTheDocument()
    expect(newTaskField()).toHaveValue('')
    expect(newTaskField()).toHaveFocus()
  })

  test('ボタンで追加した後も、入力欄にフォーカスが戻る', async () => {
    const user = setup()

    await user.type(newTaskField(), '本を返す')
    await user.click(button('追加'))

    expect(shownTasks()).toEqual(['本を返す'])
    expect(newTaskField()).toHaveFocus()
  })

  test('空白だけでは追加できない', async () => {
    const user = setup()

    await user.type(newTaskField(), '\u3000 {Enter}')

    expect(button('追加')).toBeDisabled()
    expect(shownTasks()).toEqual([])
  })

  test('「完了」の表示中に追加すると、「すべて」に戻って見える', async () => {
    const user = setup([milk, bill])
    await user.click(button('完了'))

    await user.type(newTaskField(), '本を返す{Enter}')

    expect(button('すべて')).toHaveAttribute('aria-pressed', 'true')
    expect(shownTasks()).toContain('本を返す')
  })
})

test('チェックで完了と未完了を切り替え、残りの件数が変わる', async () => {
  const user = setup([milk])
  const checkbox = screen.getByRole('checkbox', { name: '牛乳を買う' })

  await user.click(checkbox)
  expect(checkbox).toBeChecked()
  expect(screen.getByText('残り0件')).toBeInTheDocument()

  await user.click(checkbox)
  expect(checkbox).not.toBeChecked()
  expect(screen.getByText('残り1件')).toBeInTheDocument()
})

describe('編集', () => {
  async function openEditor() {
    const user = setup([milk])
    await user.click(button('「牛乳を買う」を編集'))
    const field = screen.getByRole('textbox', { name: '「牛乳を買う」の内容' })
    expect(field).toHaveFocus()
    return { user, field }
  }

  test('Enterで保存し、編集ボタンにフォーカスが戻る', async () => {
    const { user, field } = await openEditor()

    await user.clear(field)
    await user.type(field, '豆乳を買う{Enter}')

    expect(shownTasks()).toEqual(['豆乳を買う'])
    expect(button('「豆乳を買う」を編集')).toHaveFocus()
  })

  test.each([
    ['Escape', '{Escape}'],
    ['キャンセルボタン', null],
  ])('%sで元の内容に戻る', async (_, key) => {
    const { user, field } = await openEditor()

    await user.type(field, 'のをやめる')
    if (key) await user.keyboard(key)
    else await user.click(button('キャンセル'))

    expect(shownTasks()).toEqual(['牛乳を買う'])
    expect(button('「牛乳を買う」を編集')).toHaveFocus()
  })

  test.each([
    ['変換中', { isComposing: true }],
    ['Safariで変換を終えるとき', { keyCode: 229 }],
  ])('%sのEscapeでは編集を続ける', async (_, init) => {
    const { field } = await openEditor()

    fireEvent.keyDown(field, { key: 'Escape', ...init })

    expect(field).toBeInTheDocument()
  })

  test('空にして保存することはできない', async () => {
    const { user, field } = await openEditor()

    await user.clear(field)
    await user.keyboard('{Enter}')

    expect(button('保存')).toBeDisabled()
    expect(field).toBeInTheDocument()
  })
})

describe('削除', () => {
  test('選んだタスクだけを消す', async () => {
    const user = setup([milk, bill])

    await user.click(button('「牛乳を買う」を削除'))

    expect(shownTasks()).toEqual(['請求書を送る'])
  })

  test('完了したタスクをまとめて消す', async () => {
    const user = setup([milk, bill])

    await user.click(button('完了したタスクを削除（1件）'))

    expect(shownTasks()).toEqual(['牛乳を買う'])
    expect(
      screen.queryByRole('button', { name: /完了したタスクを削除/ }),
    ).not.toBeInTheDocument()
  })
})

test('表示を絞り込める', async () => {
  const user = setup([milk, bill])

  await user.click(button('未完了'))
  expect(shownTasks()).toEqual(['牛乳を買う'])

  await user.click(button('完了'))
  expect(shownTasks()).toEqual(['請求書を送る'])

  await user.click(button('すべて'))
  expect(shownTasks()).toEqual(['牛乳を買う', '請求書を送る'])
})

test('表示するタスクがないときは、絞り込みに応じた案内を出す', async () => {
  const user = setup()
  expect(screen.getByText(/タスクはまだありません/)).toBeInTheDocument()

  await user.click(button('完了'))
  expect(screen.getByText('完了したタスクはありません。')).toBeInTheDocument()
})

describe('保存', () => {
  test('開き直しても内容が残る', async () => {
    const user = setup([milk])
    await user.type(newTaskField(), '本を返す{Enter}')
    await user.click(screen.getByRole('checkbox', { name: '牛乳を買う' }))

    cleanup()
    render(<App />)

    expect(shownTasks()).toEqual(['本を返す', '牛乳を買う'])
    expect(screen.getByRole('checkbox', { name: '牛乳を買う' })).toBeChecked()
  })

  test('別のタブでの変更を取り込み、上書きしない', async () => {
    const user = setup([milk])

    localStorage.setItem(STORAGE_KEY, JSON.stringify([bill, milk]))
    fireEvent(window, new StorageEvent('storage', { key: STORAGE_KEY }))
    expect(shownTasks()).toEqual(['請求書を送る', '牛乳を買う'])

    await user.type(newTaskField(), '本を返す{Enter}')
    expect(shownTasks()).toEqual(['本を返す', '請求書を送る', '牛乳を買う'])
  })

  test('保存に失敗したら知らせ、次に成功したら消す', async () => {
    const user = setup([milk])
    const checkbox = screen.getByRole('checkbox', { name: '牛乳を買う' })
    const setItem = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new DOMException('full', 'QuotaExceededError')
      })

    await user.click(checkbox)
    expect(screen.getByRole('alert')).toHaveTextContent('保存できませんでした')
    expect(checkbox).toBeChecked()

    setItem.mockRestore()
    await user.click(checkbox)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
