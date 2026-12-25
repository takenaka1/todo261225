import { useRef, useState } from 'react'
import type { SubmitEvent } from 'react'
import { TodoItem } from './TodoItem'
import { filterTodos } from './todos'
import type { Filter } from './todos'
import { useTodos } from './useTodos'

const FILTERS: { value: Filter; label: string; emptyMessage: string }[] = [
  {
    value: 'all',
    label: 'すべて',
    emptyMessage: 'タスクはまだありません。上の欄に入力して追加してください。',
  },
  {
    value: 'active',
    label: '未完了',
    emptyMessage: '未完了のタスクはありません。',
  },
  {
    value: 'completed',
    label: '完了',
    emptyMessage: '完了したタスクはありません。',
  },
]

export default function App() {
  const { todos, saveFailed, add, toggle, edit, remove, clearCompleted } =
    useTodos()
  const [draft, setDraft] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const inputRef = useRef<HTMLInputElement>(null)

  const visibleTodos = filterTodos(todos, filter)
  const activeCount = filterTodos(todos, 'active').length
  const completedCount = todos.length - activeCount

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    add(draft)
    setDraft('')
    // 「完了」の表示中に追加すると、追加したタスクが見えないため表示を戻す
    if (filter === 'completed') setFilter('all')
    inputRef.current?.focus()
  }

  return (
    <main className="app">
      <header className="app-header">
        <h1>TODO</h1>
        <p aria-live="polite">残り{activeCount}件</p>
      </header>

      <div className="sheet">
        <form className="add-form" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="text"
            className="text-field"
            aria-label="新しいタスク"
            placeholder="例：牛乳を買う"
            autoComplete="off"
            autoFocus
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button
            type="submit"
            className="button-primary"
            disabled={!draft.trim()}
          >
            追加
          </button>
        </form>

        {saveFailed && (
          <p className="alert" role="alert">
            変更を保存できませんでした。このページを閉じると失われます。ブラウザーのストレージの設定と空き容量を確認してください。
          </p>
        )}

        <div className="filters" role="group" aria-label="表示の絞り込み">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>

        {visibleTodos.length > 0 ? (
          <ul className="todo-list">
            {visibleTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={() => toggle(todo.id)}
                onEdit={(text) => edit(todo.id, text)}
                onRemove={() => remove(todo.id)}
              />
            ))}
          </ul>
        ) : (
          <p className="empty">
            {FILTERS.find(({ value }) => value === filter)?.emptyMessage}
          </p>
        )}

        {completedCount > 0 && (
          <button
            type="button"
            className="button-quiet clear-completed"
            onClick={clearCompleted}
          >
            完了したタスクを削除（{completedCount}件）
          </button>
        )}
      </div>
    </main>
  )
}
