import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useStore, update } from '../lib/store'
import { SERVICES, type Project, type Service } from '../lib/types'
import { Badge, Field, Modal, PageHeader, Progress, Table, useToast, statusTone, Avatar } from '../components/ui'
import { StaffSelect } from './shared'
import { makeProject } from '../lib/actions'
import { burn, health, projectProgress, projectUnbilled } from '../lib/calc'
import { fmtShort, money, today, addDays } from '../lib/util'

export default function Projects() {
  const s = useStore(); const nav = useNavigate(); const [sp, setSp] = useSearchParams()
  const [q, setQ] = useState(''); const [st, setSt] = useState('Active'); const [svc, setSvc] = useState('All')
  const list = s.projects.filter(p => (st === 'All' || p.status === st) && (svc === 'All' || p.service === svc) && (p.name + p.clientOrg + p.code).toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <PageHeader title="Projects" sub="Phases, tasks, hearings, files, client updates and budget burn for every engagement." actions={<button className="btn btn-primary" onClick={() => setSp({ new: '1' })}><Plus size={16} />New project</button>} />
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="inp w-full sm:w-64" placeholder="Search projects or clients…" value={q} onChange={e => setQ(e.target.value)} />
        <select className="inp w-auto" aria-label="Status" value={st} onChange={e => setSt(e.target.value)}>{['All', 'Active', 'On hold', 'Completed'].map(x => <option key={x}>{x}</option>)}</select>
        <select className="inp w-auto" aria-label="Service" value={svc} onChange={e => setSvc(e.target.value)}><option>All</option>{SERVICES.map(x => <option key={x}>{x}</option>)}</select>
      </div>
      <div className="grid gap-3 md:hidden">{list.map(p => (
        <Link key={p.id} to={`/app/projects/${p.id}`} className="card p-4"><div className="font-medium">{p.name}</div><div className="text-xs text-slate2">{p.clientOrg} · {p.code}</div><div className="mt-3"><Progress pct={projectProgress(p)} /></div><div className="mt-2 flex items-center justify-between text-xs"><Badge tone={statusTone(health(s, p))}>{health(s, p)}</Badge><span>{projectProgress(p)}% · budget used {burn(s, p)}%</span></div></Link>))}</div>
      <div className="hidden md:block"><Table>
        <thead className="border-b border-line"><tr><th className="th">Project</th><th className="th">Service</th><th className="th">PM</th><th className="th w-40">Progress</th><th className="th">Budget used</th><th className="th">Unbilled</th><th className="th">Health</th></tr></thead>
        <tbody className="divide-y divide-line">{list.map(p => (
          <tr key={p.id} className="cursor-pointer hover:bg-mist/60" onClick={() => nav(`/app/projects/${p.id}`)}>
            <td className="td"><Link to={`/app/projects/${p.id}`} className="font-medium hover:text-coral" onClick={e => e.stopPropagation()}>{p.name}</Link><div className="text-xs text-slate2">{p.clientOrg} · {p.code}</div></td>
            <td className="td text-xs">{p.service}<div className="text-slate2">{p.billing}</div></td>
            <td className="td"><Avatar name={s.staff.find(x => x.id === p.pmId)!.name} /></td>
            <td className="td"><Progress pct={projectProgress(p)} /><div className="mt-1 text-xs text-slate2">{projectProgress(p)}% · ends {fmtShort(p.end)}</div></td>
            <td className="td">{burn(s, p)}% <span className="text-xs text-slate2">of {money(p.budget)}</span></td>
            <td className="td">{money(projectUnbilled(s, p.id))}</td>
            <td className="td"><Badge tone={statusTone(p.status === 'Completed' ? 'Completed' : health(s, p))}>{p.status === 'Completed' ? 'Completed' : health(s, p)}</Badge></td>
          </tr>))}</tbody></Table></div>
      {sp.get('new') && <NewProject onClose={() => setSp({})} />}
    </div>
  )
}

function NewProject({ onClose }: { onClose: () => void }) {
  const s = useStore(); const nav = useNavigate(); const toast = useToast()
  const [f, setF] = useState({ name: '', clientOrg: '', contactName: '', service: 'Current Planning' as Service, budget: 120000, billing: 'Fixed fee' as Project['billing'], pmId: 's2', start: today(), end: addDays(today(), 180) })
  return (
    <Modal title="New project" onClose={onClose} footer={<><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button form="np" className="btn btn-primary">Create project</button></>}>
      <form id="np" className="grid gap-3 sm:grid-cols-2" onSubmit={e => { e.preventDefault(); let id = ''; update(st => { const p = makeProject(st, f); id = p.id; st.projects.unshift(p) }); toast('Project created with standard phases and tasks'); nav(`/app/projects/${id}`) }}>
        <Field label="Project name *" className="sm:col-span-2"><input required className="inp" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Client *"><input required className="inp" list="orgs2" value={f.clientOrg} onChange={e => setF({ ...f, clientOrg: e.target.value })} /></Field>
        <datalist id="orgs2">{[...new Set(s.contacts.map(c => c.org))].map(o => <option key={o} value={o} />)}</datalist>
        <Field label="Client contact"><input className="inp" value={f.contactName} onChange={e => setF({ ...f, contactName: e.target.value })} /></Field>
        <Field label="Service line"><select className="inp" value={f.service} onChange={e => setF({ ...f, service: e.target.value as Service })}>{SERVICES.map(x => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Billing"><select className="inp" value={f.billing} onChange={e => setF({ ...f, billing: e.target.value as Project['billing'] })}>{['Fixed fee', 'Time & materials', 'Monthly retainer'].map(x => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Budget ($)"><input type="number" className="inp" value={f.budget} onChange={e => setF({ ...f, budget: +e.target.value })} /></Field>
        <Field label="Project manager"><StaffSelect value={f.pmId} onChange={v => setF({ ...f, pmId: v })} label="PM" /></Field>
        <Field label="Start"><input type="date" className="inp" value={f.start} onChange={e => setF({ ...f, start: e.target.value })} /></Field>
        <Field label="End"><input type="date" className="inp" value={f.end} onChange={e => setF({ ...f, end: e.target.value })} /></Field>
      </form>
    </Modal>
  )
}
