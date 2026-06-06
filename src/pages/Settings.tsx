import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Bell, BellOff, Infinity } from 'lucide-react'

export default function Settings() {
  const [notifEnabled, setNotifEnabled] = useState(Notification.permission === 'granted')
  const [loggingOut, setLoggingOut] = useState(false)

  const requestNotifications = async () => {
    const perm = await Notification.requestPermission()
    setNotifEnabled(perm === 'granted')
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    await supabase.auth.signOut()
    setLoggingOut(false)
  }

  return (
    <div className="p-8 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-100 mb-8">Settings</h1>

      <div className="space-y-4">
        {/* Notifications */}
        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-slate-200">Browser Notifications</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {notifEnabled ? 'Notifications are enabled' : 'Enable to receive habit reminders'}
              </p>
            </div>
            <button
              onClick={requestNotifications}
              disabled={notifEnabled}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#2a2a3d] text-xs font-medium text-slate-400 hover:text-slate-200 disabled:opacity-50 transition-all"
            >
              {notifEnabled ? <Bell className="w-3.5 h-3.5 text-green-400" /> : <BellOff className="w-3.5 h-3.5" />}
              {notifEnabled ? 'Enabled' : 'Enable'}
            </button>
          </div>
        </div>

        {/* About */}
        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-600/20 border border-purple-500/30">
              <Infinity className="w-4 h-4 text-purple-400" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-200">Asymptote</h3>
              <p className="text-xs text-slate-500">v1.0.0</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            An asymptote is a curve that continually approaches a line but never quite reaches it.
            Self-improvement is the same — always closing the gap, never truly done.
          </p>
        </div>

        {/* Account */}
        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded-xl p-5">
          <h3 className="text-sm font-medium text-slate-200 mb-3">Account</h3>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="px-4 py-2 rounded-lg bg-red-600/20 border border-red-500/30 text-red-400 hover:bg-red-600/30 text-sm font-medium transition-all disabled:opacity-50"
          >
            {loggingOut ? 'Signing out...' : 'Sign Out'}
          </button>
        </div>
      </div>
    </div>
  )
}
