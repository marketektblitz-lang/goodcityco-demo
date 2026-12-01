import type * as T from './types'
import { addDays, fromISO, toISO, today, uid, pad, diffDays } from './util'

function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const R = rng(7)
const pick = <A,>(a: A[]) => a[Math.floor(R() * a.length)]
const T0 = today()
const D = (n: number) => addDays(T0, n)

export const RATES = [
  { role: 'Principal', rate: 265 }, { role: 'Principal Planner', rate: 215 }, { role: 'Economic Development Lead', rate: 195 },
  { role: 'Senior Planner', rate: 185 }, { role: 'Public Policy Lead', rate: 175 }, { role: 'Associate Planner', rate: 155 },
  { role: 'Housing Specialist', rate: 150 }, { role: 'Assistant Planner', rate: 130 }, { role: 'Planning Technician', rate: 110 },
]
const staff: T.Staff[] = [
  ['s1', 'Alex Morgan', 'Principal'], ['s2', 'Priya Raman', 'Principal Planner'], ['s3', 'Marcus Webb', 'Senior Planner'],
  ['s4', 'Elena Duarte', 'Senior Planner'], ['s5', 'Tom Okafor', 'Associate Planner'], ['s6', 'Hannah Cho', 'Assistant Planner'],
  ['s7', 'Devon Brooks', 'Housing Specialist'], ['s8', 'Rosa Lindqvist', 'Economic Development Lead'], ['s9', 'Sam Patel', 'Public Policy Lead'], ['s10', 'Jade Navarro', 'Planning Technician'],
].map(([id, name, role]) => ({ id, name, role, email: name.toLowerCase().replace(' ', '.') + '@goodcity-demo.example', capacity: 40, active: true }))

const contacts: T.Contact[] = ([
  ['Dana Whitfield', 'City of Marlow Bay', 'Community Development Director', 'Public agency', 'Marlow Bay'],
  ['Carlos Mendoza', 'City of Marlow Bay', 'Assistant City Manager', 'Public agency', 'Marlow Bay'],
  ['Janet Okoye', 'City of Santa Elmora', 'Planning Manager', 'Public agency', 'Santa Elmora'],
  ['Brian Hartley', 'City of Santa Elmora', 'City Manager', 'Public agency', 'Santa Elmora'],
  ['Mei-Lin Tran', 'Town of Pine Hollow', 'Town Planner', 'Public agency', 'Pine Hollow'],
  ['Walter Osei', 'County of Alder Valley', 'Housing Programs Manager', 'Public agency', 'Alder Valley'],
  ['Sofia Bianchi', 'Harborview Redevelopment Agency', 'Executive Director', 'Public agency', 'Harborview'],
  ['Nathan Pruitt', 'City of Northgate Heights', 'Economic Development Manager', 'Public agency', 'Northgate Heights'],
  ['Olivia Grant', 'Cedarline Life Sciences Group', 'VP of Development', 'Private developer', 'San Mateo'],
  ['Raj Venkataraman', 'Cedarline Life Sciences Group', 'Entitlements Manager', 'Private developer', 'San Mateo'],
  ['Colin Ashby', 'Lumen Hotels Group', 'Development Director', 'Private developer', 'Oakland'],
  ['Teresa Alvarado', 'Bayfront Partners LLC', 'Managing Partner', 'Private developer', 'San Jose'],
  ['Gerald Kim', 'Westgate Senior Housing Corp', 'Executive Director', 'Nonprofit', 'Redwood City'],
  ['Ingrid Solberg', 'Westgate Senior Housing Corp', 'Project Manager', 'Nonprofit', 'Redwood City'],
  ['Hector Ruiz', 'Baywatch Environmental', 'Principal, CEQA', 'Partner', 'Oakland'],
  ['Naomi Fischer', 'Terrane GIS Studio', 'Lead Analyst', 'Partner', 'Berkeley'],
  ['Patrick Doyle', 'City of Marlow Bay', 'Senior Planner', 'Public agency', 'Marlow Bay'],
  ['Alisha Rahman', 'Mid-Peninsula Land Trust', 'Policy Director', 'Nonprofit', 'Palo Alto'],
] as const).map(([name, org, title, type, city], i) => ({
  id: 'c' + (i + 1), name, org, title, type: type as T.Contact['type'], city, email: name.toLowerCase().replace(/[^a-z ]/g, '').replace(' ', '.') + '@example.org',
  phone: `(650) 555-01${pad(10 + i * 3)}`, notes: type === 'Public agency' ? 'Prefers email updates before council packets go out.' : 'Wants a short weekly status summary.', createdAt: D(-300 + i * 11),
}))

