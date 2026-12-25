import { describe, expect, test } from 'vitest'
import {
  addTodo,
  editTodo,
  filterTodos,
  removeCompleted,
  removeTodo,
  toggleTodo,
} from './todos'
import type { Todo } from './todos'

const active: Todo = { id: 1, text: '牛乳を買う', completed: false }
const done: Todo = { id: 2, text: '請求書を送る', completed: true }
const todos = [active, done]

describe('addTodo', () => {
  test('既存のタスクと重ならないidで先頭に加える', () => {
    expect(addTodo(todos, '本を返す')).toEqual([
      { id: 3, text: '本を返す', completed: false },
      active,
      done,
    ])
  })

  test('最初のタスクも追加できる', () => {
    expect(addTodo([], '本を返す')).toHaveLength(1)
  })

  test('前後の空白は全角も含めて取り除く', () => {
    expect(addTodo([], '\u3000 本を 返す\u3000')[0].text).toBe('本を 返す')
  })

  test.each(['', '  ', '\u3000'])('空白だけの入力 "%s" は無視する', (text) => {
    expect(addTodo(todos, text)).toBe(todos)
  })
})

test('toggleTodoは指定したタスクだけ完了と未完了を切り替える', () => {
  const toggled = toggleTodo(todos, 1)
  expect(toggled).toEqual([{ ...active, completed: true }, done])
  expect(toggleTodo(toggled, 1)).toEqual(todos)
})

describe('editTodo', () => {
  test('指定したタスクの文言だけを変える', () => {
    expect(editTodo(todos, 2, ' 請求書を確認する ')).toEqual([
      active,
      { ...done, text: '請求書を確認する' },
    ])
  })

  test('空白だけの入力は無視する', () => {
    expect(editTodo(todos, 1, '\u3000')).toBe(todos)
  })
})

test('removeTodoは指定したタスクだけを消す', () => {
  expect(removeTodo(todos, 1)).toEqual([done])
})

test('removeCompletedは未完了のタスクを残す', () => {
  expect(removeCompleted(todos)).toEqual([active])
})

test.each([
  ['all', todos],
  ['active', [active]],
  ['completed', [done]],
] as const)('filterTodosの"%s"', (filter, expected) => {
  expect(filterTodos(todos, filter)).toEqual(expected)
})
