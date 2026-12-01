import type { Project, Service, State } from './types'
import { PHASES, TASKS } from './seed'
import { addDays, diffDays, uid, today } from './util'

export function makeProject(s: State, o: { name: string; clientOrg: string; contactName: string; service: Service; budget: number; billing: Project['billing']; pmId: string; start?: string; end?: string; description?: string }): Project {
  const start = o.start || today(), end = o.end || addDays(start, 180)
  const id = 'p' + uid(); const names = PHASES[o.service]; const span = diffDays(end, start)
  const code = o.clientOrg.split(' ').filter(w => !['City', 'of', 'Town', 'County', 'The'].includes(w)).map(w => w[0]).join('').toUpperCase().slice(0, 3) + '-' + (s.projects.length + 1)
  const phases = names.map((n, i) => ({ id: `${id}-ph${i}`, name: n, start: addDays(start, Math.round(span * i / names.length)), end: addDays(start, Math.round(span * (i + 1) / names.length) - 1), pct: 0 }))
  const tpl = TASKS[o.service]
  const team = [o.pmId, ...s.staff.filter(x => x.id !== o.pmId).slice(1, 4).map(x => x.id)]
  const tasks = phases.flatMap((ph, i) => (tpl[i % tpl.length]).map((title, j) => ({ id: `${id}-t${i}${j}`, title, phaseId: ph.id, assigneeId: team[(i + j) % team.length], due: addDays(ph.start, Math.round(diffDays(ph.end, ph.start) * 0.7)), status: 'todo' as const })))
  return { id, code, name: o.name, clientOrg: o.clientOrg, contactName: o.contactName, service: o.service, billing: o.billing, status: 'Active', pmId: o.pmId, teamIds: team, budget: o.budget, start, end, description: o.description || '', phases, tasks, files: [{ id: uid(), name: `${code}_Scope-of-Work.pdf`, folder: 'Contracts', kind: 'pdf', sizeKb: 190, date: today(), by: s.staff.find(x => x.id === o.pmId)!.name, ver: 1 }], updates: [], engagement: [], clocks: [], portal: true }
}
export function logActivity(s: State, entity: 'lead' | 'contact' | 'project' | 'invoice' | 'estimate', entityId: string, text: string, kind: 'note' | 'call' | 'email' | 'meeting' | 'system' = 'system') {
  s.activity.unshift({ id: uid(), entity, entityId, text, date: today(), by: s.settings.userName, kind })
}
