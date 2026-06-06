import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Plus, Pencil, Trash2, X, Flame, Sparkles } from 'lucide-react'
import clsx from 'clsx'
import { useHabits } from '../hooks/useHabits'
import { CATEGORY_COLORS, HABIT_ICONS, type Habit } from '../lib/types'

type HabitFormData = {
  name: string
  description: string
  category_id: string
  color: string
  icon: string
  frequency: 'daily' | 'weekly'
  reminder_time: string
}

function HabitModal({
  habit,
  categories,
  onSave,
  onClose,
}: {
  habit?: Habit | null
  categories: { id: string; name: string; color: string }[]
  onSave: (data: HabitFormData) => Promise<void>
  onClose: () => void
}) {
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<HabitFormData>({
    defaultValues: {
      name: habit?.name ?? '',
      description: habit?.description ?? '',
      category_id: habit?.category_id ?? '',
      color: habit?.color ?? '#a855f7',
      icon: habit?.icon ?? '🎯',
      frequency: habit?.frequency ?? 'daily',
      reminder_time: habit?.reminder_time ?? '',
    },
  })

  const selectedIcon = watch('icon')
  const selectedColor = watch('color')

  const onSubmit = async (data: HabitFormData) => {
    setSaving(true)
    try {
      await onSave(data)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#0f0f1a] border border-[#2a2a3d] rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e1e2e]">
          <h2 className="text-base font-semibold text-slate-100">
            {habit ? 'Edit Habit' : 'New Habit'}
          </h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Habit Name *</label>
            <input
              {...register('name', { required: 'Name is required' })}
              className="w-full bg-[#161625] border border-[#2a2a3d] rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500/60 transition-colors"
              placeholder="e.g. Morning Run"
            />
            {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Description</label>
            <input
              {...register('description')}
              className="w-full bg-[#161625] border border-[#2a2a3d] rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500/60 transition-colors"
              placeholder="Optional note about this habit"
            />
          </div>

          {/* Icon picker */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Icon</label>
            <div className="flex flex-wrap gap-2">
              {HABIT_ICONS.map(icon => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setValue('icon', icon)}
                  className={clsx(
                    'w-9 h-9 text-lg rounded-lg border transition-all',
                    selectedIcon === icon
                      ? 'bg-purple-600/20 border-purple-500/50'
                      : 'bg-[#161625] border-[#2a2a3d] hover:border-[#3a3a4d]'
                  )}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          {/* Color picker */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Color</label>
            <div className="flex gap-2 flex-wrap">
              {CATEGORY_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setValue('color', color)}
                  className={clsx(
                    'w-7 h-7 rounded-full border-2 transition-all',
                    selectedColor === color ? 'border-white scale-110' : 'border-transparent'
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Category</label>
            <select
              {...register('category_id')}
              className="w-full bg-[#161625] border border-[#2a2a3d] rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-purple-500/60 transition-colors"
            >
              <option value="">No category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Frequency */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Frequency</label>
            <div className="flex gap-2">
              {(['daily', 'weekly'] as const).map(freq => (
                <label
                  key={freq}
                  className={clsx(
                    'flex-1 flex items-center justify-center py-2 rounded-lg border text-sm cursor-pointer capitalize transition-all',
                    watch('frequency') === freq
                      ? 'bg-purple-600/20 border-purple-500/50 text-purple-300'
                      : 'bg-[#161625] border-[#2a2a3d] text-slate-400 hover:border-[#3a3a4d]'
                  )}
                >
                  <input {...register('frequency')} type="radio" value={freq} className="sr-only" />
                  {freq}
                </label>
              ))}
            </div>
          </div>

          {/* Reminder */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Reminder Time (optional)</label>
            <input
              {...register('reminder_time')}
              type="time"
              className="w-full bg-[#161625] border border-[#2a2a3d] rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-purple-500/60 transition-colors"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-[#2a2a3d] text-sm text-slate-400 hover:text-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-sm font-medium text-white transition-colors"
            >
              {saving ? 'Saving...' : habit ? 'Save Changes' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function CategoryModal({
  onSave,
  onClose,
}: {
  onSave: (name: string, color: string) => Promise<void>
  onClose: () => void
}) {
  const [name, setName] = useState('')
  const [color, setColor] = useState('#a855f7')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!name.trim()) return
    setSaving(true)
    try {
      await onSave(name.trim(), color)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm bg-[#0f0f1a] border border-[#2a2a3d] rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e1e2e]">
          <h2 className="text-base font-semibold text-slate-100">New Category</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Name *</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-[#161625] border border-[#2a2a3d] rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500/60"
              placeholder="e.g. Fitness"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Color</label>
            <div className="flex gap-2 flex-wrap">
              {CATEGORY_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={clsx('w-7 h-7 rounded-full border-2 transition-all', color === c ? 'border-white scale-110' : 'border-transparent')}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="flex-1 py-2 rounded-lg border border-[#2a2a3d] text-sm text-slate-400 hover:text-slate-200 transition-colors">Cancel</button>
            <button onClick={handleSave} disabled={saving || !name.trim()} className="flex-1 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-sm font-medium text-white transition-colors">
              {saving ? 'Creating...' : 'Create'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Habits() {
  const { habits, categories, loading, createHabit, updateHabit, deleteHabit, createCategory } = useHabits()
  const [showHabitModal, setShowHabitModal] = useState(false)
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null)
  const [filter, setFilter] = useState<string>('all')

  const filtered = filter === 'all' ? habits : habits.filter(h => h.category_id === filter)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Habits</h1>
          <p className="text-slate-500 text-sm mt-1">{habits.length} active habit{habits.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowCategoryModal(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#2a2a3d] text-sm text-slate-400 hover:text-slate-200 hover:border-[#3a3a4d] transition-all"
          >
            <Sparkles className="w-4 h-4" />
            Category
          </button>
          <button
            onClick={() => { setEditingHabit(null); setShowHabitModal(true) }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-sm font-medium text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Habit
          </button>
        </div>
      </div>

      {/* Category filter */}
      {categories.length > 0 && (
        <div className="flex gap-2 mb-6 flex-wrap">
          <button
            onClick={() => setFilter('all')}
            className={clsx(
              'px-3 py-1.5 rounded-full text-xs font-medium transition-all',
              filter === 'all' ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30' : 'bg-[#0f0f1a] border border-[#1e1e2e] text-slate-500 hover:text-slate-300'
            )}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              className={clsx(
                'px-3 py-1.5 rounded-full text-xs font-medium transition-all border',
                filter === cat.id ? 'text-white' : 'bg-[#0f0f1a] text-slate-500 hover:text-slate-300'
              )}
              style={filter === cat.id ? { backgroundColor: cat.color + '33', borderColor: cat.color + '66', color: cat.color } : { borderColor: '#1e1e2e' }}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Habits grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-5xl mb-4">✨</div>
          <h3 className="text-lg font-semibold text-slate-300 mb-2">No habits yet</h3>
          <p className="text-slate-500 text-sm">Add your first habit to start your journey.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(habit => (
            <div
              key={habit.id}
              className="flex items-center gap-4 p-4 bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl hover:border-[#2a2a3d] transition-all group"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                style={{ backgroundColor: habit.color + '20', border: `1px solid ${habit.color}40` }}
              >
                {habit.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">{habit.name}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  {habit.category && (
                    <span className="text-xs text-slate-500">{habit.category.name}</span>
                  )}
                  <span className="text-xs text-slate-600 capitalize">{habit.frequency}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-orange-400" />
                  <span className="text-xs font-bold text-orange-400 tabular-nums">{habit.streak}d</span>
                </div>
                <span className="text-xs text-slate-600">|</span>
                <span className="text-xs text-slate-600">{habit.totalCompletions} total</span>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => { setEditingHabit(habit); setShowHabitModal(true) }}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-all"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => { if (window.confirm(`Delete "${habit.name}"?`)) deleteHabit(habit.id) }}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {showHabitModal && (
        <HabitModal
          habit={editingHabit}
          categories={categories}
          onSave={async (data) => {
            const payload = { ...data, category_id: data.category_id || null, reminder_time: data.reminder_time || null }
            if (editingHabit) {
              await updateHabit(editingHabit.id, payload)
            } else {
              await createHabit(payload)
            }
          }}
          onClose={() => { setShowHabitModal(false); setEditingHabit(null) }}
        />
      )}
      {showCategoryModal && (
        <CategoryModal
          onSave={createCategory}
          onClose={() => setShowCategoryModal(false)}
        />
      )}
    </div>
  )
}
