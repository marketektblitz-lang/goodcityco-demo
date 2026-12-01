import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, Building2, Home as HomeIcon, TrendingUp, Users, CheckCircle2, ExternalLink } from 'lucide-react'
import { SERVICE_AREAS, WORK, WORK_CATS, BIOS } from './content'
import { useStore, update } from '../lib/store'
import { Modal, Avatar, Badge, useToast } from '../components/ui'
import { cx, uid, today, fmtDate } from '../lib/util'
import { SERVICES, type Service } from '../lib/types'

const ICON = { building: Building2, home: HomeIcon, chart: TrendingUp, users: Users }
const Section = ({ children, className, tint }: { children: React.ReactNode; className?: string; tint?: boolean }) => <section className={cx(tint && 'bg-mist', className)}><div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">{children}</div></section>
const Eyebrow = ({ children }: { children: React.ReactNode }) => <div className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-coral">{children}</div>

export function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <svg className="absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden><defs><pattern id="g" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#fff" strokeWidth="1" /></pattern></defs><rect width="100%" height="100%" fill="url(#g)" /></svg>
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <Eyebrow>Planning · Housing · Economic development · City management</Eyebrow>
          <h1 className="max-w-3xl font-serif text-4xl font-semibold leading-tight sm:text-6xl">Local government expertise, ready when your community needs it.</h1>
          <p className="mt-6 max-w-2xl text-lg text-white/75">Good City Company is a California consulting firm for cities, counties and the developers who build in them. We have been solving land use, housing and organizational challenges since 1991.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/contact?topic=proposal" className="btn btn-primary px-5 py-3">Request a proposal <ArrowRight size={16} /></Link>
            <Link to="/work" className="btn border border-white/30 px-5 py-3 text-white hover:bg-white/10">See our work</Link>
          </div>
        </div>
      </section>
      <div className="border-b border-line bg-white"><div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 text-center md:grid-cols-4">
        {[['1991', 'Serving California communities'], ['4', 'Core service areas'], ['AICP · CEcD', 'Credentialed professionals'], ['Public + private', 'Agencies and developers']].map(([a, b]) => <div key={a}><div className="font-serif text-2xl font-semibold">{a}</div><div className="text-xs text-slate2">{b}</div></div>)}
      </div></div>
      <Section>
        <Eyebrow>What we do</Eyebrow><h2 className="max-w-2xl font-serif text-3xl font-semibold sm:text-4xl">Four ways we help your team get more done</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {SERVICE_AREAS.map(s => { const I = ICON[s.icon]; return (
            <Link key={s.slug} to={`/services/${s.slug}`} className="card group p-6 transition hover:border-coral hover:shadow-md">
              <I className="text-coral" /><h3 className="mt-4 font-serif text-xl font-semibold">{s.name}</h3><p className="mt-1 text-sm text-slate2">{s.tag}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-coral">Learn more <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
            </Link>) })}
        </div>
      </Section>
      <Section tint>
        <div className="flex flex-wrap items-end justify-between gap-3"><div><Eyebrow>Selected work</Eyebrow><h2 className="font-serif text-3xl font-semibold sm:text-4xl">A track record from counter to council</h2></div><Link to="/work" className="btn btn-ghost">All projects</Link></div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {WORK.filter(w => ['w1', 'w6', 'w8'].includes(w.id)).map(w => (
            <Link key={w.id} to={`/work/${w.id}`} className="card p-6 transition hover:border-coral hover:shadow-md"><Badge tone="coral">{w.cat}</Badge><h3 className="mt-3 font-serif text-lg font-semibold">{w.title}</h3><div className="mt-1 text-sm font-medium text-slate2">{w.stat}</div><p className="mt-3 text-sm text-slate2">{w.blurb}</p></Link>
          ))}
        </div>
      </Section>
      <Section>
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div><Eyebrow>How we work</Eyebrow><h2 className="font-serif text-3xl font-semibold sm:text-4xl">Simple, accountable and easy to follow</h2>
            <p className="mt-4 text-slate2">Every engagement gets a named project manager, a clear schedule of phases, and regular written updates. Agencies and developers can follow progress, hearings and invoices in a secure project portal.</p>
            <Link to="/contact?topic=proposal" className="btn btn-dark mt-6">Start a conversation</Link></div>
          <ol className="space-y-4">{[['Scope', 'We listen, then send a clear scope and fee estimate.'], ['Mobilize', 'A project manager and team start within days, not months.'], ['Deliver', 'Phased work with check-ins, hearings and community meetings on a shared calendar.'], ['Support', 'We stay through adoption, permits and implementation.']].map(([a, b], i) => (
            <li key={a} className="card flex gap-4 p-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-coral font-semibold text-white">{i + 1}</span><div><div className="font-semibold">{a}</div><div className="text-sm text-slate2">{b}</div></div></li>))}</ol>
        </div>
      </Section>
      <section className="bg-coral text-white"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-10"><div><h2 className="font-serif text-2xl font-semibold sm:text-3xl">Need planners on your team this quarter?</h2><p className="text-white/85">Tell us about your agency or project and we will reply within one business day.</p></div><Link to="/contact?topic=staffing" className="btn bg-white text-ink hover:bg-white/90">Talk about contract staffing</Link></div></section>
    </>
  )
}

