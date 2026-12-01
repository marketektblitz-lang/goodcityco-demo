import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ExternalLink, Link2, Plus, Upload, FileText, Send } from 'lucide-react'
import { useStore, update } from '../lib/store'
import type { Project } from '../lib/types'
import { Badge, Confirm, Field, Modal, Progress, Stat, Table, Tabs, useToast, statusTone, Avatar } from '../components/ui'
import { ActivityPanel, StaffSelect } from './shared'
import { logActivity } from '../lib/actions'
import { burn, clockLeft, health, invStatus, invTotal, projectBilled, projectCost, projectHours, projectProgress, projectUnbilled, rateFor } from '../lib/calc'
import { addDays, cx, diffDays, download, fmtDate, fmtShort, money, today, uid } from '../lib/util'

const TABS = ['Overview', 'Tasks', 'Schedule', 'Files', 'Client updates', 'Engagement', 'Budget & billing', 'Activity'] as const
export default function ProjectDetail() {
  const { id } = useParams(); const s = useStore(); const [tab, setTab] = useState<(typeof TABS)[number]>('Overview')
  const p = s.projects.find(x => x.id === id)
  if (!p) return <div className="card p-6">Project not found. <Link className="text-coral underline" to="/app/projects">Back to projects</Link></div>
  const h = health(s, p)
  return (
    <div>
      <div className="mb-1 text-sm text-slate2"><Link to="/app/projects" className="hover:text-coral">Projects</Link> / {p.code}</div>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div><h1 className="font-serif text-2xl font-semibold sm:text-3xl">{p.name}</h1><div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate2">{p.clientOrg} <Badge tone={statusTone(p.status)}>{p.status}</Badge><Badge tone={statusTone(h)}>{h}</Badge><Badge tone="coral">{p.service}</Badge></div></div>
        <PortalButton p={p} />
      </div>
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'Overview' && <Overview p={p} />}
      {tab === 'Tasks' && <Tasks p={p} />}
      {tab === 'Schedule' && <Schedule p={p} />}
      {tab === 'Files' && <Files p={p} />}
      {tab === 'Client updates' && <Updates p={p} />}
      {tab === 'Engagement' && <EngagementTab p={p} />}
      {tab === 'Budget & billing' && <Budget p={p} />}
      {tab === 'Activity' && <div className="card p-4"><ActivityPanel entity="project" entityId={p.id} /></div>}
    </div>
  )
}
const mut = (id: string, fn: (p: Project) => void) => update(st => fn(st.projects.find(x => x.id === id)!))

function PortalButton({ p }: { p: Project }) {
  const toast = useToast(); const url = `${location.origin}${location.pathname}#/portal/${p.id}`
  return <div className="flex gap-2"><button className="btn btn-ghost" onClick={() => { navigator.clipboard?.writeText(url).catch(() => {}); toast('Client portal link copied') }}><Link2 size={15} />Copy portal link</button><a className="btn btn-dark" href={`#/portal/${p.id}`} target="_blank" rel="noreferrer"><ExternalLink size={15} />Open client portal</a></div>
}

