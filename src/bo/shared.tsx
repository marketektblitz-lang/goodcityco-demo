import { useState } from 'react'
import { useStore, update } from '../lib/store'
import { logActivity } from '../lib/actions'
import { Avatar, Badge } from '../components/ui'
import { fmtDate } from '../lib/util'

type E = 'lead' | 'contact' | 'project' | 'invoice' | 'estimate'
export function ActivityPanel({ entity, entityId }: { entity: E; entityId: string }) {
  const s = useStore(); const [text, setText] = useState(''); const [kind, setKind] = useState<'note' | 'call' | 'email' | 'meeting'>('note')
  const items = s.activity.filter(a => a.entity === entity && a.entityId === entityId)
  return (
    <div>
      <form className="mb-4 flex flex-col gap-2 sm:flex-row" onSubmit={e => { e.preventDefault(); if (!text.trim()) return; update(st => logActivity(st, entity, entityId, text.trim(), kind)); setText('') }}>
        <select className="inp sm:w-32" value={kind} onChange={e => setKind(e.target.value as typeof kind)} aria-label="Activity type"><option value="note">Note</option><option value="call">Call</option><option value="email">Email</option><option value="meeting">Meeting</option></select>
        <input className="inp flex-1" placeholder="Log a note, call or meeting…" value={text} onChange={e => setText(e.target.value)} />
        <button className="btn btn-dark">Add</button>
      </form>
      <ul className="space-y-3">{items.map(a => <li key={a.id} className="flex gap-3 text-sm"><Avatar name={a.by} /><div><div>{a.text}</div><div className="mt-0.5 flex items-center gap-2 text-xs text-slate2"><Badge>{a.kind}</Badge>{a.by} · {fmtDate(a.date)}</div></div></li>)}</ul>
    </div>
  )
}
export const StaffSelect = ({ value, onChange, label = 'Owner' }: { value: string; onChange: (v: string) => void; label?: string }) => {
  const { staff } = useStore()
  return <select aria-label={label} className="inp" value={value} onChange={e => onChange(e.target.value)}>{staff.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
}
