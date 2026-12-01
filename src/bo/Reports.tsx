import { useStore } from '../lib/store'
import { PageHeader, Table, useToast } from '../components/ui'
import { burn, health, invStatus, invTotal, projectBilled, projectCost, projectProgress, projectUnbilled, utilization } from '../lib/calc'
import { addDays, diffDays, download, mondayOf, money, today, toCSV, fromISO, pad } from '../lib/util'
import { STAGES, SERVICES } from '../lib/types'

function Bars({ data, fmt = (n: number) => String(n), color = 'bg-coral' }: { data: [string, number][]; fmt?: (n: number) => string; color?: string }) {
  const max = Math.max(1, ...data.map(d => d[1]))
  return <ul className="space-y-2">{data.map(([l, v]) => <li key={l} className="flex items-center gap-3 text-sm"><span className="w-36 shrink-0 truncate text-xs text-slate2" title={l}>{l}</span><div className="h-5 flex-1 rounded bg-mist"><div className={`h-full rounded ${color}`} style={{ width: `${(v / max) * 100}%` }} /></div><span className="w-20 shrink-0 text-right text-xs font-medium">{fmt(v)}</span></li>)}</ul>
}
function Card({ title, onExport, children }: { title: string; onExport: () => void; children: React.ReactNode }) {
  return <section className="card p-4"><div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">{title}</h2><button className="btn btn-ghost btn-sm" onClick={onExport}>Export CSV</button></div>{children}</section>
}
export default function Reports() {
  const s = useStore(); const toast = useToast(); const t = today()
  const exp = (name: string, rows: (string | number)[][]) => { download(name + '.csv', toCSV(rows), 'text/csv'); toast(`${name}.csv exported`) }
  const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 5 + i); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}` })
  const rev: [string, number][] = months.map(m => [fromISO(m + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }), s.invoices.filter(i => i.status !== 'Draft' && i.issue.startsWith(m)).reduce((a, i) => a + invTotal(i), 0)])
  const svc: [string, number][] = SERVICES.map(v => [v, s.invoices.filter(i => i.status !== 'Draft' && s.projects.find(p => p.id === i.projectId)?.service === v).reduce((a, i) => a + invTotal(i), 0)])
  const util: [string, number][] = s.staff.map(m => [m.name, utilization(s, addDays(mondayOf(t), -28), addDays(mondayOf(t), -1), m.id)])
  const pipe: [string, number][] = STAGES.filter(x => x !== 'Lost').map(x => [x, s.leads.filter(l => l.stage === x).reduce((a, l) => a + l.value, 0)])
  const open = s.invoices.filter(i => i.status === 'Sent')
  const aging: [string, number][] = [['Current', 0], ['1–30 days', 0], ['31–60 days', 0], ['61+ days', 0]]
  open.forEach(i => { const d = diffDays(t, i.due); aging[d <= 0 ? 0 : d <= 30 ? 1 : d <= 60 ? 2 : 3][1] += invTotal(i) })
  const active = s.projects.filter(p => p.status === 'Active')
  return (
    <div>
      <PageHeader title="Reports" sub="Firm performance at a glance. Every report exports to CSV." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Billings by month" onExport={() => exp('billings-by-month', [['Month', 'Billed'], ...rev])}><Bars data={rev} fmt={money} /></Card>
        <Card title="Billings by service line" onExport={() => exp('billings-by-service', [['Service', 'Billed'], ...svc])}><Bars data={svc} fmt={money} color="bg-ink" /></Card>
        <Card title="Utilization by staff (last 4 weeks, %)" onExport={() => exp('utilization', [['Staff', 'Utilization %'], ...util])}><Bars data={util} fmt={n => n + '%'} /></Card>
        <Card title="Pipeline by stage" onExport={() => exp('pipeline-by-stage', [['Stage', 'Value'], ...pipe])}><Bars data={pipe} fmt={money} color="bg-ink" /></Card>
        <Card title="Accounts receivable aging" onExport={() => exp('ar-aging', [['Bucket', 'Amount'], ...aging])}><Bars data={aging} fmt={money} /><p className="mt-3 text-xs text-slate2">{open.length} open invoices · {open.filter(i => invStatus(i) === 'Overdue').length} overdue</p></Card>
        <Card title="Win / loss" onExport={() => exp('win-loss', [['Stage', 'Count'], ['Won', s.leads.filter(l => l.stage === 'Won').length], ['Lost', s.leads.filter(l => l.stage === 'Lost').length]])}><div className="grid grid-cols-3 gap-3 text-center"><div className="rounded-lg bg-mist p-3"><div className="font-serif text-2xl font-semibold">{s.leads.filter(l => l.stage === 'Won').length}</div><div className="text-xs text-slate2">Won</div></div><div className="rounded-lg bg-mist p-3"><div className="font-serif text-2xl font-semibold">{s.leads.filter(l => l.stage === 'Lost').length}</div><div className="text-xs text-slate2">Lost</div></div><div className="rounded-lg bg-mist p-3"><div className="font-serif text-2xl font-semibold">{s.leads.filter(l => l.source.startsWith('RFP')).length}</div><div className="text-xs text-slate2">RFP pursuits</div></div></div></Card>
      </div>
      <section className="mt-5"><div className="mb-2 flex items-center justify-between"><h2 className="font-semibold">WIP and budget burn by project</h2><button className="btn btn-ghost btn-sm" onClick={() => exp('wip-burn', [['Project', 'Budget', 'Cost', 'Burn %', 'Progress %', 'Billed', 'Unbilled'], ...active.map(p => [p.name, p.budget, Math.round(projectCost(s, p.id)), burn(s, p), projectProgress(p), Math.round(projectBilled(s, p.id)), Math.round(projectUnbilled(s, p.id))])])}>Export CSV</button></div>
        <Table><thead className="border-b border-line"><tr><th className="th">Project</th><th className="th">Budget</th><th className="th">Cost to date</th><th className="th">Burn</th><th className="th">Progress</th><th className="th">Billed</th><th className="th">Unbilled</th><th className="th">Health</th></tr></thead>
          <tbody className="divide-y divide-line">{active.map(p => <tr key={p.id}><td className="td font-medium">{p.code}</td><td className="td">{money(p.budget)}</td><td className="td">{money(projectCost(s, p.id))}</td><td className="td">{burn(s, p)}%</td><td className="td">{projectProgress(p)}%</td><td className="td">{money(projectBilled(s, p.id))}</td><td className="td">{money(projectUnbilled(s, p.id))}</td><td className="td">{health(s, p)}</td></tr>)}</tbody></Table></section>
    </div>
  )
}