// ---- projects
type PSpec = { id: string; code: string; name: string; org: string; contact: string; service: T.Service; billing: T.Project['billing']; pm: string; team: string[]; start: number; end: number; prog: number; target: number; desc: string; status?: T.Project['status']; phases?: string[]; clocks: [string, number, number][] }
export const PHASES: Record<string, string[]> = {
  Housing: ['Kickoff & data review', 'Community outreach', 'Site inventory & policy drafting', 'State (HCD) review', 'Adoption hearings'],
  'Long Range Planning': ['Existing conditions', 'Visioning & engagement', 'Draft plan & standards', 'Environmental review', 'Adoption'],
  'Current Planning': ['Pre-application', 'Application & completeness', 'CEQA review', 'Public hearings', 'Conditions & permits'],
  'Economic Development': ['Baseline & market analysis', 'Stakeholder interviews', 'Strategy development', 'Implementation roadmap'],
  'Executive Services': ['Scoping', 'Existing conditions report', 'Workshops', 'Ordinance drafting', 'Council adoption'],
}
export const TASKS: Record<string, string[][]> = {
  Housing: [['Compile prior-cycle program status', 'Pull RHNA & permit data'], ['Run two community workshops', 'Launch online survey'], ['Draft sites inventory', 'Draft goals, policies & programs'], ['Submit draft to HCD', 'Respond to HCD comment letter'], ['Prepare staff report', 'Brief council members']],
  'Long Range Planning': [['Existing conditions report', 'GIS base maps'], ['Design charrette', 'Stakeholder focus groups'], ['Draft land use & form standards', 'Objective design standards'], ['Prepare CEQA document', 'Respond to comments'], ['Adoption package', 'Final plan graphics']],
  'Current Planning': [['Pre-app meeting & checklist', 'Fee estimate to applicant'], ['Completeness review letter', 'Track resubmittals'], ['Manage CEQA consultant', 'Review technical studies'], ['Staff report & presentation', 'Community meeting'], ['Draft conditions of approval', 'Final permit sign-off']],
  'Economic Development': [['Collect business & sales-tax data', 'Market analysis memo'], ['Interview 12 business owners', 'Chamber roundtable'], ['Draft strategy themes', 'Prioritize actions'], ['Implementation matrix', 'Final strategy presentation']],
  'Executive Services': [['Scope & schedule memo', 'Kickoff with city manager'], ['Existing conditions report', 'Peer city comparison'], ['Two public workshops', 'Summarize comments'], ['Draft ordinance language', 'Legal review round'], ['Council packet', 'Adoption hearing support']],
}
const FILES: [string, string, string, number][] = [
  ['Professional Services Agreement', 'Contracts', 'pdf', 420], ['Scope of Work & Budget', 'Contracts', 'xlsx', 88], ['Kickoff Meeting Notes', 'Correspondence', 'docx', 46], ['Project Schedule', 'Deliverables', 'pdf', 210],
  ['Administrative Draft', 'Deliverables', 'docx', 1840], ['Public Notice', 'Public notices', 'pdf', 132], ['Community Survey Results', 'Data', 'xlsx', 360], ['Presentation to Commission', 'Deliverables', 'pptx', 4200],
]
const UPD: [string, string][] = [['Progress update — {ph}', 'We completed the work planned for this period and are now focused on {ph}. No schedule risks to report. Next client touchpoint is our standing check-in.'], ['Upcoming hearing and deliverables', 'The next hearing is on the calendar and the draft materials will reach your office at least a week before the packet deadline. Please send any comments on the administrative draft by Friday.'], ['Monthly summary and budget status', 'Hours and budget are tracking within plan. Attached is the monthly invoice backup and a two-week look-ahead.']]
const ENG: [string, string, number, number][] = [['Community workshop #1', 'Workshop', 64, 41], ['Online survey', 'Survey', 412, 233], ['Stakeholder roundtable', 'Stakeholder interviews', 18, 22], ['Open house at library', 'Open house', 38, 17]]

