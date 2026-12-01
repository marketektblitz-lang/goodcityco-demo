import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Lock } from 'lucide-react'
import { useStore, update } from '../lib/store'
import { Badge, Field, useToast } from '../components/ui'
import { Logo } from './Layout'
import { invStatus, invTotal } from '../lib/calc'
import { fmtDate, money2, today } from '../lib/util'
import { logActivity } from '../lib/actions'

export function Pay() {
  const { id } = useParams(); const s = useStore(); const toast = useToast(); const i = s.invoices.find(x => x.id === id); const [m, setM] = useState<'card' | 'ach'>('card'); const [done, setDone] = useState(false)
  const [f, setF] = useState({ name: '', card: '4242 4242 4242 4242', exp: '12/30', cvc: '123' })
  if (!i || i.status === 'Draft') return <div className="flex min-h-screen items-center justify-center p-6 text-center"><div><h1 className="font-serif text-2xl font-semibold">Invoice not found</h1><Link to="/" className="btn btn-dark mt-4">Go to website</Link></div></div>
  const p = s.projects.find(x => x.id === i.projectId)!; const pay = s.settings.payments; const paid = i.status === 'Paid'
  const submit = (e: React.FormEvent) => { e.preventDefault(); update(q => { const x = q.invoices.find(z => z.id === i.id)!; x.status = 'Paid'; x.paidDate = today(); x.method = m === 'card' ? `Card (${pay.provider})` : 'ACH'; logActivity(q, 'invoice', x.id, `Paid online via ${x.method}.`) }); setDone(true); toast('Payment received (demo)') }
  return (
    <div className="min-h-screen bg-mist"><header className="border-b border-line bg-white"><div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3"><Link to="/"><Logo /></Link><span className="flex items-center gap-1 text-sm text-slate2"><Lock size={14} />Secure payment · {pay.provider} · {pay.mode} mode</span></div></header>
      <main className="mx-auto max-w-3xl p-4 sm:py-8"><div className="grid gap-5 md:grid-cols-5">
        <section className="card p-5 md:col-span-2"><div className="text-xs uppercase text-slate2">Invoice</div><div className="font-serif text-xl font-semibold">{i.number}</div><div className="mt-3 text-sm text-slate2">{p.name}<br />{p.clientOrg}</div><div className="mt-4 text-xs uppercase text-slate2">Amount due</div><div className="font-serif text-3xl font-semibold">{money2(invTotal(i))}</div><div className="mt-2 text-sm text-slate2">Due {fmtDate(i.due)}</div><div className="mt-2"><Badge tone={paid ? 'green' : invStatus(i) === 'Overdue' ? 'red' : 'blue'}>{paid ? 'Paid' : invStatus(i)}</Badge></div></section>
        <section className="card p-5 md:col-span-3">{paid || done ? <div className="py-6 text-center"><CheckCircle2 className="mx-auto text-coral" size={44} /><h1 className="mt-3 font-serif text-2xl font-semibold">Thank you — payment received</h1><p className="mt-2 text-sm text-slate2">{money2(invTotal(i))} paid {fmtDate(i.paidDate || today())} via {i.method}. A receipt would be emailed in production.</p></div> : <>
          <h1 className="font-serif text-xl font-semibold">Pay this invoice</h1>
          <div className="my-4 flex gap-2">{pay.acceptCard && <button type="button" onClick={() => setM('card')} className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${m === 'card' ? 'border-coral bg-coral-lt' : 'border-line'}`}>Card</button>}{pay.acceptAch && <button type="button" onClick={() => setM('ach')} className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${m === 'ach' ? 'border-coral bg-coral-lt' : 'border-line'}`}>Bank transfer (ACH)</button>}</div>
          <form onSubmit={submit} className="space-y-3">
            {(m === 'card' || !pay.acceptAch) && pay.acceptCard ? <><Field label="Name on card"><input required className="inp" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field><Field label="Card number"><input required className="inp font-mono" value={f.card} onChange={e => setF({ ...f, card: e.target.value })} /></Field><div className="grid grid-cols-2 gap-3"><Field label="Expiry"><input required className="inp" value={f.exp} onChange={e => setF({ ...f, exp: e.target.value })} /></Field><Field label="CVC"><input required className="inp" value={f.cvc} onChange={e => setF({ ...f, cvc: e.target.value })} /></Field></div></> : pay.acceptAch ? <div className="rounded-lg bg-mist p-3 text-sm">Bank: Demo Community Bank<br />Routing: 000000000 · Account: 000123456789<br />Reference: {i.number}<p className="mt-2 text-xs text-slate2">After you initiate the transfer, confirm below so we can match it.</p></div> : <p className="text-sm text-slate2">Online payment is not enabled. Please send a check to the address on the invoice.</p>}
            {(pay.acceptCard || pay.acceptAch) && <button className="btn btn-primary w-full py-2.5">{m === 'card' ? `Pay ${money2(invTotal(i))}` : 'I have sent the transfer'}</button>}
            <p className="text-center text-xs text-slate2">Demo mode — no card is charged.</p></form></>}</section></div></main></div>
  )
}
