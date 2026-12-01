import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Target, FolderKanban, CalendarDays, Clock, FileSpreadsheet, Receipt, Home, Users, BarChart3, UserCog, Settings, Plus, Menu, X, LogOut, ExternalLink } from 'lucide-react'
import { isAuthed, useStore } from '../lib/store'
import { Logo } from '../pub/Layout'
import { Avatar } from '../components/ui'
import { cx } from '../lib/util'

const NAV = [
  ['/app', 'Dashboard', LayoutDashboard], ['/app/pipeline', 'Pipeline', Target], ['/app/projects', 'Projects', FolderKanban], ['/app/calendar', 'Calendar', CalendarDays],
  ['/app/time', 'Timesheets', Clock], ['/app/estimates', 'Fee estimates', FileSpreadsheet], ['/app/invoices', 'Invoices', Receipt], ['/app/housing', 'Housing programs', Home],
  ['/app/contacts', 'Contacts', Users], ['/app/reports', 'Reports', BarChart3], ['/app/team', 'Team & capacity', UserCog], ['/app/settings', 'Settings', Settings],
] as const

export default function AppLayout() {
  const [open, setOpen] = useState(false); const [plus, setPlus] = useState(false)
  const loc = useLocation(); const nav = useNavigate(); const { settings } = useStore()
  useEffect(() => { setOpen(false); setPlus(false); window.scrollTo(0, 0) }, [loc.pathname, loc.search])
  if (!isAuthed()) return <Navigate to="/login" replace />
  const go = (p: string) => { setPlus(false); nav(p) }
  const Side = (
    <div className="flex h-full flex-col bg-ink text-white/80">
      <div className="px-4 py-4"><Link to="/app"><Logo dark /></Link></div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-4" aria-label="Back office">
        {NAV.map(([to, label, I]) => <NavLink key={to} to={to} end={to === '/app'} className={({ isActive }) => cx('flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium', isActive ? 'bg-coral text-white' : 'hover:bg-white/10')}><I size={17} />{label}</NavLink>)}
      </nav>
      <div className="space-y-1 border-t border-white/10 p-3 text-sm">
        <Link to="/" className="flex items-center gap-2 rounded px-2 py-2 hover:bg-white/10"><ExternalLink size={15} />View public site</Link>
        <button onClick={() => { localStorage.removeItem('gcc-auth'); nav('/login') }} className="flex w-full items-center gap-2 rounded px-2 py-2 hover:bg-white/10"><LogOut size={15} />Sign out</button>
      </div>
    </div>
  )
  return (
    <div className="min-h-screen bg-mist">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 lg:block">{Side}</aside>
      {open && <div className="fixed inset-0 z-40 lg:hidden"><div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} /><div className="absolute inset-y-0 left-0 w-64">{Side}</div></div>}
      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-white px-4">
          <button className="rounded p-2 lg:hidden" aria-label="Open menu" onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
          <div className="hidden text-sm text-slate2 lg:block">{settings.company.name} · <span className="rounded bg-coral-lt px-1.5 py-0.5 text-xs font-medium text-coral-dk">Demo data</span></div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button className="btn btn-primary btn-sm" onClick={() => setPlus(!plus)} aria-haspopup="menu"><Plus size={14} />New</button>
              {plus && <div role="menu" className="absolute right-0 mt-2 w-52 overflow-hidden rounded-lg border border-line bg-white py-1 shadow-lg">
                {[['Lead / pursuit', '/app/pipeline?new=1'], ['Project', '/app/projects?new=1'], ['Contact', '/app/contacts?new=1'], ['Calendar event', '/app/calendar?new=1'], ['Fee estimate', '/app/estimates?new=1'], ['Invoice', '/app/invoices?new=1']].map(([l, p]) => <button key={l} role="menuitem" className="block w-full px-4 py-2 text-left text-sm hover:bg-mist" onClick={() => go(p)}>{l}</button>)}
              </div>}
            </div>
            <div className="flex items-center gap-2"><Avatar name={settings.userName} /><span className="hidden text-sm font-medium sm:inline">{settings.userName}</span></div>
          </div>
        </header>
        <main className="mx-auto max-w-[1400px] p-4 sm:p-6"><Outlet /></main>
      </div>
    </div>
  )
}
