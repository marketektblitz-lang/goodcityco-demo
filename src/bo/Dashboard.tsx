import { Link, useNavigate } from 'react-router-dom'
import { useStore, update } from '../lib/store'
import { Badge, Progress, Stat, statusTone, Avatar } from '../components/ui'
import { burn, health, invStatus, invTotal, pipelineWeighted, projectProgress, projectUnbilled, utilization, clockLeft } from '../lib/calc'
import { addDays, fmtShort, money, today, mondayOf, fmtDate } from '../lib/util'

export default function Dashboard() {
  const s = useStore(); const nav = useNavigate(); const t = today()
  const active = s.projects.filter(p => p.status === 'Active')
  const wip = s.projects.reduce((a, p) => a + projectUnbilled(s, p.id), 0)
  const ar = s.invoices.filter(i => ['Sent'].includes(i.status)).reduce((a, i) => a + invTotal(i), 0)
  const overdue = s.invoices.filter(i => invStatus(i) === 'Overdue')
  const util = utilization(s, addDays(mondayOf(t), -28), addDays(mondayOf(t), -1))
  const upcoming = [...s.events].filter(e => e.date >= t).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6)
  const attention = active.filter(p => health(s, p) !== 'On track')
  const clocks = s.projects.flatMap(p => p.clocks.map(c => ({ p, c, left: clockLeft(c) }))).filter(x => x.left >= 0 && x.p.status === 'Active').sort((a, b) => a.left - b.left).slice(0, 5)
  const tasks = s.projects.flatMap(p => p.tasks.filter(x => x.assigneeId === 's1' && x.status !== 'done').map(x => ({ p, x }))).sort((a, b) => a.x.due.localeCompare(b.x.due)).slice(0, 6)
  const due = s.leads.filter(l => l.dueDate && l.dueDate >= t && !['Won', 'Lost'].includes(l.stage)).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 4)
  const feed = [...s.activity].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6)
  const newLeads = s.leads.filter(l => l.stage === 'New inquiry')
  return (
    <div>
      <div className="mb-5"><h1 className="font-serif text-2xl font-semibold sm:text-3xl">Good morning, {s.settings.userName.split(' ')[0]}</h1><p className="text-sm text-slate2">{fmtDate(t)} · {upcoming.length} upcoming events · {newLeads.length} new inquiries waiting</p></div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <Stat label="Active projects" value={active.length} sub="View all" onClick={() => nav('/app/projects')} />
        <Stat label="Weighted pipeline" value={money(pipelineWeighted(s))} sub={`${s.leads.filter(l => !['Won', 'Lost'].includes(l.stage)).length} open pursuits`} onClick={() => nav('/app/pipeline')} />
        <Stat label="Unbilled WIP" value={money(wip)} sub="Ready to invoice" onClick={() => nav('/app/invoices?new=1')} />
        <Stat label="Receivables" value={money(ar)} sub={`${overdue.length} overdue`} onClick={() => nav('/app/invoices')} />
        <Stat label="Utilization (4 wk)" value={`${util}%`} sub="Target 75–85%" onClick={() => nav('/app/team')} />
        <Stat label="New inquiries" value={newLeads.length} sub="From website & referrals" onClick={() => nav('/app/pipeline')} />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <section className="card p-4 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Projects needing attention</h2><Link to="/app/projects" className="text-sm font-medium text-coral">All projects</Link></div>
          <div className="divide-y divide-line">{attention.map(p => (
            <Link key={p.id} to={`/app/projects/${p.id}`} className="flex flex-wrap items-center gap-3 py-3 hover:bg-mist/60">
              <div className="min-w-0 flex-1"><div className="truncate font-medium">{p.name}</div><div className="text-xs text-slate2">{p.clientOrg}</div></div>
              <div className="w-40 text-xs"><div className="mb-1 flex justify-between"><span>Budget used {burn(s, p)}%</span><span>Done {projectProgress(p)}%</span></div><Progress pct={burn(s, p)} tone={health(s, p) === 'At risk' ? 'red' : 'amber'} /></div>
              <Badge tone={statusTone(health(s, p))}>{health(s, p)}</Badge>
            </Link>))}</div>
        </section>
        <section className="card p-4">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Upcoming hearings & deadlines</h2><Link to="/app/calendar" className="text-sm font-medium text-coral">Calendar</Link></div>
          <ul className="space-y-3">{upcoming.map(e => <li key={e.id}><Link to={`/app/calendar?event=${e.id}`} className="flex gap-3 hover:opacity-80"><div className="w-12 shrink-0 rounded-md bg-mist py-1 text-center text-xs"><div className="font-semibold">{fmtShort(e.date).split(' ')[1]}</div><div className="text-slate2">{fmtShort(e.date).split(' ')[0]}</div></div><div className="min-w-0"><div className="truncate text-sm font-medium">{e.title}</div><div className="mt-0.5"><Badge tone={statusTone(e.kind)}>{e.kind}</Badge> <span className="text-xs text-slate2">{e.time}</span></div></div></Link></li>)}</ul>
        </section>
        <section className="card p-4">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Proposals due</h2><Link to="/app/pipeline" className="text-sm font-medium text-coral">Pipeline</Link></div>
          <ul className="divide-y divide-line">{due.map(l => <li key={l.id}><Link to={`/app/pipeline?lead=${l.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:bg-mist/60"><div className="min-w-0"><div className="truncate text-sm font-medium">{l.title}</div><div className="text-xs text-slate2">{l.org} · {l.source}</div></div><Badge tone="red">{fmtShort(l.dueDate)}</Badge></Link></li>)}</ul>
        </section>
        <section className="card p-4">
          <div className="mb-3 font-semibold">Review clocks & statutory deadlines</div>
          <ul className="space-y-3">{clocks.map(({ p, c, left }) => <li key={c.id}><Link to={`/app/projects/${p.id}`} className="block hover:opacity-80"><div className="flex justify-between text-sm"><span className="truncate pr-2 font-medium">{c.label}</span><span className={left <= 14 ? 'font-semibold text-red-600' : 'text-slate2'}>{left} days</span></div><div className="mb-1 text-xs text-slate2">{p.name}</div><Progress pct={((c.days - left) / c.days) * 100} tone={left <= 14 ? 'red' : 'dark'} /></Link></li>)}</ul>
        </section>
        <section className="card p-4">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">My tasks</h2><span className="text-xs text-slate2">Tick to complete</span></div>
          <ul className="space-y-2">{tasks.map(({ p, x }) => (
            <li key={x.id} className="flex items-start gap-3"><input type="checkbox" className="mt-1 h-4 w-4 accent-[#dd5857]" aria-label={`Complete ${x.title}`} checked={false} onChange={() => update(st => { st.projects.find(q => q.id === p.id)!.tasks.find(q => q.id === x.id)!.status = 'done' })} />
              <div className="min-w-0 text-sm"><div className="truncate font-medium">{x.title}</div><Link to={`/app/projects/${p.id}`} className="text-xs text-slate2 hover:text-coral">{p.code} · due {fmtShort(x.due)}</Link></div></li>))}</ul>
        </section>
        <section className="card p-4 lg:col-span-3">
          <h2 className="mb-3 font-semibold">Recent activity</h2>
          <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">{feed.map(a => <li key={a.id} className="flex gap-3 text-sm"><Avatar name={a.by} /><div><div>{a.text}</div><div className="text-xs text-slate2">{a.by} · {fmtShort(a.date)}</div></div></li>)}</ul>
        </section>
      </div>
    </div>
  )
}
