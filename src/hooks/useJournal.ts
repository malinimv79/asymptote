import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { toDateString } from '../lib/habits'
import type { JournalEntry } from '../lib/types'

export function useJournal(date?: string) {
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [todayEntry, setTodayEntry] = useState<JournalEntry | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchEntries = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }

      const { data, error } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false })
        .limit(90)

      if (error) throw error
      setEntries(data ?? [])
      setTodayEntry(data?.find(e => e.date === (date ?? toDateString())) ?? null)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [date])

  useEffect(() => { fetchEntries() }, [fetchEntries])

  const saveEntry = useCallback(async (content: string, mood: number, entryDate?: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const targetDate = entryDate ?? toDateString()
    const { error } = await supabase
      .from('journal_entries')
      .upsert(
        { user_id: user.id, date: targetDate, content, mood, updated_at: new Date().toISOString() },
        { onConflict: 'user_id,date' }
      )
    if (error) throw error
    await fetchEntries()
  }, [fetchEntries])

  const deleteEntry = useCallback(async (id: string) => {
    const { error } = await supabase.from('journal_entries').delete().eq('id', id)
    if (error) throw error
    await fetchEntries()
  }, [fetchEntries])

  return { entries, todayEntry, loading, error, saveEntry, deleteEntry, refetch: fetchEntries }
}
