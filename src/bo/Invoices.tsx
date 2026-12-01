import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Plus, Printer, Link2, ExternalLink } from 'lucide-react'
import { useStore, update } from '../lib/store'
import type { Invoice } from '../lib/types'
import { Badge, Confirm, Field, Modal, PageHeader, Stat, Table, useToast, statusTone } from '../components/ui'
import { ActivityPanel } from './shared'
import { invStatus, invTotal, nextInvoiceNumber, rateFor } from '../lib/calc'
import { logActivity } from '../lib/actions'
import { addDays, fmtDate, fmtShort, money, money2, today, uid, mondayOf, toISO } from '../lib/util'

export default function Invoices() {
  const s = useStore(); const nav = useNavigate(); const [sp, setSp] = useSearchParams(); const [f, setF] = useState('All')
  const list = [...s.invoices].filter(i => f === 'All' || invStatus(i) === f).sort((a, b) => b.issue.localeCompare(a.issue))
  const sum = (st: string) => s.invoices.filter(i => invStatus(i) === st).reduce((a, i) => a + invTotal(i), 0)
  return (
    <div>
      <PageHeader title="Invoices" sub="Generate invoices from unbilled time, send them, and track payment." actions={<button className="btn btn-primary" onClick={() => setSp({ new: '1' })}><Plus size={16} />New invoice</button>} />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4"><Stat label="Draft" value={money(sum('Draft'))} onClick={() => setF('Draft')} /><Stat label="Outstanding" value={money(sum('Sent'))} onClick={() => setF('Sent')} /><Stat label="Overdue" value={money(sum('Overdue'))} onClick={() => setF('Overdue')} /><Stat label="Paid" value={money(sum('Paid'))} onClick={() => setF('Paid')} /></div>
      <div className="mb-3 flex flex-wrap gap-2">{['All', 'Draft', 'Sent', 'Overdue', 'Paid'].map(x => <button key={x} onClick={() => setF(x)} className={`rounded-full border px-3 py-1 text-sm ${f === x ? 'border-ink bg-ink text-white' : 'border-line bg-white'}`}>{x}</button>)}</div>
      <Table><thead className="border-b border-line"><tr><th className="th">Invoice</th><th className="th">Project</th><th className="th">Issued</th><th className="th">Due</th><th className="th text-right">Amount</th><th className="th">Status</th></tr></thead>
        <tbody className="divide-y divide-line">{list.map(i => { const p = s.projects.find(x => x.id === i.projectId)!; return <tr key={i.id} className="cursor-pointer hover:bg-mist/60" onClick={() => nav(`/app/invoices/${i.id}`)}><td className="td"><Link to={`/app/invoices/${i.id}`} className="font-medium text-coral" onClick={e => e.stopPropagation()}>{i.number}</Link></td><td className="td"><div className="max-w-64 truncate">{p.name}</div><div className="text-xs text-slate2">{p.clientOrg}</div></td><td className="td">{fmtShort(i.issue)}</td><td className="td">{fmtShort(i.due)}</td><td className="td text-right font-medium">{money(invTotal(i))}</td><td className="td"><Badge tone={statusTone(invStatus(i))}>{invStatus(i)}</Badge></td></tr> })}</tbody></Table>
      {sp.get('new') && <NewInvoice onClose={() => setSp({})} initialProject={sp.get('project') || ''} />}
    </div>
  )
}

