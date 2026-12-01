import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Mail, Phone, Plus } from 'lucide-react'
import { useStore, update } from '../lib/store'
import type { Contact } from '../lib/types'
import { Badge, Field, Modal, PageHeader, Table, Tabs, useToast, statusTone, Avatar } from '../components/ui'
import { ActivityPanel } from './shared'
import { today, uid, money, fmtShort } from '../lib/util'
import { logActivity } from '../lib/actions'

const TYPES: Contact['type'][] = ['Public agency', 'Private developer', 'Nonprofit', 'Partner']
export default function Contacts() {
  const s = useStore(); const nav = useNavigate(); const [sp, setSp] = useSearchParams(); const [q, setQ] = useState(''); const [t, setT] = useState('All')
  const list = s.contacts.filter(c => (t === 'All' || c.type === t) && (c.name + c.org + c.email).toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <PageHeader title="Contacts" sub="Client staff, developers and partners, with every project, pursuit and conversation in one place." actions={<button className="btn btn-primary" onClick={() => setSp({ new: '1' })}><Plus size={16} />New contact</button>} />
      <div className="mb-4 flex flex-wrap gap-2"><input className="inp w-full sm:w-64" placeholder="Search name, organization, email…" value={q} onChange={e => setQ(e.target.value)} /><select aria-label="Type" className="inp w-auto" value={t} onChange={e => setT(e.target.value)}><option>All</option>{TYPES.map(x => <option key={x}>{x}</option>)}</select></div>
      <Table><thead className="border-b border-line"><tr><th className="th">Name</th><th className="th">Organization</th><th className="th">Type</th><th className="th">Email</th><th className="th">Phone</th></tr></thead>
        <tbody className="divide-y divide-line">{list.map(c => <tr key={c.id} className="cursor-pointer hover:bg-mist/60" onClick={() => nav(`/app/contacts/${c.id}`)}><td className="td"><Link className="flex items-center gap-2 font-medium hover:text-coral" to={`/app/contacts/${c.id}`} onClick={e => e.stopPropagation()}><Avatar name={c.name} />{c.name}</Link><div className="ml-9 text-xs text-slate2">{c.title}</div></td><td className="td">{c.org}</td><td className="td"><Badge tone="blue">{c.type}</Badge></td><td className="td text-xs">{c.email}</td><td className="td text-xs">{c.phone}</td></tr>)}</tbody></Table>
      {sp.get('new') && <NewContact onClose={() => setSp({})} />}
    </div>
  )
}
function NewContact({ onClose }: { onClose: () => void }) {
  const nav = useNavigate(); const toast = useToast(); const [f, setF] = useState({ name: '', org: '', title: '', type: 'Public agency' as Contact['type'], email: '', phone: '', city: '' })
  return <Modal title="New contact" onClose={onClose} footer={<><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button form="nc" className="btn btn-primary">Add contact</button></>}>
    <form id="nc" className="grid gap-3 sm:grid-cols-2" onSubmit={e => { e.preventDefault(); const id = 'c' + uid(); update(st => { st.contacts.unshift({ id, ...f, notes: '', createdAt: today() }); logActivity(st, 'contact', id, 'Contact created.') }); toast('Contact added'); nav(`/app/contacts/${id}`) }}>
      <Field label="Name *"><input required className="inp" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field><Field label="Organization *"><input required className="inp" value={f.org} onChange={e => setF({ ...f, org: e.target.value })} /></Field>
      <Field label="Title"><input className="inp" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></Field><Field label="Type"><select className="inp" value={f.type} onChange={e => setF({ ...f, type: e.target.value as Contact['type'] })}>{TYPES.map(x => <option key={x}>{x}</option>)}</select></Field>
      <Field label="Email *"><input required type="email" className="inp" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></Field><Field label="Phone"><input className="inp" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} /></Field></form></Modal>
}
export function ContactDetail() {
  const { id } = useParams(); const s = useStore(); const nav = useNavigate(); const toast = useToast(); const [tab, setTab] = useState<'Overview' | 'Activity'>('Overview')
  const c = s.contacts.find(x => x.id === id)
  if (!c) return <div className="card p-6">Contact not found. <Link to="/app/contacts" className="text-coral underline">Back</Link></div>
  const set = <K extends keyof Contact>(k: K, v: Contact[K]) => update(st => { (st.contacts.find(x => x.id === c.id)![k] as Contact[K]) = v })
  const projects = s.projects.filter(p => p.clientOrg === c.org); const leads = s.leads.filter(l => l.org === c.org)
  return (
    <div>
      <div className="mb-1 text-sm text-slate2"><Link to="/app/contacts" className="hover:text-coral">Contacts</Link> / {c.name}</div>
      <PageHeader title={c.name} sub={`${c.title ? c.title + ' · ' : ''}${c.org}`} actions={<><a className="btn btn-ghost" href={`mailto:${c.email}`}><Mail size={15} />Email</a><a className="btn btn-ghost" href={`tel:${c.phone}`}><Phone size={15} />Call</a>
        <button className="btn btn-dark" onClick={() => { const lid = 'l' + uid(); update(st => { st.leads.unshift({ id: lid, title: `New opportunity — ${c.org}`, org: c.org, contactName: c.name, email: c.email, phone: c.phone, service: 'Current Planning', value: 100000, dueDate: '', stage: 'Qualifying', source: 'Repeat client', ownerId: 's1', description: '', checklist: {}, createdAt: today() }); logActivity(st, 'lead', lid, `Created from contact ${c.name}.`) }); toast('Pursuit created'); nav(`/app/pipeline?lead=${lid}`) }}>Create pursuit</button></>} />
      <Tabs tabs={['Overview', 'Activity'] as const} value={tab} onChange={setTab} />
      {tab === 'Activity' ? <div className="card p-4"><ActivityPanel entity="contact" entityId={c.id} /></div> : (
        <div className="grid gap-5 lg:grid-cols-3">
          <section className="card grid gap-3 p-4 sm:grid-cols-2 lg:col-span-1 lg:grid-cols-1"><Field label="Name"><input className="inp" value={c.name} onChange={e => set('name', e.target.value)} /></Field><Field label="Organization"><input className="inp" value={c.org} onChange={e => set('org', e.target.value)} /></Field><Field label="Title"><input className="inp" value={c.title} onChange={e => set('title', e.target.value)} /></Field>
            <Field label="Type"><select className="inp" value={c.type} onChange={e => set('type', e.target.value as Contact['type'])}>{TYPES.map(x => <option key={x}>{x}</option>)}</select></Field><Field label="Email"><input className="inp" value={c.email} onChange={e => set('email', e.target.value)} /></Field><Field label="Phone"><input className="inp" value={c.phone} onChange={e => set('phone', e.target.value)} /></Field>
            <Field label="Notes" className="sm:col-span-2 lg:col-span-1"><textarea rows={3} className="inp" value={c.notes} onChange={e => set('notes', e.target.value)} /></Field><p className="text-xs text-slate2">Saves automatically.</p></section>
          <div className="space-y-5 lg:col-span-2">
            <section className="card p-4"><h2 className="mb-3 font-semibold">Projects with {c.org}</h2>{projects.length ? <ul className="divide-y divide-line">{projects.map(p => <li key={p.id}><Link to={`/app/projects/${p.id}`} className="flex items-center justify-between py-2.5 text-sm hover:bg-mist/60"><span className="font-medium">{p.name}</span><Badge tone={statusTone(p.status)}>{p.status}</Badge></Link></li>)}</ul> : <p className="text-sm text-slate2">No projects yet. Create a pursuit to start one.</p>}</section>
            <section className="card p-4"><h2 className="mb-3 font-semibold">Pursuits</h2>{leads.length ? <ul className="divide-y divide-line">{leads.map(l => <li key={l.id}><Link to={`/app/pipeline?lead=${l.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:bg-mist/60"><span className="font-medium">{l.title}</span><span className="flex items-center gap-2"><span className="text-xs text-slate2">{money(l.value)} · {l.dueDate && fmtShort(l.dueDate)}</span><Badge tone={statusTone(l.stage)}>{l.stage}</Badge></span></Link></li>)}</ul> : <p className="text-sm text-slate2">No open pursuits with this organization.</p>}</section>
            <section className="card p-4"><h2 className="mb-3 font-semibold">Recent activity</h2><ActivityPanel entity="contact" entityId={c.id} /></section>
          </div></div>)}
    </div>
  )
}
