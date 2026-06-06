import { format } from 'date-fns'
import { Flame, Target, CheckCircle2, Circle, Zap, Check } from 'lucide-react'
import clsx from 'clsx'
import { useHabits } from '../hooks/useHabits'
import { useTodos } from '../hooks/useTodos'
import type { HabitWithStreak } from '../lib/types'

function HabitCard({ habit, onToggle }: { habit: HabitWithStreak; onToggle: () => void }) {
  return (
    <div
      className={clsx(
        'flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer group',
        habit.completedToday
          ? 'bg-purple-600/10 border-purple-500/30'
          : 'bg-[#0f0f1a] border-[#1e1e2e] hover:border-[#2a2a3d]'
      )}
      onClick={onToggle}
    >
      <button
        className={clsx(
          'flex-shrink-0 transition-transform group-hover:scale-110',
          habit.completedToday ? 'text-purple-400' : 'text-slate-600'
        )}
        onClick={e => { e.stopPropagation(); onToggle() }}
      >
        {habit.completedToday
          ? <CheckCircle2 className="w-6 h-6" />
          : <Circle className="w-6 h-6" />
        }
      </button>

      <span className="text-2xl select-none">{habit.icon}</span>

      <div className="flex-1 min-w-0">
        <p className={clsx(
          'text-sm font-medium truncate',
          habit.completedToday ? 'line-through text-slate-500' : 'text-slate-200'
        )}>
          {habit.name}
        </p>
        {habit.category && (
          <p className="text-xs text-slate-500 mt-0.5">{habit.category.name}</p>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <Flame className={clsx('w-4 h-4', habit.streak > 0 ? 'text-orange-400' : 'text-slate-700')} />
        <span className={clsx('text-sm font-bold tabular-nums', habit.streak > 0 ? 'text-orange-400' : 'text-slate-600')}>
          {habit.streak}
        </span>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { habits, loading, toggleCompletion } = useHabits()
  const { todos, toggleTodo } = useTodos()
  const activeTodos = todos.filter(t => !t.completed)
  const today = format(new Date(), 'EEEE, MMMM d')
  const completedCount = habits.filter(h => h.completedToday).length
  const totalCount = habits.length
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0
  const totalStreak = habits.reduce((sum, h) => sum + h.streak, 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
          <p className="text-slate-500 text-sm">Loading your habits...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <p className="text-slate-500 text-sm">{today}</p>
        <h1 className="text-2xl font-bold text-slate-100 mt-1">
          {completedCount === totalCount && totalCount > 0
            ? "Perfect day. Keep the curve rising. 🔥"
            : completedCount === 0
            ? "Start your approach. One habit at a time."
            : `${completedCount} of ${totalCount} done. Keep going.`
          }
        </h1>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-purple-400" />
            <span className="text-xs text-slate-500 uppercase tracking-wider">Today</span>
          </div>
          <p className="text-2xl font-bold text-slate-100 tabular-nums">{completionRate}%</p>
          <div className="mt-2 h-1.5 rounded-full bg-[#1e1e2e] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-600 to-cyan-500 transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Flame className="w-4 h-4 text-orange-400" />
            <span className="text-xs text-slate-500 uppercase tracking-wider">Streaks</span>
          </div>
          <p className="text-2xl font-bold text-slate-100 tabular-nums">{totalStreak}</p>
          <p className="text-xs text-slate-600 mt-1">combined days</p>
        </div>

        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span className="text-xs text-slate-500 uppercase tracking-wider">Habits</span>
          </div>
          <p className="text-2xl font-bold text-slate-100 tabular-nums">{totalCount}</p>
          <p className="text-xs text-slate-600 mt-1">active</p>
        </div>
      </div>

      {/* Habit list */}
      {habits.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-5xl mb-4">🎯</div>
          <h3 className="text-lg font-semibold text-slate-300 mb-2">No habits yet</h3>
          <p className="text-slate-500 text-sm max-w-xs">
            Head to <strong className="text-slate-400">Habits</strong> to add your first one. Every asymptote starts with a single point.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Today's Habits
          </h2>
          {habits.map(habit => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onToggle={() => toggleCompletion(habit.id)}
            />
          ))}
        </div>
      )}

      {/* Todos */}
      {activeTodos.length > 0 && (
        <div className="mt-8 space-y-2">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Todos <span className="ml-1 text-slate-600">({activeTodos.length})</span>
          </h2>
          {activeTodos.map(todo => (
            <div
              key={todo.id}
              className="flex items-center gap-3 px-4 py-3 bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl hover:border-[#2a2a3d] transition-all group"
            >
              <button
                onClick={() => toggleTodo(todo.id, true)}
                className="w-5 h-5 rounded-full border-2 border-slate-600 hover:border-purple-500 flex items-center justify-center shrink-0 transition-all hover:bg-purple-600/20"
              >
                <Check className="w-3 h-3 text-transparent group-hover:text-purple-400 transition-colors" />
              </button>
              <span className="flex-1 text-sm text-slate-300 truncate">{todo.title}</span>
              {todo.due_date && (
                <span className="text-xs text-slate-600 shrink-0">{format(new Date(todo.due_date + 'T00:00:00'), 'MMM d')}</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
