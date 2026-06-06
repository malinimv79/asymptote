import { useState, useMemo } from 'react'
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, parseISO, isWithinInterval } from 'date-fns'
import clsx from 'clsx'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useHabits } from '../hooks/useHabits'
import { useJournal } from '../hooks/useJournal'
import { toDateString } from '../lib/habits'
import { MOOD_EMOJI, MOOD_LABELS } from '../lib/types'

type ViewMode = 'week' | 'month'

export default function Review() {
  const [viewMode, setViewMode] = useState<ViewMode>('week')
  const [offset, setOffset] = useState(0) // 0 = current, -1 = last, etc.
  const { habits } = useHabits()
  const { entries } = useJournal()

  const { start, end, label } = useMemo(() => {
    const today = new Date()
    if (viewMode === 'week') {
      const base = new Date(today)
      base.setDate(base.getDate() + offset * 7)
      const s = startOfWeek(base, { weekStartsOn: 1 })
      const e = endOfWeek(base, { weekStartsOn: 1 })
      return {
        start: s,
        end: e,
        label: `Week of ${format(s, 'MMM d')} – ${format(e, 'MMM d, yyyy')}`,
      }
    } else {
      const base = new Date(today.getFullYear(), today.getMonth() + offset, 1)
      return {
        start: startOfMonth(base),
        end: endOfMonth(base),
        label: format(base, 'MMMM yyyy'),
      }
    }
  }, [viewMode, offset])

  const days = eachDayOfInterval({ start, end })

  const periodCompletions = useMemo(() => {
    return habits.map(habit => {
      const daysInPeriod = days.length
      const completedDays = habit.completions.filter(c =>
        isWithinInterval(parseISO(c.date), { start, end })
      ).length
      const rate = daysInPeriod > 0 ? Math.round((completedDays / daysInPeriod) * 100) : 0
      return { habit, completedDays, daysInPeriod, rate }
    })
  }, [habits, days, start, end])

  const periodJournal = entries.filter(e =>
    isWithinInterval(parseISO(e.date), { start, end })
  )

  const avgMood = periodJournal.length > 0
    ? periodJournal.reduce((s, e) => s + e.mood, 0) / periodJournal.length
    : null

  const overallRate = periodCompletions.length > 0
    ? Math.round(periodCompletions.reduce((s, p) => s + p.rate, 0) / periodCompletions.length)
    : 0

  return (
    <div className="p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-100">Review</h1>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg overflow-hidden border border-[#2a2a3d]">
            {(['week', 'month'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => { setViewMode(mode); setOffset(0) }}
                className={clsx(
                  'px-3 py-1.5 text-xs font-medium capitalize transition-colors',
                  viewMode === mode ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Period nav */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setOffset(o => o - 1)}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <p className="text-sm font-medium text-slate-300">{label}</p>
        <button
          onClick={() => setOffset(o => Math.min(0, o + 1))}
          disabled={offset === 0}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-all disabled:opacity-30"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-purple-400">{overallRate}%</p>
          <p className="text-xs text-slate-500 mt-1">Overall rate</p>
        </div>
        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-cyan-400">{periodJournal.length}</p>
          <p className="text-xs text-slate-500 mt-1">Journal entries</p>
        </div>
        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-yellow-400">
            {avgMood ? `${avgMood.toFixed(1)} ${MOOD_EMOJI[Math.round(avgMood)]}` : '–'}
          </p>
          <p className="text-xs text-slate-500 mt-1">Avg mood</p>
        </div>
      </div>

      {/* Calendar heatmap grid */}
      {viewMode === 'week' && (
        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-5 mb-6">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Day by Day</h2>
          <div className="grid grid-cols-7 gap-2">
            {days.map(day => {
              const dateStr = toDateString(day)
              const total = habits.length
              const done = habits.filter(h => h.completions.some(c => c.date === dateStr)).length
              const rate = total > 0 ? done / total : 0
              const journalEntry = entries.find(e => e.date === dateStr)
              const isToday = dateStr === toDateString()
              return (
                <div
                  key={dateStr}
                  className={clsx(
                    'flex flex-col items-center gap-1.5 p-2 rounded-lg border transition-all',
                    isToday ? 'border-purple-500/40' : 'border-[#1e1e2e]'
                  )}
                  style={{ backgroundColor: rate > 0 ? `rgba(168,85,247,${rate * 0.25})` : '#0a0a14' }}
                >
                  <span className="text-xs text-slate-500">{format(day, 'EEE')}</span>
                  <span className="text-sm font-bold text-slate-200">{format(day, 'd')}</span>
                  <span className="text-xs font-medium text-purple-400">{done}/{total}</span>
                  {journalEntry && (
                    <span className="text-sm" title={MOOD_LABELS[journalEntry.mood]}>{MOOD_EMOJI[journalEntry.mood]}</span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Per-habit breakdown */}
      {periodCompletions.length > 0 && (
        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-5 mb-6">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Habit Breakdown</h2>
          <div className="space-y-3">
            {periodCompletions.sort((a, b) => b.rate - a.rate).map(({ habit, completedDays, daysInPeriod, rate }) => (
              <div key={habit.id} className="flex items-center gap-3">
                <span className="text-xl w-7 text-center">{habit.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm text-slate-300 truncate">{habit.name}</p>
                    <p className="text-xs text-slate-500 ml-2 shrink-0">{completedDays}/{daysInPeriod} days</p>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#1e1e2e] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${rate}%`, backgroundColor: habit.color }}
                    />
                  </div>
                </div>
                <span className="text-xs font-bold tabular-nums w-10 text-right" style={{ color: habit.color }}>
                  {rate}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Journal highlights */}
      {periodJournal.length > 0 && (
        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-5">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Journal Highlights</h2>
          <div className="space-y-3">
            {periodJournal.map(entry => (
              <div key={entry.id} className="border-l-2 border-purple-500/30 pl-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-slate-500">{format(parseISO(entry.date), 'EEE, MMM d')}</span>
                  <span className="text-sm">{MOOD_EMOJI[entry.mood]}</span>
                </div>
                <p className="text-sm text-slate-400 line-clamp-2">{entry.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
