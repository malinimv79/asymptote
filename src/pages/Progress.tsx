import { useMemo } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell,
} from 'recharts'
import { format, parseISO, subDays } from 'date-fns'
import { Flame, TrendingUp, Award, Target } from 'lucide-react'
import { useHabits } from '../hooks/useHabits'
import { useJournal } from '../hooks/useJournal'
import { getLast30Days, toDateString } from '../lib/habits'
import { MOOD_EMOJI } from '../lib/types'

function StatCard({ icon: Icon, label, value, sub, color = 'text-purple-400' }: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string | number
  sub?: string
  color?: string
}) {
  return (
    <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="text-xs text-slate-500 uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-2xl font-bold text-slate-100 tabular-nums">{value}</p>
      {sub && <p className="text-xs text-slate-600 mt-1">{sub}</p>}
    </div>
  )
}

export default function Progress() {
  const { habits, loading } = useHabits()
  const { entries } = useJournal()

  const last30 = getLast30Days()

  const completionData = useMemo(() => {
    return last30.map(date => {
      const total = habits.length
      const done = habits.filter(h => h.completions.some(c => c.date === date)).length
      return {
        date,
        label: format(parseISO(date), 'MMM d'),
        completed: done,
        total,
        rate: total > 0 ? Math.round((done / total) * 100) : 0,
      }
    })
  }, [habits, last30])

  const moodData = useMemo(() => {
    return last30.map(date => {
      const entry = entries.find(e => e.date === date)
      return { date, label: format(parseISO(date), 'MMM d'), mood: entry?.mood ?? null }
    }).filter(d => d.mood !== null)
  }, [entries, last30])

  const totalCompletions = habits.reduce((s, h) => s + h.totalCompletions, 0)
  const bestStreak = habits.reduce((m, h) => Math.max(m, h.longestStreak), 0)
  const avgCompletion = completionData.length > 0
    ? Math.round(completionData.reduce((s, d) => s + d.rate, 0) / completionData.length)
    : 0
  const avgMood = moodData.length > 0
    ? (moodData.reduce((s, d) => s + (d.mood ?? 0), 0) / moodData.length).toFixed(1)
    : '–'

  const habitBarData = habits.map(h => ({
    name: `${h.icon} ${h.name}`,
    completions: h.totalCompletions,
    streak: h.streak,
    color: h.color,
  }))

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Progress</h1>
        <p className="text-slate-500 text-sm mt-1">Your asymptote — always getting closer.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Target} label="Avg Completion" value={`${avgCompletion}%`} sub="last 30 days" />
        <StatCard icon={Flame} label="Best Streak" value={`${bestStreak}d`} sub="across all habits" color="text-orange-400" />
        <StatCard icon={TrendingUp} label="Total Checks" value={totalCompletions} sub="all time" color="text-cyan-400" />
        <StatCard icon={Award} label="Avg Mood" value={avgMood !== '–' ? `${avgMood} ${MOOD_EMOJI[Math.round(Number(avgMood))]}` : '–'} sub="last 30 days" color="text-yellow-400" />
      </div>

      {/* Completion rate chart */}
      <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-5">
        <h2 className="text-sm font-semibold text-slate-300 mb-4">Daily Completion Rate — Last 30 Days</h2>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={completionData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="cgradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
            <XAxis dataKey="label" tick={{ fill: '#475569', fontSize: 11 }} tickLine={false} axisLine={false} interval={4} />
            <YAxis tick={{ fill: '#475569', fontSize: 11 }} tickLine={false} axisLine={false} domain={[0, 100]} tickFormatter={v => `${v}%`} />
            <Tooltip
              contentStyle={{ background: '#161625', border: '1px solid #2a2a3d', borderRadius: '8px', fontSize: '12px' }}
              labelStyle={{ color: '#94a3b8' }}
              itemStyle={{ color: '#a855f7' }}
              formatter={(v: number) => [`${v}%`, 'Completion']}
            />
            <Area type="monotone" dataKey="rate" stroke="#a855f7" strokeWidth={2} fill="url(#cgradient)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Mood chart */}
      {moodData.length > 0 && (
        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-300 mb-4">Mood Trend — Last 30 Days</h2>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={moodData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="mgradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
              <XAxis dataKey="label" tick={{ fill: '#475569', fontSize: 11 }} tickLine={false} axisLine={false} interval={4} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} tickLine={false} axisLine={false} domain={[1, 5]} ticks={[1,2,3,4,5]} />
              <Tooltip
                contentStyle={{ background: '#161625', border: '1px solid #2a2a3d', borderRadius: '8px', fontSize: '12px' }}
                labelStyle={{ color: '#94a3b8' }}
                itemStyle={{ color: '#22d3ee' }}
                formatter={(v: number) => [v, 'Mood']}
              />
              <Area type="monotone" dataKey="mood" stroke="#22d3ee" strokeWidth={2} fill="url(#mgradient)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Per-habit bars */}
      {habitBarData.length > 0 && (
        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-300 mb-4">All-Time Completions per Habit</h2>
          <ResponsiveContainer width="100%" height={Math.max(120, habitBarData.length * 40)}>
            <BarChart data={habitBarData} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#475569', fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} width={140} />
              <Tooltip
                contentStyle={{ background: '#161625', border: '1px solid #2a2a3d', borderRadius: '8px', fontSize: '12px' }}
                cursor={{ fill: 'rgba(168,85,247,0.05)' }}
              />
              <Bar dataKey="completions" radius={[0, 4, 4, 0]}>
                {habitBarData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
