export type Service = 'Current Planning' | 'Long Range Planning' | 'Housing' | 'Economic Development' | 'Executive Services'
export const SERVICES: Service[] = ['Current Planning', 'Long Range Planning', 'Housing', 'Economic Development', 'Executive Services']
export const STAGES = ['New inquiry', 'Qualifying', 'Proposal in progress', 'Submitted', 'Interview / negotiation', 'Won', 'Lost'] as const
export type Stage = (typeof STAGES)[number]
export const STAGE_PROB: Record<Stage, number> = { 'New inquiry': 10, Qualifying: 25, 'Proposal in progress': 40, Submitted: 50, 'Interview / negotiation': 75, Won: 100, Lost: 0 }
export const GO_NO_GO = ['Fits our service lines', 'Key staff are available', 'Relevant past performance', 'Fee is competitive', 'Conflict check is clear'] as const

export type Staff = { id: string; name: string; role: string; email: string; capacity: number; active: boolean }
export type Contact = { id: string; name: string; org: string; title: string; type: 'Public agency' | 'Private developer' | 'Nonprofit' | 'Partner'; email: string; phone: string; city: string; notes: string; createdAt: string }
export type Lead = { id: string; title: string; org: string; contactName: string; email: string; phone: string; service: Service; value: number; dueDate: string; stage: Stage; source: string; ownerId: string; description: string; checklist: Record<string, boolean>; createdAt: string; projectId?: string }
export type Phase = { id: string; name: string; start: string; end: string; pct: number }
export type Task = { id: string; title: string; phaseId: string; assigneeId: string; due: string; status: 'todo' | 'doing' | 'done' }
export type FileItem = { id: string; name: string; folder: string; kind: string; sizeKb: number; date: string; by: string; ver: number }
export type Update = { id: string; date: string; subject: string; body: string; status: 'draft' | 'sent'; to: string }
export type Engagement = { id: string; date: string; title: string; kind: string; attendees: number; comments: number; notes: string }
export type Clock = { id: string; label: string; start: string; days: number }
export type Project = {
  id: string; code: string; name: string; clientOrg: string; contactName: string; service: Service
  billing: 'Fixed fee' | 'Time & materials' | 'Monthly retainer'; status: 'Active' | 'On hold' | 'Completed'
  pmId: string; teamIds: string[]; budget: number; start: string; end: string; description: string
  phases: Phase[]; tasks: Task[]; files: FileItem[]; updates: Update[]; engagement: Engagement[]; clocks: Clock[]; portal: boolean
}
export type TimeEntry = { id: string; staffId: string; projectId: string; date: string; hours: number; invoiceId?: string }
export type EventKind = 'Hearing' | 'Workshop' | 'Deadline' | 'Milestone' | 'Meeting'
export type EventItem = { id: string; title: string; date: string; time: string; kind: EventKind; projectId?: string; location: string; notes: string }
export type EstLine = { id: string; phase: string; desc: string; role: string; hours: number }
export type Estimate = { id: string; number: string; clientOrg: string; title: string; service: Service; status: 'Draft' | 'Sent' | 'Accepted' | 'Declined'; date: string; validUntil: string; lines: EstLine[]; expenses: number; notes: string; projectId?: string }
export type InvLine = { id: string; desc: string; qty: number; rate: number }
export type Invoice = { id: string; number: string; projectId: string; issue: string; due: string; periodStart: string; periodEnd: string; status: 'Draft' | 'Sent' | 'Paid'; terms: number; lines: InvLine[]; expenses: number; paidDate?: string; method?: string; sentTo?: string }
export type Activity = { id: string; entity: 'lead' | 'contact' | 'project' | 'invoice' | 'estimate'; entityId: string; text: string; date: string; by: string; kind: 'note' | 'call' | 'email' | 'meeting' | 'system' }
export type BmrUnit = { id: string; address: string; jurisdiction: string; ami: 'Very Low' | 'Low' | 'Moderate'; bedrooms: number; type: 'Rental' | 'Ownership'; status: 'Occupied' | 'Vacant — listing' | 'In lease-up' | 'Resale pending'; household: string; recertDue: string; restrictionEnd: string; compliant: boolean }
export type Applicant = { id: string; name: string; email: string; household: number; income: number; ami: 'Very Low' | 'Low' | 'Moderate'; preference: string; status: 'Waitlisted' | 'Pre-qualified' | 'Offered' | 'Placed' | 'Withdrawn'; applied: string }
export type Settings = {
  company: { name: string; address: string; phone: string; email: string; website: string }
  rates: { role: string; rate: number }[]
  invoice: { prefix: string; terms: number; footer: string; lateFee: string }
  payments: { provider: 'Stripe' | 'Square' | 'Check / ACH only'; mode: 'Demo' | 'Live'; publishableKey: string; acceptCard: boolean; acceptAch: boolean; connected: boolean }
  notify: { newLead: boolean; hearingReminder: boolean; invoicePaid: boolean; weeklyDigest: boolean }
  portal: { enabled: boolean; showInvoices: boolean; showFiles: boolean }
  integrations: Record<string, boolean>
  userName: string
}
export type State = { v: number; staff: Staff[]; contacts: Contact[]; leads: Lead[]; projects: Project[]; time: TimeEntry[]; events: EventItem[]; estimates: Estimate[]; invoices: Invoice[]; activity: Activity[]; units: BmrUnit[]; applicants: Applicant[]; settings: Settings }