const PS: PSpec[] = [
  { id: 'p1', code: 'MB-HE', name: 'Marlow Bay Housing Element Update', org: 'City of Marlow Bay', contact: 'Dana Whitfield', service: 'Housing', billing: 'Fixed fee', pm: 's2', team: ['s1', 's2', 's7', 's5', 's9'], start: -150, end: 150, prog: 0.65, target: 0.58, desc: 'Comprehensive 6th-cycle Housing Element update with sites inventory, fair housing program, and citywide rezoning.', clocks: [['HCD review of draft (90 days)', -20, 90], ['Statutory adoption deadline', -60, 180]] },
  { id: 'p2', code: 'SE-STAFF', name: 'Santa Elmora Contract Planning Staff', org: 'City of Santa Elmora', contact: 'Janet Okoye', service: 'Current Planning', billing: 'Monthly retainer', pm: 's3', team: ['s3', 's6', 's10'], start: -240, end: 125, prog: 0.66, target: 0.62, desc: 'Embedded planners staffing the front counter and managing development applications under a monthly retainer.', phases: ['Onboarding', 'Counter & application review', 'Quarterly performance review'], clocks: [['Contract term ends', -240, 365]] },
  { id: 'p3', code: 'HV-TCSP', name: 'Harborview Town Center Specific Plan', org: 'Harborview Redevelopment Agency', contact: 'Sofia Bianchi', service: 'Long Range Planning', billing: 'Fixed fee', pm: 's2', team: ['s1', 's2', 's4', 's9', 's10'], start: -200, end: 110, prog: 0.7, target: 0.93, desc: '58-acre specific plan update: urban form standards, objective design standards and housing capacity.', clocks: [['Draft EIR 45-day public review', -10, 45]] },
  { id: 'p4', code: 'CL-CAMPUS', name: 'Cedarline Science Campus Entitlements', org: 'Cedarline Life Sciences Group', contact: 'Olivia Grant', service: 'Current Planning', billing: 'Time & materials', pm: 's1', team: ['s1', 's4', 's5', 's6'], start: -180, end: 200, prog: 0.45, target: 0.5, desc: '1.3M sq ft science office and hotel redevelopment: EIR management, outreach and multi-agency coordination.', clocks: [['Application completeness (30 days)', -35, 30], ['CEQA action window', -5, 120]] },
  { id: 'p5', code: 'LH-HOTEL', name: 'Lumen 188-Room Boutique Hotel', org: 'Lumen Hotels Group', contact: 'Colin Ashby', service: 'Current Planning', billing: 'Time & materials', pm: 's2', team: ['s2', 's3', 's6'], start: -120, end: 70, prog: 0.8, target: 0.78, desc: 'Principal planner services, community benefits negotiation and day-to-day project management for a 136,000 sq ft hotel.', clocks: [['Council appeal period', 10, 10]] },
  { id: 'p6', code: 'PH-SLR', name: 'Pine Hollow Sea-Level Rise Policy Guide', org: 'Town of Pine Hollow', contact: 'Mei-Lin Tran', service: 'Long Range Planning', billing: 'Fixed fee', pm: 's9', team: ['s9', 's5', 's10'], start: -100, end: 90, prog: 0.5, target: 0.54, desc: 'Climate resilience guide with model zoning language, GIS risk analysis and a project review checklist.', clocks: [['Grant reporting deadline', -90, 150]] },
  { id: 'p7', code: 'AV-BMR', name: 'Alder Valley BMR Program Administration', org: 'County of Alder Valley', contact: 'Walter Osei', service: 'Housing', billing: 'Monthly retainer', pm: 's7', team: ['s7', 's6', 's10'], start: -330, end: 35, prog: 0.9, target: 0.86, desc: 'Countywide below-market-rate program: unit compliance monitoring, waitlist management and applicant underwriting.', phases: ['Program setup', 'Annual compliance cycle', 'Waitlist & lease-up', 'Annual report'], clocks: [['Annual compliance report due', -330, 365]] },
  { id: 'p8', code: 'NH-ECON', name: 'Northgate Heights Downtown Economic Strategy', org: 'City of Northgate Heights', contact: 'Nathan Pruitt', service: 'Economic Development', billing: 'Fixed fee', pm: 's8', team: ['s8', 's9', 's6', 's1'], start: -90, end: 90, prog: 0.45, target: 0.4, desc: 'Downtown economic advisory engagement: development code review, market analysis and permitting streamlining recommendations.', clocks: [['Council study session', 40, 1]] },
  { id: 'p9', code: 'WG-SENIOR', name: 'Westgate 79-Unit Senior Affordable Housing', org: 'Westgate Senior Housing Corp', contact: 'Gerald Kim', service: 'Current Planning', billing: 'Time & materials', pm: 's3', team: ['s3', 's5', 's4'], start: -75, end: 160, prog: 0.35, target: 0.4, desc: 'Entitlements under SB 330, State Density Bonus and AB 130 CEQA streamlining for a five-story senior affordable project.', clocks: [['Application completeness (30 days)', -45, 30], ['Action deadline after CEQA exemption (60 days)', -10, 60]] },
  { id: 'p10', code: 'MB-TOB', name: 'Marlow Bay Tobacco Retailer Ordinance', org: 'City of Marlow Bay', contact: 'Carlos Mendoza', service: 'Executive Services', billing: 'Fixed fee', pm: 's9', team: ['s9', 's6'], start: -270, end: -30, prog: 1, target: 0.97, status: 'Completed', desc: 'Citywide ordinance update: existing conditions report, community workshops and ordinance drafting.', clocks: [['Ordinance effective date', -35, 30]] },
]

