import { useState } from 'react'
import { format, parseISO, subDays } from 'date-fns'
import { ChevronLeft, ChevronRight, Save, Trash2 } from 'lucide-react'
import clsx from 'clsx'
import { useJournal } from '../hooks/useJournal'
import { MOOD_EMOJI, MOOD_LABELS } from '../lib/types'
import { toDateString } from '../lib/habits'

const MOODS = [1, 2, 3, 4, 5] as const

export default function Journal() {
  const [selectedDate, setSelectedDate] = useState(toDateString())
  const { entries, todayEntry, loading, saveEntry, deleteEntry } = useJournal(selectedDate)
  const [content, setContent] = useState('')
  const [mood, setMood] = useState<number>(3)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const selectedEntry = entries.find(e => e.date === selectedDate)
  const isToday = selectedDate === toDateString()

  const handleDateChange = (delta: number) => {
    const date = parseISO(selectedDate)
    const newDate = subDays(date, -delta)
    setSelectedDate(toDateString(newDate))
    const entry = entries.find(e => e.date === toDateString(newDate))
    setContent(entry?.content ?? '')
    setMood(entry?.mood ?? 3)
  }

  const handleSelectEntry = (entry: typeof selectedEntry) => {
    if (!entry) return
    setSelectedDate(entry.date)
    setContent(entry.content)
    setMood(entry.mood)
  }

  const handleSave = async () => {
    if (!content.trim()) return
    setSaving(true)
    try {
      await saveEntry(content, mood, selectedDate)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  // Pre-fill editor when switching dates
  const editorContent = selectedEntry ? (content || selectedEntry.content) : content
  const editorMood = selectedEntry ? (mood || selectedEntry.mood) : mood

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex h-full">
      {/* Entry list sidebar */}
      <div className="w-56 border-r border-[#1e1e2e] bg-[#0a0a14] overflow-y-auto shrink-0 p-3">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-2 mb-3">Recent</p>
        {entries.length === 0 && (
          <p className="text-xs text-slate-600 px-2">No entries yet.</p>
        )}
        {entries.map(entry => (
          <button
            key={entry.id}
            onClick={() => handleSelectEntry(entry)}
            className={clsx(
              'w-full text-left px-3 py-2.5 rounded-lg mb-1 transition-all',
              entry.date === selectedDate
                ? 'bg-purple-600/15 border border-purple-500/20'
                : 'hover:bg-white/5'
            )}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-300">
                {format(parseISO(entry.date), 'MMM d')}
              </p>
              <span className="text-sm">{MOOD_EMOJI[entry.mood]}</span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5 truncate">{entry.content.slice(0, 40)}</p>
          </button>
        ))}
      </div>

      {/* Editor */}
      <div className="flex-1 flex flex-col p-8 max-w-2xl">
        {/* Date nav */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleDateChange(-1)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-100">
                {isToday ? 'Today' : format(parseISO(selectedDate), 'EEEE')}
              </h1>
              <p className="text-xs text-slate-500">{format(parseISO(selectedDate), 'MMMM d, yyyy')}</p>
            </div>
            <button
              onClick={() => handleDateChange(1)}
              disabled={isToday}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-all disabled:opacity-30"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {selectedEntry && (
            <button
              onClick={() => { if (window.confirm('Delete this entry?')) deleteEntry(selectedEntry.id) }}
              className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Mood selector */}
        <div className="mb-5">
          <p className="text-xs font-medium text-slate-500 mb-2">How are you feeling?</p>
          <div className="flex gap-2">
            {MOODS.map(m => (
              <button
                key={m}
                onClick={() => setMood(m)}
                className={clsx(
                  'flex flex-col items-center gap-1 px-3 py-2 rounded-xl border text-sm transition-all',
                  editorMood === m
                    ? 'bg-purple-600/20 border-purple-500/40 text-purple-300'
                    : 'bg-[#0f0f1a] border-[#1e1e2e] text-slate-500 hover:border-[#2a2a3d] hover:text-slate-300'
                )}
              >
                <span className="text-xl">{MOOD_EMOJI[m]}</span>
                <span className="text-[10px]">{MOOD_LABELS[m]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Text area */}
        <div className="flex-1 flex flex-col">
          <textarea
            value={editorContent}
            onChange={e => setContent(e.target.value)}
            placeholder={`What's on your mind today? Reflect on your habits, wins, and challenges...`}
            className="flex-1 w-full bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-purple-500/40 resize-none transition-colors leading-relaxed min-h-64"
          />
          <div className="flex items-center justify-between mt-3">
            <p className="text-xs text-slate-600">
              {editorContent.length} characters
            </p>
            <button
              onClick={handleSave}
              disabled={saving || !editorContent.trim()}
              className={clsx(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                saved
                  ? 'bg-green-600/20 border border-green-500/30 text-green-400'
                  : 'bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white'
              )}
            >
              <Save className="w-4 h-4" />
              {saved ? 'Saved!' : saving ? 'Saving...' : 'Save Entry'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