function NewInvoice({ onClose, initialProject }: { onClose: () => void; initialProject: string }) {
  const s = useStore(); const nav = useNavigate(); const toast = useToast()
  const first = new Date(); first.setDate(1)
  const [pid, setPid] = useState(initialProject || 'p4'); const [a, setA] = useState(toISO(first)); const [b, setB] = useState(today())
  const ents = s.time.filter(t => t.projectId === pid && !t.invoiceId && t.date >= a && t.date <= b)
  const hrs = ents.reduce((x, t) => x + t.hours, 0)
  const create = () => { let id = ''; update(st => {
    const byRole: Record<string, number> = {}; st.time.filter(t => t.projectId === pid && !t.invoiceId && t.date >= a && t.date <= b).forEach(t => { const r = st.staff.find(x => x.id === t.staffId)!.role; byRole[r] = (byRole[r] || 0) + t.hours })
    const p = st.projects.find(x => x.id === pid)!; id = 'i' + uid()
    st.invoices.unshift({ id, number: nextInvoiceNumber(st), projectId: pid, issue: today(), due: addDays(today(), st.settings.invoice.terms), periodStart: a, periodEnd: b, status: 'Draft', terms: st.settings.invoice.terms, lines: Object.entries(byRole).map(([r, h]) => ({ id: uid(), desc: `${r} — professional services, ${fmtShort(a)} – ${fmtShort(b)}`, qty: h, rate: st.settings.rates.find(x => x.role === r)?.rate || 150 })), expenses: 0, sentTo: p.contactName })
    logActivity(st, 'invoice', id, 'Draft invoice generated from unbilled time.') }); toast('Draft invoice created'); nav(`/app/invoices/${id}`) }
  return <Modal title="New invoice from time" onClose={onClose} footer={<><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!ents.length} onClick={create}>Create draft</button></>}>
    <div className="space-y-3"><Field label="Project"><select className="inp" value={pid} onChange={e => setPid(e.target.value)}>{s.projects.filter(p => p.status !== 'Completed').map(p => <option key={p.id} value={p.id}>{p.code} — {p.name}</option>)}</select></Field>
      <div className="grid grid-cols-2 gap-3"><Field label="Period start"><input type="date" className="inp" value={a} onChange={e => setA(e.target.value)} /></Field><Field label="Period end"><input type="date" className="inp" value={b} onChange={e => setB(e.target.value)} /></Field></div>
      <div className="rounded-lg bg-mist p-3 text-sm">{ents.length ? <><b>{hrs.toFixed(1)} unbilled hours</b> worth <b>{money(ents.reduce((x, t) => x + t.hours * rateFor(s, t.staffId), 0))}</b> in this period.</> : 'No unbilled time in this period. Pick a different range or project.'}</div>
      <button className="text-xs text-coral" onClick={() => { setA(toISO(new Date(new Date().getFullYear(), new Date().getMonth(), 1))); setB(today()) }}>Use current month to date</button><span className="text-xs text-slate2"> · </span><button className="text-xs text-coral" onClick={() => { setA(mondayOf(today())); setB(today()) }}>This week</button></div></Modal>
}