function build(): { projects: T.Project[]; time: T.TimeEntry[]; invoices: T.Invoice[] } {
  const time: T.TimeEntry[] = []
  const startMonth = new Date(); startMonth.setDate(1); startMonth.setMonth(startMonth.getMonth() - 3)
  const first = toISO(startMonth)
  const staffProjects: Record<string, PSpec[]> = {}
  PS.forEach(p => p.team.forEach(s => (staffProjects[s] ||= []).push(p)))
  staff.forEach(s => {
    const projs = (staffProjects[s.id] || []).filter(p => p.status !== 'Completed')
    for (let d = first; d <= T0; d = addDays(d, 1)) {
      const dow = fromISO(d).getDay(); if (dow === 0 || dow === 6) continue
      if (R() < 0.04) continue
      let left = 5.5 + (R() < 0.4 ? 1 : 0) + (R() < 0.2 ? 1 : 0)
      const active = projs.filter(p => d >= addDays(T0, p.start) && d <= addDays(T0, p.end + 20))
      if (!active.length) continue
      active.forEach((p, i) => {
        const share = i === active.length - 1 ? left : Math.min(left, Math.round((left * (0.4 + R() * 0.3)) * 2) / 2)
        if (share > 0) { time.push({ id: uid(), staffId: s.id, projectId: p.id, date: d, hours: share }); left -= share }
      })
    }
  })
  // completed project hours earlier
  const rate = (sid: string) => RATES.find(r => r.role === staff.find(x => x.id === sid)!.role)!.rate
  const projects: T.Project[] = PS.map(p => {
    const s = addDays(T0, p.start), e = addDays(T0, p.end)
    const amt = time.filter(t => t.projectId === p.id).reduce((a, t) => a + t.hours * rate(t.staffId), 0)
    const names = p.phases || PHASES[p.service]
    const tpl = TASKS[p.service]
    const span = diffDays(e, s)
    const phases: T.Phase[] = names.map((n, i) => {
      const a = i / names.length, b = (i + 1) / names.length
      const pct = p.prog >= b ? 100 : p.prog <= a ? 0 : Math.round(((p.prog - a) / (b - a)) * 100)
      return { id: `${p.id}-ph${i}`, name: n, start: addDays(s, Math.round(span * a)), end: addDays(s, Math.round(span * b) - 1), pct }
    })
    const tasks: T.Task[] = []
    phases.forEach((ph, i) => (tpl[i % tpl.length] || tpl[0]).forEach((title, j) => {
      const done = ph.pct === 100 || (ph.pct >= 50 && j === 0)
      tasks.push({ id: `${p.id}-t${i}${j}`, title: p.billing === 'Monthly retainer' ? title.replace(/.*/, ['Front counter coverage', 'Review new applications', 'Prepare staff reports', 'Weekly check-in with city', 'Quarterly KPI report', 'Training for new staff'][(i * 2 + j) % 6]) : title, phaseId: ph.id, assigneeId: p.team[(i + j) % p.team.length], due: addDays(ph.start, Math.round(diffDays(ph.end, ph.start) * (j ? 0.85 : 0.5))), status: done ? 'done' : ph.pct > 0 && j === 0 ? 'doing' : ph.pct > 0 ? 'doing' : 'todo' })
    }))
    const curPhase = phases.find(x => x.pct < 100) || phases[phases.length - 1]
    const files: T.FileItem[] = FILES.slice(0, 6 + (p.id.length % 3)).map((f, i) => ({ id: `${p.id}-f${i}`, name: `${p.code}_${f[0].replace(/ /g, '-')}.${f[2]}`, folder: f[1], kind: f[2], sizeKb: f[3] + Math.floor(R() * 90), date: D(-100 + i * 14 - Math.floor(R() * 5)), by: staff.find(x => x.id === p.team[i % p.team.length])!.name, ver: 1 + (i % 3) }))
    const updates: T.Update[] = UPD.map((u, i) => ({ id: `${p.id}-u${i}`, date: D(-21 + i * 9), subject: u[0].replace('{ph}', curPhase.name), body: u[1].replace(/\{ph\}/g, curPhase.name), status: (i === 2 && p.status !== 'Completed' ? 'draft' : 'sent') as 'draft' | 'sent', to: p.contact }))
    const engagement: T.Engagement[] = ENG.slice(0, 3).map((x, i) => ({ id: `${p.id}-e${i}`, date: D(-70 + i * 20), title: x[0], kind: x[1], attendees: x[2] + (p.id.length * 3 + i * 5), comments: x[3] + i * 3, notes: 'Summary of themes and comments filed in the project folder.' }))
    const clocks: T.Clock[] = p.clocks.map((c, i) => ({ id: `${p.id}-c${i}`, label: c[0], start: D(c[1]), days: c[2] }))
    const budget = Math.max(8000, Math.round(amt / p.target / 1000) * 1000)
    return { id: p.id, code: p.code, name: p.name, clientOrg: p.org, contactName: p.contact, service: p.service, billing: p.billing, status: p.status || 'Active', pmId: p.pm, teamIds: p.team, budget, start: s, end: e, description: p.desc, phases, tasks, files, updates, engagement, clocks, portal: true }
  })
  // invoices from time entries by month
  const invoices: T.Invoice[] = []
  let n = 1
  const now = new Date()
  for (const p of projects) {
    for (let m = 3; m >= 1; m--) {
      const ms = new Date(now.getFullYear(), now.getMonth() - m, 1), me = new Date(now.getFullYear(), now.getMonth() - m + 1, 0)
      const a = toISO(ms), b = toISO(me)
      const ents = time.filter(t => t.projectId === p.id && t.date >= a && t.date <= b)
      if (!ents.length) continue
      const byRole: Record<string, number> = {}
      ents.forEach(t => { const r = staff.find(x => x.id === t.staffId)!.role; byRole[r] = (byRole[r] || 0) + t.hours })
      let issue = addDays(b, 1); if (issue > T0) issue = addDays(T0, -1)
      const terms = p.id === 'p5' ? 15 : p.id === 'p3' ? 20 : 30
      const due = addDays(issue, terms)
      const paid = m === 3 || (m === 2 && !['p3', 'p4', 'p5'].includes(p.id)) || (m === 1 && p.id === 'p7')
      const id = `i${n}`
      const monthName = ms.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      invoices.push({ id, number: `GC-${now.getFullYear()}-${pad(n)}`.replace(/-(\d+)$/, (_, x) => '-' + String(x).padStart(3, '0')), projectId: p.id, issue, due, periodStart: a, periodEnd: b, status: paid ? 'Paid' : 'Sent', terms, lines: Object.entries(byRole).map(([r, h]) => ({ id: uid(), desc: `${r} — professional services, ${monthName}`, qty: h, rate: RATES.find(x => x.role === r)!.rate })), expenses: p.billing === 'Time & materials' ? 180 + Math.floor(R() * 400) : 0, paidDate: paid ? addDays(due, -Math.floor(R() * 8) - 2) : undefined, method: paid ? (p.clientOrg.includes('LLC') || p.clientOrg.includes('Group') ? 'Card (Stripe)' : 'ACH') : undefined, sentTo: p.contactName })
      ents.forEach(t => (t.invoiceId = id)); n++
    }
  }
  // fix paid dates that fall in the future
  invoices.forEach(i => { if (i.paidDate && i.paidDate > T0) i.paidDate = T0 })
  // current-month draft for p4
  const p4 = projects.find(x => x.id === 'p4')!
  const cs = new Date(now.getFullYear(), now.getMonth(), 1); const a = toISO(cs)
  const ents = time.filter(t => t.projectId === 'p4' && t.date >= a && !t.invoiceId)
  const byRole: Record<string, number> = {}
  ents.forEach(t => { const r = staff.find(x => x.id === t.staffId)!.role; byRole[r] = (byRole[r] || 0) + t.hours })
  if (Object.keys(byRole).length) invoices.push({ id: `i${n}`, number: `GC-${now.getFullYear()}-${String(n).padStart(3, '0')}`, projectId: p4.id, issue: T0, due: addDays(T0, 30), periodStart: a, periodEnd: T0, status: 'Draft', terms: 30, lines: Object.entries(byRole).map(([r, h]) => ({ id: uid(), desc: `${r} — professional services, ${cs.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} (to date)`, qty: h, rate: RATES.find(x => x.role === r)!.rate })), expenses: 215, sentTo: p4.contactName })
  return { projects, time, invoices }
}

