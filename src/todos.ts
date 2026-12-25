export type Todo = {
  id: number
  text: string
  completed: boolean
}

export type Filter = 'all' | 'active' | 'completed'

/** 新しいタスクを先頭に加える。空白だけの入力は無視する。 */
export function addTodo(todos: Todo[], text: string): Todo[] {
  const trimmed = text.trim()
  if (!trimmed) return todos

  // crypto.randomUUID はHTTPSかlocalhostでしか使えず、LAN経由で開くと失敗するため連番にする
  const id = Math.max(0, ...todos.map((todo) => todo.id)) + 1
  return [{ id, text: trimmed, completed: false }, ...todos]
}

export function toggleTodo(todos: Todo[], id: number): Todo[] {
  return todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo,
  )
}

/** タスクの文言を変える。空白だけの入力は無視する。 */
export function editTodo(todos: Todo[], id: number, text: string): Todo[] {
  const trimmed = text.trim()
  if (!trimmed) return todos

  return todos.map((todo) =>
    todo.id === id ? { ...todo, text: trimmed } : todo,
  )
}

export function removeTodo(todos: Todo[], id: number): Todo[] {
  return todos.filter((todo) => todo.id !== id)
}

export function removeCompleted(todos: Todo[]): Todo[] {
  return todos.filter((todo) => !todo.completed)
}

export function filterTodos(todos: Todo[], filter: Filter): Todo[] {
  if (filter === 'all') return todos
  return todos.filter((todo) => todo.completed === (filter === 'completed'))
}
