import { expect, test, vi } from 'vitest'
import { STORAGE_KEY, loadTodos, saveTodos } from './storage'

const todo = { id: 1, text: '牛乳を買う', completed: false }

test('保存した内容をそのまま読み込める', () => {
  expect(saveTodos([todo])).toBe(true)
  expect(loadTodos()).toEqual([todo])
})

test('まだ何も保存されていなければ空の一覧になる', () => {
  expect(loadTodos()).toEqual([])
})

test.each(['{壊れたJSON', 'null', '{"id":1}', '"文字列"'])(
  '一覧として読めないデータ %s は空として扱う',
  (data) => {
    localStorage.setItem(STORAGE_KEY, data)
    expect(loadTodos()).toEqual([])
  },
)

test('一部が壊れていても、正しいタスクは読み込む', () => {
  const broken = [null, 1, {}, { ...todo, id: '1' }, { ...todo, text: null }]
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...broken, todo]))
  expect(loadTodos()).toEqual([todo])
})

test('ストレージが使えなくても例外を投げない', () => {
  const denied = () => {
    throw new DOMException('denied', 'SecurityError')
  }
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(denied)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(denied)

  expect(loadTodos()).toEqual([])
  expect(saveTodos([todo])).toBe(false)
})