export function Services() {
  return (
    <>
      <PageIntro eyebrow="Services" title="Planning, housing, economic development and executive services" text="Our deep roots in California local government let us tailor technical services to each community we serve." />
      <Section><div className="space-y-6">{SERVICE_AREAS.map(s => (
        <div key={s.slug} className="card grid gap-6 p-6 md:grid-cols-3"><div><h2 className="font-serif text-2xl font-semibold">{s.name}</h2><p className="mt-2 text-sm text-slate2">{s.tag}</p><Link to={`/services/${s.slug}`} className="btn btn-ghost mt-4">Details</Link></div>
          <ul className="space-y-2 text-sm md:col-span-2">{s.items.map(i => <li key={i[0]} className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-coral" />{i[0]}</li>)}</ul></div>))}</div>
        <div className="mt-8 rounded-xl bg-mist p-6 text-sm">Want the full picture? <Link className="font-medium text-coral underline" to="/contact?topic=proposal">Request our statement of qualifications</Link> along with a proposal.</div>
      </Section>
    </>
  )
}
export function ServiceDetail() {
  const { slug } = useParams(); const s = SERVICE_AREAS.find(x => x.slug === slug)
  if (!s) return <Section><p>Service not found. <Link className="text-coral underline" to="/services">All services</Link></p></Section>
  const related = WORK.filter(w => (s.slug === 'planning' && (w.cat === 'Current Planning' || w.cat === 'Long Range')) || (s.slug === 'housing' && w.cat === 'Housing') || (s.slug === 'economic-development' && w.cat === 'Economic Development') || (s.slug === 'executive-services' && w.cat === 'Executive Projects'))
  return (
    <>
      <PageIntro eyebrow="Services" title={s.name} text={s.intro} />
      <Section><div className="grid gap-4 md:grid-cols-2">{s.items.map(i => <div key={i[0]} className="card p-5"><h3 className="font-semibold">{i[0]}</h3><p className="mt-2 text-sm text-slate2">{i[1]}</p></div>)}</div>
        <h2 className="mt-12 font-serif text-2xl font-semibold">Related projects</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">{related.map(w => <Link key={w.id} to={`/work/${w.id}`} className="card p-5 hover:border-coral"><div className="font-semibold">{w.title}</div><div className="mt-1 text-sm text-slate2">{w.stat}</div></Link>)}</div>
        <div className="mt-10 flex flex-wrap gap-3"><Link to={`/contact?topic=proposal&service=${encodeURIComponent(s.name)}`} className="btn btn-primary">Request a proposal for {s.name}</Link><Link to="/services" className="btn btn-ghost">All services</Link></div>
      </Section>
    </>
  )
}
function PageIntro({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return <section className="border-b border-line bg-mist"><div className="mx-auto max-w-6xl px-4 py-12 sm:py-16"><Eyebrow>{eyebrow}</Eyebrow><h1 className="max-w-3xl font-serif text-3xl font-semibold sm:text-5xl">{title}</h1>{text && <p className="mt-4 max-w-2xl text-lg text-slate2">{text}</p>}</div></section>
}

export function Work() {
  const [cat, setCat] = useState<string>('All')
  const list = WORK.filter(w => cat === 'All' || w.cat === cat)
  return (<>
    <PageIntro eyebrow="Our work" title="A sample of projects we have delivered" text="Public agencies and private clients across California. Contact us for our full statement of qualifications." />
    <Section>
      <div className="mb-6 flex flex-wrap gap-2">{['All', ...WORK_CATS].map(c => <button key={c} onClick={() => setCat(c)} className={cx('rounded-full border px-4 py-1.5 text-sm font-medium', cat === c ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink')}>{c}</button>)}</div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{list.map(w => <Link key={w.id} to={`/work/${w.id}`} className="card p-6 transition hover:border-coral hover:shadow-md"><Badge tone="coral">{w.cat}</Badge><h3 className="mt-3 font-serif text-lg font-semibold">{w.title}</h3><div className="mt-1 text-sm font-medium text-slate2">{w.stat}</div><p className="mt-3 text-sm text-slate2">{w.blurb}</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-coral">Project details <ArrowRight size={14} /></span></Link>)}</div>
    </Section></>)
}
export function WorkDetail() {
  const { id } = useParams(); const w = WORK.find(x => x.id === id)
  if (!w) return <Section><p>Project not found. <Link className="text-coral underline" to="/work">All projects</Link></p></Section>
  const idx = WORK.indexOf(w); const next = WORK[(idx + 1) % WORK.length]
  return (<>
    <PageIntro eyebrow={w.cat} title={w.title} text={w.blurb} />
    <Section><div className="grid gap-8 md:grid-cols-3"><div className="md:col-span-2"><h2 className="font-serif text-2xl font-semibold">What we did</h2><ul className="mt-4 space-y-3">{w.did.map(d => <li key={d} className="flex gap-2"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-coral" />{d}</li>)}</ul>
      <div className="mt-8 flex flex-wrap gap-3"><Link to="/contact?topic=proposal" className="btn btn-primary">Discuss a similar project</Link><Link to={`/work/${next.id}`} className="btn btn-ghost">Next: {next.title}</Link></div></div>
      <div className="card h-fit p-5 text-sm"><div className="text-xs font-semibold uppercase tracking-wide text-slate2">At a glance</div><dl className="mt-3 space-y-3"><div><dt className="text-slate2">Scale</dt><dd className="font-medium">{w.stat}</dd></div><div><dt className="text-slate2">Service area</dt><dd className="font-medium">{w.cat}</dd></div></dl></div></div></Section></>)
}

export function Team() {
  const { staff } = useStore(); const [sel, setSel] = useState<string | null>(null); const m = staff.find(s => s.id === sel)
  return (<>
    <PageIntro eyebrow="Team" title="Planners, housing specialists and policy leads who have worked in your seat" text="Profiles below are placeholder demo content. Real team bios can be dropped in." />
    <Section><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{staff.map(s => <button key={s.id} onClick={() => setSel(s.id)} className="card p-5 text-left transition hover:border-coral hover:shadow-md"><Avatar name={s.name} size={48} /><div className="mt-3 font-semibold">{s.name}</div><div className="text-sm text-slate2">{s.role}</div><span className="mt-3 inline-block text-sm font-medium text-coral">View bio</span></button>)}</div></Section>
    {m && <Modal title={m.name} onClose={() => setSel(null)} footer={<Link to="/contact" className="btn btn-primary">Contact the team</Link>}><div className="flex gap-4"><Avatar name={m.name} size={56} /><div><div className="font-medium">{m.role}</div><p className="mt-2 text-sm text-slate2">{BIOS[m.id]}</p></div></div></Modal>}
  </>)
}

export function Careers() {
  return (<>
    <PageIntro eyebrow="Careers" title="Join the Good City team" text="We serve local communities and private clients, and we are always interested in planners, housing specialists and policy staff who care about getting things built well." />
    <Section><div className="grid gap-4 md:grid-cols-3">{[['Real responsibility', 'Staff lead projects and present to councils early in their careers.'], ['Variety', 'Current planning, long-range plans, housing programs and economic development in the same firm.'], ['Growth', 'Support for AICP and CEcD credentials and mentorship from principals.']].map(([a, b]) => <div key={a} className="card p-6"><h3 className="font-serif text-lg font-semibold">{a}</h3><p className="mt-2 text-sm text-slate2">{b}</p></div>)}</div>
      <div className="mt-10 rounded-xl bg-ink p-8 text-white"><h2 className="font-serif text-2xl font-semibold">See open positions</h2><p className="mt-2 max-w-xl text-white/75">Review our current openings and apply on LinkedIn.</p><a className="btn btn-primary mt-5" href="https://www.linkedin.com/company/goodcityco/jobs/" target="_blank" rel="noreferrer">Open positions on LinkedIn <ExternalLink size={14} /></a></div></Section></>)
}

const BUDGETS: [string, number][] = [['Under $50k', 35000], ['$50k – $150k', 100000], ['$150k – $400k', 275000], ['$400k +', 500000], ['Not sure yet', 75000]]
export function Contact() {
  const [sp] = useSearchParams(); const toast = useToast(); const { settings } = useStore()
  const topic = sp.get('topic') || 'proposal'
  const [f, setF] = useState({ topic, name: '', org: '', email: '', phone: '', service: (SERVICES.find(s => sp.get('service')?.startsWith(s.split(' ')[0])) || 'Current Planning') as Service, timeline: 'Within 3 months', budget: 'Not sure yet', rfp: '', message: '' })
  const [done, setDone] = useState<{ ref: string } | null>(null)
  const set = (k: string, v: string) => setF(x => ({ ...x, [k]: v }))
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); const ref = 'WEB-' + Math.floor(1000 + Math.random() * 9000)
    update(s => {
      const label = f.topic === 'staffing' ? 'Contract staffing' : f.topic === 'general' ? 'General inquiry' : 'Proposal request'
      const lead = { id: 'l' + uid(), title: `${label}: ${f.service}${f.org ? ' — ' + f.org : ''}`, org: f.org || '(not provided)', contactName: f.name, email: f.email, phone: f.phone, service: f.service, value: BUDGETS.find(b => b[0] === f.budget)![1], dueDate: '', stage: 'New inquiry' as const, source: 'Website', ownerId: 's1', description: `${f.message}\n\nTimeline: ${f.timeline}\nBudget range: ${f.budget}${f.rfp ? '\nRFP link: ' + f.rfp : ''}\nReference: ${ref}`, checklist: {}, createdAt: today() }
      s.leads.unshift(lead)
      if (!s.contacts.some(c => c.email.toLowerCase() === f.email.toLowerCase())) s.contacts.unshift({ id: 'c' + uid(), name: f.name, org: f.org || '(not provided)', title: '', type: 'Public agency', email: f.email, phone: f.phone, city: '', notes: 'Added from website inquiry.', createdAt: today() })
      s.activity.unshift({ id: uid(), entity: 'lead', entityId: lead.id, text: `Website form submitted (${ref}).`, date: today(), by: 'Website', kind: 'system' })
    })
    toast('Inquiry received'); setDone({ ref })
  }
  if (done) return (<Section><div className="mx-auto max-w-xl text-center"><CheckCircle2 className="mx-auto text-coral" size={44} /><h1 className="mt-4 font-serif text-3xl font-semibold">Thank you, {f.name.split(' ')[0]}.</h1><p className="mt-3 text-slate2">We received your request (reference <b>{done.ref}</b>) and a principal will reply within one business day.</p>
    <div className="mt-6 rounded-xl bg-mist p-4 text-left text-sm"><b>Demo note:</b> this submission just landed in the back office as a new lead in the <i>New inquiry</i> column. <Link className="font-medium text-coral underline" to="/app/pipeline">Open Pipeline</Link> to see it.</div>
    <div className="mt-6 flex justify-center gap-3"><Link to="/" className="btn btn-ghost">Back to home</Link><button className="btn btn-dark" onClick={() => { setDone(null); setF(x => ({ ...x, message: '' })) }}>Send another</button></div></div></Section>)
  return (<>
    <PageIntro eyebrow="Contact" title="Say hello — tell us what you are working on" text="Request a proposal, ask about contract staffing, or send a general question. We reply within one business day." />
    <Section><div className="grid gap-10 md:grid-cols-3">
      <form onSubmit={submit} className="card grid gap-4 p-6 md:col-span-2 sm:grid-cols-2">
        <div className="sm:col-span-2"><span className="lbl">I want to</span><div className="flex flex-wrap gap-2">{[['proposal', 'Request a proposal'], ['staffing', 'Contract staffing'], ['general', 'Ask a question']].map(([k, l]) => <button type="button" key={k} onClick={() => set('topic', k)} className={cx('rounded-full border px-4 py-1.5 text-sm font-medium', f.topic === k ? 'border-coral bg-coral-lt text-coral-dk' : 'border-line')}>{l}</button>)}</div></div>
        <label><span className="lbl">Your name *</span><input required className="inp" value={f.name} onChange={e => set('name', e.target.value)} /></label>
        <label><span className="lbl">Agency or company *</span><input required className="inp" value={f.org} onChange={e => set('org', e.target.value)} /></label>
        <label><span className="lbl">Email *</span><input required type="email" className="inp" value={f.email} onChange={e => set('email', e.target.value)} /></label>
        <label><span className="lbl">Phone</span><input className="inp" value={f.phone} onChange={e => set('phone', e.target.value)} /></label>
        <label><span className="lbl">Service area</span><select className="inp" value={f.service} onChange={e => set('service', e.target.value)}>{SERVICES.map(s => <option key={s}>{s}</option>)}</select></label>
        <label><span className="lbl">Timeline</span><select className="inp" value={f.timeline} onChange={e => set('timeline', e.target.value)}>{['As soon as possible', 'Within 3 months', '3 – 6 months', 'Just exploring'].map(s => <option key={s}>{s}</option>)}</select></label>
        <label><span className="lbl">Budget range</span><select className="inp" value={f.budget} onChange={e => set('budget', e.target.value)}>{BUDGETS.map(b => <option key={b[0]}>{b[0]}</option>)}</select></label>
        <label><span className="lbl">RFP or project link (optional)</span><input className="inp" placeholder="https://" value={f.rfp} onChange={e => set('rfp', e.target.value)} /></label>
        <label className="sm:col-span-2"><span className="lbl">How can we help? *</span><textarea required rows={5} className="inp" value={f.message} onChange={e => set('message', e.target.value)} /></label>
        <div className="sm:col-span-2"><button className="btn btn-primary px-6 py-2.5">Send request</button><span className="ml-3 text-xs text-slate2">Demo form: submissions go to the demo back office only.</span></div>
      </form>
      <aside className="space-y-5 text-sm"><div className="card p-5"><div className="font-semibold">{settings.company.name}</div><p className="mt-2 text-slate2">816 Hamilton Street, Third Floor<br />Redwood City, CA 94063</p><p className="mt-3"><a className="font-medium text-coral" href="tel:6503330248">650.333.0248</a><br /><a className="font-medium text-coral" href="tel:4158458344">415.845.8344</a></p><p className="mt-3 text-slate2">Formerly Neal Martin &amp; Associates</p></div>
        <div className="card p-5"><div className="font-semibold">Already a client?</div><p className="mt-1 text-slate2">View project status, hearings and invoices in your portal.</p><Link to="/portal/p1" className="btn btn-ghost mt-3">Client login</Link></div></aside>
    </div></Section></>)
}
export function Privacy() {
  return (<><PageIntro eyebrow="Legal" title="Privacy policy" /><Section><div className="max-w-2xl space-y-4 text-slate2"><p>This is a demonstration site. Information entered in forms is stored only in your own browser for demonstration purposes and is not transmitted anywhere.</p><p>On the production site, we collect only the information you provide when you contact us, use it to respond to your inquiry, and do not sell it. Last updated {fmtDate(today())}.</p></div></Section></>)
}
