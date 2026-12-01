import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, FileSpreadsheet, FolderPlus } from 'lucide-react'
import { useStore, update } from '../lib/store'
import { STAGES, SERVICES, GO_NO_GO, STAGE_PROB, type Lead, type Stage, type Service } from '../lib/types'
import { Badge, Confirm, Field, Modal, PageHeader, useToast, statusTone } from '../components/ui'
import { ActivityPanel, StaffSelect } from './shared'
import { logActivity, makeProject } from '../lib/actions'
import { money, fmtShort, uid, today, diffDays, cx, addDays, download, toCSV } from '../lib/util'
import { pipelineWeighted } from '../lib/calc'

const SOURCES = ['Website', 'Referral', 'Repeat client', 'RFP — CalOpps', 'RFP — PlanetBids', 'RFP — Bonfire', 'Conference / event']

export default function Pipeline() {
  const s = useStore(); const [sp, setSp] = useSearchParams(); const toast = useToast()
  const [drag, setDrag] = useState<string | null>(null); const [filter, setFilter] = useState<'All' | Service>('All')
  const lead = s.leads.find(l => l.id === sp.get('lead'))
  const adding = sp.get('new') === '1'
  const leads = s.leads.filter(l => filter === 'All' || l.service === filter)
  const move = (id: string, stage: Stage) => update(st => { const l = st.leads.find(x => x.id === id)!; if (l.stage !== stage) { logActivity(st, 'lead', id, `Stage changed: ${l.stage} → ${stage}.`); l.stage = stage } })
  return (
    <div>
      <PageHeader title="Pipeline" sub={`${money(pipelineWeighted(s))} weighted · ${s.leads.filter(l => !['Won', 'Lost'].includes(l.stage)).length} open pursuits. Website inquiries land in New inquiry.`}
        actions={<>
          <select className="inp w-auto" aria-label="Filter by service" value={filter} onChange={e => setFilter(e.target.value as 'All' | Service)}><option>All</option>{SERVICES.map(x => <option key={x}>{x}</option>)}</select>
          <button className="btn btn-ghost" onClick={() => { download('pipeline.csv', toCSV([['Title', 'Org', 'Stage', 'Service', 'Value', 'Due', 'Source'], ...s.leads.map(l => [l.title, l.org, l.stage, l.service, l.value, l.dueDate, l.source])]), 'text/csv'); toast('Pipeline exported') }}>Export CSV</button>
          <button className="btn btn-primary" onClick={() => setSp({ new: '1' })}><Plus size={16} />New pursuit</button></>} />
      <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
        <div className="grid min-w-[1400px] grid-cols-7 gap-3">
          {STAGES.map(st => {
            const col = leads.filter(l => l.stage === st)
            return (
              <div key={st} className="rounded-xl bg-white/60 p-2" onDragOver={e => e.preventDefault()} onDrop={() => { if (drag) move(drag, st); setDrag(null) }}>
                <div className="mb-2 flex items-center justify-between px-1"><div className="text-sm font-semibold">{st}</div><Badge>{col.length}</Badge></div>
                <div className="mb-2 px-1 text-xs text-slate2">{money(col.reduce((a, l) => a + l.value, 0))} · {STAGE_PROB[st]}%</div>
                <div className="space-y-2">{col.map(l => (
                  <button key={l.id} draggable onDragStart={() => setDrag(l.id)} onClick={() => setSp({ lead: l.id })} className="card w-full p-3 text-left transition hover:border-coral hover:shadow-sm">
                    <div className="text-sm font-medium leading-snug">{l.title}</div><div className="mt-1 text-xs text-slate2">{l.org}</div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5"><Badge tone="coral">{l.service}</Badge>{l.source === 'Website' && <Badge tone="blue">Website</Badge>}</div>
                    <div className="mt-2 flex items-center justify-between text-xs"><span className="font-semibold">{money(l.value)}</span>{l.dueDate && <span className={cx(diffDays(l.dueDate, today()) <= 7 ? 'font-semibold text-red-600' : 'text-slate2')}>Due {fmtShort(l.dueDate)}</span>}</div>
                  </button>))}</div>
              </div>)
          })}
        </div>
      </div>
      {lead && <LeadModal lead={lead} onClose={() => setSp({})} />}
      {adding && <NewLead onClose={() => setSp({})} />}
    </div>
  )
}