export function InvoiceDetail() {
  const { id } = useParams(); const s = useStore(); const nav = useNavigate(); const toast = useToast()
  const [c, setC] = useState<null | 'send' | 'paid' | 'del'>(null); const [to, setTo] = useState(''); const [method, setMethod] = useState('Check'); const [date, setDate] = useState(today())
  const i = s.invoices.find(x => x.id === id)
  if (!i) return <div className="card p-6">Invoice not found. <Link className="text-coral underline" to="/app/invoices">Back</Link></div>
  const p = s.projects.find(x => x.id === i.projectId)!; const ed = i.status === 'Draft'; const st = invStatus(i)
  const mut = (fn: (x: Invoice) => void) => update(q => fn(q.invoices.find(x => x.id === i.id)!))
  const payUrl = `${location.origin}${location.pathname}#/pay/${i.id}`
  const contact = s.contacts.find(x => x.name === p.contactName)
  return (
    <div>
      <div className="mb-1 text-sm text-slate2"><Link to="/app/invoices" className="hover:text-coral">Invoices</Link> / {i.number}</div>
      <PageHeader title={`Invoice ${i.number}`} sub={`${p.name} · ${p.clientOrg}`} actions={<>
        <button className="btn btn-ghost" onClick={() => window.print()}><Printer size={15} />Print / PDF</button>
        {i.status !== 'Draft' && <><button className="btn btn-ghost" onClick={() => { navigator.clipboard?.writeText(payUrl).catch(() => {}); toast('Payment link copied') }}><Link2 size={15} />Copy pay link</button><a className="btn btn-ghost" href={`#/pay/${i.id}`} target="_blank" rel="noreferrer"><ExternalLink size={15} />Client pay page</a></>}
        {i.status === 'Draft' && <><button className="btn btn-ghost" onClick={() => setC('del')}>Delete draft</button><button className="btn btn-primary" onClick={() => { setTo(contact?.email || ''); setC('send') }}>Send invoice</button></>}
        {i.status === 'Sent' && <button className="btn btn-primary" onClick={() => setC('paid')}>Mark as paid</button>}</>} />
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2" id="invoice-doc">
          <div className="flex flex-wrap justify-between gap-4"><div><div className="font-serif text-xl font-semibold">{s.settings.company.name}</div><div className="text-sm text-slate2">{s.settings.company.address}</div></div><div className="text-right text-sm"><Badge tone={statusTone(st)}>{st}</Badge><div className="mt-2">Issued {fmtDate(i.issue)}</div><div>Due {fmtDate(i.due)} (net {i.terms})</div></div></div>
          <div className="mt-5 grid gap-4 border-y border-line py-4 text-sm sm:grid-cols-2"><div><div className="text-xs uppercase text-slate2">Bill to</div><div className="font-medium">{p.clientOrg}</div><div>Attn: {p.contactName}</div></div><div><div className="text-xs uppercase text-slate2">Project</div><div className="font-medium">{p.code}</div><div>Period {fmtShort(i.periodStart)} – {fmtShort(i.periodEnd)}</div></div></div>
          <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[480px] text-sm"><thead><tr className="text-left text-xs uppercase text-slate2"><th className="py-2">Description</th><th className="w-20">Hours</th><th className="w-24">Rate</th><th className="w-28 text-right">Amount</th><th /></tr></thead>
            <tbody>{i.lines.map(l => <tr key={l.id} className="border-t border-line">
              <td className="py-1.5 pr-2">{ed ? <input className="inp py-1" value={l.desc} onChange={e => mut(q => { q.lines.find(z => z.id === l.id)!.desc = e.target.value })} /> : l.desc}</td>
              <td>{ed ? <input type="number" step={0.5} className="inp py-1" value={l.qty} onChange={e => mut(q => { q.lines.find(z => z.id === l.id)!.qty = +e.target.value })} /> : l.qty.toFixed(1)}</td>
              <td className="px-1">{ed ? <input type="number" className="inp py-1" value={l.rate} onChange={e => mut(q => { q.lines.find(z => z.id === l.id)!.rate = +e.target.value })} /> : money(l.rate)}</td>
              <td className="text-right">{money2(l.qty * l.rate)}</td><td className="pl-1">{ed && <button aria-label="Remove line" className="text-slate2 hover:text-red-600" onClick={() => mut(q => { q.lines = q.lines.filter(z => z.id !== l.id) })}>✕</button>}</td></tr>)}
              <tr className="border-t border-line"><td className="py-2">Reimbursable expenses</td><td /><td /><td className="text-right">{ed ? <input type="number" className="inp ml-auto w-28 py-1 text-right" value={i.expenses} onChange={e => mut(q => { q.expenses = +e.target.value })} /> : money2(i.expenses)}</td><td /></tr></tbody></table></div>
          {ed && <button className="btn btn-ghost btn-sm mt-2" onClick={() => mut(q => q.lines.push({ id: uid(), desc: 'Additional services', qty: 1, rate: 150 }))}><Plus size={14} />Add line</button>}
          <div className="mt-4 flex justify-end border-t border-line pt-3"><div className="text-right"><div className="text-xs uppercase text-slate2">Total due</div><div className="font-serif text-3xl font-semibold">{money2(invTotal(i))}</div></div></div>
          <p className="mt-4 text-xs text-slate2">{s.settings.invoice.footer} Late fee: {s.settings.invoice.lateFee}.</p>
        </section>
        <div className="space-y-5">
          <section className="card space-y-2 p-4 text-sm"><h2 className="font-semibold">Payment</h2>
            <div className="flex justify-between"><span className="text-slate2">Status</span><Badge tone={statusTone(st)}>{st}</Badge></div>
            {i.paidDate && <div className="flex justify-between"><span className="text-slate2">Paid</span><span>{fmtDate(i.paidDate)} · {i.method}</span></div>}
            {i.sentTo && i.status !== 'Draft' && <div className="flex justify-between"><span className="text-slate2">Sent to</span><span>{i.sentTo}</span></div>}
            <div className="flex justify-between"><span className="text-slate2">Connector</span><Link className="text-coral" to="/app/settings">{s.settings.payments.provider} · {s.settings.payments.mode}</Link></div>
            {ed && <Field label="Payment terms (days)"><input type="number" className="inp" value={i.terms} onChange={e => mut(q => { q.terms = +e.target.value; q.due = addDays(q.issue, +e.target.value) })} /></Field>}</section>
          <section className="card p-4"><h2 className="mb-3 font-semibold">Activity</h2><ActivityPanel entity="invoice" entityId={i.id} /></section>
        </div>
      </div>
      {c === 'send' && <Modal title="Send invoice" onClose={() => setC(null)} footer={<><button className="btn btn-ghost" onClick={() => setC(null)}>Cancel</button><button className="btn btn-primary" disabled={!to} onClick={() => { update(q => { const x = q.invoices.find(z => z.id === i.id)!; x.status = 'Sent'; x.issue = today(); x.due = addDays(today(), x.terms); x.sentTo = to; q.time.forEach(t => { if (t.projectId === x.projectId && !t.invoiceId && t.date >= x.periodStart && t.date <= x.periodEnd) t.invoiceId = x.id }); logActivity(q, 'invoice', x.id, `Invoice sent to ${to}.`, 'email') }); setC(null); toast('Invoice sent') }}>Send {money(invTotal(i))}</button></>}>
        <div className="space-y-3 text-sm"><p className="text-slate2">This locks the invoice and marks the included time as billed. Includes a {s.settings.payments.provider} payment link in {s.settings.payments.mode} mode. (No email is actually sent in the demo.)</p><Field label="Send to"><input className="inp" type="email" value={to} onChange={e => setTo(e.target.value)} /></Field></div></Modal>}
      {c === 'paid' && <Modal title="Mark as paid" onClose={() => setC(null)} footer={<><button className="btn btn-ghost" onClick={() => setC(null)}>Cancel</button><button className="btn btn-primary" onClick={() => { mut(x => { x.status = 'Paid'; x.paidDate = date; x.method = method }); update(q => logActivity(q, 'invoice', i.id, `Marked paid: ${method}, ${fmtDate(date)}.`)); setC(null); toast('Invoice marked paid') }}>Confirm payment received</button></>}>
        <div className="space-y-3"><p className="text-sm text-slate2">Record {money2(invTotal(i))} received for {i.number}.</p><Field label="Method"><select className="inp" value={method} onChange={e => setMethod(e.target.value)}>{['Check', 'ACH', 'Wire', 'Card (Stripe)', 'Card (Square)'].map(x => <option key={x}>{x}</option>)}</select></Field><Field label="Date received"><input type="date" className="inp" value={date} onChange={e => setDate(e.target.value)} /></Field></div></Modal>}
      {c === 'del' && <Confirm title="Delete draft invoice?" body="The draft is removed. Unbilled time stays available for the next invoice." confirmLabel="Delete draft" onClose={() => setC(null)} onConfirm={() => { update(q => { q.invoices = q.invoices.filter(z => z.id !== i.id) }); nav('/app/invoices') }} />}
    </div>
  )
}
