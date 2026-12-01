import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useStore, update } from '../lib/store'
import { Badge, Confirm, PageHeader, Table, useToast } from '../components/ui'
import { addDays, fmtShort, mondayOf, today, uid, fromISO } from '../lib/util'
import { rateFor } from '../lib/calc'

export default function Time() {
  const s = useStore(); const toast = useToast(); const [week, setWeek] = useState(mondayOf(today())); const [who, setWho] = useState('s1'); const [conf, setConf] = useState(false)
  const [submitted, setSubmitted] = useState<Record<string, boolean>>(() => JSON.parse(localStorage.getItem('gcc-submitted') || '{}'))
  const key = `${who}|${week}`
  const days = Array.from({ length: 7 }, (_, i) => addDays(week, i))
  const projects = s.projects.filter(p => p.teamIds.includes(who) && (p.status === 'Active' || s.time.some(t => t.projectId === p.id && t.staffId === who && days.includes(t.date))))
  const hrs = (pid: string, d: string) => s.time.filter(t => t.staffId === who && t.projectId === pid && t.date === d).reduce((a, t) => a + t.hours, 0)
  const billed = (pid: string, d: string) => s.time.some(t => t.staffId === who && t.projectId === pid && t.date === d && t.invoiceId)
  const set = (pid: string, d: string, v: number) => update(st => { st.time = st.time.filter(t => !(t.staffId === who && t.projectId === pid && t.date === d)); if (v > 0) st.time.push({ id: uid(), staffId: who, projectId: pid, date: d, hours: v }) })
  const dayTotal = (d: string) => projects.reduce((a, p) => a + hrs(p.id, d), 0)
  const total = days.reduce((a, d) => a + dayTotal(d), 0)
  const me = s.staff.find(x => x.id === who)!
  const isSub = submitted[key]
  return (
    <div>
      <PageHeader title="Timesheets" sub="Hours roll up to project budgets, utilization and invoices. Cells save as you type." actions={<select aria-label="Staff member" className="inp w-auto" value={who} onChange={e => setWho(e.target.value)}>{s.staff.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2"><button aria-label="Previous week" className="btn btn-ghost btn-sm" onClick={() => setWeek(addDays(week, -7))}><ChevronLeft size={16} /></button><div className="min-w-48 text-center font-medium">Week of {fmtShort(week)} – {fmtShort(addDays(week, 6))}</div><button aria-label="Next week" className="btn btn-ghost btn-sm" onClick={() => setWeek(addDays(week, 7))}><ChevronRight size={16} /></button><button className="btn btn-ghost btn-sm" onClick={() => setWeek(mondayOf(today()))}>This week</button></div>
        <div className="flex items-center gap-3 text-sm"><span>{total.toFixed(1)} / {me.capacity} h</span>{isSub ? <Badge tone="green">Submitted</Badge> : <button className="btn btn-primary" onClick={() => setConf(true)}>Submit week</button>}</div>
      </div>
      <Table><thead className="border-b border-line"><tr><th className="th">Project</th>{days.map(d => <th key={d} className="th text-center">{fromISO(d).toLocaleDateString('en-US', { weekday: 'short' })}<div className="font-normal normal-case">{fmtShort(d).split(' ')[1]}</div></th>)}<th className="th text-right">Total</th></tr></thead>
        <tbody className="divide-y divide-line">{projects.map(p => <tr key={p.id}><td className="td"><div className="font-medium">{p.code}</div><div className="max-w-48 truncate text-xs text-slate2">{p.name}</div></td>
          {days.map(d => <td key={d} className="px-1 py-1.5 text-center"><input type="number" min={0} max={24} step={0.5} aria-label={`${p.code} ${d}`} disabled={isSub || billed(p.id, d)} title={billed(p.id, d) ? 'Billed — locked' : ''} className="inp w-16 px-1 py-1.5 text-center disabled:bg-mist" value={hrs(p.id, d) || ''} placeholder="–" onChange={e => set(p.id, d, Math.max(0, +e.target.value || 0))} /></td>)}
          <td className="td text-right font-medium">{days.reduce((a, d) => a + hrs(p.id, d), 0).toFixed(1)}</td></tr>)}
          <tr className="bg-mist/60 font-medium"><td className="td">Daily total</td>{days.map(d => <td key={d} className="td text-center">{dayTotal(d) ? dayTotal(d).toFixed(1) : '–'}</td>)}<td className="td text-right">{total.toFixed(1)}</td></tr></tbody></Table>
      <p className="mt-3 text-sm text-slate2">Billable value this week at {me.role} rate ({`$${rateFor(s, who)}`}/hr): <b>${(total * rateFor(s, who)).toLocaleString()}</b>. Billed days are locked.</p>
      {conf && <Confirm title="Submit timesheet?" body={`Submit ${total.toFixed(1)} hours for ${me.name}, week of ${fmtShort(week)}. Submitted weeks are locked for editing.`} confirmLabel="Submit week" onClose={() => setConf(false)} onConfirm={() => { const n = { ...submitted, [key]: true }; setSubmitted(n); localStorage.setItem('gcc-submitted', JSON.stringify(n)); toast('Timesheet submitted') }} />}
    </div>
  )
}
