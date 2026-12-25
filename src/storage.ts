import type { Todo } from './todos'

// localhost:5173 のlocalStorageは他のViteプロジェクトと共有されるため、キーにプロジェクト名を付ける
export const STORAGE_KEY = 'todo261225:todos'

/** 保存済みのタスクを読み込む。データが壊れている場合は、読める分だけを返す。 */
export function loadTodos(): Todo[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(data) ? data.filter(isTodo) : []
  } catch {
    return []
  }
}

/** 保存できたらtrue。容量不足やストレージが無効な環境ではfalse。 */
export function saveTodos(todos: Todo[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    return true
  } catch {
    return false
  }
}

function isTodo(value: unknown): value is Todo {
  if (typeof value !== 'object' || value === null) return false
  const { id, text, completed } = value as Record<string, unknown>
  return (
    typeof id === 'number' &&
    typeof text === 'string' &&
    typeof completed === 'boolean'
  )
}
