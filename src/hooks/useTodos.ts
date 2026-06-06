import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { Todo, TodoPriority } from '../lib/types'

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTodos = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }

      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true })

      if (error) throw error
      setTodos(data ?? [])
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchTodos() }, [fetchTodos])

  const createTodo = useCallback(async (title: string, priority: TodoPriority = 'medium', due_date?: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { error } = await supabase.from('todos').insert({
      user_id: user.id,
      title,
      priority,
      due_date: due_date || null,
    })
    if (error) throw error
    await fetchTodos()
  }, [fetchTodos])

  const toggleTodo = useCallback(async (id: string, completed: boolean) => {
    const { error } = await supabase.from('todos').update({ completed }).eq('id', id)
    if (error) throw error
    await fetchTodos()
  }, [fetchTodos])

  const updateTodo = useCallback(async (id: string, data: Partial<Pick<Todo, 'title' | 'priority' | 'due_date'>>) => {
    const { error } = await supabase.from('todos').update(data).eq('id', id)
    if (error) throw error
    await fetchTodos()
  }, [fetchTodos])

  const deleteTodo = useCallback(async (id: string) => {
    const { error } = await supabase.from('todos').delete().eq('id', id)
    if (error) throw error
    await fetchTodos()
  }, [fetchTodos])

  return { todos, loading, error, createTodo, toggleTodo, updateTodo, deleteTodo, refetch: fetchTodos }
}
