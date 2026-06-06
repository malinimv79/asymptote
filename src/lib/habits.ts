import { format, subDays, parseISO, differenceInCalendarDays } from 'date-fns'
import type { HabitCompletion, HabitWithStreak, Habit } from './types'

export function toDateString(date: Date = new Date()): string {
  return format(date, 'yyyy-MM-dd')
}

export function calculateStreak(completions: HabitCompletion[]): number {
  if (completions.length === 0) return 0

  const dates = [...new Set(completions.map(c => c.date))].sort().reverse()
  const today = toDateString()
  const yesterday = toDateString(subDays(new Date(), 1))

  // Streak must include today or yesterday
  if (dates[0] !== today && dates[0] !== yesterday) return 0

  let streak = 1
  for (let i = 1; i < dates.length; i++) {
    const diff = differenceInCalendarDays(
      parseISO(dates[i - 1]),
      parseISO(dates[i])
    )
    if (diff === 1) {
      streak++
    } else {
      break
    }
  }
  return streak
}

export function calculateLongestStreak(completions: HabitCompletion[]): number {
  if (completions.length === 0) return 0
  const dates = [...new Set(completions.map(c => c.date))].sort()
  let longest = 1
  let current = 1
  for (let i = 1; i < dates.length; i++) {
    const diff = differenceInCalendarDays(parseISO(dates[i]), parseISO(dates[i - 1]))
    if (diff === 1) {
      current++
      if (current > longest) longest = current
    } else {
      current = 1
    }
  }
  return longest
}

export function enrichHabit(habit: Habit, completions: HabitCompletion[]): HabitWithStreak {
  const today = toDateString()
  const habitCompletions = completions.filter(c => c.habit_id === habit.id)
  return {
    ...habit,
    completions: habitCompletions,
    streak: calculateStreak(habitCompletions),
    longestStreak: calculateLongestStreak(habitCompletions),
    completedToday: habitCompletions.some(c => c.date === today),
    totalCompletions: habitCompletions.length,
  }
}

export function getLast30Days(): string[] {
  return Array.from({ length: 30 }, (_, i) =>
    toDateString(subDays(new Date(), 29 - i))
  )
}