function Overview({ p }: { p: Project }) {
  const s = useStore(); const toast = useToast(); const [clockOpen, setClockOpen] = useState(false); const [cl, setCl] = useState({ label: '', days: 30, start: today() })
  const pm = s.staff.find(x => x.id === p.pmId)!
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Progress" value={`${projectProgress(p)}%`} /><Stat label="Budget used" value={`${burn(s, p)}%`} sub={`${money(projectCost(s, p.id))} of ${money(p.budget)}`} /><Stat label="Unbilled" value={money(projectUnbilled(s, p.id))} /><Stat label="Hours logged" value={Math.round(projectHours(s, p.id)).toLocaleString()} />
        </div>
        <section className="card p-4"><h2 className="mb-3 font-semibold">Phases</h2>
          <div className="space-y-4">{p.phases.map(ph => (
            <div key={ph.id}><div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-sm"><span className="font-medium">{ph.name}</span><span className="text-xs text-slate2">{fmtShort(ph.start)} – {fmtShort(ph.end)} · {ph.pct}%</span></div>
              <input type="range" min={0} max={100} step={5} aria-label={`${ph.name} progress`} value={ph.pct} onChange={e => mut(p.id, q => { q.phases.find(x => x.id === ph.id)!.pct = +e.target.value })} className="w-full accent-[#dd5857]" /></div>))}</div>
          <p className="mt-2 text-xs text-slate2">Drag to update progress. Saves automatically.</p></section>
        <section className="card p-4"><div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Review clocks & statutory deadlines</h2><button className="btn btn-ghost btn-sm" onClick={() => setClockOpen(true)}><Plus size={14} />Add clock</button></div>
          <div className="space-y-3">{p.clocks.map(c => { const left = clockLeft(c); return (<div key={c.id}><div className="flex justify-between text-sm"><span className="font-medium">{c.label}</span><span className={left < 0 ? 'text-red-600' : left <= 14 ? 'font-semibold text-red-600' : 'text-slate2'}>{left < 0 ? `${-left} days past` : `${left} days left`}</span></div><div className="mb-1 text-xs text-slate2">Started {fmtDate(c.start)} · {c.days}-day clock · ends {fmtDate(addDays(c.start, c.days))}</div><Progress pct={((c.days - left) / c.days) * 100} tone={left <= 14 ? 'red' : 'dark'} /></div>) })}</div></section>
      </div>
      <div className="space-y-5">
        <section className="card space-y-3 p-4 text-sm"><h2 className="font-semibold">Details</h2>
          <Field label="Status"><select className="inp" value={p.status} onChange={e => mut(p.id, q => { q.status = e.target.value as Project['status'] })}>{['Active', 'On hold', 'Completed'].map(x => <option key={x}>{x}</option>)}</select></Field>
          <Field label="Project manager"><StaffSelect value={p.pmId} label="PM" onChange={v => mut(p.id, q => { q.pmId = v })} /></Field>
          <Field label="Client contact"><input className="inp" value={p.contactName} onChange={e => mut(p.id, q => { q.contactName = e.target.value })} /></Field>
          <Field label="Budget ($)"><input type="number" className="inp" value={p.budget} onChange={e => mut(p.id, q => { q.budget = +e.target.value })} /></Field>
          <Field label="Billing"><select className="inp" value={p.billing} onChange={e => mut(p.id, q => { q.billing = e.target.value as Project['billing'] })}>{['Fixed fee', 'Time & materials', 'Monthly retainer'].map(x => <option key={x}>{x}</option>)}</select></Field>
          <div className="grid grid-cols-2 gap-2"><Field label="Start"><input type="date" className="inp" value={p.start} onChange={e => mut(p.id, q => { q.start = e.target.value })} /></Field><Field label="End"><input type="date" className="inp" value={p.end} onChange={e => mut(p.id, q => { q.end = e.target.value })} /></Field></div>
          <Field label="Description"><textarea rows={3} className="inp" value={p.description} onChange={e => mut(p.id, q => { q.description = e.target.value })} /></Field>
          <label className="flex items-center justify-between gap-3 text-sm"><span>Client portal enabled</span><input type="checkbox" className="h-4 w-4 accent-[#dd5857]" checked={p.portal} onChange={e => mut(p.id, q => { q.portal = e.target.checked })} /></label></section>
        <section className="card p-4"><h2 className="mb-3 font-semibold">Team</h2><ul className="space-y-2">{p.teamIds.map(id => { const m = s.staff.find(x => x.id === id)!; return <li key={id} className="flex items-center gap-3 text-sm"><Avatar name={m.name} /><div><div className="font-medium">{m.name}{id === pm.id && <span className="ml-1 text-xs text-coral">PM</span>}</div><div className="text-xs text-slate2">{m.role}</div></div></li> })}</ul></section>
      </div>
      {clockOpen && <Modal title="Add review clock" onClose={() => setClockOpen(false)} footer={<><button className="btn btn-ghost" onClick={() => setClockOpen(false)}>Cancel</button><button form="ck" className="btn btn-primary">Add clock</button></>}>
        <form id="ck" className="space-y-3" onSubmit={e => { e.preventDefault(); mut(p.id, q => q.clocks.push({ id: uid(), ...cl })); toast('Clock added'); setClockOpen(false) }}>
          <Field label="Label *"><input required className="inp" placeholder="e.g. Permit Streamlining Act — 60-day action" value={cl.label} onChange={e => setCl({ ...cl, label: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3"><Field label="Start date"><input type="date" className="inp" value={cl.start} onChange={e => setCl({ ...cl, start: e.target.value })} /></Field><Field label="Days"><input type="number" min={1} className="inp" value={cl.days} onChange={e => setCl({ ...cl, days: +e.target.value })} /></Field></div></form></Modal>}
    </div>
  )
}

function Tasks({ p }: { p: Project }) {
  const s = useStore(); const toast = useToast(); const [t, setT] = useState({ title: '', phaseId: p.phases[0]?.id, assigneeId: p.pmId, due: addDays(today(), 14) })
  const setTask = (id: string, fn: (t: Project['tasks'][number]) => void) => mut(p.id, q => fn(q.tasks.find(x => x.id === id)!))
  return (
    <div className="space-y-5">
      <form className="card flex flex-wrap items-end gap-2 p-4" onSubmit={e => { e.preventDefault(); if (!t.title.trim()) return; mut(p.id, q => q.tasks.push({ id: uid(), title: t.title, phaseId: t.phaseId, assigneeId: t.assigneeId, due: t.due, status: 'todo' })); setT({ ...t, title: '' }); toast('Task added') }}>
        <Field label="New task" className="min-w-48 flex-1"><input className="inp" value={t.title} onChange={e => setT({ ...t, title: e.target.value })} /></Field>
        <Field label="Phase"><select className="inp" value={t.phaseId} onChange={e => setT({ ...t, phaseId: e.target.value })}>{p.phases.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
        <Field label="Assignee"><select className="inp" value={t.assigneeId} onChange={e => setT({ ...t, assigneeId: e.target.value })}>{p.teamIds.map(id => <option key={id} value={id}>{s.staff.find(x => x.id === id)!.name}</option>)}</select></Field>
        <Field label="Due"><input type="date" className="inp" value={t.due} onChange={e => setT({ ...t, due: e.target.value })} /></Field>
        <button className="btn btn-dark">Add task</button></form>
      {p.phases.map(ph => (
        <section key={ph.id} className="card"><div className="flex items-center justify-between border-b border-line px-4 py-2.5"><h3 className="font-semibold">{ph.name}</h3><span className="text-xs text-slate2">{p.tasks.filter(x => x.phaseId === ph.id && x.status === 'done').length}/{p.tasks.filter(x => x.phaseId === ph.id).length} done</span></div>
          <ul className="divide-y divide-line">{p.tasks.filter(x => x.phaseId === ph.id).map(x => (
            <li key={x.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-[#dd5857]" aria-label={`Done: ${x.title}`} checked={x.status === 'done'} onChange={e => setTask(x.id, q => { q.status = e.target.checked ? 'done' : 'doing' })} />
              <span className={cx('min-w-40 flex-1', x.status === 'done' && 'text-slate2 line-through')}>{x.title}</span>
              <select aria-label="Status" className="inp w-auto py-1 text-xs" value={x.status} onChange={e => setTask(x.id, q => { q.status = e.target.value as typeof x.status })}><option value="todo">To do</option><option value="doing">In progress</option><option value="done">Done</option></select>
              <select aria-label="Assignee" className="inp w-auto py-1 text-xs" value={x.assigneeId} onChange={e => setTask(x.id, q => { q.assigneeId = e.target.value })}>{s.staff.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
              <input type="date" aria-label="Due" className="inp w-auto py-1 text-xs" value={x.due} onChange={e => setTask(x.id, q => { q.due = e.target.value })} />
              <button className="text-xs text-slate2 hover:text-red-600" onClick={() => mut(p.id, q => { q.tasks = q.tasks.filter(z => z.id !== x.id) })}>Remove</button>
            </li>))}</ul></section>))}
    </div>
  )
}

function Schedule({ p }: { p: Project }) {
  const s = useStore(); const start = p.start, total = Math.max(1, diffDays(p.end, p.start)); const pos = (d: string) => Math.min(100, Math.max(0, (diffDays(d, start) / total) * 100))
  const evs = s.events.filter(e => e.projectId === p.id).sort((a, b) => a.date.localeCompare(b.date))
  return (
    <div className="space-y-5">
      <section className="card overflow-x-auto p-4"><div className="min-w-[640px]">
        <div className="relative mb-2 h-5 text-xs text-slate2"><span className="absolute left-0">{fmtShort(p.start)}</span><span className="absolute right-0">{fmtShort(p.end)}</span></div>
        <div className="relative space-y-2">
          <div className="pointer-events-none absolute inset-y-0 z-10 w-px bg-coral" style={{ left: `${pos(today())}%` }}><span className="absolute -top-5 -translate-x-1/2 rounded bg-coral px-1 text-[10px] text-white">Today</span></div>
          {p.phases.map(ph => <div key={ph.id} className="relative h-9 rounded bg-mist"><div className="absolute inset-y-1 flex items-center overflow-hidden rounded bg-ink/10 px-2 text-xs font-medium" style={{ left: `${pos(ph.start)}%`, width: `${Math.max(6, pos(ph.end) - pos(ph.start))}%` }}><div className="absolute inset-y-0 left-0 bg-coral/70" style={{ width: `${ph.pct}%` }} /><span className="relative truncate">{ph.name}</span></div></div>)}
        </div></div></section>
      <section className="card p-4"><h3 className="mb-3 font-semibold">Hearings, workshops and milestones</h3>
        <ul className="divide-y divide-line">{evs.map(e => <li key={e.id}><Link to={`/app/calendar?event=${e.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:bg-mist/60"><span>{e.title}</span><span className="flex items-center gap-2 text-xs text-slate2"><Badge tone={statusTone(e.kind)}>{e.kind}</Badge>{fmtDate(e.date)}</span></Link></li>)}</ul>
        <Link to="/app/calendar?new=1" className="btn btn-ghost btn-sm mt-3"><Plus size={14} />Add to calendar</Link></section>
    </div>
  )
}

const kb = (n: number) => n > 1024 ? `${(n / 1024).toFixed(1)} MB` : `${n} KB`
function Files({ p }: { p: Project }) {
  const s = useStore(); const toast = useToast(); const [folder, setFolder] = useState('All'); const [view, setView] = useState<string | null>(null)
  const folders = ['All', ...new Set(p.files.map(f => f.folder))]; const f = p.files.find(x => x.id === view)
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div className="flex flex-wrap gap-2">{folders.map(x => <button key={x} onClick={() => setFolder(x)} className={cx('rounded-full border px-3 py-1 text-sm', folder === x ? 'border-ink bg-ink text-white' : 'border-line bg-white')}>{x}</button>)}</div>
        <label className="btn btn-dark cursor-pointer"><Upload size={15} />Upload file<input type="file" className="hidden" onChange={e => { const fl = e.target.files?.[0]; if (!fl) return; mut(p.id, q => q.files.unshift({ id: uid(), name: fl.name, folder: 'Deliverables', kind: fl.name.split('.').pop() || 'file', sizeKb: Math.max(1, Math.round(fl.size / 1024)), date: today(), by: s.settings.userName, ver: 1 })); toast(`${fl.name} added to Deliverables`); e.target.value = '' }} /></label></div>
      <Table><thead className="border-b border-line"><tr><th className="th">Name</th><th className="th">Folder</th><th className="th">Version</th><th className="th">Size</th><th className="th">Uploaded</th></tr></thead>
        <tbody className="divide-y divide-line">{p.files.filter(x => folder === 'All' || x.folder === folder).map(x => <tr key={x.id} className="cursor-pointer hover:bg-mist/60" onClick={() => setView(x.id)}><td className="td"><span className="flex items-center gap-2 font-medium"><FileText size={16} className="text-coral" />{x.name}</span></td><td className="td">{x.folder}</td><td className="td">v{x.ver}</td><td className="td">{kb(x.sizeKb)}</td><td className="td text-xs text-slate2">{x.by} · {fmtShort(x.date)}</td></tr>)}</tbody></Table>
      {f && <Modal title={f.name} onClose={() => setView(null)} footer={<><button className="btn btn-ghost" onClick={() => { mut(p.id, q => { q.files = q.files.filter(z => z.id !== f.id) }); setView(null); toast('File removed') }}>Remove</button><button className="btn btn-ghost" onClick={() => { mut(p.id, q => { q.files.find(z => z.id === f.id)!.ver += 1 }); toast('New version recorded') }}>Upload new version</button><button className="btn btn-primary" onClick={() => download(f.name.replace(/\.\w+$/, '') + '.txt', `${f.name}\nProject: ${p.name}\nFolder: ${f.folder}\nVersion: v${f.ver}\n\nDemo file placeholder — real files would download here.`)}>Download</button></>}>
        <div className="mb-4 flex h-40 items-center justify-center rounded-lg bg-mist text-slate2"><div className="text-center"><FileText className="mx-auto" size={36} />Preview unavailable in demo<br /><span className="text-xs">{f.kind.toUpperCase()} · {kb(f.sizeKb)}</span></div></div>
        <dl className="grid grid-cols-2 gap-3 text-sm"><div><dt className="text-slate2">Folder</dt><dd>{f.folder}</dd></div><div><dt className="text-slate2">Version</dt><dd>v{f.ver}</dd></div><div><dt className="text-slate2">Uploaded by</dt><dd>{f.by}</dd></div><div><dt className="text-slate2">Date</dt><dd>{fmtDate(f.date)}</dd></div></dl></Modal>}
    </div>
  )
}

function Updates({ p }: { p: Project }) {
  const toast = useToast(); const [compose, setCompose] = useState<null | { id?: string; subject: string; body: string }>(null); const [send, setSend] = useState<string | null>(null)
  const target = p.updates.find(u => u.id === send)
  return (
    <div>
      <div className="mb-4 flex justify-between"><p className="text-sm text-slate2">Written updates go to {p.contactName} and appear in the client portal.</p><button className="btn btn-primary" onClick={() => setCompose({ subject: '', body: '' })}><Plus size={15} />New update</button></div>
      <div className="space-y-3">{[...p.updates].sort((a, b) => b.date.localeCompare(a.date)).map(u => (
        <article key={u.id} className="card p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{u.subject}</h3><Badge tone={u.status === 'sent' ? 'green' : 'gray'}>{u.status === 'sent' ? `Sent ${fmtShort(u.date)}` : 'Draft'}</Badge></div><p className="mt-2 text-sm text-slate2">{u.body}</p><div className="mt-3 text-xs text-slate2">To: {u.to}</div>
          {u.status === 'draft' && <div className="mt-3 flex gap-2"><button className="btn btn-ghost btn-sm" onClick={() => setCompose({ id: u.id, subject: u.subject, body: u.body })}>Edit</button><button className="btn btn-primary btn-sm" onClick={() => setSend(u.id)}><Send size={13} />Send</button></div>}</article>))}</div>
      {compose && <Modal title={compose.id ? 'Edit draft' : 'New client update'} onClose={() => setCompose(null)} footer={<><button className="btn btn-ghost" onClick={() => setCompose(null)}>Cancel</button><button className="btn btn-dark" form="uf">Save draft</button></>}>
        <form id="uf" className="space-y-3" onSubmit={e => { e.preventDefault(); mut(p.id, q => { if (compose.id) Object.assign(q.updates.find(x => x.id === compose.id)!, { subject: compose.subject, body: compose.body }); else q.updates.push({ id: uid(), date: today(), subject: compose.subject, body: compose.body, status: 'draft', to: q.contactName }) }); toast('Draft saved'); setCompose(null) }}>
          <Field label="Subject *"><input required className="inp" value={compose.subject} onChange={e => setCompose({ ...compose, subject: e.target.value })} /></Field>
          <Field label="Message *"><textarea required rows={6} className="inp" value={compose.body} onChange={e => setCompose({ ...compose, body: e.target.value })} /></Field></form></Modal>}
      {target && <Confirm title="Send update to client?" body={<>“{target.subject}” will be emailed to <b>{p.contactName}</b> and posted to the client portal. (Demo: no email is actually sent.)</>} confirmLabel="Send update" onClose={() => setSend(null)} onConfirm={() => { update(st => { const q = st.projects.find(x => x.id === p.id)!; const u = q.updates.find(x => x.id === target.id)!; u.status = 'sent'; u.date = today(); logActivity(st, 'project', p.id, `Client update sent: ${u.subject}`, 'email') }); toast('Update sent') }} />}
    </div>
  )
}

function EngagementTab({ p }: { p: Project }) {
  const toast = useToast(); const [m, setM] = useState(false); const [f, setF] = useState({ title: '', kind: 'Workshop', date: today(), attendees: 0, comments: 0, notes: '' })
  const tot = p.engagement.reduce((a, e) => ({ at: a.at + e.attendees, cm: a.cm + e.comments }), { at: 0, cm: 0 })
  return (
    <div>
      <div className="mb-4 grid grid-cols-3 gap-3"><Stat label="Events" value={p.engagement.length} /><Stat label="Participants" value={tot.at.toLocaleString()} /><Stat label="Comments logged" value={tot.cm.toLocaleString()} /></div>
      <div className="mb-3 flex justify-end"><button className="btn btn-primary" onClick={() => setM(true)}><Plus size={15} />Log engagement</button></div>
      <Table><thead className="border-b border-line"><tr><th className="th">Event</th><th className="th">Type</th><th className="th">Date</th><th className="th">Participants</th><th className="th">Comments</th></tr></thead>
        <tbody className="divide-y divide-line">{p.engagement.map(e => <tr key={e.id}><td className="td"><div className="font-medium">{e.title}</div><div className="text-xs text-slate2">{e.notes}</div></td><td className="td"><Badge tone="blue">{e.kind}</Badge></td><td className="td">{fmtDate(e.date)}</td>
          <td className="td"><input type="number" aria-label="Participants" className="inp w-24 py-1" value={e.attendees} onChange={ev => mut(p.id, q => { q.engagement.find(x => x.id === e.id)!.attendees = +ev.target.value })} /></td>
          <td className="td"><input type="number" aria-label="Comments" className="inp w-24 py-1" value={e.comments} onChange={ev => mut(p.id, q => { q.engagement.find(x => x.id === e.id)!.comments = +ev.target.value })} /></td></tr>)}</tbody></Table>
      {m && <Modal title="Log engagement event" onClose={() => setM(false)} footer={<><button className="btn btn-ghost" onClick={() => setM(false)}>Cancel</button><button form="ef" className="btn btn-primary">Save</button></>}>
        <form id="ef" className="grid gap-3 sm:grid-cols-2" onSubmit={e => { e.preventDefault(); mut(p.id, q => q.engagement.push({ id: uid(), ...f })); toast('Engagement logged'); setM(false) }}>
          <Field label="Title *" className="sm:col-span-2"><input required className="inp" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></Field>
          <Field label="Type"><select className="inp" value={f.kind} onChange={e => setF({ ...f, kind: e.target.value })}>{['Workshop', 'Open house', 'Survey', 'Stakeholder interviews', 'Pop-up'].map(x => <option key={x}>{x}</option>)}</select></Field>
          <Field label="Date"><input type="date" className="inp" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></Field>
          <Field label="Participants"><input type="number" className="inp" value={f.attendees} onChange={e => setF({ ...f, attendees: +e.target.value })} /></Field>
          <Field label="Comments received"><input type="number" className="inp" value={f.comments} onChange={e => setF({ ...f, comments: +e.target.value })} /></Field>
          <Field label="Notes" className="sm:col-span-2"><textarea rows={2} className="inp" value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} /></Field></form></Modal>}
    </div>
  )
}

function Budget({ p }: { p: Project }) {
  const s = useStore(); const rows = p.teamIds.map(id => { const hrs = s.time.filter(t => t.projectId === p.id && t.staffId === id).reduce((a, t) => a + t.hours, 0); return { id, hrs, amt: hrs * rateFor(s, id) } })
  const invs = s.invoices.filter(i => i.projectId === p.id)
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><Stat label="Budget" value={money(p.budget)} /><Stat label="Cost to date" value={money(projectCost(s, p.id))} sub={`${burn(s, p)}% used`} /><Stat label="Billed" value={money(projectBilled(s, p.id))} /><Stat label="Unbilled WIP" value={money(projectUnbilled(s, p.id))} /></div>
      <section className="card p-4"><div className="mb-2 flex justify-between text-sm"><span className="font-medium">Budget burn vs. progress</span><span className="text-slate2">{burn(s, p)}% used · {projectProgress(p)}% complete</span></div><Progress pct={burn(s, p)} tone={health(s, p) === 'At risk' ? 'red' : health(s, p) === 'Watch' ? 'amber' : 'coral'} /><div className="mt-2"><Progress pct={projectProgress(p)} tone="dark" /></div></section>
      <Table><thead className="border-b border-line"><tr><th className="th">Staff</th><th className="th">Hours</th><th className="th">Rate</th><th className="th">Amount</th></tr></thead><tbody className="divide-y divide-line">{rows.map(r => <tr key={r.id}><td className="td">{s.staff.find(x => x.id === r.id)!.name}</td><td className="td">{r.hrs.toFixed(1)}</td><td className="td">{money(rateFor(s, r.id))}/hr</td><td className="td">{money(r.amt)}</td></tr>)}</tbody></Table>
      <section><div className="mb-2 flex items-center justify-between"><h3 className="font-semibold">Invoices</h3><Link className="btn btn-dark btn-sm" to={`/app/invoices?new=1&project=${p.id}`}>New invoice</Link></div>
        <Table><thead className="border-b border-line"><tr><th className="th">Invoice</th><th className="th">Period</th><th className="th">Amount</th><th className="th">Status</th></tr></thead><tbody className="divide-y divide-line">{invs.map(i => <tr key={i.id} className="hover:bg-mist/60"><td className="td"><Link className="font-medium text-coral" to={`/app/invoices/${i.id}`}>{i.number}</Link></td><td className="td">{fmtShort(i.periodStart)} – {fmtShort(i.periodEnd)}</td><td className="td">{money(invTotal(i))}</td><td className="td"><Badge tone={statusTone(invStatus(i))}>{invStatus(i)}</Badge></td></tr>)}</tbody></Table></section>
    </div>
  )
}
