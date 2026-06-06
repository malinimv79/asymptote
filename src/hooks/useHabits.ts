import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { enrichHabit, toDateString } from '../lib/habits'
import type { Habit, HabitCompletion, HabitWithStreak, Category } from '../lib/types'

export function useHabits() {
  const [habits, setHabits] = useState<HabitWithStreak[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }

      const [habitsRes, completionsRes, catsRes] = await Promise.all([
        supabase
          .from('habits')
          .select('*, category:categories(*)')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .order('created_at', { ascending: true }),
        supabase
          .from('habit_completions')
          .select('*')
          .in(
            'habit_id',
            (await supabase.from('habits').select('id').eq('user_id', user.id)).data?.map(h => h.id) ?? []
          ),
        supabase
          .from('categories')
          .select('*')
          .eq('user_id', user.id)
          .order('name'),
      ])

      if (habitsRes.error) throw habitsRes.error
      if (completionsRes.error) throw completionsRes.error
      if (catsRes.error) throw catsRes.error

      const rawHabits: Habit[] = habitsRes.data ?? []
      const completions: HabitCompletion[] = completionsRes.data ?? []

      setHabits(rawHabits.map(h => enrichHabit(h, completions)))
      setCategories(catsRes.data ?? [])
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const toggleCompletion = useCallback(async (habitId: string) => {
    const today = toDateString()
    const habit = habits.find(h => h.id === habitId)
    if (!habit) return

    if (habit.completedToday) {
      await supabase
        .from('habit_completions')
        .delete()
        .eq('habit_id', habitId)
        .eq('date', today)
    } else {
      await supabase
        .from('habit_completions')
        .insert({ habit_id: habitId, date: today })
    }
    await fetchAll()
  }, [habits, fetchAll])

  const createHabit = useCallback(async (data: Partial<Habit>) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { error } = await supabase.from('habits').insert({ ...data, user_id: user.id })
    if (error) throw error
    await fetchAll()
  }, [fetchAll])

  const updateHabit = useCallback(async (id: string, data: Partial<Habit>) => {
    const { error } = await supabase.from('habits').update(data).eq('id', id)
    if (error) throw error
    await fetchAll()
  }, [fetchAll])

  const deleteHabit = useCallback(async (id: string) => {
    const { error } = await supabase.from('habits').update({ is_active: false }).eq('id', id)
    if (error) throw error
    await fetchAll()
  }, [fetchAll])

  const createCategory = useCallback(async (name: string, color: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { error } = await supabase.from('categories').insert({ name, color, user_id: user.id })
    if (error) throw error
    await fetchAll()
  }, [fetchAll])

  return {
    habits,
    categories,
    loading,
    error,
    refetch: fetchAll,
    toggleCompletion,
    createHabit,
    updateHabit,
    deleteHabit,
    createCategory,
  }
}
