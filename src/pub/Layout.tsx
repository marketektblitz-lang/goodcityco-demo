import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, X, MapPin, Phone, Mail } from 'lucide-react'
import { useEffect } from 'react'
import { cx } from '../lib/util'

export const Logo = ({ dark }: { dark?: boolean }) => (
  <span className="flex items-center gap-2.5">
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden><rect width="32" height="32" rx="6" fill={dark ? '#fff' : '#111214'} /><path d="M8 24V12l8-5 8 5v12h-5v-7h-6v7z" fill="#DD5857" /></svg>
    <span className={cx('font-serif text-lg font-semibold leading-none', dark && 'text-white')}>Good City<span className="block text-[10px] font-sans font-medium uppercase tracking-[0.18em] opacity-70">Company</span></span>
  </span>
)
const NAV = [['/', 'Home'], ['/services', 'Services'], ['/work', 'Our work'], ['/team', 'Team'], ['/careers', 'Careers'], ['/contact', 'Contact']] as const

export default function Layout() {
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [loc.pathname])
  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-ink px-4 py-1.5 text-center text-xs text-white/80">Demo concept for Good City Company — not the live website. <Link className="underline hover:text-white" to="/login">Open the back-office demo</Link></div>
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link to="/" aria-label="Good City Company home"><Logo /></Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cx('rounded-md px-3 py-2 text-sm font-medium', isActive ? 'text-coral' : 'text-ink hover:text-coral')}>{l}</NavLink>)}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <Link to="/login" className="btn btn-ghost">Client &amp; staff login</Link>
            <Link to="/contact?topic=proposal" className="btn btn-primary">Request a proposal</Link>
          </div>
          <button className="rounded p-2 lg:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
        {open && (
          <div className="border-t border-line bg-white px-4 py-3 lg:hidden">
            {NAV.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'} className="block rounded-md px-2 py-2.5 text-base font-medium">{l}</NavLink>)}
            <div className="mt-2 flex gap-2"><Link to="/login" className="btn btn-ghost flex-1">Login</Link><Link to="/contact?topic=proposal" className="btn btn-primary flex-1">Request a proposal</Link></div>
          </div>
        )}
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="bg-ink text-white/80">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
          <div className="md:col-span-2"><Logo dark /><p className="mt-4 max-w-sm text-sm">Local government and land use consultants serving California communities and private clients since 1991. Formerly Neal Martin &amp; Associates.</p></div>
          <div className="text-sm"><div className="mb-3 font-semibold text-white">Company</div><ul className="space-y-2">{[['/services', 'Services'], ['/work', 'Our work'], ['/team', 'Team'], ['/careers', 'Careers'], ['/contact', 'Contact'], ['/privacy', 'Privacy policy']].map(([to, l]) => <li key={to}><Link className="hover:text-white" to={to}>{l}</Link></li>)}</ul></div>
          <div className="space-y-3 text-sm"><div className="font-semibold text-white">Redwood City office</div>
            <p className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-coral" />816 Hamilton Street, Third Floor, Redwood City, CA 94063</p>
            <p className="flex gap-2"><Phone size={16} className="mt-0.5 shrink-0 text-coral" /><a href="tel:6503330248" className="hover:text-white">650.333.0248</a> · <a href="tel:4158458344" className="hover:text-white">415.845.8344</a></p>
            <p className="flex gap-2"><Mail size={16} className="mt-0.5 shrink-0 text-coral" /><Link to="/contact" className="hover:text-white">Send a message</Link></p></div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs">© 2019 – 2026 Good City Company. All rights reserved. Demo concept.</div>
      </footer>
    </div>
  )
}