const LS: [string, string, string, T.Service, number, number, T.Stage, string, string, string][] = [
  ['Housing Element implementation program support', 'City of Santa Elmora', 'Janet Okoye', 'Housing', 240000, 21, 'Proposal in progress', 'RFP — CalOpps', 's2', 'Implementation of rezoning and objective standards programs.'],
  ['On-call planning services bench (3-yr)', 'County of Alder Valley', 'Walter Osei', 'Current Planning', 600000, 33, 'Proposal in progress', 'RFP — PlanetBids', 's1', 'Qualified-consultant bench for current planning and plan-check support.'],
  ['Citywide zoning code modernization', 'City of Northgate Heights', 'Nathan Pruitt', 'Long Range Planning', 310000, 9, 'Submitted', 'RFP — CalOpps', 's2', 'Full zoning ordinance update with objective design standards.'],
  ['Interim Community Development Director coverage', 'Town of Pine Hollow', 'Mei-Lin Tran', 'Executive Services', 180000, 0, 'Interview / negotiation', 'Referral', 's1', 'Six-month interim leadership and staff supervision.'],
  ['Downtown business retention program', 'City of Marlow Bay', 'Dana Whitfield', 'Economic Development', 120000, 14, 'Qualifying', 'Repeat client', 's8', 'Small business assistance and vacancy reduction program design.'],
  ['Mixed-use 120-unit entitlement management', 'Bayfront Partners LLC', 'Teresa Alvarado', 'Current Planning', 210000, 0, 'Qualifying', 'Referral', 's4', 'Builder\'s Remedy review and project management through hearings.'],
  ['Objective design standards for multifamily', 'City of Santa Elmora', 'Brian Hartley', 'Long Range Planning', 95000, 5, 'Submitted', 'Repeat client', 's9', 'Standards and development review checklist.'],
  ['Affordable housing impact fee nexus study', 'Harborview Redevelopment Agency', 'Sofia Bianchi', 'Housing', 85000, 18, 'New inquiry', 'Website', 's7', 'Nexus study and fee schedule recommendations.'],
  ['Council goal-setting retreat facilitation', 'City of Marlow Bay', 'Carlos Mendoza', 'Executive Services', 28000, 27, 'New inquiry', 'Website', 's1', 'Facilitation and report for annual priorities retreat.'],
  ['Senior housing density bonus review', 'Westgate Senior Housing Corp', 'Ingrid Solberg', 'Current Planning', 64000, 0, 'Won', 'Repeat client', 's3', 'Second phase of senior housing entitlements.'],
  ['Climate action plan update', 'Mid-Peninsula Land Trust', 'Alisha Rahman', 'Long Range Planning', 150000, -12, 'Lost', 'RFP — Bonfire', 's9', 'Lost to a larger multi-disciplinary team on price.'],
  ['Airport land use compatibility conformance', 'County of Alder Valley', 'Walter Osei', 'Long Range Planning', 72000, 40, 'Qualifying', 'RFP — PlanetBids', 's2', 'ALUCP conformance and zoning amendments.'],
]

