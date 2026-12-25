import { useRef, useState } from 'react'
import type { KeyboardEvent, SubmitEvent } from 'react'
import { flushSync } from 'react-dom'
import type { Todo } from './todos'

type Props = {
  todo: Todo
  onToggle: () => void
  onEdit: (text: string) => void
  onRemove: () => void
}

export function TodoItem({ todo, onToggle, onEdit, onRemove }: Props) {
  // 編集していないときはnull
  const [draft, setDraft] = useState<string | null>(null)
  const editButtonRef = useRef<HTMLButtonElement>(null)

  function closeEditor() {
    // 編集ボタンを描画し直してから、フォーカスを戻す
    flushSync(() => setDraft(null))
    editButtonRef.current?.focus()
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    if (draft !== null) onEdit(draft)
    closeEditor()
  }

  function handleKeyDown(event: KeyboardEvent) {
    // 変換を取り消すためのEscapeでは、編集を終了しない
    if (event.key === 'Escape' && !isImeKey(event)) closeEditor()
  }

  if (draft !== null) {
    return (
      <li>
        <form
          className="edit-form"
          onSubmit={handleSubmit}
          onKeyDown={handleKeyDown}
        >
          <input
            ref={focusAtEnd}
            type="text"
            className="text-field"
            aria-label={`「${todo.text}」の内容`}
            autoComplete="off"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button
            type="submit"
            className="button-primary"
            disabled={!draft.trim()}
          >
            保存
          </button>
          <button type="button" className="button-quiet" onClick={closeEditor}>
            キャンセル
          </button>
        </form>
      </li>
    )
  }

  return (
    <li className="todo">
      <label>
        <input
          type="checkbox"
          className="stamp"
          checked={todo.completed}
          onChange={onToggle}
        />
        <span className="todo-text">{todo.text}</span>
      </label>
      <button
        ref={editButtonRef}
        type="button"
        className="button-quiet"
        aria-label={`「${todo.text}」を編集`}
        onClick={() => setDraft(todo.text)}
      >
        編集
      </button>
      <button
        type="button"
        className="button-quiet"
        aria-label={`「${todo.text}」を削除`}
        onClick={onRemove}
      >
        削除
      </button>
    </li>
  )
}

function focusAtEnd(input: HTMLInputElement | null) {
  input?.focus()
  input?.setSelectionRange(input.value.length, input.value.length)
}

/**
 * IMEの変換中のキー操作かどうか。
 * Safariは変換を終えるキーでisComposingがfalseになるため、keyCodeの229も見る。
 */
function isImeKey(event: KeyboardEvent) {
  return event.nativeEvent.isComposing || event.keyCode === 229
}
