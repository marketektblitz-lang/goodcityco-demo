import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useStore, update } from '../lib/store'
import { Avatar, Field, Modal, PageHeader, Switch, Table, useToast } from '../components/ui'
import { addDays, cx, fmtShort, mondayOf, today, uid } from '../lib/util'
import { utilization } from '../lib/calc'

export default function Team() {
  const s = useStore(); const toast = useToast(); const [m, setM] = useState(false); const [f, setF] = useState({ name: '', role: 'Senior Planner', capacity: 40 })
  const wk0 = mondayOf(today()); const weeks = Array.from({ length: 6 }, (_, i) => addDays(wk0, i * 7))
  const planned = (sid: string, w: number) => {
    const last4 = s.time.filter(t => t.staffId === sid && t.date >= addDays(wk0, -28) && t.date < wk0)
    const byP: Record<string, number> = {}; last4.forEach(t => { byP[t.projectId] = (byP[t.projectId] || 0) + t.hours / 4 })
    return Math.round(Object.entries(byP).reduce((a, [pid, h]) => { const p = s.projects.find(x => x.id === pid)!; return a + (p.status === 'Active' && addDays(wk0, w * 7) <= p.end ? h : 0) }, 0))
  }
  return (
    <div>
      <PageHeader title="Team & capacity" sub="Who is booked, who has room. Forecast uses recent hours on projects still running." actions={<button className="btn btn-primary" onClick={() => setM(true)}><Plus size={16} />Add staff</button>} />
      <section className="card mb-5 overflow-x-auto p-4"><h2 className="mb-3 font-semibold">Six-week capacity forecast</h2>
        <table className="w-full min-w-[640px] text-sm"><thead><tr className="text-left text-xs uppercase text-slate2"><th className="py-1">Staff</th>{weeks.map(w => <th key={w} className="text-center">{fmtShort(w)}</th>)}</tr></thead>
          <tbody>{s.staff.filter(x => x.active).map(x => <tr key={x.id} className="border-t border-line"><td className="py-1.5"><span className="flex items-center gap-2"><Avatar name={x.name} size={24} />{x.name}</span></td>{weeks.map((w, i) => { const h = planned(x.id, i), pct = Math.round((h / x.capacity) * 100); return <td key={w} className="p-1"><div className={cx('rounded py-1.5 text-center text-xs font-medium', pct > 100 ? 'bg-red-100 text-red-700' : pct >= 85 ? 'bg-coral-lt text-coral-dk' : pct >= 60 ? 'bg-emerald-50 text-emerald-700' : 'bg-mist text-slate2')} title={`${h} of ${x.capacity} h`}>{pct}%</div></td> })}</tr>)}</tbody></table>
        <p className="mt-3 text-xs text-slate2">Red: over capacity · Coral: nearly full · Green: healthy · Gray: room for new work.</p></section>
      <Table><thead className="border-b border-line"><tr><th className="th">Name</th><th className="th">Role (sets bill rate)</th><th className="th">Weekly capacity</th><th className="th">Utilization (4 wk)</th><th className="th">Active</th></tr></thead>
        <tbody className="divide-y divide-line">{s.staff.map(x => <tr key={x.id}><td className="td"><input aria-label="Name" className="inp py-1" value={x.name} onChange={e => update(st => { st.staff.find(z => z.id === x.id)!.name = e.target.value })} /></td>
          <td className="td"><select aria-label="Role" className="inp py-1" value={x.role} onChange={e => update(st => { st.staff.find(z => z.id === x.id)!.role = e.target.value })}>{s.settings.rates.map(r => <option key={r.role}>{r.role}</option>)}</select></td>
          <td className="td"><input aria-label="Capacity" type="number" className="inp w-24 py-1" value={x.capacity} onChange={e => update(st => { st.staff.find(z => z.id === x.id)!.capacity = +e.target.value })} /></td>
          <td className="td">{utilization(s, addDays(wk0, -28), addDays(wk0, -1), x.id)}%</td><td className="td"><Switch label={`${x.name} active`} checked={x.active} onChange={v => update(st => { st.staff.find(z => z.id === x.id)!.active = v })} /></td></tr>)}</tbody></Table>
      {m && <Modal title="Add staff member" onClose={() => setM(false)} footer={<><button className="btn btn-ghost" onClick={() => setM(false)}>Cancel</button><button form="sf" className="btn btn-primary">Add</button></>}>
        <form id="sf" className="space-y-3" onSubmit={e => { e.preventDefault(); update(st => { st.staff.push({ id: 's' + uid(), ...f, email: f.name.toLowerCase().replace(' ', '.') + '@goodcity-demo.example', active: true }) }); toast('Staff member added'); setM(false) }}>
          <Field label="Name *"><input required className="inp" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="Role"><select className="inp" value={f.role} onChange={e => setF({ ...f, role: e.target.value })}>{s.settings.rates.map(r => <option key={r.role}>{r.role}</option>)}</select></Field>
          <Field label="Weekly capacity (h)"><input type="number" className="inp" value={f.capacity} onChange={e => setF({ ...f, capacity: +e.target.value })} /></Field></form></Modal>}
    </div>
  )
}