function LeadModal({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const s = useStore(); const nav = useNavigate(); const toast = useToast(); const [tab, setTab] = useState<'Details' | 'Go / no-go' | 'Activity'>('Details'); const [confirm, setConfirm] = useState<null | 'won' | 'lost' | 'convert'>(null)
  const set = <K extends keyof Lead>(k: K, v: Lead[K]) => update(st => { (st.leads.find(l => l.id === lead.id)![k] as Lead[K]) = v })
  const score = GO_NO_GO.filter(k => lead.checklist[k]).length
  const est = s.estimates.find(e => e.title === lead.title)
  const convert = () => { let pid = ''; update(st => { const p = makeProject(st, { name: lead.title, clientOrg: lead.org, contactName: lead.contactName, service: lead.service, budget: lead.value, billing: 'Time & materials', pmId: lead.ownerId, description: lead.description }); pid = p.id; st.projects.unshift(p); const l = st.leads.find(x => x.id === lead.id)!; l.stage = 'Won'; l.projectId = p.id; logActivity(st, 'lead', lead.id, `Converted to project ${p.code}.`) }); toast('Project created'); nav(`/app/projects/${pid}`) }
  return (
    <Modal wide title={lead.title} onClose={onClose} footer={<>
      {lead.projectId ? <button className="btn btn-dark" onClick={() => nav(`/app/projects/${lead.projectId}`)}>Open project</button> : <button className="btn btn-dark" onClick={() => setConfirm('convert')}><FolderPlus size={15} />Convert to project</button>}
      <button className="btn btn-ghost" onClick={() => { if (est) nav(`/app/estimates?est=${est.id}`); else { let id = ''; update(st => { id = 'es' + uid(); st.estimates.unshift({ id, number: `FE-2026-${String(st.estimates.length + 1).padStart(2, '0')}`, clientOrg: lead.org, title: lead.title, service: lead.service, status: 'Draft', date: today(), validUntil: addDays(today(), 60), lines: [{ id: uid(), phase: 'Phase 1', desc: 'Scope development', role: 'Senior Planner', hours: 40 }], expenses: 0, notes: '' }); logActivity(st, 'lead', lead.id, 'Fee estimate drafted.') }); nav(`/app/estimates?est=${id}`) } }}><FileSpreadsheet size={15} />{est ? 'Open fee estimate' : 'Create fee estimate'}</button>
      {lead.stage !== 'Won' && lead.stage !== 'Lost' && <><button className="btn btn-ghost" onClick={() => setConfirm('lost')}>Mark lost</button><button className="btn btn-primary" onClick={() => setConfirm('won')}>Mark won</button></>}
    </>}>
      <div className="mb-4 flex flex-wrap items-center gap-2"><Badge tone={statusTone(lead.stage)}>{lead.stage}</Badge><Badge tone="coral">{lead.service}</Badge><span className="text-sm text-slate2">{lead.org} · {lead.contactName}</span></div>
      <div className="mb-4 flex gap-1 border-b border-line">{(['Details', 'Go / no-go', 'Activity'] as const).map(t => <button key={t} onClick={() => setTab(t)} className={cx('border-b-2 px-3 py-2 text-sm font-medium', tab === t ? 'border-coral' : 'border-transparent text-slate2')}>{t}{t === 'Go / no-go' && ` (${score}/5)`}</button>)}</div>
      {tab === 'Details' && <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Title" className="sm:col-span-2"><input className="inp" value={lead.title} onChange={e => set('title', e.target.value)} /></Field>
        <Field label="Stage"><select className="inp" value={lead.stage} onChange={e => set('stage', e.target.value as Stage)}>{STAGES.map(x => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Estimated fee ($)"><input type="number" className="inp" value={lead.value} onChange={e => set('value', +e.target.value)} /></Field>
        <Field label="Client organization"><input className="inp" value={lead.org} onChange={e => set('org', e.target.value)} /></Field>
        <Field label="Contact"><input className="inp" value={lead.contactName} onChange={e => set('contactName', e.target.value)} /></Field>
        <Field label="Email"><input className="inp" value={lead.email} onChange={e => set('email', e.target.value)} /></Field>
        <Field label="Phone"><input className="inp" value={lead.phone} onChange={e => set('phone', e.target.value)} /></Field>
        <Field label="Service"><select className="inp" value={lead.service} onChange={e => set('service', e.target.value as Service)}>{SERVICES.map(x => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Source"><select className="inp" value={lead.source} onChange={e => set('source', e.target.value)}>{[...new Set([...SOURCES, lead.source])].map(x => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Proposal / response due"><input type="date" className="inp" value={lead.dueDate} onChange={e => set('dueDate', e.target.value)} /></Field>
        <Field label="Pursuit lead"><StaffSelect value={lead.ownerId} onChange={v => set('ownerId', v)} /></Field>
        <Field label="Scope / notes" className="sm:col-span-2"><textarea rows={4} className="inp" value={lead.description} onChange={e => set('description', e.target.value)} /></Field>
        <p className="text-xs text-slate2 sm:col-span-2">Changes save automatically.</p></div>}
      {tab === 'Go / no-go' && <div><p className="mb-3 text-sm text-slate2">Score the pursuit before committing proposal hours. {score >= 4 ? 'Recommended: GO.' : score >= 3 ? 'Borderline: discuss at pursuit meeting.' : 'Recommended: NO-GO unless strategic.'}</p>
        <ul className="space-y-2">{GO_NO_GO.map(k => <li key={k}><label className="flex items-center gap-3 rounded-lg border border-line p-3"><input type="checkbox" className="h-4 w-4 accent-[#dd5857]" checked={!!lead.checklist[k]} onChange={e => update(st => { st.leads.find(l => l.id === lead.id)!.checklist[k] = e.target.checked })} /><span className="text-sm font-medium">{k}</span></label></li>)}</ul></div>}
      {tab === 'Activity' && <ActivityPanel entity="lead" entityId={lead.id} />}
      {confirm === 'won' && <Confirm title="Mark as won?" body="Moves this pursuit to Won. You can convert it to a project next." confirmLabel="Mark won" onClose={() => setConfirm(null)} onConfirm={() => { update(st => { st.leads.find(l => l.id === lead.id)!.stage = 'Won'; logActivity(st, 'lead', lead.id, 'Marked won.') }); toast('Marked won') }} />}
      {confirm === 'lost' && <Confirm title="Mark as lost?" body="Moves this pursuit to Lost. You can reopen it by changing the stage." confirmLabel="Mark lost" onClose={() => setConfirm(null)} onConfirm={() => { update(st => { st.leads.find(l => l.id === lead.id)!.stage = 'Lost'; logActivity(st, 'lead', lead.id, 'Marked lost.') }); toast('Marked lost') }} />}
      {confirm === 'convert' && <Confirm title="Create a project from this pursuit?" body={`A new ${lead.service} project with standard phases and tasks will be created for ${lead.org}, budget ${money(lead.value)}.`} confirmLabel="Create project" onClose={() => setConfirm(null)} onConfirm={convert} />}
    </Modal>
  )
}

function NewLead({ onClose }: { onClose: () => void }) {
  const s = useStore(); const toast = useToast(); const [, setSp] = useSearchParams()
  const [f, setF] = useState({ title: '', org: '', contactName: '', service: 'Current Planning' as Service, value: 100000, dueDate: '', source: 'Referral', ownerId: 's1' })
  return (
    <Modal title="New pursuit" onClose={onClose} footer={<><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button form="nl" className="btn btn-primary">Add to pipeline</button></>}>
      <form id="nl" className="grid gap-3 sm:grid-cols-2" onSubmit={e => { e.preventDefault(); const id = 'l' + uid(); update(st => { st.leads.unshift({ id, ...f, email: '', phone: '', description: '', checklist: {}, stage: 'New inquiry', createdAt: today() }); logActivity(st, 'lead', id, 'Pursuit created.') }); toast('Pursuit added'); setSp({ lead: id }) }}>
        <Field label="Pursuit title *" className="sm:col-span-2"><input required className="inp" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></Field>
        <Field label="Client organization *"><input required className="inp" list="orgs" value={f.org} onChange={e => setF({ ...f, org: e.target.value })} /></Field>
        <datalist id="orgs">{[...new Set(s.contacts.map(c => c.org))].map(o => <option key={o} value={o} />)}</datalist>
        <Field label="Contact"><input className="inp" value={f.contactName} onChange={e => setF({ ...f, contactName: e.target.value })} /></Field>
        <Field label="Service"><select className="inp" value={f.service} onChange={e => setF({ ...f, service: e.target.value as Service })}>{SERVICES.map(x => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Source"><select className="inp" value={f.source} onChange={e => setF({ ...f, source: e.target.value })}>{SOURCES.map(x => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Estimated fee ($)"><input type="number" className="inp" value={f.value} onChange={e => setF({ ...f, value: +e.target.value })} /></Field>
        <Field label="Due date"><input type="date" className="inp" value={f.dueDate} onChange={e => setF({ ...f, dueDate: e.target.value })} /></Field>
        <Field label="Pursuit lead"><StaffSelect value={f.ownerId} onChange={v => setF({ ...f, ownerId: v })} /></Field>
      </form>
    </Modal>
  )
}
