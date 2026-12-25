import { useEffect, useState } from 'react'
import { STORAGE_KEY, loadTodos, saveTodos } from './storage'
import {
  addTodo,
  editTodo,
  removeCompleted,
  removeTodo,
  toggleTodo,
} from './todos'
import type { Todo } from './todos'

export function useTodos() {
  const [todos, setTodos] = useState(loadTodos)
  const [saveFailed, setSaveFailed] = useState(false)

  // 別のタブでの変更を取り込む。取り込まないと、古い内容で上書きして消してしまう
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      // keyがnullになるのは、localStorage.clear() で全消去されたとき
      if (event.key === STORAGE_KEY || event.key === null) {
        setTodos(loadTodos())
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  function commit(next: Todo[]) {
    setTodos(next)
    setSaveFailed(!saveTodos(next))
  }

  return {
    todos,
    saveFailed,
    add: (text: string) => commit(addTodo(todos, text)),
    toggle: (id: number) => commit(toggleTodo(todos, id)),
    edit: (id: number, text: string) => commit(editTodo(todos, id, text)),
    remove: (id: number) => commit(removeTodo(todos, id)),
    clearCompleted: () => commit(removeCompleted(todos)),
  }
}
