import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useStore, update } from '../lib/store'
import type { EventKind, EventItem } from '../lib/types'
import { Badge, Confirm, Field, Modal, PageHeader, useToast, statusTone } from '../components/ui'
import { cx, fmtDate, fromISO, pad, toISO, today, uid, monthLabel } from '../lib/util'
import { invStatus } from '../lib/calc'

const KINDS: EventKind[] = ['Hearing', 'Workshop', 'Deadline', 'Milestone', 'Meeting']
type Ev = { id: string; title: string; date: string; kind: EventKind; time?: string; href?: string; ev?: EventItem }
export default function Calendar() {
  const s = useStore(); const nav = useNavigate(); const [sp, setSp] = useSearchParams(); const [cur, setCur] = useState(() => { const d = new Date(); d.setDate(1); return d })
  const [on, setOn] = useState<Record<string, boolean>>(Object.fromEntries(KINDS.map(k => [k, true])))
  const [confirmDel, setConfirmDel] = useState(false)
  const events: Ev[] = useMemo(() => [
    ...s.events.map(e => ({ id: e.id, title: e.title, date: e.date, kind: e.kind, time: e.time, ev: e })),
    ...s.leads.filter(l => l.dueDate && !['Won', 'Lost'].includes(l.stage)).map(l => ({ id: 'ld' + l.id, title: `Proposal due: ${l.title}`, date: l.dueDate, kind: 'Deadline' as EventKind, href: `/app/pipeline?lead=${l.id}` })),
    ...s.invoices.filter(i => i.status === 'Sent').map(i => ({ id: 'iv' + i.id, title: `Invoice ${i.number} due`, date: i.due, kind: 'Deadline' as EventKind, href: `/app/invoices/${i.id}` })),
  ].filter(e => on[e.kind]), [s, on])
  const y = cur.getFullYear(), m = cur.getMonth(); const first = new Date(y, m, 1); const startOffset = first.getDay(); const days = new Date(y, m + 1, 0).getDate()
  const cells = Array.from({ length: Math.ceil((startOffset + days) / 7) * 7 }, (_, i) => { const d = i - startOffset + 1; return d >= 1 && d <= days ? `${y}-${pad(m + 1)}-${pad(d)}` : null })
  const monthEvents = events.filter(e => e.date.startsWith(`${y}-${pad(m + 1)}`)).sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''))
  const sel = s.events.find(e => e.id === sp.get('event'))
  const click = (e: Ev) => e.href ? nav(e.href) : setSp({ event: e.id })
  return (
    <div>
      <PageHeader title="Calendar" sub="Hearings, workshops, milestones and deadlines across all projects." actions={<button className="btn btn-primary" onClick={() => setSp({ new: '1' })}><Plus size={16} />New event</button>} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2"><button aria-label="Previous month" className="btn btn-ghost btn-sm" onClick={() => setCur(new Date(y, m - 1, 1))}><ChevronLeft size={16} /></button><div className="w-44 text-center font-serif text-lg font-semibold">{cur.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</div><button aria-label="Next month" className="btn btn-ghost btn-sm" onClick={() => setCur(new Date(y, m + 1, 1))}><ChevronRight size={16} /></button><button className="btn btn-ghost btn-sm" onClick={() => { const d = new Date(); d.setDate(1); setCur(d) }}>Today</button></div>
        <div className="flex flex-wrap gap-2">{KINDS.map(k => <button key={k} onClick={() => setOn({ ...on, [k]: !on[k] })} className={cx('rounded-full border px-3 py-1 text-xs font-medium', on[k] ? 'border-ink bg-ink text-white' : 'border-line bg-white text-slate2')}>{k}</button>)}</div>
      </div>
      <div className="card hidden overflow-hidden md:block">
        <div className="grid grid-cols-7 border-b border-line bg-mist text-xs font-medium text-slate2">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d} className="px-2 py-2">{d}</div>)}</div>
        <div className="grid grid-cols-7">{cells.map((d, i) => (
          <div key={i} className={cx('min-h-28 border-b border-r border-line p-1.5', !d && 'bg-mist/50', d === today() && 'bg-coral-lt/40')}>
            {d && <><div className={cx('mb-1 text-xs', d === today() ? 'font-bold text-coral' : 'text-slate2')}>{fromISO(d).getDate()}</div>
              <div className="space-y-1">{events.filter(e => e.date === d).slice(0, 3).map(e => <button key={e.id} onClick={() => click(e)} className={cx('block w-full truncate rounded px-1.5 py-0.5 text-left text-[11px] font-medium', e.kind === 'Hearing' ? 'bg-coral text-white' : e.kind === 'Deadline' ? 'bg-red-50 text-red-700' : e.kind === 'Workshop' ? 'bg-sky-50 text-sky-700' : e.kind === 'Milestone' ? 'bg-emerald-50 text-emerald-700' : 'bg-mist text-ink')}>{e.time ? e.time.replace(':00', '').replace(' ', '') + ' ' : ''}{e.title}</button>)}
                {events.filter(e => e.date === d).length > 3 && <div className="px-1 text-[11px] text-slate2">+{events.filter(e => e.date === d).length - 3} more</div>}</div></>}
          </div>))}</div>
      </div>
      <div className="space-y-2 md:hidden">{monthEvents.map(e => <button key={e.id} onClick={() => click(e)} className="card flex w-full items-center gap-3 p-3 text-left"><div className="w-12 shrink-0 rounded-md bg-mist py-1 text-center text-xs"><div className="font-semibold">{fromISO(e.date).getDate()}</div><div className="text-slate2">{fromISO(e.date).toLocaleDateString('en-US', { month: 'short' })}</div></div><div className="min-w-0"><div className="truncate text-sm font-medium">{e.title}</div><div className="mt-0.5 flex gap-2"><Badge tone={statusTone(e.kind)}>{e.kind}</Badge><span className="text-xs text-slate2">{e.time}</span></div></div></button>)}</div>
      {sel && <Modal title={sel.title} onClose={() => setSp({})} footer={<><button className="btn btn-ghost" onClick={() => setConfirmDel(true)}>Delete</button>{sel.projectId && <Link className="btn btn-dark" to={`/app/projects/${sel.projectId}`}>Open project</Link>}</>}>
        <div className="mb-3 flex gap-2"><Badge tone={statusTone(sel.kind)}>{sel.kind}</Badge><span className="text-sm text-slate2">{fmtDate(sel.date)} · {sel.time}</span></div>
        <div className="grid gap-3 sm:grid-cols-2"><Field label="Title" className="sm:col-span-2"><input className="inp" value={sel.title} onChange={e => update(st => { st.events.find(x => x.id === sel.id)!.title = e.target.value })} /></Field>
          <Field label="Date"><input type="date" className="inp" value={sel.date} onChange={e => update(st => { st.events.find(x => x.id === sel.id)!.date = e.target.value })} /></Field>
          <Field label="Time"><input className="inp" value={sel.time} onChange={e => update(st => { st.events.find(x => x.id === sel.id)!.time = e.target.value })} /></Field>
          <Field label="Location" className="sm:col-span-2"><input className="inp" value={sel.location} onChange={e => update(st => { st.events.find(x => x.id === sel.id)!.location = e.target.value })} /></Field>
          <Field label="Notes" className="sm:col-span-2"><textarea rows={3} className="inp" value={sel.notes} onChange={e => update(st => { st.events.find(x => x.id === sel.id)!.notes = e.target.value })} /></Field></div>
        {confirmDel && <Confirm title="Delete event?" body="This removes the event from the calendar." confirmLabel="Delete" onClose={() => setConfirmDel(false)} onConfirm={() => { update(st => { st.events = st.events.filter(x => x.id !== sel.id) }); setSp({}) }} />}</Modal>}
      {sp.get('new') && <NewEvent onClose={() => setSp({})} />}
    </div>
  )
}
function NewEvent({ onClose }: { onClose: () => void }) {
  const s = useStore(); const toast = useToast(); const [f, setF] = useState({ title: '', date: today(), time: '10:00 AM', kind: 'Meeting' as EventKind, projectId: '', location: '', notes: '' })
  return <Modal title="New calendar event" onClose={onClose} footer={<><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button form="ne" className="btn btn-primary">Add event</button></>}>
    <form id="ne" className="grid gap-3 sm:grid-cols-2" onSubmit={e => { e.preventDefault(); update(st => { st.events.push({ id: uid(), ...f, projectId: f.projectId || undefined }) }); toast('Event added'); onClose() }}>
      <Field label="Title *" className="sm:col-span-2"><input required className="inp" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></Field>
      <Field label="Type"><select className="inp" value={f.kind} onChange={e => setF({ ...f, kind: e.target.value as EventKind })}>{KINDS.map(k => <option key={k}>{k}</option>)}</select></Field>
      <Field label="Project"><select className="inp" value={f.projectId} onChange={e => setF({ ...f, projectId: e.target.value })}><option value="">None</option>{s.projects.map(p => <option key={p.id} value={p.id}>{p.code}</option>)}</select></Field>
      <Field label="Date"><input type="date" required className="inp" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></Field>
      <Field label="Time"><input className="inp" value={f.time} onChange={e => setF({ ...f, time: e.target.value })} /></Field>
      <Field label="Location" className="sm:col-span-2"><input className="inp" value={f.location} onChange={e => setF({ ...f, location: e.target.value })} /></Field></form></Modal>
}
