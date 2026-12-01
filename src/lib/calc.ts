import type { State, Invoice, Project, Estimate } from './types'
import { today, diffDays } from './util'
export const rateFor = (s: State, staffId: string) => { const st = s.staff.find(x => x.id === staffId); return s.settings.rates.find(r => r.role === st?.role)?.rate ?? 150 }
export const roleRate = (s: State, role: string) => s.settings.rates.find(r => r.role === role)?.rate ?? 150
export const invTotal = (i: Invoice) => i.lines.reduce((a, l) => a + l.qty * l.rate, 0) + i.expenses
export const invStatus = (i: Invoice): 'Draft' | 'Sent' | 'Paid' | 'Overdue' => i.status === 'Sent' && i.due < today() ? 'Overdue' : i.status
export const projectCost = (s: State, id: string) => s.time.filter(t => t.projectId === id).reduce((a, t) => a + t.hours * rateFor(s, t.staffId), 0)
export const projectHours = (s: State, id: string) => s.time.filter(t => t.projectId === id).reduce((a, t) => a + t.hours, 0)
export const projectUnbilled = (s: State, id: string) => s.time.filter(t => t.projectId === id && !t.invoiceId).reduce((a, t) => a + t.hours * rateFor(s, t.staffId), 0)
export const projectBilled = (s: State, id: string) => s.invoices.filter(i => i.projectId === id && i.status !== 'Draft').reduce((a, i) => a + invTotal(i), 0)
export const projectProgress = (p: Project) => { const tot = p.phases.length || 1; return Math.round(p.phases.reduce((a, x) => a + x.pct, 0) / tot) }
export const burn = (s: State, p: Project) => Math.round((projectCost(s, p.id) / (p.budget || 1)) * 100)
export const health = (s: State, p: Project): 'On track' | 'Watch' | 'At risk' => { if (p.status === 'Completed') return 'On track'; const gap = burn(s, p) - projectProgress(p); return gap > 20 ? 'At risk' : gap > 8 ? 'Watch' : 'On track' }
export const estTotal = (s: State, e: Estimate) => e.lines.reduce((a, l) => a + l.hours * roleRate(s, l.role), 0) + e.expenses
export const estHours = (e: Estimate) => e.lines.reduce((a, l) => a + l.hours, 0)
export const clockLeft = (c: { start: string; days: number }) => c.days - diffDays(today(), c.start)
export const nextInvoiceNumber = (s: State) => `${s.settings.invoice.prefix}-${new Date().getFullYear()}-${String(s.invoices.length + 1).padStart(3, '0')}`
export const utilization = (s: State, from: string, to: string, staffId?: string) => {
  const ppl = s.staff.filter(x => x.active && (!staffId || x.id === staffId))
  const hrs = s.time.filter(t => t.date >= from && t.date <= to && (!staffId || t.staffId === staffId)).reduce((a, t) => a + t.hours, 0)
  const weeks = Math.max(1, (diffDays(to, from) + 1) / 7)
  const cap = ppl.reduce((a, x) => a + x.capacity, 0) * weeks
  return cap ? Math.round((hrs / cap) * 100) : 0
}
export const pipelineWeighted = (s: State) => s.leads.filter(l => !['Won', 'Lost'].includes(l.stage)).reduce((a, l) => a + l.value * ({ 'New inquiry': .1, Qualifying: .25, 'Proposal in progress': .4, Submitted: .5, 'Interview / negotiation': .75 } as Record<string, number>)[l.stage], 0)
