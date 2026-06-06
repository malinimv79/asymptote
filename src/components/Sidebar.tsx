import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  CheckSquare,
  ListTodo,
  BookOpen,
  TrendingUp,
  Calendar,
  Settings,
  Infinity,
} from 'lucide-react'
import clsx from 'clsx'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/habits', label: 'Habits', icon: CheckSquare },
  { to: '/todos', label: 'Todos', icon: ListTodo },
  { to: '/journal', label: 'Journal', icon: BookOpen },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
  { to: '/review', label: 'Review', icon: Calendar },
]

export default function Sidebar() {
  return (
    <aside className="flex flex-col w-60 min-h-screen bg-[#0f0f1a] border-r border-[#1e1e2e] shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-[#1e1e2e]">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-600/20 border border-purple-500/30">
          <Infinity className="w-4 h-4 text-purple-400" />
        </div>
        <span className="text-base font-semibold tracking-wide text-slate-100">
          Asymptote
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                isActive
                  ? 'bg-purple-600/20 text-purple-300 border border-purple-500/25'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              )
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-4">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
              isActive
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/25'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            )
          }
        >
          <Settings className="w-4 h-4 shrink-0" />
          Settings
        </NavLink>
        <p className="mt-4 px-3 text-[11px] text-slate-600">
          Always approaching your best self.
        </p>
      </div>
    </aside>
  )
}
