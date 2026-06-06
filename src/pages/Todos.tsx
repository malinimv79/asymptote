import { useState, useRef } from 'react'
import { format, parseISO, isToday, isPast } from 'date-fns'
import { Plus, Pencil, Check, X, ChevronDown } from 'lucide-react'
import clsx from 'clsx'
import { useTodos } from '../hooks/useTodos'
import type { TodoPriority } from '../lib/types'

const PRIORITY_CONFIG: Record<TodoPriority, { label: string; color: string; dot: string }> = {
  high:   { label: 'High',   color: 'text-red-400',    dot: 'bg-red-400' },
  medium: { label: 'Medium', color: 'text-yellow-400', dot: 'bg-yellow-400' },
  low:    { label: 'Low',    color: 'text-slate-500',  dot: 'bg-slate-500' },
}

type Filter = 'all' | 'active' | 'completed'

export default function Todos() {
  const { todos, loading, createTodo, toggleTodo, updateTodo, deleteTodo } = useTodos()

  // New todo input
  const [input, setInput] = useState('')
  const [priority, setPriority] = useState<TodoPriority>('medium')
  const [dueDate, setDueDate] = useState('')
  const [showOptions, setShowOptions] = useState(false)
  const [adding, setAdding] = useState(false)

  // Filter
  const [filter, setFilter] = useState<Filter>('all')

  // Inline editing
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const editRef = useRef<HTMLInputElement>(null)

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    setAdding(true)
    try {
      await createTodo(input.trim(), priority, dueDate || undefined)
      setInput('')
      setDueDate('')
      setPriority('medium')
      setShowOptions(false)
    } finally {
      setAdding(false)
    }
  }

  const startEdit = (id: string, title: string) => {
    setEditingId(id)
    setEditTitle(title)
    setTimeout(() => editRef.current?.focus(), 0)
  }

  const commitEdit = async (id: string) => {
    if (editTitle.trim()) await updateTodo(id, { title: editTitle.trim() })
    setEditingId(null)
  }

  const filtered = todos.filter(t => {
    if (filter === 'active') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  const activeCount = todos.filter(t => !t.completed).length
  const completedCount = todos.filter(t => t.completed).length

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-100">Todos</h1>
        <p className="text-slate-500 text-sm mt-1">
          {activeCount} remaining{completedCount > 0 ? ` · ${completedCount} done` : ''}
        </p>
      </div>

      {/* Add todo */}
      <form onSubmit={handleAdd} className="mb-6">
        <div className="bg-[#0f0f1a] border border-[#2a2a3d] rounded-xl overflow-hidden focus-within:border-purple-500/50 transition-colors">
          <div className="flex items-center gap-3 px-4 py-3">
            <Plus className="w-4 h-4 text-slate-600 shrink-0" />
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Add a todo..."
              className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowOptions(s => !s)}
              className="text-slate-600 hover:text-slate-400 transition-colors"
            >
              <ChevronDown className={clsx('w-4 h-4 transition-transform', showOptions && 'rotate-180')} />
            </button>
            <button
              type="submit"
              disabled={!input.trim() || adding}
              className="px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-xs font-medium text-white transition-colors"
            >
              Add
            </button>
          </div>

          {showOptions && (
            <div className="px-4 pb-3 pt-0 border-t border-[#1e1e2e] flex items-center gap-4">
              {/* Priority */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Priority:</span>
                <div className="flex gap-1">
                  {(Object.keys(PRIORITY_CONFIG) as TodoPriority[]).map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={clsx(
                        'px-2 py-0.5 rounded text-xs font-medium transition-all border',
                        priority === p
                          ? 'bg-[#1e1e30] border-[#3a3a4d] ' + PRIORITY_CONFIG[p].color
                          : 'border-transparent text-slate-600 hover:text-slate-400'
                      )}
                    >
                      {PRIORITY_CONFIG[p].label}
                    </button>
                  ))}
                </div>
              </div>
              {/* Due date */}
              <div className="flex items-center gap-2 ml-auto">
                <span className="text-xs text-slate-500">Due:</span>
                <input
                  type="date"
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                  className="bg-[#161625] border border-[#2a2a3d] rounded px-2 py-0.5 text-xs text-slate-300 focus:outline-none focus:border-purple-500/60"
                />
              </div>
            </div>
          )}
        </div>
      </form>

      {/* Filter tabs */}
      {todos.length > 0 && (
        <div className="flex gap-1 mb-5 border-b border-[#1e1e2e]">
          {(['all', 'active', 'completed'] as Filter[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={clsx(
                'px-4 py-2 text-xs font-medium capitalize transition-colors border-b-2 -mb-px',
                filter === f
                  ? 'border-purple-500 text-purple-300'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              )}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      {/* Todo list */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-5xl mb-4">{filter === 'completed' ? '🎉' : '✅'}</div>
          <h3 className="text-lg font-semibold text-slate-300 mb-2">
            {filter === 'completed' ? 'Nothing completed yet' : filter === 'active' ? 'All done!' : 'No todos yet'}
          </h3>
          <p className="text-slate-500 text-sm">
            {filter === 'all' ? 'Add something above to get started.' : ''}
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {filtered.map(todo => {
            const overdue = !todo.completed && todo.due_date && isPast(parseISO(todo.due_date)) && !isToday(parseISO(todo.due_date))
            const dueToday = !todo.completed && todo.due_date && isToday(parseISO(todo.due_date))

            return (
              <li
                key={todo.id}
                className={clsx(
                  'flex items-center gap-3 px-4 py-3 rounded-xl border transition-all group',
                  todo.completed
                    ? 'bg-[#0a0a14] border-[#1a1a28] opacity-60'
                    : 'bg-[#0f0f1a] border-[#1e1e2e] hover:border-[#2a2a3d]'
                )}
              >
                {/* Checkbox */}
                <button
                  onClick={() => toggleTodo(todo.id, !todo.completed)}
                  className={clsx(
                    'w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all',
                    todo.completed
                      ? 'bg-purple-600 border-purple-600'
                      : 'border-slate-600 hover:border-purple-500'
                  )}
                >
                  {todo.completed && <Check className="w-3 h-3 text-white" />}
                </button>

                {/* Priority dot */}
                <span className={clsx('w-1.5 h-1.5 rounded-full shrink-0', PRIORITY_CONFIG[todo.priority].dot)} />

                {/* Title */}
                <div className="flex-1 min-w-0">
                  {editingId === todo.id ? (
                    <input
                      ref={editRef}
                      value={editTitle}
                      onChange={e => setEditTitle(e.target.value)}
                      onBlur={() => commitEdit(todo.id)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') commitEdit(todo.id)
                        if (e.key === 'Escape') setEditingId(null)
                      }}
                      className="w-full bg-transparent text-sm text-slate-100 focus:outline-none border-b border-purple-500/50"
                    />
                  ) : (
                    <span className={clsx('text-sm truncate block', todo.completed ? 'line-through text-slate-600' : 'text-slate-200')}>
                      {todo.title}
                    </span>
                  )}
                  {todo.due_date && (
                    <span className={clsx('text-xs mt-0.5 block', overdue ? 'text-red-400' : dueToday ? 'text-yellow-400' : 'text-slate-600')}>
                      {overdue ? 'Overdue · ' : dueToday ? 'Today · ' : ''}
                      {format(parseISO(todo.due_date), 'MMM d')}
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  {!todo.completed && (
                    <button
                      onClick={() => startEdit(todo.id, todo.title)}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-slate-200 hover:bg-white/5 transition-all"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {/* Clear completed */}
      {completedCount > 0 && filter !== 'active' && (
        <button
          onClick={async () => {
            const completed = todos.filter(t => t.completed)
            await Promise.all(completed.map(t => deleteTodo(t.id)))
          }}
          className="mt-5 text-xs text-slate-600 hover:text-slate-400 transition-colors"
        >
          Clear {completedCount} completed
        </button>
      )}
    </div>
  )
}
