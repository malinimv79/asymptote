export interface Category {
  id: string
  user_id: string
  name: string
  color: string
  created_at: string
}

export interface Habit {
  id: string
  user_id: string
  name: string
  description: string | null
  category_id: string | null
  category?: Category
  color: string
  icon: string
  frequency: 'daily' | 'weekly'
  target_days: number[] // 0=Sun, 1=Mon, ..., 6=Sat (for weekly habits)
  reminder_time: string | null // "HH:MM"
  is_active: boolean
  created_at: string
}

export interface HabitCompletion {
  id: string
  habit_id: string
  date: string // YYYY-MM-DD
  completed_at: string
}

export interface JournalEntry {
  id: string
  user_id: string
  date: string // YYYY-MM-DD
  content: string
  mood: 1 | 2 | 3 | 4 | 5
  created_at: string
  updated_at: string
}

export interface HabitWithStreak extends Habit {
  completions: HabitCompletion[]
  streak: number
  longestStreak: number
  completedToday: boolean
  totalCompletions: number
}

export const MOOD_LABELS: Record<number, string> = {
  1: 'Rough',
  2: 'Low',
  3: 'Neutral',
  4: 'Good',
  5: 'Great',
}

export const MOOD_EMOJI: Record<number, string> = {
  1: '😤',
  2: '😔',
  3: '😐',
  4: '🙂',
  5: '😄',
}

export const CATEGORY_COLORS = [
  '#a855f7', // purple
  '#22d3ee', // cyan
  '#4ade80', // green
  '#fbbf24', // yellow
  '#f87171', // red
  '#fb923c', // orange
  '#60a5fa', // blue
  '#f472b6', // pink
]

export const HABIT_ICONS = [
  '🏃', '💪', '📚', '🧘', '💧', '🥗', '😴', '🎯',
  '✍️', '🎵', '🌿', '🧠', '❤️', '🔥', '⚡', '🌅',
]

export type TodoPriority = 'low' | 'medium' | 'high'

export interface Todo {
  id: string
  user_id: string
  title: string
  completed: boolean
  priority: TodoPriority
  due_date: string | null // YYYY-MM-DD
  created_at: string
}