function seedEvents(projects: T.Project[]): T.EventItem[] {
  const E: [number, string, T.EventKind, string, string | undefined, string, string][] = [
    [2, '6:00 PM', 'Hearing', 'Planning Commission — Lumen hotel use permit', 'p5', 'Marlow Bay Council Chambers', 'Staff report presentation by Priya.'],
    [4, '9:30 AM', 'Meeting', 'Weekly project review (all PMs)', undefined, 'Zoom', 'Budget burn and staffing review.'],
    [6, '5:30 PM', 'Workshop', 'Community workshop #2 — Housing Element sites', 'p1', 'Marlow Bay Library', 'Spanish interpretation scheduled.'],
    [8, '5:00 PM', 'Deadline', 'Proposal due — Northgate zoning code modernization follow-ups', undefined, 'Email', 'Reference check list due.'],
    [9, '2:00 PM', 'Deadline', 'Proposal due — Santa Elmora design standards (submitted)', undefined, 'Portal', 'Confirm receipt.'],
    [11, '10:00 AM', 'Meeting', 'Pine Hollow SLR guide — client check-in', 'p6', 'Zoom', 'Review model zoning language.'],
    [13, '6:30 PM', 'Hearing', 'City Council — Harborview Specific Plan study session', 'p3', 'Harborview City Hall', 'Direction on height limits.'],
    [15, '9:00 AM', 'Milestone', 'Administrative draft Specific Plan to client', 'p3', '—', 'Internal QA complete 2 days prior.'],
    [16, '1:00 PM', 'Meeting', 'Santa Elmora staffing quarterly review', 'p2', 'Santa Elmora City Hall', 'KPI review: turnaround times.'],
    [18, '5:00 PM', 'Deadline', 'Proposal due — Santa Elmora Housing Element implementation', undefined, 'CalOpps portal', 'Final review Thursday.'],
    [20, '6:00 PM', 'Hearing', 'Planning Commission — Westgate senior housing', 'p9', 'Westgate Civic Center', 'Density bonus waivers.'],
    [22, '10:00 AM', 'Milestone', 'HCD comment letter response due', 'p1', '—', 'Revised program matrix.'],
    [25, '3:00 PM', 'Meeting', 'Cedarline — EIR consultant coordination', 'p4', 'Zoom', 'Traffic study status.'],
    [29, '6:00 PM', 'Workshop', 'Downtown stakeholder roundtable', 'p8', 'Northgate Heights Chamber', 'Food and beverage operators.'],
    [33, '5:00 PM', 'Deadline', 'Proposal due — Alder Valley on-call bench', undefined, 'PlanetBids', 'Needs 3 references.'],
    [35, '10:00 AM', 'Milestone', 'Alder Valley annual compliance report due', 'p7', '—', 'Recertification summary.'],
    [40, '4:00 PM', 'Hearing', 'Council study session — downtown economic strategy', 'p8', 'Northgate Heights City Hall', 'Rosa presents.'],
    [-3, '10:00 AM', 'Meeting', 'Kickoff — Westgate phase 2', 'p9', 'Zoom', 'Won project kickoff.'],
    [-6, '6:00 PM', 'Hearing', 'City Council — Marlow Bay Housing Element study session', 'p1', 'Marlow Bay Council Chambers', 'Council gave direction on programs.'],
    [-10, '9:00 AM', 'Milestone', 'Draft Housing Element submitted to HCD', 'p1', '—', '90-day clock started.'],
    [1, '12:00 PM', 'Meeting', 'Lunch & learn: new State housing laws', undefined, 'Office', 'Internal training.'],
    [12, '2:00 PM', 'Meeting', 'Interview — Pine Hollow interim director coverage', undefined, 'Pine Hollow Town Hall', 'Alex and Priya attending.'],
  ]
  return E.map(([off, time, kind, title, pid, loc, notes], i) => ({ id: 'e' + (i + 1), title, date: D(off), time, kind, projectId: pid, location: loc, notes }))
}

