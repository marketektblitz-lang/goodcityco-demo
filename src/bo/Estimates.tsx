import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, FolderPlus } from 'lucide-react'
import { useStore, update } from '../lib/store'
import { SERVICES, type Estimate, type Service } from '../lib/types'
import { Badge, Confirm, Field, Modal, PageHeader, Table, useToast, statusTone } from '../components/ui'
import { estHours, estTotal, roleRate } from '../lib/calc'
import { logActivity, makeProject } from '../lib/actions'
import { addDays, download, fmtDate, money, today, toCSV, uid } from '../lib/util'

export default function Estimates() {
  const s = useStore(); const [sp, setSp] = useSearchParams()
  const sel = s.estimates.find(e => e.id === sp.get('est'))
  const total = (st: string) => s.estimates.filter(e => e.status === st).reduce((a, e) => a + estTotal(s, e), 0)
  return (
    <div>
      <PageHeader title="Fee estimates" sub="Build scope-and-fee proposals from your rate schedule. Accepted estimates become projects." actions={<button className="btn btn-primary" onClick={() => setSp({ new: '1' })}><Plus size={16} />New estimate</button>} />
      <div className="mb-4 grid grid-cols-3 gap-3 text-sm">{['Draft', 'Sent', 'Accepted'].map(x => <div key={x} className="card p-3"><div className="text-xs text-slate2">{x}</div><div className="font-serif text-xl font-semibold">{money(total(x))}</div></div>)}</div>
      <Table><thead className="border-b border-line"><tr><th className="th">Estimate</th><th className="th">Client</th><th className="th">Service</th><th className="th">Hours</th><th className="th">Fee</th><th className="th">Status</th></tr></thead>
        <tbody className="divide-y divide-line">{s.estimates.map(e => <tr key={e.id} className="cursor-pointer hover:bg-mist/60" onClick={() => setSp({ est: e.id })}><td className="td"><button className="text-left font-medium hover:text-coral" onClick={() => setSp({ est: e.id })}>{e.title}</button><div className="text-xs text-slate2">{e.number} · {fmtDate(e.date)}</div></td><td className="td">{e.clientOrg}</td><td className="td text-xs">{e.service}</td><td className="td">{estHours(e)}</td><td className="td font-medium">{money(estTotal(s, e))}</td><td className="td"><Badge tone={statusTone(e.status)}>{e.status}</Badge></td></tr>)}</tbody></Table>
      {sel && <Editor e={sel} onClose={() => setSp({})} />}
      {sp.get('new') && <NewEst onClose={() => setSp({})} />}
    </div>
  )
}
function NewEst({ onClose }: { onClose: () => void }) {
  const s = useStore(); const [, setSp] = useSearchParams(); const [f, setF] = useState({ title: '', clientOrg: '', service: 'Current Planning' as Service })
  return <Modal title="New fee estimate" onClose={onClose} footer={<><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button form="nes" className="btn btn-primary">Create</button></>}>
    <form id="nes" className="space-y-3" onSubmit={e => { e.preventDefault(); const id = 'es' + uid(); update(st => { st.estimates.unshift({ id, number: `FE-2026-${String(st.estimates.length + 1).padStart(2, '0')}`, ...f, status: 'Draft', date: today(), validUntil: addDays(today(), 60), lines: [{ id: uid(), phase: 'Phase 1', desc: 'Scope development', role: 'Senior Planner', hours: 40 }], expenses: 0, notes: '' }) }); setSp({ est: id }) }}>
      <Field label="Estimate title *"><input required className="inp" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></Field>
      <Field label="Client *"><input required list="eo" className="inp" value={f.clientOrg} onChange={e => setF({ ...f, clientOrg: e.target.value })} /></Field><datalist id="eo">{[...new Set(s.contacts.map(c => c.org))].map(o => <option key={o} value={o} />)}</datalist>
      <Field label="Service"><select className="inp" value={f.service} onChange={e => setF({ ...f, service: e.target.value as Service })}>{SERVICES.map(x => <option key={x}>{x}</option>)}</select></Field></form></Modal>
}
function Editor({ e, onClose }: { e: Estimate; onClose: () => void }) {
  const s = useStore(); const nav = useNavigate(); const toast = useToast(); const [c, setC] = useState<null | 'send' | 'accept' | 'decline'>(null)
  const ed = e.status === 'Draft'
  const mut = (fn: (x: Estimate) => void) => update(st => fn(st.estimates.find(x => x.id === e.id)!))
  return (
    <Modal wide title={`${e.number} · ${e.title}`} onClose={onClose} footer={<>
      <button className="btn btn-ghost" onClick={() => { download(`${e.number}.csv`, toCSV([['Phase', 'Task', 'Role', 'Hours', 'Rate', 'Amount'], ...e.lines.map(l => [l.phase, l.desc, l.role, l.hours, roleRate(s, l.role), l.hours * roleRate(s, l.role)]), ['', '', '', '', 'Expenses', e.expenses], ['', '', '', '', 'Total', estTotal(s, e)]]), 'text/csv'); toast('Estimate exported') }}>Export CSV</button>
      <button className="btn btn-ghost" onClick={() => { update(st => { const n = { ...structuredClone(e), id: 'es' + uid(), number: `FE-2026-${String(st.estimates.length + 1).padStart(2, '0')}`, status: 'Draft' as const, date: today(), projectId: undefined, title: e.title + ' (copy)' }; st.estimates.unshift(n) }); toast('Duplicated as a draft'); onClose() }}>Duplicate</button>
      {e.status === 'Draft' && <button className="btn btn-primary" onClick={() => setC('send')}>Send to client</button>}
      {e.status === 'Sent' && <><button className="btn btn-ghost" onClick={() => setC('decline')}>Mark declined</button><button className="btn btn-primary" onClick={() => setC('accept')}>Mark accepted</button></>}
      {e.status === 'Accepted' && e.projectId && <button className="btn btn-dark" onClick={() => nav(`/app/projects/${e.projectId}`)}>Open project</button>}
      {e.status === 'Accepted' && !e.projectId && <button className="btn btn-dark" onClick={() => setC('accept')}><FolderPlus size={15} />Create project</button>}
    </>}>
      <div className="mb-3 flex items-center gap-2"><Badge tone={statusTone(e.status)}>{e.status}</Badge>{!ed && <span className="text-xs text-slate2">Sent estimates are locked. Duplicate to revise.</span>}</div>
      <div className="mb-4 grid gap-3 sm:grid-cols-3"><Field label="Title" className="sm:col-span-2"><input disabled={!ed} className="inp" value={e.title} onChange={x => mut(q => { q.title = x.target.value })} /></Field><Field label="Valid until"><input disabled={!ed} type="date" className="inp" value={e.validUntil} onChange={x => mut(q => { q.validUntil = x.target.value })} /></Field>
        <Field label="Client"><input disabled={!ed} className="inp" value={e.clientOrg} onChange={x => mut(q => { q.clientOrg = x.target.value })} /></Field><Field label="Service"><select disabled={!ed} className="inp" value={e.service} onChange={x => mut(q => { q.service = x.target.value as Service })}>{SERVICES.map(v => <option key={v}>{v}</option>)}</select></Field></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm"><thead><tr><th className="th">Phase</th><th className="th">Task</th><th className="th">Role</th><th className="th w-20">Hours</th><th className="th text-right">Amount</th><th /></tr></thead>
        <tbody>{e.lines.map(l => <tr key={l.id} className="border-t border-line">
          <td className="p-1"><input disabled={!ed} className="inp py-1" value={l.phase} onChange={x => mut(q => { q.lines.find(z => z.id === l.id)!.phase = x.target.value })} /></td>
          <td className="p-1"><input disabled={!ed} className="inp py-1" value={l.desc} onChange={x => mut(q => { q.lines.find(z => z.id === l.id)!.desc = x.target.value })} /></td>
          <td className="p-1"><select disabled={!ed} className="inp py-1" value={l.role} onChange={x => mut(q => { q.lines.find(z => z.id === l.id)!.role = x.target.value })}>{s.settings.rates.map(r => <option key={r.role}>{r.role}</option>)}</select></td>
          <td className="p-1"><input disabled={!ed} type="number" className="inp py-1" value={l.hours} onChange={x => mut(q => { q.lines.find(z => z.id === l.id)!.hours = +x.target.value })} /></td>
          <td className="p-1 text-right">{money(l.hours * roleRate(s, l.role))}</td>
          <td className="p-1">{ed && <button aria-label="Remove line" className="text-slate2 hover:text-red-600" onClick={() => mut(q => { q.lines = q.lines.filter(z => z.id !== l.id) })}>✕</button>}</td></tr>)}</tbody></table></div>
      {ed && <button className="btn btn-ghost btn-sm mt-2" onClick={() => mut(q => q.lines.push({ id: uid(), phase: q.lines.at(-1)?.phase || 'Phase 1', desc: '', role: 'Senior Planner', hours: 20 }))}><Plus size={14} />Add line</button>}
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><Field label="Notes & assumptions"><textarea disabled={!ed} rows={3} className="inp" value={e.notes} onChange={x => mut(q => { q.notes = x.target.value })} /></Field>
        <div className="space-y-2 rounded-lg bg-mist p-3 text-sm"><div className="flex justify-between"><span>Labor ({estHours(e)} h)</span><b>{money(estTotal(s, e) - e.expenses)}</b></div><div className="flex items-center justify-between gap-2"><span>Expenses</span><input disabled={!ed} type="number" className="inp w-28 py-1 text-right" value={e.expenses} onChange={x => mut(q => { q.expenses = +x.target.value })} /></div><div className="flex justify-between border-t border-line pt-2 text-base"><span>Total fee</span><b>{money(estTotal(s, e))}</b></div></div></div>
      {c === 'send' && <Confirm title="Send estimate to client?" body={`${e.number} (${money(estTotal(s, e))}) will be emailed to ${e.clientOrg}. It will lock for editing. (Demo: no email is sent.)`} confirmLabel="Send estimate" onClose={() => setC(null)} onConfirm={() => { mut(q => { q.status = 'Sent'; q.date = today() }); toast('Estimate sent') }} />}
      {c === 'decline' && <Confirm title="Mark as declined?" body="The estimate will be closed as declined." confirmLabel="Mark declined" onClose={() => setC(null)} onConfirm={() => mut(q => { q.status = 'Declined' })} />}
      {c === 'accept' && <Confirm title="Accept and create project?" body={`Marks ${e.number} accepted and creates a project with a ${money(estTotal(s, e))} budget and phases from the estimate.`} confirmLabel="Accept & create project" onClose={() => setC(null)} onConfirm={() => { let pid = ''; update(st => { const q = st.estimates.find(x => x.id === e.id)!; q.status = 'Accepted'; if (!q.projectId) { const contact = st.contacts.find(x => x.org === q.clientOrg); const p = makeProject(st, { name: q.title, clientOrg: q.clientOrg, contactName: contact?.name || '', service: q.service, budget: estTotal(st, q), billing: 'Fixed fee', pmId: 's2' }); const phases = [...new Set(q.lines.map(l => l.phase))]; if (phases.length) { const span = p.phases; p.phases = phases.map((n, i) => ({ id: `${p.id}-ph${i}`, name: n, start: span[Math.min(i, span.length - 1)].start, end: span[Math.min(i, span.length - 1)].end, pct: 0 })); p.tasks = p.tasks.map(t => ({ ...t, phaseId: p.phases[0].id })) } st.projects.unshift(p); q.projectId = p.id; pid = p.id; logActivity(st, 'estimate', q.id, `Accepted; project ${p.code} created.`) } }); toast('Project created'); if (pid) nav(`/app/projects/${pid}`) }} />}
    </Modal>
  )
}
