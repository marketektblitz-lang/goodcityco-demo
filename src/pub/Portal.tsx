import { Link, useParams } from 'react-router-dom'
import { FileText, CheckCircle2, Circle } from 'lucide-react'
import { useStore } from '../lib/store'
import { Badge, Progress, statusTone } from '../components/ui'
import { Logo } from './Layout'
import { burn, health, invStatus, invTotal, projectProgress } from '../lib/calc'
import { fmtDate, fmtShort, money, today } from '../lib/util'

export function Portal() {
  const { id } = useParams(); const s = useStore(); const p = s.projects.find(x => x.id === id)
  if (!p || !p.portal || !s.settings.portal.enabled) return <div className="flex min-h-screen items-center justify-center p-6 text-center"><div><h1 className="font-serif text-2xl font-semibold">This portal link is not available</h1><p className="mt-2 text-slate2">The project may not exist or the portal has been turned off.</p><Link className="btn btn-dark mt-4" to="/">Go to website</Link></div></div>
  const evs = s.events.filter(e => e.projectId === p.id && e.date >= today()).sort((a, b) => a.date.localeCompare(b.date))
  const invs = s.invoices.filter(i => i.projectId === p.id && i.status !== 'Draft').sort((a, b) => b.issue.localeCompare(a.issue))
  return (
    <div className="min-h-screen bg-mist">
      <header className="border-b border-line bg-white"><div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3"><Link to="/"><Logo /></Link><span className="text-sm text-slate2">Client project portal</span></div></header>
      <main className="mx-auto max-w-4xl space-y-5 p-4 sm:py-8">
        <div><div className="text-sm text-slate2">{p.clientOrg}</div><h1 className="font-serif text-3xl font-semibold">{p.name}</h1><div className="mt-2 flex gap-2"><Badge tone={statusTone(p.status)}>{p.status}</Badge><Badge tone={statusTone(health(s, p))}>{health(s, p)}</Badge></div></div>
        <section className="card p-5"><div className="mb-2 flex justify-between text-sm"><span className="font-medium">Overall progress</span><span>{projectProgress(p)}%</span></div><Progress pct={projectProgress(p)} /><span className="hidden">{burn(s, p)}</span>
          <ol className="mt-5 space-y-3">{p.phases.map(ph => <li key={ph.id} className="flex items-start gap-3 text-sm">{ph.pct === 100 ? <CheckCircle2 className="mt-0.5 text-coral" size={18} /> : <Circle className="mt-0.5 text-slate2" size={18} />}<div className="flex-1"><div className="font-medium">{ph.name}</div><div className="text-xs text-slate2">{fmtShort(ph.start)} – {fmtShort(ph.end)} · {ph.pct}% complete</div></div></li>)}</ol></section>
        <div className="grid gap-5 md:grid-cols-2">
          <section className="card p-5"><h2 className="mb-3 font-semibold">Upcoming meetings & hearings</h2>{evs.length ? <ul className="space-y-3 text-sm">{evs.map(e => <li key={e.id}><div className="font-medium">{e.title}</div><div className="text-xs text-slate2">{fmtDate(e.date)} · {e.time} · {e.location}</div></li>)}</ul> : <p className="text-sm text-slate2">No upcoming events scheduled.</p>}</section>
          <section className="card p-5"><h2 className="mb-3 font-semibold">Recent updates</h2><ul className="space-y-3 text-sm">{p.updates.filter(u => u.status === 'sent').map(u => <li key={u.id}><div className="font-medium">{u.subject}</div><div className="text-xs text-slate2">{fmtDate(u.date)}</div><p className="mt-1 text-slate2">{u.body}</p></li>)}</ul></section>
        </div>
        {s.settings.portal.showFiles && <section className="card p-5"><h2 className="mb-3 font-semibold">Shared deliverables</h2><ul className="divide-y divide-line text-sm">{p.files.filter(f => f.folder === 'Deliverables' || f.folder === 'Public notices').map(f => <li key={f.id} className="flex items-center gap-2 py-2"><FileText size={16} className="text-coral" />{f.name}<span className="ml-auto text-xs text-slate2">v{f.ver} · {fmtShort(f.date)}</span></li>)}</ul></section>}
        {s.settings.portal.showInvoices && <section className="card p-5"><h2 className="mb-3 font-semibold">Invoices</h2><ul className="divide-y divide-line text-sm">{invs.map(i => <li key={i.id} className="flex flex-wrap items-center gap-3 py-2.5"><span className="font-medium">{i.number}</span><span className="text-slate2">Due {fmtShort(i.due)}</span><span className="ml-auto font-medium">{money(invTotal(i))}</span><Badge tone={statusTone(invStatus(i))}>{invStatus(i)}</Badge>{i.status === 'Sent' && <Link className="btn btn-primary btn-sm" to={`/pay/${i.id}`}>Pay</Link>}</li>)}</ul></section>}
      </main>
    </div>
  )
}