export function seed(): T.State {
  const { projects, time, invoices } = build()
  const leads: T.Lead[] = LS.map((l, i) => ({
    id: 'l' + (i + 1), title: l[0], org: l[1], contactName: l[2], email: l[2].toLowerCase().replace(' ', '.') + '@example.org', phone: `(650) 555-02${pad(10 + i * 4)}`, service: l[3], value: l[4],
    dueDate: l[5] ? D(l[5]) : '', stage: l[6], source: l[7], ownerId: l[8], description: l[9],
    checklist: Object.fromEntries(['Fits our service lines', 'Key staff are available', 'Relevant past performance', 'Fee is competitive', 'Conflict check is clear'].map((k, j) => [k, l[6] === 'New inquiry' ? false : j < (l[6] === 'Qualifying' ? 2 : 5)])), createdAt: D(-60 + i * 4), projectId: l[0].startsWith('Senior housing') ? 'p9' : undefined,
  }))
  const est = (n: number, title: string, org: string, service: T.Service, status: T.Estimate['status'], off: number, lines: [string, string, string, number][], projectId?: string): T.Estimate => ({ id: 'es' + n, number: `FE-${2026}-${pad(n)}`, clientOrg: org, title, service, status, date: D(off), validUntil: D(off + 60), expenses: 1200, notes: 'Fee is based on the scope above. Public meetings beyond those listed are billed time-and-materials at the attached rate schedule.', lines: lines.map(l => ({ id: uid(), phase: l[0], desc: l[1], role: l[2], hours: l[3] })), projectId })
  const estimates: T.Estimate[] = [
    est(1, 'Citywide zoning code modernization', 'City of Northgate Heights', 'Long Range Planning', 'Sent', -14, [['Existing conditions', 'Code audit and issues memo', 'Senior Planner', 80], ['Existing conditions', 'GIS mapping', 'Planning Technician', 40], ['Drafting', 'Draft zoning ordinance', 'Principal Planner', 120], ['Drafting', 'Objective design standards', 'Senior Planner', 100], ['Adoption', 'Hearings and staff reports', 'Principal Planner', 60], ['Adoption', 'Project management', 'Principal', 30]]),
    est(2, 'Housing Element implementation program support', 'City of Santa Elmora', 'Housing', 'Draft', -3, [['Program setup', 'Program tracking dashboard', 'Housing Specialist', 70], ['Rezoning', 'Rezoning ordinance drafting', 'Senior Planner', 150], ['Rezoning', 'Community outreach', 'Associate Planner', 90], ['Reporting', 'Annual progress report', 'Public Policy Lead', 40]]),
    est(3, 'Downtown business retention program', 'City of Marlow Bay', 'Economic Development', 'Draft', -1, [['Research', 'Vacancy and sales data', 'Assistant Planner', 60], ['Program design', 'Retention program design', 'Economic Development Lead', 90], ['Launch', 'Outreach and materials', 'Associate Planner', 70]]),
    est(4, 'Senior housing density bonus review', 'Westgate Senior Housing Corp', 'Current Planning', 'Accepted', -40, [['Review', 'Density bonus waiver analysis', 'Senior Planner', 90], ['Hearings', 'Staff report support', 'Associate Planner', 60], ['Management', 'Project management', 'Principal', 24]], 'p9'),
    est(5, 'Council goal-setting retreat facilitation', 'City of Marlow Bay', 'Executive Services', 'Sent', -5, [['Prep', 'Pre-retreat interviews', 'Public Policy Lead', 24], ['Retreat', 'Facilitation', 'Principal', 12], ['Report', 'Retreat summary report', 'Assistant Planner', 20]]),
  ]
  const units: T.BmrUnit[] = [
    ['418 Alder Court #2', 'City of Marlow Bay', 'Low', 2, 'Rental', 'Occupied', '3 persons', 18, 'Active'], ['1120 Harbor Lane', 'City of Marlow Bay', 'Moderate', 3, 'Ownership', 'Occupied', '4 persons', 95, 'Active'],
    ['77 Pinecrest Way #12', 'County of Alder Valley', 'Very Low', 1, 'Rental', 'Vacant — listing', '—', 0, 'Vacant'], ['903 Willow Street', 'County of Alder Valley', 'Moderate', 2, 'Ownership', 'Resale pending', '2 persons', 40, 'Active'],
    ['2200 Bayview Terrace #5', 'City of Santa Elmora', 'Low', 2, 'Rental', 'In lease-up', '—', 0, 'Vacant'], ['515 Oak Park Drive', 'County of Alder Valley', 'Low', 3, 'Rental', 'Occupied', '5 persons', -4, 'Overdue'],
    ['61 Marigold Circle', 'City of Marlow Bay', 'Very Low', 1, 'Rental', 'Occupied', '1 person', 52, 'Active'], ['340 Cedar Row #8', 'County of Alder Valley', 'Moderate', 2, 'Ownership', 'Occupied', '3 persons', 120, 'Active'],
    ['8 Harbor Commons #3', 'City of Santa Elmora', 'Low', 1, 'Rental', 'Occupied', '2 persons', 27, 'Active'], ['1450 Meridian Avenue', 'County of Alder Valley', 'Very Low', 2, 'Rental', 'Occupied', '4 persons', 9, 'Active'],
    ['720 Elm Street #1', 'City of Marlow Bay', 'Moderate', 3, 'Ownership', 'Occupied', '4 persons', 160, 'Active'], ['29 Lakeview Court', 'County of Alder Valley', 'Low', 2, 'Rental', 'Occupied', '3 persons', -2, 'Overdue'],
  ].map((u, i) => ({ id: 'u' + (i + 1), address: u[0] as string, jurisdiction: u[1] as string, ami: u[2] as T.BmrUnit['ami'], bedrooms: u[3] as number, type: u[4] as T.BmrUnit['type'], status: u[5] as T.BmrUnit['status'], household: u[6] as string, recertDue: D(u[7] as number), restrictionEnd: D(365 * (12 + (i % 5) * 8)), compliant: u[8] !== 'Overdue' }))
  const names = ['Marisol Vega', 'Daniel Osei', 'Linh Pham', 'Harold Becker', 'Yuki Tanaka', 'Fatima Noor', 'Gregory Hale', 'Camila Duarte', 'Anders Nyberg', 'Priscilla Obi', 'Joel Marquez', 'Beatrice Lang']
  const st: T.Applicant['status'][] = ['Offered', 'Pre-qualified', 'Waitlisted', 'Waitlisted', 'Pre-qualified', 'Placed', 'Waitlisted', 'Pre-qualified', 'Waitlisted', 'Withdrawn', 'Waitlisted', 'Offered']
  const applicants: T.Applicant[] = names.map((name, i) => ({ id: 'a' + (i + 1), name, email: name.toLowerCase().replace(' ', '.') + '@example.com', household: 1 + (i % 4), income: 38000 + i * 6100, ami: (['Very Low', 'Low', 'Moderate'] as const)[i % 3], preference: ['Local resident', 'Local worker', 'Senior (62+)', 'None'][i % 4], status: st[i], applied: D(-200 + i * 14) }))
  const staffName = (id: string) => staff.find(s => s.id === id)!.name
  const activity: T.Activity[] = []
  const act = (entity: T.Activity['entity'], entityId: string, text: string, off: number, by: string, kind: T.Activity['kind']) => activity.push({ id: uid(), entity, entityId, text, date: D(off), by: staffName(by), kind })
  contacts.forEach((c, i) => { act('contact', c.id, 'Call: discussed upcoming agenda and project timing.', -30 - i, 's' + ((i % 4) + 1), 'call'); act('contact', c.id, 'Emailed the latest project update and next-step list.', -9 - (i % 6), 's' + ((i % 3) + 2), 'email') })
  leads.forEach((l, i) => { act('lead', l.id, `Added to pursuit list from ${l.source}.`, -55 + i, l.ownerId, 'system'); act('lead', l.id, 'Reviewed scope and discussed approach with the team.', -20 + i, l.ownerId, 'meeting') })
  projects.forEach((p, i) => { const notes = ['Budget review: on track for current phase.', 'Reviewed comments from client staff; revisions assigned.', 'Coordinated hearing date with city clerk.', 'Team check-in: next deliverable on schedule.', 'Client asked for an added exhibit; scoped as extra services.']
    act('project', p.id, 'Kickoff meeting held with client and team.', -90 - i, p.pmId, 'meeting'); act('project', p.id, `Client update sent: progress update for ${p.name.split(' ').slice(0, 3).join(' ')}.`, -14 + (i % 4), p.pmId, 'email'); act('project', p.id, notes[i % notes.length], -5 - (i % 3), p.pmId, 'note') })
  const events = seedEvents(projects)
  const settings: T.Settings = {
    company: { name: 'Good City Company', address: '816 Hamilton Street, Third Floor, Redwood City, CA 94063', phone: '650.333.0248', email: 'hello@goodcity-demo.example', website: 'goodcityco.com' },
    rates: RATES, invoice: { prefix: 'GC', terms: 30, footer: 'Please remit payment within the stated terms. Thank you for working with Good City Company.', lateFee: '1.0% per month after 30 days past due' },
    payments: { provider: 'Stripe', mode: 'Demo', publishableKey: 'pk_test_demo_51Good9City', acceptCard: true, acceptAch: true, connected: true },
    notify: { newLead: true, hearingReminder: true, invoicePaid: true, weeklyDigest: false },
    portal: { enabled: true, showInvoices: true, showFiles: true },
    integrations: { 'QuickBooks Online': true, 'Google Calendar': true, 'Microsoft 365 / Outlook': false, DocuSign: false, 'ArcGIS Online': false, 'LinkedIn Jobs': true },
    userName: 'Alex Morgan',
  }
  return { v: 2, staff, contacts, leads, projects, time, events, estimates, invoices, activity, units, applicants, settings }
}
